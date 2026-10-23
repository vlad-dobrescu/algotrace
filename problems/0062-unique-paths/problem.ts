import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 62,
  slug: 'unique-paths',
  title: 'Unique Paths',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  driver: 'result = Solution().uniquePaths(m, n)',
  inputs: [{ name: 'm', kind: 'value' }, { name: 'n', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 2', args: { m: '3', n: '2' }, expected: '3' },
    { label: 'Example 1', args: { m: '3', n: '7' }, expected: '28' },
    { label: 'Square', args: { m: '4', n: '4' }, expected: '20' },
  ],
  explain: {
    summary: 'A robot starts at the top-left of an m × n grid and moves only right or down. How many different paths lead to the bottom-right corner?',
    steps: [
      '**Count from the target backwards.** The number of paths from a cell is (paths from the cell to its right) + (paths from the cell below), because the first move is one or the other.',
      '**The bottom row and the right column have exactly one path** (keep going straight), so they are all 1.',
      '**Only one row is needed at a time.** `row` holds the counts for the row below; `newRow` is filled right to left: `newRow[j] = newRow[j + 1]` (the cell to the right, already filled) `+ row[j]` (the cell below).',
      'After m − 1 rows, `row[0]` is the count for the top-left cell.',
    ],
    example: '3 × 2: bottom row [1, 1]. Middle row: [1 + 1, 1] = [2, 1]. Top row: [2 + 1, 1] = [3, 1]. Answer 3.',
    time: 'O(m·n): every cell is computed once.',
    space: 'O(n): two rows of length n.',
    watch: ['`newRow` fills from the right, adding the cell below from `row`.'],
  },
  patterns: ['DP', 'Grid DP'],
  hints: [
    'From any cell, the first move is right or down. How does that split the count?',
    'paths(cell) = paths(right neighbour) + paths(cell below). Which cells have exactly one path?',
    'The last row and last column. Fill the grid backwards; you only need the row below the current one.',
  ],
  interview: {
    clarify: ['Only right and down moves? (yes)', 'Range of m and n? (up to 100, the answer fits in 2·10⁹)'],
    edgeCases: ['A 1 × n or m × 1 grid (1 path)', '1 × 1 grid (1 path)'],
    bruteForce: 'Recursion exploring every path: O(2^(m+n)).',
    optimize: 'Each cell\'s count is reused by two neighbours; computing each once gives O(m·n), and one row suffices for space. Combinatorics gives C(m + n − 2, m − 1) directly.',
    followUps: ['Unique Paths II (63): obstacles.', 'Minimum Path Sum (64).'],
  },
  complexity: { time: 'O(m·n)', space: 'O(n)' },
  scale: { sizes: [2, 4, 8, 16, 32, 64], inputs: { square: (n) => ({ m: String(n), n: String(n) }) }, note: 'An n × n grid.' },
  notes: [
    { match: 'row = [1] * n', text: 'The bottom row: one path from every cell (go right).' },
    { match: 'for i in range(m - 1)', text: 'Build the rows above, one at a time.' },
    { match: 'newRow = [1] * n', text: 'The rightmost cell of every row has one path (go down).' },
    { match: 'for j in range(n - 2, -1, -1)', text: 'Fill the rest from right to left.' },
    { match: 'newRow[j] = newRow[j + 1] + row[j]', text: 'Paths going right first plus paths going down first.' },
    { match: 'row = newRow', text: 'This row becomes the row below for the next one.' },
    { match: 'return row[0]', text: 'Paths from the top-left corner.' },
  ],
} satisfies ProblemConfig;
