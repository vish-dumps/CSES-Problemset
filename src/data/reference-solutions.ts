import type { ValidationContext, ValidationResult } from '../types';

export const MOD = 1_000_000_007;

export type Rng = () => number;

export function createRng(seed: number): Rng {
  let state = seed >>> 0;

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

export function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function shuffle<T>(rng: Rng, values: T[]): T[] {
  const copy = [...values];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = randInt(rng, 0, index);
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

export function pickDistinctNumbers(rng: Rng, count: number, min: number, max: number): number[] {
  const values = new Set<number>();

  while (values.size < count) {
    values.add(randInt(rng, min, max));
  }

  return [...values];
}

export function createRandomString(rng: Rng, length: number, alphabet: string): string {
  let result = '';

  for (let index = 0; index < length; index += 1) {
    result += alphabet[randInt(rng, 0, alphabet.length - 1)];
  }

  return result;
}

export function createRandomGrid(rng: Rng, size: number, fillProbability = 0.72): string[] {
  const rows: string[] = [];

  for (let row = 0; row < size; row += 1) {
    let current = '';

    for (let col = 0; col < size; col += 1) {
      current += rng() < fillProbability ? '.' : '*';
    }

    rows.push(current);
  }

  return rows;
}

export function createRandomLetterGrid(rng: Rng, size: number): string[] {
  const rows: string[] = [];

  for (let row = 0; row < size; row += 1) {
    rows.push(createRandomString(rng, size, 'ABCDE'));
  }

  return rows;
}

function lowerBound(values: number[], target: number): number {
  let left = 0;
  let right = values.length;

  while (left < right) {
    const mid = Math.floor((left + right) / 2);

    if (values[mid] < target) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }

  return left;
}

function upperBound(values: number[], target: number): number {
  let left = 0;
  let right = values.length;

  while (left < right) {
    const mid = Math.floor((left + right) / 2);

    if (values[mid] <= target) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }

  return left;
}

function isSubsequence(sequence: number[], source: number[]): boolean {
  let pointer = 0;

  for (const value of source) {
    if (pointer < sequence.length && sequence[pointer] === value) {
      pointer += 1;
    }
  }

  return pointer === sequence.length;
}

export function validateLcs(received: unknown, context: ValidationContext): ValidationResult {
  if (!Array.isArray(received)) {
    return { ok: false, reason: 'Return the subsequence as an array of integers.' };
  }

  if (!received.every((value) => Number.isInteger(value))) {
    return { ok: false, reason: 'The returned subsequence must contain only integers.' };
  }

  const expected = context.expected as number[];
  const [first, second] = context.args as [number[], number[]];

  if (received.length !== expected.length) {
    return { ok: false, reason: `Expected a longest common subsequence of length ${expected.length}.` };
  }

  if (!isSubsequence(received, first) || !isSubsequence(received, second)) {
    return { ok: false, reason: 'The returned sequence is not a common subsequence of both arrays.' };
  }

  return { ok: true };
}

export function solveDiceCombinations(n: number): number {
  const dp = Array<number>(n + 1).fill(0);
  dp[0] = 1;

  for (let sum = 1; sum <= n; sum += 1) {
    for (let face = 1; face <= 6; face += 1) {
      if (sum - face >= 0) {
        dp[sum] = (dp[sum] + dp[sum - face]) % MOD;
      }
    }
  }

  return dp[n];
}

export function solveMinCoins(coins: number[], target: number): number {
  const dp = Array<number>(target + 1).fill(Number.POSITIVE_INFINITY);
  dp[0] = 0;

  for (let sum = 1; sum <= target; sum += 1) {
    for (const coin of coins) {
      if (sum >= coin) {
        dp[sum] = Math.min(dp[sum], dp[sum - coin] + 1);
      }
    }
  }

  return Number.isFinite(dp[target]) ? dp[target] : -1;
}

export function solveCoinCombinationsOrdered(coins: number[], target: number): number {
  const dp = Array<number>(target + 1).fill(0);
  dp[0] = 1;

  for (let sum = 1; sum <= target; sum += 1) {
    for (const coin of coins) {
      if (sum >= coin) {
        dp[sum] = (dp[sum] + dp[sum - coin]) % MOD;
      }
    }
  }

  return dp[target];
}

export function solveCoinCombinationsUnordered(coins: number[], target: number): number {
  const dp = Array<number>(target + 1).fill(0);
  dp[0] = 1;

  for (const coin of coins) {
    for (let sum = coin; sum <= target; sum += 1) {
      dp[sum] = (dp[sum] + dp[sum - coin]) % MOD;
    }
  }

  return dp[target];
}

export function solveRemovingDigits(n: number): number {
  const dp = Array<number>(n + 1).fill(Number.POSITIVE_INFINITY);
  dp[0] = 0;

  for (let value = 1; value <= n; value += 1) {
    for (const digit of String(value)) {
      if (digit !== '0') {
        dp[value] = Math.min(dp[value], dp[value - Number(digit)] + 1);
      }
    }
  }

  return dp[n];
}

export function solveGridPaths(grid: string[]): number {
  const size = grid.length;
  const dp = Array<number>(size).fill(0);

  if (grid[0][0] === '*') {
    return 0;
  }

  dp[0] = 1;

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (grid[row][col] === '*') {
        dp[col] = 0;
        continue;
      }

      if (col > 0) {
        dp[col] = (dp[col] + dp[col - 1]) % MOD;
      }
    }
  }

  return dp[size - 1];
}

