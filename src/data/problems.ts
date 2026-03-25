import generatedTasks from './generated/cses-dp-statements.json';
import { getCppJudgeConfig } from './cpp-judge';
import {
  createIntegerArray,
  createProjects,
  createRandomLetterGrid,
  createRng,
  generateArrayDescription,
  generateBookShopData,
  generateCoinSet,
  generateCountingNumbersRange,
  generateElevatorWeights,
  generateLcsArrays,
  generateMoneySumsCoins,
  generateMountainHeights,
  generateStringsForEditDistance,
  generateTrapGrid,
  randInt,
  solveArrayDescription,
  solveBookShop,
  solveCoinCombinationsOrdered,
  solveCoinCombinationsUnordered,
  solveCountingNumbers,
  solveCountingTilings,
  solveCountingTowers,
  solveDiceCombinations,
  solveEditDistance,
  solveElevatorRides,
  solveGridPaths,
  solveIncreasingSubsequence,
  solveIncreasingSubsequenceTwo,
  solveLongestCommonSubsequence,
  solveMinCoins,
  solveMinimalGridPath,
  solveMoneySums,
  solveMountainRange,
  solveProjects,
  solveRectangleCutting,
  solveRemovalGame,
  solveRemovingDigits,
  solveTwoSetsTwo,
  validateLcs,
} from './reference-solutions';
import type { GeneratedTask, ManualProblemConfig, ProblemDefinition, SubmissionCase } from '../types';

