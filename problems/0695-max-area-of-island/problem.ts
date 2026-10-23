import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 695,
  slug: 'max-area-of-island',
  title: 'Max Area of Island',
  difficulty: 'Medium',
  category: 'Graphs',
  driver: 'result = Solution().maxAreaOfIsland(grid)',
  inputs: [{ name: 'grid', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Two islands', args: { grid: '[[1,1,0,0],[1,0,0,1],[0,0,1,1],[0,1,1,1]]' }, expected: '6' },
    { label: 'Example 2', args: { grid: '[[0,0,0,0,0,0,0,0]]' }, expected: '0' },
  ],
  explain: {
    summary: 'In a grid of 1 (land) and 0 (water), the area of an island is its number of land cells (connected horizontally or vertically). Return the largest area, or 0 if there is no land.',
    steps: [
      '**DFS that returns a size.** `dfs(r, c)` returns how many new land cells are reachable from (r, c): 0 for water, out-of-bounds or already visited cells; otherwise 1 for this cell plus the results of its four neighbours.',
      '**Mark before recursing.** Adding the cell to `visit` first means no cell is counted twice, even though neighbours call each other back.',
      '**Try every cell.** The first call on an island returns its full area; later calls on the same island return 0 because those cells are visited.',
      '*Depth-first search* follows one direction as far as it can before backing up; the call stack plays the role of BFS\'s queue.',
    ],
    example: 'In "Two islands": dfs(0,0) counts (0,0), (1,0), (0,1): area 3. The scan later reaches (1,3), whose DFS counts 6 cells. Answer 6.',
    time: 'O(m·n): each cell is entered once as new land; other calls return immediately.',
    space: 'O(m·n): `visit`, and recursion as deep as the largest island.',
    watch: ['Each green badge is the area found below that call.'],
  },
  patterns: ['DFS', 'Grid graph', 'Connected components'],
  hints: [
    'This is Number of Islands, but you need each island\'s size.',
    'Make the island traversal return how many cells it visited.',
    'A recursive DFS returning 1 + the sum over the four neighbours (0 for water, borders and visited cells) does it.',
  ],
  interview: {
    clarify: ['Diagonals connected? (no)', 'May I modify the grid? (then set visited land to 0)'],
    edgeCases: ['No land', 'All land', 'Many single cells'],
    bruteForce: 'BFS from every land cell separately without a shared visited set: O((m·n)²).',
    optimize: 'A shared visited set makes every cell count once overall: O(m·n).',
    followUps: ['Making A Large Island (827): flip one 0 to 1.', 'Iterative DFS with an explicit stack to avoid recursion limits.'],
  },
  complexity: { time: 'O(m·n)', space: 'O(m·n)' },
  scale: { sizes: [2, 4, 6, 8, 12, 16], inputs: { random: (n, r) => ({ grid: gen.grid(n, n, r, 0.5, 1, 0) }) }, note: 'An n×n grid: n² cells.' },
  notes: [
    { match: 'ROWS, COLS = len(grid)', text: 'Grid size.' },
    { match: 'visit = set()', text: 'Land cells already counted.' },
    { match: 'def dfs(r, c)', text: 'dfs(r, c) returns the number of new land cells reachable from (r, c).' },
    { match: 'if (r < 0 or r == ROWS', text: 'Off the grid, water, or already counted?' },
    { match: 'return 0', text: 'Nothing new here.' },
    { match: 'visit.add((r, c))', text: 'Count this cell once.' },
    { match: 'return 1 + dfs(r + 1, c)', text: 'This cell plus whatever its four neighbours reach.' },
    { match: 'area = 0', text: 'Largest island so far.' },
    { match: 'for r in range(ROWS)', text: 'Try every row...' },
    { match: 'for c in range(COLS)', text: '...and every column.' },
    { match: 'area = max(area, dfs(r, c))', text: 'A new island returns its area; anything else returns 0.' },
    { match: 'return area', text: 'Return the result.' },
  ],
} satisfies ProblemConfig;