export function solveBookShop(prices: number[], pages: number[], budget: number): number {
  const dp = Array<number>(budget + 1).fill(0);

  for (let index = 0; index < prices.length; index += 1) {
    const price = prices[index];
    const pageCount = pages[index];

    for (let money = budget; money >= price; money -= 1) {
      dp[money] = Math.max(dp[money], dp[money - price] + pageCount);
    }
  }

  return dp[budget];
}

export function solveArrayDescription(values: number[], maxValue: number): number {
  let previous = Array<number>(maxValue + 2).fill(0);

  if (values[0] === 0) {
    for (let value = 1; value <= maxValue; value += 1) {
      previous[value] = 1;
    }
  } else {
    previous[values[0]] = 1;
  }

  for (let index = 1; index < values.length; index += 1) {
    const current = Array<number>(maxValue + 2).fill(0);

    for (let value = 1; value <= maxValue; value += 1) {
      if (values[index] !== 0 && values[index] !== value) {
        continue;
      }

      current[value] =
        ((previous[value - 1] + previous[value]) % MOD + previous[value + 1]) % MOD;
    }

    previous = current;
  }

  return previous.reduce((sum, value) => (sum + value) % MOD, 0);
}

export function solveCountingTowers(height: number): number {
  let same = 1;
  let split = 1;

  for (let level = 2; level <= height; level += 1) {
    const nextSame = (4 * same + split) % MOD;
    const nextSplit = (same + 2 * split) % MOD;
    same = nextSame;
    split = nextSplit;
  }

  return (same + split) % MOD;
}

export function solveEditDistance(first: string, second: string): number {
  const rows = first.length;
  const cols = second.length;
  const dp = Array.from({ length: rows + 1 }, () => Array<number>(cols + 1).fill(0));

  for (let row = 0; row <= rows; row += 1) {
    dp[row][0] = row;
  }

  for (let col = 0; col <= cols; col += 1) {
    dp[0][col] = col;
  }

  for (let row = 1; row <= rows; row += 1) {
    for (let col = 1; col <= cols; col += 1) {
      const replaceCost = first[row - 1] === second[col - 1] ? 0 : 1;
      dp[row][col] = Math.min(
        dp[row - 1][col] + 1,
        dp[row][col - 1] + 1,
        dp[row - 1][col - 1] + replaceCost,
      );
    }
  }

  return dp[rows][cols];
}

export function solveLongestCommonSubsequence(first: number[], second: number[]): number[] {
  const rows = first.length;
  const cols = second.length;
  const dp = Array.from({ length: rows + 1 }, () => Array<number>(cols + 1).fill(0));

  for (let row = 1; row <= rows; row += 1) {
    for (let col = 1; col <= cols; col += 1) {
      if (first[row - 1] === second[col - 1]) {
        dp[row][col] = dp[row - 1][col - 1] + 1;
      } else {
        dp[row][col] = Math.max(dp[row - 1][col], dp[row][col - 1]);
      }
    }
  }

  const sequence: number[] = [];
  let row = rows;
  let col = cols;

  while (row > 0 && col > 0) {
    if (first[row - 1] === second[col - 1]) {
      sequence.push(first[row - 1]);
      row -= 1;
      col -= 1;
    } else if (dp[row - 1][col] >= dp[row][col - 1]) {
      row -= 1;
    } else {
      col -= 1;
    }
  }

  return sequence.reverse();
}

