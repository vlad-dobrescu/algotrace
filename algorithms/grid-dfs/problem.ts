import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'grid-dfs',
  title: 'DFS on a grid: flood fill',
  category: 'Graphs',
  order: 2,
  blurb: 'Recursive DFS spreads to every connected cell; marking cells as you go stops repeats.',
  usedBy: [200, 695, 417, 130, 79],
  driver: 'result = Solution().floodFill(image, sr, sc, color)',
  inputs: [
    { name: 'image', kind: 'value' },
    { name: 'sr', kind: 'value' },
    { name: 'sc', kind: 'value' },
    { name: 'color', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Example', args: { image: '[[1,1,1],[1,1,0],[1,0,1]]', sr: '1', sc: '1', color: '2' }, expected: '[[2,2,2],[2,2,0],[2,0,1]]' },
    { label: 'Two regions', args: { image: '[[0,0,1],[1,0,1],[1,1,0]]', sr: '0', sc: '0', color: '3' }, expected: '[[3,3,1],[1,3,1],[1,1,0]]' },
  ],
  explain: {
    summary: 'Starting at cell (sr, sc), recolor it and every cell connected to it (up, down, left, right) that has the same starting color.',
    time: 'O(R · C): each cell is filled at most once and makes 4 calls, about 4·R·C calls at most.',
    space: 'O(R · C) recursion depth in the worst case: a long snake-shaped region.',
  },
  lesson: {
    why: "The paint-bucket tool, counting islands, finding the largest island's area: each asks for all the cells connected to a starting cell. **Depth-first search** answers that with four recursive calls per cell. The one thing that keeps it from running forever is marking each cell the moment you reach it, so it is never processed twice.",
    idea: 'The paint-bucket tool: click a cell and the color floods into every touching cell of the same color, and from those into theirs, until it hits a border. DFS does it by hand: paint this cell, then ask each of the four neighbours to do the same. Painting the cell *before* asking the neighbours is what stops them from asking you back forever.',
    terms: [
      ['Connected (4 directions)', 'Two cells are neighbours if they share a side: up, down, left or right, not diagonally.'],
      ['Region (component)', 'All the cells of the starting color you can reach from the start through neighbours of that color.'],
      ['Visited mark', 'A sign that a cell was already processed. Here the new color itself is the mark; elsewhere a `visited` set or overwriting `"1"` with `"0"`.'],
      ['Base case checks', 'Out of the grid, wrong color, already visited: return without doing anything. Checking at the top of `dfs` keeps the four calls short.'],
    ],
    steps: [
      {
        title: 'Remember the color being replaced',
        text: '`start = image[sr][sc]`. If it already equals `color`, return at once: nothing would change, and the visited mark of step 4 would not work.',
      },
      {
        title: 'Stop outside the grid',
        text: '`dfs(r, c)` first checks `r < 0 or r >= len(image) or c < 0 or c >= len(image[0])`. Checking before indexing matters: `image[-1]` is the last row in Python, not an error.',
      },
      {
        title: 'Stop at other colors',
        text: 'If `image[r][c] != start`, the cell is a border or was already filled: return.',
      },
      {
        title: 'Fill first, then spread',
        text: '`image[r][c] = color`, then `dfs` on the 4 neighbours. Filling *before* the recursive calls is the visited mark: when a neighbour calls back into this cell, it no longer has the start color and stops at once.',
      },
      {
        title: 'Count regions with the same fill',
        text: 'Number of Islands (200) runs this fill from every land cell not visited yet; the number of fills started is the number of islands.',
      },
    ],
    trace: {
      caption: '`image = [[1,1,1],[1,1,0],[1,0,1]]`, fill from (1,1) with color 2.',
      head: ['Call stack', 'Cell checked', 'Result'],
      rows: [
        ['(1,1)', '(1,1)', 'color 1: fill'],
        ['(1,1)', 'down (2,1)', 'color 0: stop'],
        ['(1,1)', 'up (0,1)', 'fill, go deeper'],
        ['(1,1) → (0,1)', 'right (0,2)', 'fill; all its neighbours stop'],
        ['(1,1) → (0,1)', 'left (0,0)', 'fill, go deeper'],
        ['… → (0,0)', 'down (1,0)', 'fill, go deeper'],
        ['… → (1,0)', 'down (2,0)', 'fill; all its neighbours stop'],
        ['back in (1,1)', 'right (1,2), left (1,0)', '0, and already 2: stop'],
      ],
      note: 'Result `[[2,2,2],[2,2,0],[2,0,1]]`. The 1 at (2,2) only touches (1,2) and (2,1), both 0, so the fill never reaches it.',
    },
    template: {
      note: 'Count and measure regions (200, 695). The outer double loop starts one DFS per new region.',
      code: `def islands(grid):
    rows, cols = len(grid), len(grid[0])

    def dfs(r, c):                     # returns the region's area
        if r < 0 or r >= rows or c < 0 or c >= cols or grid[r][c] != '1':
            return 0
        grid[r][c] = '0'               # mark before recursing
        return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1)

    count = best = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':      # a cell no earlier DFS reached
                count += 1
                best = max(best, dfs(r, c))
    return count, best`,
    },
    variants: [
      ['Number of Islands (200)', 'One DFS per unvisited land cell; count the starts.'],
      ['Max Area of Island (695)', 'Make `dfs` return 1 + the sum of the four calls.'],
      ['Surrounded Regions (130)', 'Reverse the question: DFS from every border `O` and mark it safe; every unmarked `O` is surrounded.'],
      ['Pacific Atlantic (417)', 'DFS uphill from each ocean\'s border; the answer is the cells both searches reach.'],
      ['Word Search (79)', 'Backtracking DFS: mark the cell for this path only, and unmark it when you return.'],
      ['Iterative version', 'Replace the recursion with a list used as a stack (or with BFS) when regions can be huge.'],
    ],
    spot: [
      '"Connected", "region", "island", "flood fill", "surrounded".',
      'Count or measure groups of cells (number of islands, max area of an island).',
      'Mark everything reachable from the border (130 Surrounded Regions, 417 Pacific Atlantic).',
    ],
    pitfalls: [
      'Not marking before recursing: two neighbours call each other forever (`RecursionError`).',
      'Skipping the `start == color` check: the fill can never tell filled cells apart and loops.',
      'Deep recursion on big grids: a 1000 × 1000 region passes Python\'s recursion limit; use an explicit stack or BFS.',
      'Grids of strings vs ints: 200 uses `"1"`, not `1`; comparing with the wrong type matches nothing.',
      'Changing the input when the caller needs it: mark in a separate `visited` set if modifying is not allowed (ask).',
    ],
    edgeCases: [
      'The new color equals the old one: return at once, or the fill never ends.',
      'A 1 × 1 grid.',
      'The whole grid is one region: recursion depth up to R · C.',
      'No land at all: the answer is 0.',
    ],
    followUps: [
      ['Complexity?', 'O(R · C) time: each cell is marked once and checked by at most 4 neighbours. O(R · C) space in the worst case for the recursion (one snake-shaped region).'],
      ['DFS or BFS here?', 'Either, since no distances are needed. DFS is shorter; BFS avoids deep recursion. Union-find also works and supports adding land over time (305).'],
      ['Can you do it without modifying the grid?', 'Keep a `visited` set of `(r, c)` (O(R · C) extra), or restore the cells afterwards.'],
      ['What about 8-directional connectivity?', 'Loop over 8 direction pairs instead of 4; nothing else changes.'],
    ],
    takeaway: 'DFS from the start cell: stop outside the grid or at another color; otherwise mark the cell and recurse on its 4 neighbours. Marking first is what makes it finish.',
  },
  complexity: { time: 'O(R·C)', space: 'O(R·C)' },
  scale: { sizes: [3, 4, 6, 8, 10, 12], inputs: { full: (n) => ({ image: JSON.stringify(Array.from({ length: n }, () => Array(n).fill(1))), sr: '0', sc: '0', color: '2' }) } },
  notes: [
    { match: 'start = image[sr][sc]', text: 'The color being replaced.' },
    { match: 'if start == color', text: 'Already that color? Nothing to do (and it avoids an infinite fill).' },
    { match: 'return image', text: 'Done.' },
    { match: 'def dfs(r, c)', text: 'Fill the region containing (r, c).' },
    { match: 'if r < 0 or r >= len(image)', text: 'Outside the grid?' },
    { match: 'return', exact: true, text: 'Stop this branch.' },
    { match: 'if image[r][c] != start', text: 'Different color (a border, or already filled)?' },
    { match: 'image[r][c] = color', text: 'Fill this cell; it now counts as visited.' },
    { match: 'dfs(r + 1, c)', text: 'Spread down.' },
    { match: 'dfs(r - 1, c)', text: 'Spread up.' },
    { match: 'dfs(r, c + 1)', text: 'Spread right.' },
    { match: 'dfs(r, c - 1)', text: 'Spread left.' },
    { match: 'dfs(sr, sc)', text: 'Start the fill.' },
  ],
} satisfies AlgorithmConfig;
