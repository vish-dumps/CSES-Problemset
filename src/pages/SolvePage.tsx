import { useEffect, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import DOMPurify from 'dompurify';
import clsx from 'clsx';
import { Link, Navigate, useParams } from 'react-router-dom';
import { problems } from '../data/problems';
import { evaluateSubmission } from '../lib/judge-client';
import { getProblemIdFromRouteParam } from '../lib/problem-paths';
import { readCodeMap, readProgressMap, saveCodeMap, saveProgressMap } from '../lib/storage';
import type { Difficulty, JudgeMode, JudgeResult, ProblemProgress, ProgressStatus } from '../types';

type TabKey = 'description' | 'examples' | 'hints' | 'topics';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'description', label: 'Description' },
  { key: 'examples', label: 'Examples' },
  { key: 'hints', label: 'Hints' },
  { key: 'topics', label: 'Topics' },
];

function difficultyClass(difficulty: Difficulty) {
  if (difficulty === 'Starter') {
    return 'difficulty-badge--starter';
  }

  if (difficulty === 'Core') {
    return 'difficulty-badge--core';
  }

  return 'difficulty-badge--stretch';
}

function resultClass(result: JudgeResult | null, running: boolean) {
  if (running) {
    return 'result-chip--running';
  }

  if (!result) {
    return 'result-chip--idle';
  }

  return result.ok ? 'result-chip--success' : 'result-chip--failure';
}

function progressFromVerdict(result: JudgeResult): ProgressStatus {
  if (result.ok) {
    return 'passed';
  }

  return result.verdict === 'Runtime Error' || result.verdict === 'Time Limit Exceeded' ? 'runtime' : 'failed';
}