export function solveRectangleCutting(height: number, width: number): number {
  const dp = Array.from({ length: height + 1 }, () => Array<number>(width + 1).fill(0));

  for (let row = 1; row <= height; row += 1) {
    for (let col = 1; col <= width; col += 1) {
      if (row === col) {
        dp[row][col] = 0;
        continue;
      }

      let best = Number.POSITIVE_INFINITY;

      for (let cut = 1; cut < row; cut += 1) {
        best = Math.min(best, dp[cut][col] + dp[row - cut][col] + 1);
      }

      for (let cut = 1; cut < col; cut += 1) {
        best = Math.min(best, dp[row][cut] + dp[row][col - cut] + 1);
      }

      dp[row][col] = best;
    }
  }

  return dp[height][width];
}

export function solveMinimalGridPath(grid: string[]): string {
  const size = grid.length;

  if (size === 1) {
    return grid[0][0];
  }

  let frontier = new Set<number>([0]);
  let answer = grid[0][0];

  for (let step = 0; step < 2 * size - 2; step += 1) {
    let best = '{';
    const next = new Set<number>();

    for (const encoded of frontier) {
      const row = Math.floor(encoded / size);
      const col = encoded % size;
      const neighbors: Array<[number, number]> = [];

      if (row + 1 < size) {
        neighbors.push([row + 1, col]);
      }

      if (col + 1 < size) {
        neighbors.push([row, col + 1]);
      }

      for (const [nextRow, nextCol] of neighbors) {
        const char = grid[nextRow][nextCol];
        const nextEncoded = nextRow * size + nextCol;

        if (char < best) {
          best = char;
          next.clear();
          next.add(nextEncoded);
        } else if (char === best) {
          next.add(nextEncoded);
        }
      }
    }

    frontier = next;
    answer += best;
  }

  return answer;
}

export function solveMoneySums(coins: number[]): number[] {
  const total = coins.reduce((sum, coin) => sum + coin, 0);
  const reachable = Array<boolean>(total + 1).fill(false);
  reachable[0] = true;

  for (const coin of coins) {
    for (let sum = total - coin; sum >= 0; sum -= 1) {
      if (reachable[sum]) {
        reachable[sum + coin] = true;
      }
    }
  }

  const answer: number[] = [];

  for (let sum = 1; sum <= total; sum += 1) {
    if (reachable[sum]) {
      answer.push(sum);
    }
  }

  return answer;
}

export function solveRemovalGame(values: number[]): number {
  const size = values.length;
  const dp = Array.from({ length: size }, () => Array<number>(size).fill(0));

  for (let index = 0; index < size; index += 1) {
    dp[index][index] = values[index];
  }

  for (let length = 2; length <= size; length += 1) {
    for (let left = 0; left + length - 1 < size; left += 1) {
      const right = left + length - 1;
      dp[left][right] = Math.max(
        values[left] - dp[left + 1][right],
        values[right] - dp[left][right - 1],
      );
    }
  }

  const total = values.reduce((sum, value) => sum + value, 0);
  return (total + dp[0][size - 1]) / 2;
}

export function solveTwoSetsTwo(n: number): number {
  const total = (n * (n + 1)) / 2;

  if (total % 2 !== 0) {
    return 0;
  }

  const target = total / 2;
  const dp = Array<number>(target + 1).fill(0);
  dp[0] = 1;

  for (let value = 1; value < n; value += 1) {
    for (let sum = target; sum >= value; sum -= 1) {
      dp[sum] = (dp[sum] + dp[sum - value]) % MOD;
    }
  }

  return dp[target];
}

export function solveMountainRange(heights: number[]): number {
  const size = heights.length;
  const edges = Array.from({ length: size }, () => [] as number[]);
  let stack: number[] = [];

  for (let index = 0; index < size; index += 1) {
    while (stack.length > 0 && heights[stack[stack.length - 1]] < heights[index]) {
      edges[index].push(stack.pop() as number);
    }

    stack.push(index);
  }

  stack = [];

  for (let index = size - 1; index >= 0; index -= 1) {
    while (stack.length > 0 && heights[stack[stack.length - 1]] < heights[index]) {
      edges[index].push(stack.pop() as number);
    }

    stack.push(index);
  }

  const order = Array.from({ length: size }, (_, index) => index).sort(
    (left, right) => heights[left] - heights[right],
  );
  const best = Array<number>(size).fill(1);
  let answer = 1;

  for (const index of order) {
    for (const next of edges[index]) {
      best[index] = Math.max(best[index], best[next] + 1);
    }

    answer = Math.max(answer, best[index]);
  }

  return answer;
}

