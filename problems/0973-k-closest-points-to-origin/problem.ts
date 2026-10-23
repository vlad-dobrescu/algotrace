import type { ProblemConfig } from '../../src/core/problem.ts';

const points = (n: number, rand: () => number) =>
  JSON.stringify(Array.from({ length: n }, () => [Math.floor(rand() * 200) - 100, Math.floor(rand() * 200) - 100]));

export default {
  id: 973,
  slug: 'k-closest-points-to-origin',
  title: 'K Closest Points to Origin',
  difficulty: 'Medium',
  category: 'Heap / Priority Queue',
  driver: 'result = Solution().kClosest(points, k)',
  inputs: [{ name: 'points', kind: 'value' }, { name: 'k', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { points: '[[1,3],[-2,2]]', k: '1' }, expected: '[[-2,2]]' },
    { label: 'Example 2', args: { points: '[[3,3],[5,-1],[-2,4]]', k: '2' }, expected: '[[3,3],[-2,4]]' },
    { label: 'More points', args: { points: '[[0,4],[1,1],[-3,-3],[2,-1],[5,0]]', k: '3' }, expected: '[[1,1],[2,-1],[0,4]]' },
  ],
  explain: {
    summary: 'Return the `k` points closest to the origin (0, 0), by Euclidean distance. The answer is unique; any order is accepted.',
    steps: [
      '**Skip the square root.** Distance is √(x² + y²), and √ preserves order, so comparing x² + y² is enough and stays in integers. `x ** 2` is Python\'s power operator.',
      '**Heap by distance.** Store `[dist, x, y]`: Python compares lists element by element, so the heap orders by `dist` first.',
      '**`heapify` is O(n)**: it builds the heap bottom-up in place, cheaper than n pushes.',
      '**Pop k times.** Each pop returns the closest remaining point.',
    ],
    example: '`[[3,3],[5,-1],[-2,4]]`, k = 2: squared distances 18, 26, 20. Pop 18 → [3,3], then 20 → [-2,4].',
    time: 'O(n + k log n): heapify is O(n), then k pops at O(log n) each.',
    space: 'O(n) for the heap.',
    watch: ['The heap root is always the closest point not yet taken.'],
  },
  patterns: ['Heap', 'Top k'],
  hints: [
    'Sorting all points by distance works in O(n log n). Do you need the full order?',
    'Only the k smallest distances. A heap gives the smallest repeatedly.',
    'Heapify [distance², x, y] triples and pop k times (or keep a max-heap of size k for O(n log k)).',
  ],
  interview: {
    clarify: ['Any output order? (yes)', 'Is the answer unique (no ties at the boundary)? (yes)'],
    edgeCases: ['k equals the number of points', 'Points at the origin', 'Equal distances'],
    bruteForce: 'Sort all points by distance and take the first k: O(n log n).',
    optimize: 'Heapify + k pops is O(n + k log n); a size-k max-heap is O(n log k) with O(k) space; quickselect is O(n) on average.',
    followUps: ['A stream of points: keep a size-k max-heap.', 'Kth Largest Element in an Array (215).'],
  },
  complexity: { time: 'O(n + k log n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ points: points(n, r), k: '3' }) } },
  notes: [
    { match: 'minHeap = []', text: 'Points with their squared distances.' },
    { match: 'for x, y in points', text: 'Each point, unpacked into x and y.' },
    { match: 'dist = (x ** 2) + (y ** 2)', text: 'Squared distance: same order as the real distance, no square root.' },
    { match: 'minHeap.append([dist, x, y])', text: 'Distance first, so it decides the order.' },
    { match: 'heapq.heapify(minHeap)', text: 'Build the min-heap in O(n): the closest point is at index 0.' },
    { match: 'res = []', text: 'The closest points found.' },
    { match: 'while k > 0', text: 'Take k points.' },
    { match: 'dist, x, y = heapq.heappop(minHeap)', text: 'Remove the closest remaining point.' },
    { match: 'res.append([x, y])', text: 'Add it to the answer.' },
    { match: 'k -= 1', text: 'One fewer to take.' },
    { match: 'return res', text: 'The k closest points.' },
  ],
} satisfies ProblemConfig;
