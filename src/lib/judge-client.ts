import type { JudgeRequest, JudgeResult } from '../types';

export async function evaluateSubmission(request: JudgeRequest): Promise<JudgeResult> {
  try {
    const response = await fetch('/api/judge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      return {
        ok: false,
        verdict: 'Judge Error',
        passed: 0,
        total: 0,
        elapsedMs: 0,
        message: `Judge request failed with status ${response.status}.`,
      };
    }

    return (await response.json()) as JudgeResult;
  } catch (error) {
    return {
      ok: false,
      verdict: 'Judge Error',
      passed: 0,
      total: 0,
      elapsedMs: 0,
      message: error instanceof Error ? error.message : String(error),
    };
  }
}
