import type { CppJudgeConfig, CppValidationContext, ProblemDefinition, ValidationResult } from '../types';

function withTrailingNewline(value: string) {
  return value.endsWith('\n') ? value : `${value}\n`;
}

function line(...parts: Array<string | number>) {
  return parts.join(' ');
}

function tokenize(output: string) {
  const trimmed = output.trim();
  return trimmed.length === 0 ? [] : trimmed.split(/\s+/);
}

function isSubsequence(sequence: number[], source: number[]) {
  let pointer = 0;

  for (const value of source) {
    if (pointer < sequence.length && sequence[pointer] === value) {
      pointer += 1;
    }
  }

  return pointer === sequence.length;
}

function validateMoneySums(stdout: string, context: CppValidationContext): ValidationResult {
  const tokens = tokenize(stdout);
  const expected = context.expected as number[];

  if (tokens.length === 0) {
    return { ok: false, reason: 'No output was produced.' };
  }

  const count = Number(tokens[0]);
  const values = tokens.slice(1).map(Number);

  if (!Number.isInteger(count)) {
    return { ok: false, reason: 'The first token must be the number of reachable sums.' };
  }

  if (count !== expected.length) {
    return { ok: false, reason: `Expected ${expected.length} reachable sums, but got ${count}.` };
  }

  if (values.length !== expected.length) {
    return { ok: false, reason: 'The printed list length does not match the reported count.' };
  }

  for (let index = 0; index < expected.length; index += 1) {
    if (values[index] !== expected[index]) {
      return { ok: false, reason: 'The reachable sums list is incorrect.' };
    }
  }

  return { ok: true };
}

function validateLcsStdout(stdout: string, context: CppValidationContext): ValidationResult {
  const tokens = tokenize(stdout);
  const expected = context.expected as number[];
  const [first, second] = context.args as [number[], number[]];

  if (tokens.length === 0) {
    return { ok: false, reason: 'No output was produced.' };
  }

  const declaredLength = Number(tokens[0]);
  const sequence = tokens.slice(1).map(Number);

  if (!Number.isInteger(declaredLength)) {
    return { ok: false, reason: 'The first output value must be the subsequence length.' };
  }

  if (declaredLength !== expected.length) {
    return { ok: false, reason: `Expected an LCS of length ${expected.length}.` };
  }

  if (sequence.length !== declaredLength) {
    return { ok: false, reason: 'The printed subsequence length does not match the declared length.' };
  }

  if (!sequence.every(Number.isFinite)) {
    return { ok: false, reason: 'The printed subsequence must contain integers only.' };
  }

  if (!isSubsequence(sequence, first) || !isSubsequence(sequence, second)) {
    return { ok: false, reason: 'The printed sequence is not a common subsequence of both arrays.' };
  }

  return { ok: true };
}

function createCppTemplate(title: string, multiTest = false) {
  return [
    '#include <bits/stdc++.h>',
    'using namespace std;',
    '',
    '// Typedefs',
    'typedef long long ll;',
    'typedef vector<int> vi;',
    'typedef vector<ll> vll;',
    'typedef pair<int,int> pii;',
    'typedef pair<ll,ll> pll;',
    '',
    '// Macros',
    '#define fastio ios::sync_with_stdio(false); cin.tie(nullptr);',
    '#define pb push_back',
    '#define all(x) x.begin(), x.end()',
    '',
    `// Problem: ${title}`,
    '// Read from standard input and print the exact answer to standard output.',
    '',
    'void solve() {',
    '    ',
    '}',
    '',
    'int main() {',
    '    fastio',
    multiTest ? '' : '',
    multiTest
      ? [
          '',
          '    int t;',
          '    cin >> t;',
          '    while (t--) {',
          '        solve();',
          '    }',
        ].join('\n')
      : [
          '',
          '    solve();',
        ].join('\n'),
    '',
    '    return 0;',
    '}',
    '',
  ].join('\n');
}

const scalarInput = (value: number) => withTrailingNewline(String(value));
const pairInput = (first: number, second: number) => withTrailingNewline(line(first, second));
const arrayInput = (values: number[]) => withTrailingNewline([String(values.length), values.join(' ')].join('\n'));
const scalarOutput = (value: unknown) => String(value);
const stringOutput = (value: unknown) => String(value);

