import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'dp-grid',
  title: '2-D DP on a grid: minimum path sum',
  category: '2-D Dynamic Programming',
  order: 1,
  blurb: 'Each cell\'s answer comes from the cell above and the cell to the left.',
  usedBy: [62, 1143, 72, 97, 115, 329],
  driver: 'result = Solution().minPathSum(grid)',
  inputs: [{ name: 'grid', kind: 'value' }],
  output: 'value',
  examples: [
    { label: '3×3', args: { grid: '[[1,3,1],[1,5,1],[4,2,1]]' }, expected: '7' },
    { label: '2×3', args: { grid: '[[1,2,3],[4,5,6]]' }, expected: '12' },
  ],
  explain: {
    summary: 'Moving only right or down from the top-left corner to the bottom-right one, find the smallest possible sum of the cells you pass.',
    time: 'O(R · C): each cell is computed once, from two neighbours.',
    space: 'O(R · C) for the table. Each row only reads the row above, so one row of C values is enough.',
  },
  lesson: {
    why: 'Moving only right or down, the number of different corner-to-corner paths grows like C(R + C − 2, R − 1): about 3.5·10¹⁰ for a 20 × 20 grid, far too many to try. But every path into a cell arrives either from above or from the left, so the best path to a cell is the better of those two best paths plus the cell itself. Filling a table cell by cell gives the answer in R · C steps.',
    idea: 'Stand on any cell and ask: how did the best path get here? Moving only right or down, the last step came from the cell above or the cell to the left, nothing else. So if you already know the best cost to reach those two, the best cost here is the cheaper of them plus this cell. Filling the grid row by row, top to bottom and left to right, guarantees both are always known when you need them.',
    terms: [
      ['State `dp[r][c]`', 'The smallest sum of any path from the top-left corner to cell (r, c), both ends included.'],
      ['2-D DP', 'A table indexed by two numbers, each cell computed from a few cells that are already filled.'],
      ['Dependency order', 'An order of filling where every cell\'s inputs come earlier. Row by row works because the inputs are above or to the left.'],
      ['Rolling array', 'Keeping only the previous row (or one row updated in place) when the recurrence never looks further back: O(C) memory instead of O(R · C).'],
      ['Two-sequence DP', '`dp[i][j]` = the answer for the first i items of one sequence and the first j of the other. The same table shape as a grid (1143, 72).'],
    ],
    steps: [
      {
        title: 'Define the state',
        text: '`dp[r][c]` = the cheapest path sum from the start to (r, c). If you had it for every cell, the answer would be `dp[R-1][C-1]`.',
      },
      {
        title: 'Find the recurrence from the last move',
        text: 'The last move into (r, c) came from (r − 1, c) or from (r, c − 1). Either way, the path up to there should be the cheapest one, so `dp[r][c] = min(dp[r-1][c], dp[r][c-1]) + grid[r][c]`.',
      },
      {
        title: 'Handle the edges',
        text: 'The start is just `grid[0][0]`. First-row cells have nothing above, so they come only from the left; first-column cells come only from above.',
      },
      {
        title: 'Fill in an order that has the inputs ready',
        text: 'Row by row, left to right: when you reach (r, c), the cell above it and the cell to its left are already done.',
      },
      {
        title: 'Same table, other problems',
        text: 'Unique Paths (62) adds the two instead of taking the min. LCS (1143) and Edit Distance (72) index the table by positions in two strings. The recipe stays: state, last move, edges, order.',
      },
    ],
    trace: {
      caption: '`grid = [[1,3,1],[1,5,1],[4,2,1]]`, filled row by row.',
      head: ['Cell', 'Computation', '`dp`'],
      rows: [
        ['(0,0)', 'the start', '1'],
        ['(0,1)', 'from the left: 1 + 3', '4'],
        ['(0,2)', 'from the left: 4 + 1', '5'],
        ['(1,0)', 'from above: 1 + 1', '2'],
        ['(1,1)', 'min(above 4, left 2) + 5', '7'],
        ['(1,2)', 'min(above 5, left 7) + 1', '6'],
        ['(2,0)', 'from above: 2 + 4', '6'],
        ['(2,1)', 'min(above 7, left 6) + 2', '8'],
        ['(2,2)', 'min(above 6, left 8) + 1', '7'],
      ],
      note: 'The answer is 7, along 1 → 3 → 1 → 1 → 1 (right, right, down, down). Every cell needed just two lookups.',
    },
    template: {
      note: 'The grid version with one row of memory, and the two-string version (Longest Common Subsequence) that most 2-D DP problems follow.',
      code: `def min_path_sum(grid):
    rows, cols = len(grid), len(grid[0])
    dp = [float('inf')] * cols           # dp[c] = best cost to (current row, c)
    dp[0] = 0
    for r in range(rows):
        for c in range(cols):
            left = dp[c - 1] if c > 0 else float('inf')
            dp[c] = min(dp[c], left) + grid[r][c]   # dp[c] still holds the row above
    return dp[-1]

def lcs(a, b):                           # 1143
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]   # row/col 0 = empty prefix
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]`,
    },
    variants: [
      ['Unique Paths (62)', 'Count instead of minimize: `dp[r][c] = dp[r - 1][c] + dp[r][c - 1]`, with 1s on the first row and column.'],
      ['Longest Common Subsequence (1143)', 'Equal letters extend the diagonal; otherwise drop a letter from one string.'],
      ['Edit Distance (72)', '`dp[i][j] = dp[i - 1][j - 1]` if the letters match, else 1 + min(insert, delete, replace).'],
      ['Interleaving String (97), Distinct Subsequences (115)', 'Two-sequence tables with different transitions.'],
      ['Longest Increasing Path in a Matrix (329)', 'Moves go in all 4 directions, so there is no row order: use DFS with memoization (the "increasing" rule rules out cycles).'],
      ['Knapsack (416, 494)', '`dp[i][s]` = can the first i items reach sum s; with one row, loop s downward so each item is used once.'],
    ],
    spot: [
      'A grid where moves only go right and down (or in a fixed set of directions that never loops back).',
      'Two strings or sequences compared position by position: LCS, edit distance, interleaving.',
      '"Minimum path sum", "number of unique paths", "longest common…".',
    ],
    pitfalls: [
      'Forgetting the first row and column: `dp[r - 1][c]` at r = 0 reads `dp[-1][c]`, the last row, without any error.',
      'Filling in an order where the inputs are not ready yet.',
      'Taking the min when the problem asks for a count, or the reverse.',
      'Building rows with `[[0] * cols] * rows`: every row is the same list object, so writing one row writes them all.',
      'Mixing up string index and table index in two-sequence DP: `dp[i][j]` uses `a[i - 1]` when row 0 is the empty prefix.',
    ],
    edgeCases: [
      'One row or one column: only one path; the answer is the sum of all cells.',
      'A 1 × 1 grid: the answer is the cell itself.',
      'An empty string in LCS or edit distance: row 0 / column 0 handles it.',
      'Zeros and large values: no special case for sums.',
    ],
    followUps: [
      ['Complexity?', 'O(R · C) time, one O(1) step per cell. O(R · C) space for the table, O(C) with one row, or O(1) by writing into `grid` itself if allowed.'],
      ['Can you print the path?', 'Keep the full table, then walk back from the corner, each time stepping to the predecessor whose value produced this one.'],
      ['What if you can also move up and left?', 'Then cells depend on each other in cycles and there is no fill order: with non-negative costs it becomes Dijkstra on the grid.'],
      ['How do you spot a 2-D DP?', 'The state needs two numbers: a position in each of two strings, a cell, or (item index, remaining capacity).'],
    ],
    takeaway: 'Each cell = the better of its two predecessors + its own value. Fill row by row, with the first row and column as edge cases: one pass, R · C steps.',
  },
  complexity: { time: 'O(R·C)', space: 'O(R·C)' },
  scale: { sizes: [2, 3, 4, 6, 8, 10], inputs: { square: (n, r) => ({ grid: JSON.stringify(Array.from({ length: n }, () => Array.from({ length: n }, () => gen.int(r, 1, 9)))) }) }, note: 'n×n grids: n² cells.' },
  notes: [
    { match: 'rows, cols = len(grid), len(grid[0])', text: 'Grid size.' },
    { match: 'dp = [[0] * cols', text: 'dp[r][c] = smallest path sum from the start to (r, c).' },
    { match: 'for r in range(rows)', text: 'Row by row...' },
    { match: 'for c in range(cols)', text: '...left to right, so the cells above and to the left are ready.' },
    { match: 'if r == 0 and c == 0', text: 'The start cell?' },
    { match: 'dp[r][c] = grid[r][c]', text: 'Path of one cell.' },
    { match: 'elif r == 0', text: 'First row?' },
    { match: 'dp[r][c] = dp[r][c - 1] + grid[r][c]', text: 'Only reachable from the left.' },
    { match: 'elif c == 0', text: 'First column?' },
    { match: 'dp[r][c] = dp[r - 1][c] + grid[r][c]', text: 'Only reachable from above.' },
    { match: 'dp[r][c] = min(', text: 'Cheaper of "from above" and "from the left", plus this cell.' },
    { match: 'return dp[rows - 1]', text: 'The bottom-right cell holds the answer.' },
  ],
} satisfies AlgorithmConfig;
