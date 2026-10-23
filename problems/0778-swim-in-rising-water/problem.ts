import type { ProblemConfig } from '../../src/core/problem.ts';

const perm = (n: number, rand: () => number) => {
  const a = Array.from({ length: n * n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return JSON.stringify(Array.from({ length: n }, (_, r) => a.slice(r * n, r * n + n)));
};

export default {
  id: 778,
  slug: 'swim-in-rising-water',
  title: 'Swim in Rising Water',
  difficulty: 'Hard',
  category: 'Advanced Graphs',
  driver: 'result = Solution().swimInWater(grid)',
  inputs: [{ name: 'grid', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { grid: '[[0,2],[1,3]]' }, expected: '3' },
    { label: 'Example 2', args: { grid: '[[0,1,2,3,4],[24,23,22,21,5],[12,13,14,15,16],[11,17,18,19,20],[10,9,8,7,6]]' }, expected: '16' },
    { label: 'Detour', args: { grid: '[[0,8,2],[1,7,3],[4,5,6]]' }, expected: '6' },
  ],
  explain: {
    summary: '`grid[r][c]` is the elevation of each cell (a permutation of 0..n²−1). At time t the water is t deep everywhere, and you can swim between adjacent cells when both elevations are ≤ t. Return the earliest time you can get from the top-left to the bottom-right cell.',
    steps: [
      '**The cost of a path is its highest cell.** You can traverse it once the water covers its tallest elevation. So find the path whose maximum elevation is smallest.',
      '**Dijkstra with "max" instead of "+".** A min-heap holds `[time, r, c]`, where time is the highest elevation on the best path to that cell. Moving to a neighbour costs `max(t, grid[neiR][neiC])`.',
      '**Always expand the cell with the lowest time.** Like Dijkstra, the first time the target is popped, its time is optimal: every other route passes through cells with time at least as large.',
      '**Mark cells when pushing.** Here a cell\'s first push is already optimal (its time can only be the max of something ≥ the current t), so pushing it once is enough.',
    ],
    example: '"Detour": from 0, neighbours 8 and 1 are pushed; take 1, then 4, then 5, then 6 (the target): the highest cell on that path is 6. Going right through 8 or 7 would need time 8 or 7.',
    time: 'O(n² log n): each of the n² cells is pushed once, at O(log n²) per heap operation.',
    space: 'O(n²) for the heap and `visit`.',
    watch: ['The heap root is the reachable cell needing the least water; `t` never decreases.'],
  },
  patterns: ['Dijkstra', 'Minimax path', 'Heap'],
  hints: [
    'For a fixed path, at what time can you swim it?',
    'Once the water reaches the path\'s highest cell. You want the path whose maximum is smallest.',
    'Run Dijkstra where a path\'s cost is the max elevation along it: a min-heap of (max so far, r, c).',
    'Alternatives: binary search on t with a flood fill, or add cells in increasing elevation with union-find.',
  ],
  interview: {
    clarify: ['Four directions only? (yes)', 'Are elevations distinct (0..n²−1)? (yes)'],
    edgeCases: ['1×1 grid (answer grid[0][0])', 'The start or end is the highest cell', 'A straight path is not the best'],
    bruteForce: 'Try t = 0, 1, 2, ... and flood fill each time: O(n⁴).',
    optimize: 'Dijkstra on the max-cost: O(n² log n). Or binary search on t: O(n² log n²).',
    followUps: ['Path With Minimum Effort (1631): the max of differences.', 'Last Day Where You Can Still Cross (1970).'],
  },
  complexity: { time: 'O(n² log n)', space: 'O(n²)' },
  scale: { sizes: [2, 4, 6, 8, 12], inputs: { random: (n, r) => ({ grid: perm(n, r) }) } },
  view: { hide: ['directions'] },
  notes: [
    { match: 'N = len(grid)', text: 'The grid is N × N.' },
    { match: 'visit = set()', text: 'Cells already pushed onto the heap.' },
    { match: 'minH = [[grid[0][0], 0, 0]]', text: 'Candidates [time needed, r, c]; the start needs its own elevation.' },
    { match: 'directions = [', text: 'Right, left, down, up.' },
    { match: 'visit.add((0, 0))', text: 'The start is already queued.' },
    { match: 'while minH', text: 'Expand cells in order of the water level they need.' },
    { match: 't, r, c = heapq.heappop(minH)', text: 'The reachable cell needing the least water.' },
    { match: 'if r == N - 1 and c == N - 1', text: 'Is it the bottom-right corner?' },
    { match: 'return t', text: 'The earliest time to reach it.' },
    { match: 'for dr, dc in directions', text: 'Its four neighbours.' },
    { match: 'neiR, neiC = r + dr, c + dc', text: 'Neighbour coordinates.' },
    { match: 'if (neiR < 0 or neiC < 0', text: 'Off the grid or already queued?' },
    { match: 'continue', text: 'Skip it.' },
    { match: 'visit.add((neiR, neiC))', text: 'Queue it once.' },
    { match: 'heapq.heappush(minH, [max(t, grid[neiR][neiC])', text: 'To swim there the water must cover both the path so far and this cell.' },
  ],
} satisfies ProblemConfig;