function slugify(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function sample(label: string, args: unknown[], expected: unknown, note?: string): SubmissionCase {
  return {
    label,
    args,
    expected,
    note,
    visibility: 'sample',
  };
}

function hidden(label: string, args: unknown[], note?: string): SubmissionCase {
  return {
    label,
    args,
    note,
    visibility: 'hidden',
  };
}

function starter(returnLine: string, prelude = ''): string {
  return [prelude, '// Write your solution here.', returnLine].filter(Boolean).join('\n\n');
}

const numberStarter = starter('return 0;');
const numberWithModStarter = starter('return 0;', 'const MOD = 1_000_000_007;');
const arrayStarter = starter('return [];');
const stringStarter = starter("return '';");

type ManualProblemBase = Omit<ManualProblemConfig, 'cppJudge'>;

const manualConfigs: Record<string, ManualProblemBase> = {
  '1633': {
    id: '1633',
    difficulty: 'Starter',
    topics: ['1D DP', 'Modulo arithmetic', 'Ordered compositions'],
    hints: [
      'Let dp[sum] store the number of ordered ways to build that sum.',
      'Every state only depends on the previous six sums.',
    ],
    signature: {
      functionName: 'countDiceCombinations',
      params: [{ name: 'n', type: 'number', description: 'Target sum to construct with dice throws.' }],
      returnType: 'number',
      display: 'countDiceCombinations(n: number): number',
    },
    starterBody: numberWithModStarter,
    sampleCases: [sample('Official example', [3], 4)],
    createHiddenCases: () => {
      const rng = createRng(1633);
      return [
        hidden('Small edge', [1]),
        hidden('Mid range', [randInt(rng, 10, 50)]),
        hidden('Mid range', [randInt(rng, 50, 150)]),
        hidden('Stress sum', [600]),
        hidden('Stress sum', [1500]),
      ];
    },
    reference: solveDiceCombinations,
  },
  '1634': {
    id: '1634',
    difficulty: 'Starter',
    topics: ['1D DP', 'Unbounded knapsack', 'Shortest path on sums'],
    hints: [
      'Build the answer from smaller sums upward.',
      'Use a large sentinel for unreachable values and convert it back to -1 at the end.',
    ],
    signature: {
      functionName: 'minCoins',
      params: [
        { name: 'coins', type: 'number[]', description: 'Distinct coin values.' },
        { name: 'target', type: 'number', description: 'Desired total sum.' },
      ],
      returnType: 'number',
      display: 'minCoins(coins: number[], target: number): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [[1, 5, 7], 11], 3)],
    createHiddenCases: () => {
      const rng = createRng(1634);
      return [
        hidden('No solution', [[4, 10], 7]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [
            generateCoinSet(rng, randInt(rng, 3, 6), 1, 15),
            randInt(rng, 15, 120),
          ]),
        ),
        hidden('Larger target', [generateCoinSet(rng, 6, 1, 25), 400]),
      ];
    },
    reference: solveMinCoins,
  },
  '1635': {
    id: '1635',
    difficulty: 'Starter',
    topics: ['Counting DP', 'Unbounded knapsack', 'Order-sensitive transitions'],
    hints: [
      'If order matters, iterate sums first and try every coin as the last move.',
      'Remember to apply the modulo after each update.',
    ],
    signature: {
      functionName: 'countOrderedCoinWays',
      params: [
        { name: 'coins', type: 'number[]', description: 'Distinct coin values.' },
        { name: 'target', type: 'number', description: 'Desired total sum.' },
      ],
      returnType: 'number',
      display: 'countOrderedCoinWays(coins: number[], target: number): number',
    },
    starterBody: numberWithModStarter,
    sampleCases: [sample('Official example', [[2, 3, 5], 9], 8)],
    createHiddenCases: () => {
      const rng = createRng(1635);
      return [
        ...Array.from({ length: 5 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [
            generateCoinSet(rng, randInt(rng, 3, 6), 1, 12),
            randInt(rng, 15, 90),
          ]),
        ),
        hidden('Stress target', [generateCoinSet(rng, 6, 1, 20), 500]),
      ];
    },
    reference: solveCoinCombinationsOrdered,
  },
  '1636': {
    id: '1636',
    difficulty: 'Starter',
    topics: ['Counting DP', 'Combinations', 'Unbounded knapsack'],
    hints: [
      'Iterate coins on the outside to avoid counting different orders separately.',
      'Think of each coin as a decision that can be used multiple times before moving on.',
    ],
    adaptationNote:
      'Function mode follows the usual interpretation of Coin Combinations II: different orders of the same multiset count as one combination.',
    signature: {
      functionName: 'countUnorderedCoinWays',
      params: [
        { name: 'coins', type: 'number[]', description: 'Distinct coin values.' },
        { name: 'target', type: 'number', description: 'Desired total sum.' },
      ],
      returnType: 'number',
      display: 'countUnorderedCoinWays(coins: number[], target: number): number',
    },
    starterBody: numberWithModStarter,
    sampleCases: [sample('Official example', [[2, 3, 5], 9], 3)],
    createHiddenCases: () => {
      const rng = createRng(1636);
      return [
        ...Array.from({ length: 5 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [
            generateCoinSet(rng, randInt(rng, 3, 6), 1, 12),
            randInt(rng, 15, 90),
          ]),
        ),
        hidden('Stress target', [generateCoinSet(rng, 6, 1, 20), 500]),
      ];
    },
    reference: solveCoinCombinationsUnordered,
  },
  '1637': {
    id: '1637',
    difficulty: 'Starter',
    topics: ['1D DP', 'Digit extraction', 'Greedy intuition check'],
    hints: [
      'For every value, try subtracting each non-zero digit that appears in it.',
      'Greedy is not always optimal here, so cache or tabulate.',
    ],
    signature: {
      functionName: 'minDigitRemovals',
      params: [{ name: 'n', type: 'number', description: 'Starting integer.' }],
      returnType: 'number',
      display: 'minDigitRemovals(n: number): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [27], 5)],
    createHiddenCases: () => {
      const rng = createRng(1637);
      return [
        hidden('Tiny case', [9]),
        hidden('Mid case', [randInt(rng, 50, 200)]),
        hidden('Mid case', [randInt(rng, 300, 2000)]),
        hidden('Large case', [20_001]),
        hidden('Large case', [99_999]),
      ];
    },
    reference: solveRemovingDigits,
  },
  '1638': {
    id: '1638',
    difficulty: 'Starter',
    topics: ['Grid DP', 'Obstacle handling', 'Modulo arithmetic'],
    hints: [
      'A blocked cell should contribute zero ways and reset the current state.',
      'A 1D DP array is enough because each cell depends only on top and left.',
    ],
    signature: {
      functionName: 'countTrapFreePaths',
      params: [{ name: 'grid', type: 'string[]', description: 'Rows containing . for open cells and * for traps.' }],
      returnType: 'number',
      display: 'countTrapFreePaths(grid: string[]): number',
    },
    starterBody: numberWithModStarter,
    sampleCases: [sample('Official example', [['....', '.*..', '...*', '*...']], 3)],
    createHiddenCases: () => {
      const rng = createRng(1638);
      return [
        hidden('Blocked start', [['*.', '..']]),
        hidden('Blocked finish', [['..', '.*']]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [generateTrapGrid(rng, randInt(rng, 3, 7))]),
        ),
        hidden('Larger grid', [generateTrapGrid(rng, 12)]),
      ];
    },
    reference: solveGridPaths,
  },
  '1158': {
    id: '1158',
    difficulty: 'Starter',
    topics: ['0/1 knapsack', 'Budget DP', 'Space optimization'],
    hints: [
      'Walk the budget array backwards so each book is used at most once.',
      'Store the best page count achievable for every budget prefix.',
    ],
    signature: {
      functionName: 'maxBookShopPages',
      params: [
        { name: 'prices', type: 'number[]', description: 'Price of each book.' },
        { name: 'pages', type: 'number[]', description: 'Page count of each book.' },
        { name: 'budget', type: 'number', description: 'Maximum money you can spend.' },
      ],
      returnType: 'number',
      display: 'maxBookShopPages(prices: number[], pages: number[], budget: number): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [[4, 8, 5, 3], [5, 12, 8, 1], 10], 13)],
    createHiddenCases: () => {
      const rng = createRng(1158);
      const cases = [
        hidden('Budget too small', [[5, 7, 9], [4, 8, 10], 3]),
      ];

      for (let index = 0; index < 4; index += 1) {
        const count = randInt(rng, 4, 8);
        const [prices, pages] = generateBookShopData(rng, count);
        cases.push(hidden(`Hidden ${index + 1}`, [prices, pages, randInt(rng, 10, 50)]));
      }

      const [prices, pages] = generateBookShopData(rng, 14);
      cases.push(hidden('Larger catalogue', [prices, pages, 90]));
      return cases;
    },
    reference: solveBookShop,
  },
  '1746': {
    id: '1746',
    difficulty: 'Core',
    topics: ['DP by value', 'Transitions with neighbors', 'Modulo arithmetic'],
    hints: [
      'Track how many valid prefixes end with every possible value from 1 to m.',
      'Only value-1, value and value+1 can transition into a state.',
    ],
    signature: {
      functionName: 'countArrayDescriptions',
      params: [
        { name: 'values', type: 'number[]', description: '0 means free choice, otherwise the value is fixed.' },
        { name: 'maxValue', type: 'number', description: 'Maximum allowed value in the array.' },
      ],
      returnType: 'number',
      display: 'countArrayDescriptions(values: number[], maxValue: number): number',
    },
    starterBody: numberWithModStarter,
    sampleCases: [sample('Official example', [[2, 0, 2], 5], 3)],
    createHiddenCases: () => {
      const rng = createRng(1746);
      return [
        hidden('All fixed', [[1, 2, 3, 4], 5]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [
            generateArrayDescription(rng, randInt(rng, 4, 10), randInt(rng, 3, 7)),
            randInt(rng, 3, 7),
          ]),
        ),
        hidden('Longer array', [generateArrayDescription(rng, 45, 12), 12]),
      ];
    },
    reference: solveArrayDescription,
  },
  '2413': {
    id: '2413',
    difficulty: 'Core',
    topics: ['State compression', 'Linear recurrence', 'Modulo arithmetic'],
    hints: [
      'There are only two structural states per height if you focus on the top profile.',
      'Precompute the recurrence once and reuse it for every query height.',
    ],
    adaptationNote: 'The original task gives multiple test cases. Function mode evaluates one tower height per submission.',
    signature: {
      functionName: 'countTowerWays',
      params: [{ name: 'height', type: 'number', description: 'Tower height.' }],
      returnType: 'number',
      display: 'countTowerWays(height: number): number',
    },
    starterBody: numberWithModStarter,
    sampleCases: [
      sample('Official example A', [2], 8),
      sample('Official example B', [6], 2864),
      sample('Official example C', [1337], 640403945),
    ],
    createHiddenCases: () => [
      hidden('Height 1', [1]),
      hidden('Height 3', [3]),
      hidden('Height 25', [25]),
      hidden('Height 500', [500]),
      hidden('Height 10000', [10_000]),
    ],
    reference: solveCountingTowers,
  },
  '1639': {
    id: '1639',
    difficulty: 'Starter',
    topics: ['Classic DP', 'String alignment', 'Edit operations'],
    hints: [
      'The cell dp[i][j] depends on insert, delete and replace transitions.',
      'Matching characters simply reuse the diagonal state.',
    ],
    signature: {
      functionName: 'editDistance',
      params: [
        { name: 'first', type: 'string', description: 'The source word.' },
        { name: 'second', type: 'string', description: 'The target word.' },
      ],
      returnType: 'number',
      display: 'editDistance(first: string, second: string): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', ['LOVE', 'MOVIE'], 2)],
    createHiddenCases: () => {
      const rng = createRng(1639);
      return [
        hidden('Same word', ['CSES', 'CSES']),
        ...Array.from({ length: 4 }, (_, index) => {
          const [first, second] = generateStringsForEditDistance(
            rng,
            randInt(rng, 4, 8),
            randInt(rng, 4, 8),
          );
          return hidden(`Hidden ${index + 1}`, [first, second]);
        }),
        ...(() => {
          const [first, second] = generateStringsForEditDistance(rng, 40, 36);
          return [hidden('Longer words', [first, second])];
        })(),
      ];
    },
    reference: solveEditDistance,
  },
  '3403': {
    id: '3403',
    difficulty: 'Core',
    topics: ['2D DP', 'Sequence reconstruction', 'Backtracking'],
    hints: [
      'First compute the LCS length table, then walk backward to reconstruct one optimal sequence.',
      'Any subsequence of maximum possible length is accepted.',
    ],
    adaptationNote:
      'Return only the subsequence array. The judge checks that it is common to both inputs and has optimal length.',
    signature: {
      functionName: 'longestCommonSubsequence',
      params: [
        { name: 'first', type: 'number[]', description: 'The first integer array.' },
        { name: 'second', type: 'number[]', description: 'The second integer array.' },
      ],
      returnType: 'number[]',
      display: 'longestCommonSubsequence(first: number[], second: number[]): number[]',
    },
    starterBody: arrayStarter,
    sampleCases: [sample('Official example', [[3, 1, 3, 2, 7, 4, 8, 2], [6, 5, 1, 2, 3, 4]], [1, 2, 4])],
    createHiddenCases: () => {
      const rng = createRng(3403);
      return [
        hidden('No overlap', [[1, 2, 3], [4, 5, 6]]),
        ...Array.from({ length: 4 }, (_, index) => {
          const [first, second] = generateLcsArrays(rng, randInt(rng, 5, 11), randInt(rng, 5, 11));
          return hidden(`Hidden ${index + 1}`, [first, second]);
        }),
        ...(() => {
          const [first, second] = generateLcsArrays(rng, 30, 28);
          return [hidden('Longer arrays', [first, second])];
        })(),
      ];
    },
    reference: solveLongestCommonSubsequence,
    validate: validateLcs,
  },
  '1744': {
    id: '1744',
    difficulty: 'Core',
    topics: ['2D DP', 'Partitioning', 'Minimization'],
    hints: [
      'Try every horizontal and vertical cut, then reuse the best answers for the resulting rectangles.',
      'A square already satisfies the goal, so its cost is zero.',
    ],
    signature: {
      functionName: 'minRectangleCuts',
      params: [
        { name: 'height', type: 'number', description: 'Rectangle height.' },
        { name: 'width', type: 'number', description: 'Rectangle width.' },
      ],
      returnType: 'number',
      display: 'minRectangleCuts(height: number, width: number): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [3, 5], 3)],
    createHiddenCases: () => {
      const rng = createRng(1744);
      return [
        hidden('Already square', [6, 6]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [randInt(rng, 2, 10), randInt(rng, 2, 12)]),
        ),
        hidden('Larger rectangle', [18, 21]),
      ];
    },
    reference: solveRectangleCutting,
  },
  '3359': {
    id: '3359',
    difficulty: 'Stretch',
    topics: ['Layered BFS', 'Lexicographic optimization', 'State pruning'],
    hints: [
      'Among all cells reachable with the current best prefix, only keep the next cells with the smallest letter.',
      'You do not need the entire path history for every state, only the frontier that survives each layer.',
    ],
    signature: {
      functionName: 'minimalGridPath',
      params: [{ name: 'grid', type: 'string[]', description: 'Square grid of uppercase letters.' }],
      returnType: 'string',
      display: 'minimalGridPath(grid: string[]): string',
    },
    starterBody: stringStarter,
    sampleCases: [sample('Official example', [['AACA', 'BABC', 'ABDA', 'AACA']], 'AAABACA')],
    createHiddenCases: () => {
      const rng = createRng(3359);
      return [
        hidden('Single cell', [['Z']]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [createRandomLetterGrid(rng, randInt(rng, 2, 5))]),
        ),
        hidden('Larger grid', [createRandomLetterGrid(rng, 10)]),
      ];
    },
    reference: solveMinimalGridPath,
  },
  '1745': {
    id: '1745',
    difficulty: 'Starter',
    topics: ['Subset sum', 'Boolean DP', 'Reachability'],
    hints: [
      'Track which sums are reachable after processing each coin once.',
      'Updating the DP array backwards prevents using the same coin twice.',
    ],
    adaptationNote:
      'Return the sorted list of reachable positive sums. The UI derives the count from the array length.',
    signature: {
      functionName: 'possibleMoneySums',
      params: [{ name: 'coins', type: 'number[]', description: 'Coin values, duplicates allowed.' }],
      returnType: 'number[]',
      display: 'possibleMoneySums(coins: number[]): number[]',
    },
    starterBody: arrayStarter,
    sampleCases: [sample('Official example', [[4, 2, 5, 2]], [2, 4, 5, 6, 7, 8, 9, 11, 13])],
    createHiddenCases: () => {
      const rng = createRng(1745);
      return [
        hidden('Single coin', [[7]]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [generateMoneySumsCoins(rng, randInt(rng, 4, 8))]),
        ),
        hidden('Larger set', [generateMoneySumsCoins(rng, 14)]),
      ];
    },
    reference: solveMoneySums,
  },
  '1097': {
    id: '1097',
    difficulty: 'Core',
    topics: ['Interval DP', 'Game theory', 'Score difference'],
    hints: [
      'Instead of tracking both players separately, store the score difference the current player can guarantee.',
      'Choosing left or right turns the remaining interval into the opponent’s problem.',
    ],
    signature: {
      functionName: 'maxRemovalGameScore',
      params: [{ name: 'values', type: 'number[]', description: 'Numbers on the board from left to right.' }],
      returnType: 'number',
      display: 'maxRemovalGameScore(values: number[]): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [[4, 5, 1, 3]], 8)],
    createHiddenCases: () => {
      const rng = createRng(1097);
      return [
        hidden('Single value', [[42]]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [createIntegerArray(rng, randInt(rng, 3, 9), 1, 30)]),
        ),
        hidden('Longer game', [createIntegerArray(rng, 40, 1, 150)]),
      ];
    },
    reference: solveRemovalGame,
  },
  '1093': {
    id: '1093',
    difficulty: 'Core',
    topics: ['Subset DP', 'Combinatorics', 'Modulo arithmetic'],
    hints: [
      'You only need to count one side of the partition, not both.',
      'Counting subsets from 1 to n-1 avoids dividing by two at the end.',
    ],
    signature: {
      functionName: 'countEqualPartitions',
      params: [{ name: 'n', type: 'number', description: 'Use the numbers 1 through n exactly once.' }],
      returnType: 'number',
      display: 'countEqualPartitions(n: number): number',
    },
    starterBody: numberWithModStarter,
    sampleCases: [sample('Official example', [7], 4)],
    createHiddenCases: () => [
      hidden('No split possible', [2]),
      hidden('Small split', [4]),
      hidden('Medium split', [15]),
      hidden('Large split', [50]),
      hidden('Stress split', [120]),
    ],
    reference: solveTwoSetsTwo,
  },
  '3314': {
    id: '3314',
    difficulty: 'Stretch',
    topics: ['Monotonic stack', 'DAG DP', 'Visibility graph'],
    hints: [
      'For each mountain, identify the lower peaks it can jump to by scanning with a decreasing stack from both directions.',
      'Once you have the directed edges from higher to lower mountains, the answer is a longest path in that DAG.',
    ],
    signature: {
      functionName: 'maxMountainRoute',
      params: [{ name: 'heights', type: 'number[]', description: 'Mountain heights in order.' }],
      returnType: 'number',
      display: 'maxMountainRoute(heights: number[]): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [[20, 15, 17, 35, 25, 40, 12, 19, 13, 12]], 5)],
    createHiddenCases: () => {
      const rng = createRng(3314);
      return [
        hidden('Monotone descent', [[9, 8, 7, 6, 5]]),
        hidden('Plateaus', [[5, 5, 4, 4, 3, 3]]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [generateMountainHeights(rng, randInt(rng, 8, 24))]),
        ),
        hidden('Larger skyline', [generateMountainHeights(rng, 120)]),
      ];
    },
    reference: solveMountainRange,
  },
  '1145': {
    id: '1145',
    difficulty: 'Starter',
    topics: ['Patience sorting', 'Binary search', 'LIS length'],
    hints: [
      'Keep the smallest possible tail for every subsequence length.',
      'Replacing a tail with a smaller value helps future extensions without hurting the current length.',
    ],
    signature: {
      functionName: 'lisLength',
      params: [{ name: 'values', type: 'number[]', description: 'Input sequence.' }],
      returnType: 'number',
      display: 'lisLength(values: number[]): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [[7, 3, 5, 3, 6, 2, 9, 8]], 4)],
    createHiddenCases: () => {
      const rng = createRng(1145);
      return [
        hidden('Strictly decreasing', [[5, 4, 3, 2, 1]]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [createIntegerArray(rng, randInt(rng, 8, 24), 1, 100)]),
        ),
        hidden('Larger sequence', [createIntegerArray(rng, 1500, 1, 5000)]),
      ];
    },
    reference: solveIncreasingSubsequence,
  },
  '1140': {
    id: '1140',
    difficulty: 'Core',
    topics: ['Weighted interval scheduling', 'Binary search', '1D DP'],
    hints: [
      'Sort projects by finishing time so every decision only needs information from earlier projects.',
      'For a project ending now, binary search the last project that finishes before it starts.',
    ],
    adaptationNote:
      'Projects are passed in as [start, end, reward] tuples. The browser judge keeps rewards in a safe JavaScript range.',
    signature: {
      functionName: 'maxProjectReward',
      params: [
        { name: 'projects', type: 'Array<[number, number, number]>', description: 'Each project is [startDay, endDay, reward].' },
      ],
      returnType: 'number',
      display: 'maxProjectReward(projects: Array<[number, number, number]>): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [[[2, 4, 4], [3, 6, 6], [6, 8, 2], [5, 7, 3]]], 7)],
    createHiddenCases: () => {
      const rng = createRng(1140);
      return [
        hidden('Single project', [[[3, 8, 12]]]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [createProjects(rng, randInt(rng, 5, 10))]),
        ),
        hidden('Larger schedule', [createProjects(rng, 140)]),
      ];
    },
    reference: solveProjects,
  },
  '1653': {
    id: '1653',
    difficulty: 'Core',
    topics: ['Bitmask DP', 'State ordering', 'Packing'],
    hints: [
      'For every subset of people, track both the number of rides and the current load of the last ride.',
      'Lexicographically minimize the pair [rides, lastRideWeight].',
    ],
    signature: {
      functionName: 'minElevatorRides',
      params: [
        { name: 'weights', type: 'number[]', description: 'Weight of each person.' },
        { name: 'capacity', type: 'number', description: 'Maximum allowed load per ride.' },
      ],
      returnType: 'number',
      display: 'minElevatorRides(weights: number[], capacity: number): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [[4, 8, 6, 1], 10], 2)],
    createHiddenCases: () => {
      const rng = createRng(1653);
      return [
        hidden('Single rider', [[7], 10]),
        ...Array.from({ length: 4 }, (_, index) => {
          const capacity = randInt(rng, 8, 18);
          return hidden(`Hidden ${index + 1}`, [generateElevatorWeights(rng, randInt(rng, 4, 9), capacity), capacity]);
        }),
        ...(() => {
          const capacity = 20;
          return [hidden('Larger subset', [generateElevatorWeights(rng, 14, capacity), capacity])];
        })(),
      ];
    },
    reference: solveElevatorRides,
  },
  '2181': {
    id: '2181',
    difficulty: 'Stretch',
    topics: ['Profile DP', 'Bitmask transitions', 'Domino tilings'],
    hints: [
      'Process the grid column by column and represent the carry-over cells with a bitmask.',
      'A DFS or recursive filler can enumerate all valid next masks for one column.',
    ],
    signature: {
      functionName: 'countTilings',
      params: [
        { name: 'rows', type: 'number', description: 'Grid height.' },
        { name: 'cols', type: 'number', description: 'Grid width.' },
      ],
      returnType: 'number',
      display: 'countTilings(rows: number, cols: number): number',
    },
    starterBody: numberWithModStarter,
    sampleCases: [sample('Official example', [4, 7], 781)],
    createHiddenCases: () => {
      const rng = createRng(2181);
      return [
        hidden('Tiny board', [1, 1]),
        hidden('Single strip', [1, 6]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [randInt(rng, 2, 5), randInt(rng, 2, 8)]),
        ),
        hidden('Long board', [4, 10]),
      ];
    },
    reference: solveCountingTilings,
  },
  '2220': {
    id: '2220',
    difficulty: 'Stretch',
    topics: ['Digit DP', 'Memoization', 'Range queries'],
    hints: [
      'Count valid numbers up to x, then answer the query as f(b) - f(a - 1).',
      'The DP state needs the current position, the previous chosen digit, whether the prefix is tight, and whether a non-leading digit has started.',
    ],
    adaptationNote:
      'This browser judge uses representative ranges that fit safely in JavaScript numbers, but the intended approach is still digit DP.',
    signature: {
      functionName: 'countNumbersWithoutAdjacentEquals',
      params: [
        { name: 'lower', type: 'number', description: 'Inclusive lower bound.' },
        { name: 'upper', type: 'number', description: 'Inclusive upper bound.' },
      ],
      returnType: 'number',
      display: 'countNumbersWithoutAdjacentEquals(lower: number, upper: number): number',
    },
    starterBody: numberStarter,
    sampleCases: [sample('Official example', [123, 321], 171)],
    createHiddenCases: () => {
      const rng = createRng(2220);
      return [
        hidden('Zero only', [0, 0]),
        ...Array.from({ length: 4 }, (_, index) => {
          const [lower, upper] = generateCountingNumbersRange(rng);
          return hidden(`Hidden ${index + 1}`, [lower, upper]);
        }),
        hidden('Wide interval', [1, 1_000_000]),
      ];
    },
    reference: solveCountingNumbers,
  },
  '1748': {
    id: '1748',
    difficulty: 'Stretch',
    topics: ['Fenwick tree', 'Coordinate compression', 'Counting subsequences'],
    hints: [
      'After compressing values, a Fenwick tree can sum the number of increasing subsequences ending below the current value.',
      'Every element starts a new subsequence of length one.',
    ],
    signature: {
      functionName: 'countIncreasingSubsequences',
      params: [{ name: 'values', type: 'number[]', description: 'Input array.' }],
      returnType: 'number',
      display: 'countIncreasingSubsequences(values: number[]): number',
    },
    starterBody: numberWithModStarter,
    sampleCases: [sample('Official example', [[2, 1, 3]], 5)],
    createHiddenCases: () => {
      const rng = createRng(1748);
      return [
        hidden('Flat array', [[5, 5, 5, 5]]),
        ...Array.from({ length: 4 }, (_, index) =>
          hidden(`Hidden ${index + 1}`, [createIntegerArray(rng, randInt(rng, 8, 20), 1, 25)]),
        ),
        hidden('Long array', [createIntegerArray(rng, 2200, 1, 5000)]),
      ];
    },
    reference: solveIncreasingSubsequenceTwo,
  },
};

const taskEntries = generatedTasks as GeneratedTask[];

export const problems: ProblemDefinition[] = taskEntries.map((task) => {
  const manualConfig = manualConfigs[task.id];

  if (!manualConfig) {
    throw new Error(`Missing manual configuration for CSES task ${task.id} (${task.title}).`);
  }

  return {
    ...task,
    ...manualConfig,
    cppJudge: getCppJudgeConfig({ id: task.id, title: task.title }),
    slug: slugify(task.title),
  };
});

export const problemById: Record<string, ProblemDefinition> = Object.fromEntries(
  problems.map((problem) => [problem.id, problem]),
);