export function solveIncreasingSubsequence(values: number[]): number {
  const tails: number[] = [];

  for (const value of values) {
    const index = lowerBound(tails, value);

    if (index === tails.length) {
      tails.push(value);
    } else {
      tails[index] = value;
    }
  }

  return tails.length;
}

export function solveProjects(projects: Array<[number, number, number]>): number {
  const sorted = [...projects].sort((left, right) => left[1] - right[1]);
  const ends = sorted.map((project) => project[1]);
  const dp = Array<number>(sorted.length + 1).fill(0);

  for (let index = 1; index <= sorted.length; index += 1) {
    const [start, _end, reward] = sorted[index - 1];
    const previousIndex = lowerBound(ends, start) - 1;
    const take = reward + dp[previousIndex + 1];
    dp[index] = Math.max(dp[index - 1], take);
  }

  return dp[sorted.length];
}

export function solveElevatorRides(weights: number[], capacity: number): number {
  const size = weights.length;
  const stateCount = 1 << size;
  const dp = Array.from({ length: stateCount }, () => [size + 1, 0] as [number, number]);
  dp[0] = [1, 0];

  for (let mask = 1; mask < stateCount; mask += 1) {
    for (let bit = 0; bit < size; bit += 1) {
      if ((mask & (1 << bit)) === 0) {
        continue;
      }

      const previousMask = mask ^ (1 << bit);
      const [rides, lastWeight] = dp[previousMask];
      let candidate: [number, number];

      if (lastWeight + weights[bit] <= capacity) {
        candidate = [rides, lastWeight + weights[bit]];
      } else {
        candidate = [rides + 1, weights[bit]];
      }

      const [bestRides, bestWeight] = dp[mask];

      if (
        candidate[0] < bestRides ||
        (candidate[0] === bestRides && candidate[1] < bestWeight)
      ) {
        dp[mask] = candidate;
      }
    }
  }

  return dp[stateCount - 1][0];
}

export function solveCountingTilings(rows: number, cols: number): number {
  if (rows > cols) {
    return solveCountingTilings(cols, rows);
  }

  const maskLimit = 1 << rows;
  let dp = Array<number>(maskLimit).fill(0);
  dp[0] = 1;

  for (let col = 0; col < cols; col += 1) {
    const next = Array<number>(maskLimit).fill(0);

    const fillColumn = (row: number, currentMask: number, nextMask: number, ways: number) => {
      if (row === rows) {
        next[nextMask] = (next[nextMask] + ways) % MOD;
        return;
      }

      if ((currentMask & (1 << row)) !== 0) {
        fillColumn(row + 1, currentMask, nextMask, ways);
        return;
      }

      fillColumn(row + 1, currentMask, nextMask | (1 << row), ways);

      if (row + 1 < rows && (currentMask & (1 << (row + 1))) === 0) {
        fillColumn(row + 2, currentMask, nextMask, ways);
      }
    };

    for (let mask = 0; mask < maskLimit; mask += 1) {
      if (dp[mask] !== 0) {
        fillColumn(0, mask, 0, dp[mask]);
      }
    }

    dp = next;
  }

  return dp[0];
}

function countWithoutAdjacentRepeats(limit: number): number {
  if (limit < 0) {
    return 0;
  }

  const digits = String(Math.floor(limit));
  const memo = new Map<string, number>();

  const dfs = (index: number, previousDigit: number, tight: boolean, started: boolean): number => {
    if (index === digits.length) {
      return 1;
    }

    const key = tight ? '' : `${index}|${previousDigit}|${started ? 1 : 0}`;

    if (!tight && memo.has(key)) {
      return memo.get(key) as number;
    }

    const upper = tight ? Number(digits[index]) : 9;
    let total = 0;

    for (let digit = 0; digit <= upper; digit += 1) {
      const nextStarted = started || digit !== 0;

      if (started && digit === previousDigit) {
        continue;
      }

      total += dfs(
        index + 1,
        nextStarted ? digit : -1,
        tight && digit === upper,
        nextStarted,
      );
    }

    if (!tight) {
      memo.set(key, total);
    }

    return total;
  };

  return dfs(0, -1, true, false);
}

