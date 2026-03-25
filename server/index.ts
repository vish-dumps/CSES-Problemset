import express from 'express';
import { access, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { problemById } from '../src/data/problems';
import type { JudgeFailure, JudgeMode, JudgeRequest, JudgeResult, ProblemDefinition, ValidationResult } from '../src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const isProd = process.argv.includes('--prod');
const port = Number(process.env.PORT ?? 5173);

const compilerCandidates = [
  process.env.CPP_COMPILER,
  'C:\\MinGW\\bin\\g++.exe',
  'C:\\msys64\\mingw64\\bin\\g++.exe',
  'C:\\msys64\\ucrt64\\bin\\g++.exe',
  'C:\\Program Files\\LLVM\\bin\\clang++.exe',
].filter(Boolean) as string[];

function tokenize(output: string) {
  const trimmed = output.trim();
  return trimmed.length === 0 ? [] : trimmed.split(/\s+/);
}

function normalizeOutput(output: string) {
  return tokenize(output).join(' ');
}

async function resolveCompilerPath() {
  for (const candidate of compilerCandidates) {
    try {
      await access(candidate);
      return candidate;
    } catch {
      continue;
    }
  }

  return null;
}

function genericValidation(stdout: string, expectedOutput: string): ValidationResult {
  return {
    ok: normalizeOutput(stdout) === normalizeOutput(expectedOutput),
    reason: 'Output mismatch.',
  };
}

function buildCases(problem: ProblemDefinition, mode: JudgeMode) {
  if (mode === 'sample') {
    if (problem.cppJudge.validateStdout && problem.sampleCases.length > 0) {
      const [firstCase] = problem.sampleCases;
      const expected = firstCase.expected ?? problem.reference(...structuredClone(firstCase.args));
      const expectedOutput = problem.cppJudge.outputFromExpected(expected, firstCase.args);

      return [
        {
          label: firstCase.label,
          input: problem.cppJudge.inputFromArgs(firstCase.args),
          expectedOutput,
          validator: (stdout: string) =>
            problem.cppJudge.validateStdout?.(stdout, {
              args: structuredClone(firstCase.args),
              expected,
              reference: problem.reference,
              stdout,
            }) ?? genericValidation(stdout, expectedOutput),
        },
      ];
    }

    if (problem.example) {
      return [
        {
          label: 'Official sample',
          input: problem.example.input,
          expectedOutput: problem.example.output,
          validator: (stdout: string) => genericValidation(stdout, problem.example?.output ?? ''),
        },
      ];
    }

    const [firstCase] = problem.sampleCases;
    const expected = firstCase.expected ?? problem.reference(...structuredClone(firstCase.args));
    return [
      {
        label: firstCase.label,
        input: problem.cppJudge.inputFromArgs(firstCase.args),
        expectedOutput: problem.cppJudge.outputFromExpected(expected, firstCase.args),
        validator: (stdout: string) =>
          problem.cppJudge.validateStdout
            ? problem.cppJudge.validateStdout(stdout, {
                args: structuredClone(firstCase.args),
                expected,
                reference: problem.reference,
                stdout,
              })
            : genericValidation(stdout, problem.cppJudge.outputFromExpected(expected, firstCase.args)),
      },
    ];
  }

  return problem.createHiddenCases().map((testCase) => {
    const expected = testCase.expected ?? problem.reference(...structuredClone(testCase.args));
    const expectedOutput = problem.cppJudge.outputFromExpected(expected, testCase.args);

    return {
      label: testCase.label,
      input: problem.cppJudge.inputFromArgs(testCase.args),
      expectedOutput,
      validator: (stdout: string) =>
        problem.cppJudge.validateStdout
          ? problem.cppJudge.validateStdout(stdout, {
              args: structuredClone(testCase.args),
              expected,
              reference: problem.reference,
              stdout,
            })
          : genericValidation(stdout, expectedOutput),
    };
  });
}

function createFailure(
  label: string,
  input: string,
  expectedOutput: string,
  receivedOutput: string,
  stderr: string,
  reason: string,
): JudgeFailure {
  return {
    label,
    input,
    expectedOutput,
    receivedOutput,
    stderr,
    reason,
  };
}

interface ProcessResult {
  exitCode: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
}

function runProcess(
  command: string,
  args: string[],
  options: { cwd: string; input?: string; timeoutMs: number; env?: NodeJS.ProcessEnv },
): Promise<ProcessResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env,
      windowsHide: true,
      stdio: 'pipe',
    });

    let stdout = '';
    let stderr = '';
    let settled = false;
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, options.timeoutMs);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('error', (error) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(error);
      }
    });

    child.on('close', (exitCode) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ exitCode, stdout, stderr, timedOut });
      }
    });

    if (options.input) {
      child.stdin.write(options.input);
    }

    child.stdin.end();
  });
}

