import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'grid-bfs',
  title: 'BFS on a grid: shortest path through open cells',
  category: 'Graphs',
  order: 1,
  blurb: 'Each cell is a node with 4 neighbours; BFS reaches cells in order of distance.',
  usedBy: [994, 286, 1091, 542],
  driver: 'result = Solution().shortestPath(grid)',
  inputs: [{ name: 'grid', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Maze', args: { grid: '[[0,0,1,0],[1,0,1,0],[0,0,0,0],[0,1,1,0]]' }, expected: '6' },
    { label: 'Blocked', args: { grid: '[[0,1],[1,0]]' }, expected: '-1' },
  ],
  explain: {
    summary: 'In a grid of 0 (open) and 1 (wall), return the fewest steps from the top-left cell to the bottom-right one, moving up, down, left or right, or -1.',
    time: 'O(R · C): every cell is queued at most once and checks its 4 neighbours, at most 4·R·C checks: 4·10⁶ for a 1000 × 1000 grid.',
    space: 'O(R · C) for `dist` and the queue.',
  },
  lesson: {
    why: 'The fewest moves through a maze, the minutes until every orange rots, the distance to the nearest gate: shortest paths on a grid where every move costs the same. Trying all paths is exponential. **BFS** solves it in one sweep: it reaches cells in rings of increasing distance, so the first time it reaches a cell is along a shortest path, and each of the R · C cells is handled once.',
    idea: 'Pour water at the start cell. It spreads one cell per second in every open direction, so after d seconds it has reached exactly the cells at distance d. The first moment the water touches the exit is the shortest distance. BFS is that spreading: a queue holds the edge of the water, and each cell is wetted once.',
    terms: [
      ['Grid as a graph', 'Each open cell is a node, connected to its up to 4 open neighbours. No adjacency list is needed: the neighbours are `(r ± 1, c)` and `(r, c ± 1)`.'],
      ['Frontier', 'The cells found but not expanded yet: the queue.'],
      ['`dist`', 'A dict from each discovered cell to its distance from the start. Being in `dist` also means "already seen".'],
      ['Direction list', '`((1, 0), (-1, 0), (0, 1), (0, -1))`: one loop over these replaces four copies of the neighbour code. Add the 4 diagonals for 8-directional moves.'],
      ['Multi-source BFS', 'Starting with several cells in the queue at distance 0; each cell then gets its distance to the *nearest* source.'],
    ],
    steps: [
      {
        title: 'Start the queue at the source',
        text: '`q = deque([(0, 0)])` and `dist = {(0, 0): 0}`.',
      },
      {
        title: 'Pop the oldest cell',
        text: '`r, c = q.popleft()`. Cells leave the queue in order of distance: every distance-d cell is queued before any distance-(d + 1) cell, because a d + 1 cell is only queued while a distance-d cell is expanded.',
      },
      {
        title: 'First arrival is the shortest',
        text: 'When the target is popped, return its distance. Any other path to it would be found from a cell at least as far away, so it cannot be shorter.',
      },
      {
        title: 'Queue each usable neighbour once',
        text: 'A neighbour counts if it is inside the grid, open (0), and not in `dist` yet. Give it `dist[(r, c)] + 1` and append it. Marking it *when queued*, not when popped, stops the same cell from being queued twice.',
      },
      {
        title: 'Several starts at once',
        text: 'Multi-source BFS (994 Rotting Oranges, 286 Walls and Gates) puts every source in the queue at distance 0 before the loop. Everything else stays the same.',
      },
    ],
    trace: {
      caption: 'The maze `[[0,0,1,0],[1,0,1,0],[0,0,0,0],[0,1,1,0]]` (1 = wall), from (0,0) to (3,3).',
      head: ['Pop', 'Its distance', 'Newly queued (distance)'],
      rows: [
        ['(0,0)', '0', '(0,1) 1'],
        ['(0,1)', '1', '(1,1) 2'],
        ['(1,1)', '2', '(2,1) 3'],
        ['(2,1)', '3', '(2,2) 4, (2,0) 4'],
        ['(2,2)', '4', '(2,3) 5'],
        ['(2,0)', '4', '(3,0) 5'],
        ['(2,3)', '5', '(3,3) 6, (1,3) 6'],
        ['(3,0)', '5', 'none: walls and seen cells all around'],
        ['(3,3)', '6', 'the target: return 6'],
      ],
      note: 'Cells came out in distance order: 0, 1, 2, 3, 4, 4, 5, 5, 6.',
    },
    template: {
      note: 'Shortest path from one or many sources. For many sources, just put them all in the queue at the start.',
      code: `from collections import deque

def bfs(grid, sources):
    rows, cols = len(grid), len(grid[0])
    q = deque(sources)
    dist = {cell: 0 for cell in sources}
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and (nr, nc) not in dist:
                dist[(nr, nc)] = dist[(r, c)] + 1     # mark when queued
                q.append((nr, nc))
    return dist

# Rounds (994 Rotting Oranges): process len(q) cells per minute
# minutes = 0
# while q and fresh:
#     for _ in range(len(q)): ...
#     minutes += 1`,
    },
    variants: [
      ['Shortest Path in Binary Matrix (1091)', '8 directions, and the path length counts cells, so start at 1.'],
      ['Rotting Oranges (994)', 'Multi-source: all rotten oranges start in the queue. Count rounds; check whether any fresh orange is left at the end.'],
      ['Walls and Gates (286), 01 Matrix (542)', 'Multi-source from every gate or every 0: one BFS gives every cell its nearest distance in O(R · C).'],
      ['Shortest path with k obstacle removals (1293)', 'The state is `(r, c, removals_left)`: BFS over states, not just cells.'],
      ['0-1 BFS', 'Moves cost 0 or 1: use a deque, push 0-cost moves to the front and 1-cost moves to the back.'],
    ],
    spot: [
      '"Fewest steps / moves / minutes" on a grid or graph where every move costs the same.',
      'Several sources spreading at once: rotting oranges, fire, the distance to the nearest gate.',
      '"Nearest" anything in an unweighted grid.',
    ],
    pitfalls: [
      'Marking cells when they are popped instead of when queued: the same cell gets queued many times.',
      'Using DFS for shortest paths: it finds *a* path, not the shortest one.',
      'Reading `grid[nr][nc]` before the bounds check: negative indexes wrap around in Python instead of failing.',
      'Running one BFS per source in multi-source problems: O(sources · R · C) instead of one O(R · C) pass.',
      'Forgetting that the start or the target itself can be blocked.',
    ],
    edgeCases: [
      'Start blocked (`grid[0][0] == 1`): return -1 immediately.',
      'Start equals target (a 1 × 1 grid): distance 0.',
      'No path: the queue empties without reaching the target; return -1.',
      'One row or one column: the bounds check must handle `rows == 1` or `cols == 1`.',
    ],
    followUps: [
      ['Why does BFS give the shortest path?', 'It pops cells in order of distance: all cells at distance d leave the queue before any at d + 1. So the first time a cell is reached, no shorter route exists.'],
      ['Complexity?', 'O(R · C) time: each cell is queued once and checks 4 neighbours. O(R · C) space for `dist` and the queue.'],
      ['How do you return the path, not just its length?', 'Store `parent[(nr, nc)] = (r, c)` when queueing, then walk back from the target.'],
      ['What if moves have different costs?', 'Dijkstra with a heap; for costs of only 0 and 1, a 0-1 BFS with a deque.'],
    ],
    takeaway: 'BFS reaches cells in order of distance, so the first arrival is the shortest path. Queue each cell once, with its distance, and stop when the target comes out.',
  },
  complexity: { time: 'O(R·C)', space: 'O(R·C)' },
  scale: { sizes: [3, 4, 6, 8, 10, 12], inputs: { open: (n, r) => ({ grid: gen.grid(n, n, r, 0.15, 1, 0).replace(/^\[\[1/, '[[0') }) }, note: 'n×n grids with few walls: n² cells.' },
  notes: [
    { match: 'rows, cols = len(grid), len(grid[0])', text: 'Grid size.' },
    { match: 'if grid[0][0] == 1', text: 'Start cell blocked?' },
    { match: 'return -1', text: 'No path.' },
    { match: 'q = deque([(0, 0)])', text: 'The BFS frontier starts at the top-left cell.' },
    { match: 'dist = {(0, 0): 0}', text: 'Distance of every discovered cell (also the visited set).' },
    { match: 'while q:', text: 'Cells left to expand?' },
    { match: 'r, c = q.popleft()', text: 'Expand the oldest cell in the queue (nearest first).' },
    { match: 'if (r, c) == (rows - 1, cols - 1)', text: 'Reached the target?' },
    { match: 'return dist[(r, c)]', text: 'First arrival = shortest distance.' },
    { match: 'for dr, dc in', text: 'Try the 4 directions.' },
    { match: 'nr, nc = r + dr, c + dc', text: 'Neighbour cell.' },
    { match: 'if 0 <= nr < rows', text: 'Inside the grid, open, and not discovered yet?' },
    { match: 'dist[(nr, nc)] = dist[(r, c)] + 1', text: 'One step further than the current cell.' },
    { match: 'q.append((nr, nc))', text: 'Expand it later, after everything nearer.' },
  ],
} satisfies AlgorithmConfig;