export function solveCountingNumbers(lower: number, upper: number): number {
  return countWithoutAdjacentRepeats(upper) - countWithoutAdjacentRepeats(lower - 1);
}

class FenwickTree {
  private readonly values: number[];

  constructor(size: number) {
    this.values = Array<number>(size + 2).fill(0);
  }

  update(index: number, delta: number) {
    for (let pointer = index; pointer < this.values.length; pointer += pointer & -pointer) {
      this.values[pointer] = (this.values[pointer] + delta) % MOD;
    }
  }

  query(index: number): number {
    let sum = 0;

    for (let pointer = index; pointer > 0; pointer -= pointer & -pointer) {
      sum = (sum + this.values[pointer]) % MOD;
    }

    return sum;
  }
}

export function solveIncreasingSubsequenceTwo(values: number[]): number {
  const compressed = [...new Set(values)].sort((left, right) => left - right);
  const fenwick = new FenwickTree(compressed.length + 2);

  for (const value of values) {
    const index = lowerBound(compressed, value) + 1;
    const count = (fenwick.query(index - 1) + 1) % MOD;
    fenwick.update(index, count);
  }

  return fenwick.query(compressed.length + 1);
}

export function createProjects(rng: Rng, count: number): Array<[number, number, number]> {
  const projects: Array<[number, number, number]> = [];

  for (let index = 0; index < count; index += 1) {
    const start = randInt(rng, 1, 60);
    const end = start + randInt(rng, 1, 12);
    const reward = randInt(rng, 2, 40);
    projects.push([start, end, reward]);
  }

  return projects;
}

export function createIntegerArray(rng: Rng, length: number, min: number, max: number): number[] {
  return Array.from({ length }, () => randInt(rng, min, max));
}

export function createDistinctIntegerArray(rng: Rng, length: number, min: number, max: number): number[] {
  return pickDistinctNumbers(rng, length, min, max);
}

export function sortAscending(values: number[]): number[] {
  return [...values].sort((left, right) => left - right);
}

export function insertRandomZeroes(rng: Rng, values: number[], zeroProbability = 0.35): number[] {
  return values.map((value) => (rng() < zeroProbability ? 0 : value));
}

export function generateMountainHeights(rng: Rng, length: number): number[] {
  return Array.from({ length }, () => randInt(rng, 1, 100));
}

export function generateArrayDescription(rng: Rng, length: number, maxValue: number): number[] {
  const base = createIntegerArray(rng, length, 1, maxValue);
  return insertRandomZeroes(rng, base);
}

export function generateTrapGrid(rng: Rng, size: number): string[] {
  const grid = createRandomGrid(rng, size);
  grid[0] = `.${grid[0].slice(1)}`;
  grid[size - 1] = `${grid[size - 1].slice(0, size - 1)}.`;
  return grid;
}

export function generateLcsArrays(rng: Rng, firstLength: number, secondLength: number): [number[], number[]] {
  return [
    createIntegerArray(rng, firstLength, 1, 12),
    createIntegerArray(rng, secondLength, 1, 12),
  ];
}

export function generateCoinSet(rng: Rng, count: number, min: number, max: number): number[] {
  return shuffle(rng, sortAscending(pickDistinctNumbers(rng, count, min, max)));
}

export function generateBookShopData(rng: Rng, count: number): [number[], number[]] {
  return [
    createIntegerArray(rng, count, 1, 18),
    createIntegerArray(rng, count, 2, 30),
  ];
}

export function generateStringsForEditDistance(rng: Rng, firstLength: number, secondLength: number): [string, string] {
  return [
    createRandomString(rng, firstLength, 'ABCDE'),
    createRandomString(rng, secondLength, 'ABCDE'),
  ];
}

export function generateMoneySumsCoins(rng: Rng, count: number): number[] {
  return createIntegerArray(rng, count, 1, 20);
}

export function generateElevatorWeights(rng: Rng, count: number, capacity: number): number[] {
  return createIntegerArray(rng, count, 1, capacity);
}

export function generateCountingNumbersRange(rng: Rng): [number, number] {
  const lower = randInt(rng, 0, 200_000);
  const upper = lower + randInt(rng, 0, 400_000);
  return [lower, upper];
}

export function countVisibleProjects(ends: number[], start: number): number {
  return upperBound(ends, start - 1);
}
