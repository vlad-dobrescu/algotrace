import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 215,
  slug: 'kth-largest-element-in-an-array',
  title: 'Kth Largest Element in an Array',
  difficulty: 'Medium',
  category: 'Heap / Priority Queue',
  driver: 'result = Solution().findKthLargest(nums, k)',
  inputs: [{ name: 'nums', kind: 'value' }, { name: 'k', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[3,2,1,5,6,4]', k: '2' }, expected: '5' },
    { label: 'Example 2', args: { nums: '[3,2,3,1,2,4,5,5,6]', k: '4' }, expected: '4' },
  ],
  explain: {
    summary: 'Return the k-th largest element of `nums` in sorted order (duplicates count: in `[5,5,4]` the 2nd largest is 5). Try to do better than sorting.',
    steps: [
      '**Keep the k largest seen so far** in a min-heap (`heapq`: the smallest element is always at index 0).',
      '**Push every number.** If the heap grows to k + 1, pop its smallest: that number has k larger ones, so it cannot be the k-th largest.',
      '**At the end** the heap holds the k largest numbers, and the smallest of them, `minHeap[0]`, is the k-th largest.',
      'The heap never holds more than k + 1 numbers, so each push and pop costs O(log k).',
    ],
    example: '`[3,2,1,5,6,4]`, k = 2: heap {3}, {2,3} → push 1, pop 1; push 5, pop 2: {3,5}; push 6, pop 3: {5,6}; push 4, pop 4. Root: 5.',
    time: 'O(n log k): n pushes and up to n pops on a heap of size ≤ k + 1.',
    space: 'O(k) for the heap.',
    watch: ['The heap root is the k-th largest among the numbers read so far.'],
  },
  patterns: ['Heap', 'Top k'],
  hints: [
    'Sorting gives O(n log n). Do you need all n numbers in order?',
    'Only the k largest. Which structure keeps "the k largest so far" cheaply?',
    'A min-heap of size k: push each number, pop when it exceeds k. The root is the answer.',
  ],
  interview: {
    clarify: ['k-th largest in sorted order, not k-th distinct? (yes)', 'Is k valid (1 ≤ k ≤ n)? (yes)'],
    edgeCases: ['k = 1 (maximum)', 'k = n (minimum)', 'Duplicates'],
    bruteForce: 'Sort and return `nums[-k]`: O(n log n).',
    optimize: 'A size-k min-heap is O(n log k). Quickselect (partition around a pivot like quicksort, but recurse into one side only) is O(n) on average, O(n²) in the worst case unless the pivot is random.',
    followUps: ['Implement quickselect with a random pivot.', 'Kth Largest Element in a Stream (703).', 'Counting sort when values are small.'],
  },
  complexity: { time: 'O(n log k)', space: 'O(k)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, -1000, 1000), k: '4' }) } },
  notes: [
    { match: 'minHeap = []', text: 'The k largest numbers seen so far; the smallest of them at index 0.' },
    { match: 'for n in nums', text: 'Read every number once.' },
    { match: 'heapq.heappush(minHeap, n)', text: 'Add it to the heap.' },
    { match: 'if len(minHeap) > k', text: 'More than k numbers kept?' },
    { match: 'heapq.heappop(minHeap)', text: 'Drop the smallest: k numbers are bigger than it.' },
    { match: 'return minHeap[0]', text: 'The smallest of the k largest: the k-th largest.' },
  ],
} satisfies ProblemConfig;