function ResultPanel({ result, running }: { result: JudgeResult | null; running: boolean }) {
  if (running) {
    return (
      <div className="judge-state judge-state--running">
        <div className="spinner" />
        <div>
          <strong>Judging submission</strong>
          <p>The local compiler is building and running your C++ code.</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="judge-state judge-state--idle">
        <strong>No verdict yet</strong>
        <p>Run the official sample or submit your code to the local hidden test set.</p>
      </div>
    );
  }

  if (result.ok) {
    return (
      <div className="judge-state judge-state--success">
        <strong>{result.verdict}</strong>
        <p>
          Passed {result.passed}/{result.total} cases in {result.elapsedMs} ms.
        </p>
      </div>
    );
  }

  return (
    <div className="judge-state judge-state--failure">
      <strong>{result.verdict}</strong>
      {result.message && <p>{result.message}</p>}
      {result.failure && (
        <div className="judge-detail-grid">
          <div className="judge-detail">
            <span>Input</span>
            <pre>{result.failure.input}</pre>
          </div>
          <div className="judge-detail">
            <span>Expected Output</span>
            <pre>{result.failure.expectedOutput}</pre>
          </div>
          <div className="judge-detail">
            <span>Your Output</span>
            <pre>{result.failure.receivedOutput || '(no output)'}</pre>
          </div>
          {result.failure.stderr.trim().length > 0 && (
            <div className="judge-detail">
              <span>stderr</span>
              <pre>{result.failure.stderr}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SolvePage() {
  const params = useParams();
  const problemId = getProblemIdFromRouteParam(params.problemSlug);
  const problem = problems.find((entry) => entry.id === problemId) ?? null;
  const [tab, setTab] = useState<TabKey>('description');
  const [codeMap, setCodeMap] = useState<Record<string, string>>(() => readCodeMap());
  const [progressMap, setProgressMap] = useState<Record<string, ProblemProgress>>(() => readProgressMap());
  const [result, setResult] = useState<JudgeResult | null>(null);
  const [running, setRunning] = useState(false);
  const [lastMode, setLastMode] = useState<JudgeMode>('sample');
  const statementHtml = useMemo(
    () => (problem ? DOMPurify.sanitize(problem.statementHtml) : ''),
    [problem?.id],
  );
  const summaryHtml = useMemo(
    () => (problem ? DOMPurify.sanitize(problem.summaryHtml) : ''),
    [problem?.id],
  );

  useEffect(() => {
    setTab('description');
    setResult(null);
    setRunning(false);
  }, [problem?.id]);

  if (!problem) {
    return <Navigate to="/" replace />;
  }

  const currentProblem = problem;
  const currentCode = codeMap[currentProblem.id] ?? currentProblem.cppJudge.cppTemplate;
  const progress = progressMap[currentProblem.id];

  function persistCode(nextCode: string) {
    const nextMap = {
      ...codeMap,
      [currentProblem.id]: nextCode,
    };

    setCodeMap(nextMap);
    saveCodeMap(nextMap);
  }

  function persistProgress(nextMap: Record<string, ProblemProgress>) {
    setProgressMap(nextMap);
    saveProgressMap(nextMap);
  }

  async function runJudge(mode: JudgeMode) {
    setRunning(true);
    setLastMode(mode);
    const nextResult = await evaluateSubmission({
      problemId: currentProblem.id,
      code: currentCode,
      mode,
    });

    setResult(nextResult);
    setRunning(false);

    if (mode === 'submit') {
      const existing = progressMap[currentProblem.id];
      persistProgress({
        ...progressMap,
        [currentProblem.id]: {
          attempts: (existing?.attempts ?? 0) + 1,
          solved: (existing?.solved ?? false) || nextResult.ok,
          lastStatus: progressFromVerdict(nextResult),
          lastRunAt: new Date().toISOString(),
          elapsedMs: nextResult.elapsedMs,
        },
      });
    }
  }

  return (
    <div className="solve-page">
      <header className="solve-topbar">
        <div className="solve-topbar__left">
          <Link to="/" className="back-link">
            &lt; Problem Catalog
          </Link>
          <div>
            <span className="problem-mini-id">Problem {currentProblem.id}</span>
            <h1>{currentProblem.title}</h1>
          </div>
        </div>

        <div className="solve-topbar__meta">
          <span className={clsx('difficulty-badge', difficultyClass(currentProblem.difficulty))}>{currentProblem.difficulty}</span>
          <span className="meta-chip">{currentProblem.timeLimit}</span>
          <span className="meta-chip">{currentProblem.memoryLimit}</span>
          <a href={currentProblem.sourceUrl} target="_blank" rel="noreferrer" className="meta-link">
            Original CSES
          </a>
        </div>
      </header>

      <main className="solve-layout">
        <section className="statement-panel">
          <div className="statement-panel__summary" dangerouslySetInnerHTML={{ __html: summaryHtml }} />

          <div className="statement-tabs">
            {tabs.map((entry) => (
              <button
                key={entry.key}
                type="button"
                className={clsx('statement-tab', tab === entry.key && 'statement-tab--active')}
                onClick={() => setTab(entry.key)}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="statement-scroll">
            {tab === 'description' && <div className="prose prose--solve" dangerouslySetInnerHTML={{ __html: statementHtml }} />}

            {tab === 'examples' && (
              <div className="content-stack">
                {currentProblem.example && (
                  <div className="content-card">
                    <span>Official Sample Input</span>
                    <pre>{currentProblem.example.input}</pre>
                    <span>Official Sample Output</span>
                    <pre>{currentProblem.example.output}</pre>
                    {currentProblem.example.note && <p>{currentProblem.example.note}</p>}
                  </div>
                )}
              </div>
            )}

            {tab === 'hints' && (
              <div className="content-stack">
                {currentProblem.hints.map((hint) => (
                  <div key={hint} className="content-card">
                    {hint}
                  </div>
                ))}
              </div>
            )}

            {tab === 'topics' && (
              <div className="content-stack">
                <div className="topic-row">
                  {currentProblem.topics.map((topic) => (
                    <span key={topic} className="topic-pill">
                      {topic}
                    </span>
                  ))}
                </div>
                <div className="content-card">
                  <strong>Starter template</strong>
                  <p>The editor starts with a full C++17 program. Modify any part of it before submitting.</p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="workspace-panel">
          <div className="workspace-panel__toolbar">
            <div>
              <span className="eyebrow">C++17 editor</span>
              <h2>Write the full program</h2>
            </div>

            <div className="workspace-actions">
              <button
                type="button"
                className="workspace-button workspace-button--ghost"
                onClick={() => persistCode(currentProblem.cppJudge.cppTemplate)}
                disabled={running}
              >
                Reset Template
              </button>
              <button
                type="button"
                className="workspace-button workspace-button--secondary"
                onClick={() => void runJudge('sample')}
                disabled={running}
              >
                Run Sample
              </button>
              <button
                type="button"
                className="workspace-button workspace-button--primary"
                onClick={() => void runJudge('submit')}
                disabled={running}
              >
                Submit
              </button>
            </div>
          </div>

          <div className="workspace-meta">
            <span>Mode: full stdin/stdout judge</span>
            <span>Compiler: MinGW g++17</span>
            {progress && <span>Attempts: {progress.attempts}</span>}
            {progress && <span>Last verdict: {progress.lastStatus}</span>}
            {!progress && <span>No submissions yet</span>}
          </div>

          <div className="editor-shell">
            <Editor
              path={`${currentProblem.slug}.cpp`}
              language="cpp"
              theme="arena-cpp"
              value={currentCode}
              onChange={(value) => persistCode(value ?? '')}
              beforeMount={(monaco) => {
                monaco.editor.defineTheme('arena-cpp', {
                  base: 'vs-dark',
                  inherit: true,
                  rules: [
                    { token: 'keyword', foreground: 'c7e26d' },
                    { token: 'string', foreground: 'e8b87a' },
                    { token: 'number', foreground: '7ccfd0' },
                    { token: 'comment', foreground: '6f8790' },
                    { token: 'type.identifier', foreground: '9fc4ff' },
                  ],
                  colors: {
                    'editor.background': '#101215',
                    'editor.foreground': '#e7ecef',
                    'editorLineNumber.foreground': '#46525c',
                    'editorLineNumber.activeForeground': '#cdd5da',
                    'editorCursor.foreground': '#e8b87a',
                    'editor.selectionBackground': '#23303c',
                    'editor.inactiveSelectionBackground': '#1a242d',
                  },
                });
              }}
              options={{
                automaticLayout: true,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 13,
                lineHeight: 20,
                minimap: { enabled: false },
                padding: { top: 14, bottom: 14 },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                tabSize: 4,
              }}
            />
          </div>

          <div className="results-panel">
            <div className="results-panel__head">
              <div>
                <span className="eyebrow">Verdict</span>
                <h2>{running ? 'Running...' : result?.verdict ?? 'Ready'}</h2>
              </div>
              <span className={clsx('result-chip', resultClass(result, running))}>
                {running ? 'Running' : lastMode === 'sample' ? 'Sample Mode' : 'Submit Mode'}
              </span>
            </div>

            <ResultPanel result={result} running={running} />
          </div>
        </section>
      </main>
    </div>
  );
}

export default SolvePage;
