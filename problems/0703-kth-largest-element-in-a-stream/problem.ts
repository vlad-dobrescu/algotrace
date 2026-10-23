import type { ProblemConfig } from '../../src/core/problem.ts';

const stream = (n: number, rand: () => number) => {
  const ops = ['KthLargest'];
  const args: unknown[] = [[3, [5, 1, 9]]];
  for (let i = 0; i < n; i++) { ops.push('add'); args.push([Math.floor(rand() * 1000)]); }
  return { ops: JSON.stringify(ops), args: JSON.stringify(args) };
};

export default {
  id: 703,
  slug: 'kth-largest-element-in-a-stream',
  title: 'Kth Largest Element in a Stream',
  difficulty: 'Easy',
  category: 'Heap / Priority Queue',
  driver: 'obj = KthLargest(*args[0])\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [{ name: 'ops', kind: 'value' }, { name: 'args', kind: 'value' }],
  output: 'value',
  examples: [
    {
      label: 'Example 1',
      args: { ops: '["KthLargest","add","add","add","add","add"]', args: '[[3,[4,5,8,2]],[3],[5],[10],[9],[4]]' },
      expected: '[null,4,5,5,8,8]',
    },
    {
      label: 'Example 2',
      args: { ops: '["KthLargest","add","add","add","add"]', args: '[[4,[7,7,7,7,8,3]],[2],[10],[9],[9]]' },
      expected: '[null,7,7,7,8]',
    },
  ],
  explain: {
    summary: 'Design a class that receives numbers one at a time and, after each `add`, returns the k-th largest number seen so far (counting duplicates).',
    steps: [
      '**Only the k largest numbers matter.** Anything smaller than the current k-th largest can never become the k-th largest again, since numbers are only added.',
      '**Keep them in a min-heap of size k.** A *min-heap* is a binary tree stored in a list where every parent is ≤ its children, so the smallest element is always at index 0. `heapq` implements one: `heappush` and `heappop` cost O(log k), `heapify` turns a list into a heap in O(n).',
      '**The k-th largest is the smallest of the k largest:** `minHeap[0]`.',
      '**add:** push the new number; if the heap now has k + 1 numbers, pop the smallest, which is no longer among the k largest.',
    ],
    example: 'k = 3, nums `[4,5,8,2]`: heapify, then pop 2, leaving {4, 5, 8}. add(3): push 3, pop 3, answer 4. add(5): push, pop 4: {5, 5, 8}, answer 5. add(10): pop 5: {5, 8, 10}, answer 5.',
    time: 'O(n log n) to build from n initial numbers (heapify plus pops); O(log k) per add.',
    space: 'O(k) for the heap.',
    watch: ['The root of the heap is always the answer.'],
  },
  patterns: ['Heap', 'Top k'],
  hints: [
    'Re-sorting after every add is O(n log n) each time. Which numbers do you actually need to remember?',
    'Only the k largest. Among those, which one is the answer?',
    'Keep the k largest in a min-heap; its root is the k-th largest. Push each new number and pop when the heap grows past k.',
  ],
  interview: {
    clarify: ['Can `nums` start with fewer than k numbers? (yes, but there are at least k when add returns)', 'Duplicates count separately? (yes)'],
    edgeCases: ['Initial list shorter than k', 'k = 1 (the maximum so far)', 'Many equal values'],
    bruteForce: 'Keep all numbers and sort after each add: O(n log n) per add.',
    optimize: 'Numbers below the k-th largest are dead forever, so a size-k min-heap suffices: O(log k) per add.',
    followUps: ['Find Median from Data Stream (295): two heaps.', 'Kth Largest Element in an Array (215).'],
  },
  complexity: { time: 'O(log k)', space: 'O(k)' },
  scale: { inputs: { random: (n, r) => stream(n, r) }, note: 'k = 3 and n adds; the time shown is for the whole stream.' },
  view: { hide: ['ops', 'args'] },
  notes: [
    { match: 'self.minHeap, self.k = nums, k', text: 'Keep the numbers and k.' },
    { match: 'heapq.heapify(self.minHeap)', text: 'Rearrange the list into a min-heap (smallest at index 0) in O(n).' },
    { match: 'while len(self.minHeap) > k', text: 'More than k numbers?' },
    { match: 'heapq.heappop(self.minHeap)', text: 'Drop the smallest: it can never be among the k largest again.' },
    { match: 'heapq.heappush(self.minHeap, val)', text: 'Add the new number to the heap.' },
    { match: 'if len(self.minHeap) > self.k', text: 'Now k + 1 numbers?' },
    { match: 'return self.minHeap[0]', text: 'The smallest of the k largest is the k-th largest.' },
  ],
} satisfies ProblemConfig;