function tokensOutput(values: number[]) {
  return values.join(' ');
}

function gridInput(rows: string[]) {
  return withTrailingNewline([String(rows.length), ...rows].join('\n'));
}

function listWithCountOutput(values: number[]) {
  return `${values.length}\n${tokensOutput(values)}`;
}

const cppJudgeConfigs: Record<string, Omit<CppJudgeConfig, 'cppTemplate'>> = {
  '1633': {
    inputFromArgs: ([n]) => scalarInput(n as number),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1634': {
    inputFromArgs: ([coins, target]) =>
      withTrailingNewline([line((coins as number[]).length, target as number), (coins as number[]).join(' ')].join('\n')),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1635': {
    inputFromArgs: ([coins, target]) =>
      withTrailingNewline([line((coins as number[]).length, target as number), (coins as number[]).join(' ')].join('\n')),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1636': {
    inputFromArgs: ([coins, target]) =>
      withTrailingNewline([line((coins as number[]).length, target as number), (coins as number[]).join(' ')].join('\n')),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1637': {
    inputFromArgs: ([n]) => scalarInput(n as number),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1638': {
    inputFromArgs: ([rows]) => gridInput(rows as string[]),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1158': {
    inputFromArgs: ([prices, pages, budget]) =>
      withTrailingNewline([
        line((prices as number[]).length, budget as number),
        (prices as number[]).join(' '),
        (pages as number[]).join(' '),
      ].join('\n')),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1746': {
    inputFromArgs: ([values, maxValue]) =>
      withTrailingNewline([line((values as number[]).length, maxValue as number), (values as number[]).join(' ')].join('\n')),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '2413': {
    inputFromArgs: ([height]) => withTrailingNewline(`1\n${height}`),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1639': {
    inputFromArgs: ([first, second]) => withTrailingNewline(`${first as string}\n${second as string}`),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '3403': {
    inputFromArgs: ([first, second]) =>
      withTrailingNewline([
        line((first as number[]).length, (second as number[]).length),
        (first as number[]).join(' '),
        (second as number[]).join(' '),
      ].join('\n')),
    outputFromExpected: (expected) => `${(expected as number[]).length}\n${tokensOutput(expected as number[])}`,
    validateStdout: validateLcsStdout,
  },
  '1744': {
    inputFromArgs: ([height, width]) => pairInput(height as number, width as number),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '3359': {
    inputFromArgs: ([rows]) => gridInput(rows as string[]),
    outputFromExpected: (expected) => stringOutput(expected),
  },
  '1745': {
    inputFromArgs: ([coins]) => arrayInput(coins as number[]),
    outputFromExpected: (expected) => listWithCountOutput(expected as number[]),
    validateStdout: validateMoneySums,
  },
  '1097': {
    inputFromArgs: ([values]) => arrayInput(values as number[]),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1093': {
    inputFromArgs: ([n]) => scalarInput(n as number),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '3314': {
    inputFromArgs: ([heights]) => arrayInput(heights as number[]),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1145': {
    inputFromArgs: ([values]) => arrayInput(values as number[]),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1140': {
    inputFromArgs: ([projects]) =>
      withTrailingNewline([
        String((projects as Array<[number, number, number]>).length),
        ...(projects as Array<[number, number, number]>).map(([start, end, reward]) => line(start, end, reward)),
      ].join('\n')),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1653': {
    inputFromArgs: ([weights, capacity]) =>
      withTrailingNewline([line((weights as number[]).length, capacity as number), (weights as number[]).join(' ')].join('\n')),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '2181': {
    inputFromArgs: ([rows, cols]) => pairInput(rows as number, cols as number),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '2220': {
    inputFromArgs: ([lower, upper]) => pairInput(lower as number, upper as number),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
  '1748': {
    inputFromArgs: ([values]) => arrayInput(values as number[]),
    outputFromExpected: (expected) => scalarOutput(expected),
  },
};

export function getCppJudgeConfig(problem: Pick<ProblemDefinition, 'id' | 'title'>): CppJudgeConfig {
  const base = cppJudgeConfigs[problem.id];

  if (!base) {
    throw new Error(`Missing C++ judge config for ${problem.id}.`);
  }

  return {
    ...base,
    cppTemplate: createCppTemplate(problem.title, problem.id === '2413'),
  };
}
