export type Difficulty = 'Starter' | 'Core' | 'Stretch';

export interface GeneratedTask {
  id: string;
  title: string;
  sourceUrl: string;
  timeLimit: string;
  memoryLimit: string;
  summaryHtml: string;
  statementHtml: string;
  example: {
    input: string;
    output: string;
    note: string;
  } | null;
}

export interface FunctionParameter {
  name: string;
  type: string;
  description: string;
}

export interface FunctionSignature {
  functionName: string;
  params: FunctionParameter[];
  returnType: string;
  display: string;
}

export interface SubmissionCase {
  label: string;
  args: unknown[];
  visibility: 'sample' | 'hidden';
  expected?: unknown;
  note?: string;
}

export interface EvaluationFailure {
  label: string;
  args: unknown[];
  expected: unknown;
  received: unknown;
  reason: string;
}

export interface EvaluationSuccess {
  ok: true;
  passed: number;
  total: number;
  elapsedMs: number;
}

export interface EvaluationError {
  ok: false;
  passed: number;
  total: number;
  elapsedMs: number;
  failure: EvaluationFailure;
}

export interface EvaluationRuntimeError {
  ok: false;
  passed: number;
  total: number;
  elapsedMs: number;
  runtimeError: string;
}

export type EvaluationResult = EvaluationSuccess | EvaluationError | EvaluationRuntimeError;

export interface ValidationContext {
  args: unknown[];
  expected: unknown;
  reference: (...args: any[]) => unknown;
}

export interface ValidationResult {
  ok: boolean;
  reason?: string;
}

export interface CppValidationContext {
  args: unknown[];
  expected: unknown;
  reference: (...args: any[]) => unknown;
  stdout: string;
}

export interface CppJudgeConfig {
  cppTemplate: string;
  inputFromArgs: (args: unknown[]) => string;
  outputFromExpected: (expected: unknown, args: unknown[]) => string;
  validateStdout?: (stdout: string, context: CppValidationContext) => ValidationResult;
}

export interface ManualProblemConfig {
  id: string;
  difficulty: Difficulty;
  topics: string[];
  hints: string[];
  adaptationNote?: string;
  signature: FunctionSignature;
  starterBody: string;
  cppJudge: CppJudgeConfig;
  sampleCases: SubmissionCase[];
  createHiddenCases: () => SubmissionCase[];
  reference: (...args: any[]) => unknown;
  validate?: (received: unknown, context: ValidationContext) => ValidationResult;
}

export interface ProblemDefinition extends GeneratedTask, Omit<ManualProblemConfig, 'id'> {
  slug: string;
}

export type JudgeMode = 'sample' | 'submit';

export interface JudgeRequest {
  problemId: string;
  code: string;
  mode: JudgeMode;
}

export interface JudgeFailure {
  label: string;
  input: string;
  expectedOutput: string;
  receivedOutput: string;
  stderr: string;
  reason: string;
}

export interface JudgeAccepted {
  ok: true;
  verdict: 'Accepted';
  passed: number;
  total: number;
  elapsedMs: number;
}

export interface JudgeRejected {
  ok: false;
  verdict: 'Wrong Answer' | 'Compilation Error' | 'Runtime Error' | 'Time Limit Exceeded' | 'Judge Error';
  passed: number;
  total: number;
  elapsedMs: number;
  message?: string;
  failure?: JudgeFailure;
}

export type JudgeResult = JudgeAccepted | JudgeRejected;

export type ProgressStatus = 'passed' | 'failed' | 'runtime';

export interface ProblemProgress {
  attempts: number;
  solved: boolean;
  lastStatus: ProgressStatus;
  lastRunAt: string;
  elapsedMs: number;
}