async function judgeSubmission(request: JudgeRequest): Promise<JudgeResult> {
  const compilerPath = await resolveCompilerPath();

  if (!compilerPath) {
    return {
      ok: false,
      verdict: 'Judge Error',
      passed: 0,
      total: 0,
      elapsedMs: 0,
      message: 'No C++ compiler was found. Configure CPP_COMPILER or install MinGW/LLVM.',
    };
  }

  const problem = problemById[request.problemId];

  if (!problem) {
    return {
      ok: false,
      verdict: 'Judge Error',
      passed: 0,
      total: 0,
      elapsedMs: 0,
      message: `Unknown problem id: ${request.problemId}`,
    };
  }

  const startedAt = Date.now();
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'cses-dp-arena-'));
  const sourcePath = path.join(tempDir, 'main.cpp');
  const executablePath = path.join(tempDir, 'main.exe');
  const pathKey = Object.keys(process.env).find((key) => key.toLowerCase() === 'path') ?? 'Path';
  const combinedPath = `${path.dirname(compilerPath)};${process.env[pathKey] ?? process.env.PATH ?? ''}`;
  const executionEnv: NodeJS.ProcessEnv = {
    ...process.env,
    [pathKey]: combinedPath,
    PATH: combinedPath,
    Path: combinedPath,
  };

  try {
    await writeFile(sourcePath, request.code, 'utf8');

    const compilation = await runProcess(
      compilerPath,
      ['-std=gnu++17', '-O2', sourcePath, '-o', executablePath],
      { cwd: tempDir, timeoutMs: 15_000, env: executionEnv },
    );

    if (compilation.timedOut) {
      return {
        ok: false,
        verdict: 'Compilation Error',
        passed: 0,
        total: 0,
        elapsedMs: Date.now() - startedAt,
        message: 'Compilation timed out.',
      };
    }

    if (compilation.exitCode !== 0) {
      return {
        ok: false,
        verdict: 'Compilation Error',
        passed: 0,
        total: 0,
        elapsedMs: Date.now() - startedAt,
        message:
          compilation.stderr.trim() ||
          compilation.stdout.trim() ||
          `Compilation failed with exit code ${compilation.exitCode}.`,
      };
    }

    const cases = buildCases(problem, request.mode);
    let passed = 0;

    for (const testCase of cases) {
      const execution = await runProcess(executablePath, [], {
        cwd: tempDir,
        env: executionEnv,
        input: testCase.input,
        timeoutMs: request.mode === 'sample' ? 3_000 : 4_000,
      });

      if (execution.timedOut) {
        return {
          ok: false,
          verdict: 'Time Limit Exceeded',
          passed,
          total: cases.length,
          elapsedMs: Date.now() - startedAt,
          failure: createFailure(
            testCase.label,
            testCase.input,
            testCase.expectedOutput,
            execution.stdout,
            execution.stderr,
            'Execution exceeded the time limit.',
          ),
        };
      }

      if (execution.exitCode !== 0) {
        return {
          ok: false,
          verdict: 'Runtime Error',
          passed,
          total: cases.length,
          elapsedMs: Date.now() - startedAt,
          failure: createFailure(
            testCase.label,
            testCase.input,
            testCase.expectedOutput,
            execution.stdout,
            execution.stderr,
            execution.stderr.trim() || `Program exited with code ${execution.exitCode}.`,
          ),
        };
      }

      const validation = testCase.validator(execution.stdout);

      if (!validation.ok) {
        return {
          ok: false,
          verdict: 'Wrong Answer',
          passed,
          total: cases.length,
          elapsedMs: Date.now() - startedAt,
          failure: createFailure(
            testCase.label,
            testCase.input,
            testCase.expectedOutput,
            execution.stdout,
            execution.stderr,
            validation.reason ?? 'Output mismatch.',
          ),
        };
      }

      passed += 1;
    }

    return {
      ok: true,
      verdict: 'Accepted',
      passed,
      total: cases.length,
      elapsedMs: Date.now() - startedAt,
    };
  } catch (error) {
    return {
      ok: false,
      verdict: 'Judge Error',
      passed: 0,
      total: 0,
      elapsedMs: Date.now() - startedAt,
      message: error instanceof Error ? error.message : String(error),
    };
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

async function start() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', async (_request, response) => {
    response.json({
      ok: true,
      compiler: await resolveCompilerPath(),
      mode: isProd ? 'production' : 'development',
    });
  });

  app.post('/api/judge', async (request, response) => {
    const payload = request.body as JudgeRequest;

    if (!payload?.problemId || !payload?.code || !payload?.mode) {
      response.status(400).json({
        ok: false,
        verdict: 'Judge Error',
        passed: 0,
        total: 0,
        elapsedMs: 0,
        message: 'problemId, code, and mode are required.',
      } satisfies JudgeResult);
      return;
    }

    const result = await judgeSubmission(payload);
    response.json(result);
  });

  if (isProd) {
    const distDir = path.resolve(rootDir, 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_request, response) => {
      response.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      root: rootDir,
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(vite.middlewares);
  }

  app.listen(port, () => {
    console.log(`CSES DP Arena running on http://localhost:${port}`);
  });
}

void start();
