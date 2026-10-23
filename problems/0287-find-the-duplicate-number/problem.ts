import type { ProblemConfig } from '../../src/core/problem.ts';

const withDup = (n: number, rand: () => number) => {
  const a = Array.from({ length: n }, (_, i) => i + 1);
  a.push(1 + Math.floor(rand() * n));
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return JSON.stringify(a);
};

export default {
  id: 287,
  slug: 'find-the-duplicate-number',
  title: 'Find the Duplicate Number',
  difficulty: 'Medium',
  category: 'Linked List',
  driver: 'result = Solution().findDuplicate(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[1,3,4,2,2]' }, expected: '2' },
    { label: 'Example 2', args: { nums: '[3,1,3,4,2]' }, expected: '3' },
    { label: 'Example 3', args: { nums: '[3,3,3,3,3]' }, expected: '3' },
  ],
  explain: {
    summary: '`nums` has n + 1 integers, each between 1 and n, so at least one value repeats; exactly one value does (possibly many times). Find it without modifying `nums` and with O(1) extra space.',
    steps: [
      '**Read the array as a linked list.** Treat index i as a node whose `next` is `nums[i]`. Every value is a valid index (1..n), so you can always follow it.',
      '**The duplicate is where a cycle starts.** Two different indices hold the duplicate value d, so two arrows point into node d. Starting from 0 (which no arrow points to), the walk must enter a cycle, and d is the node where it is entered.',
      '**Phase 1: Floyd\'s cycle detection.** `slow` follows one arrow per step, `fast` two (`nums[nums[fast]]`). They meet somewhere inside the cycle.',
      '**Phase 2: find the entrance.** Start `slow2` at 0 and move it and `slow` one step at a time. They meet exactly at the cycle entrance. (If the tail before the cycle has length p and the cycle length c, the meeting point is p steps before the entrance going round the cycle, modulo c.)',
    ],
    example: '`[1,3,4,2,2]`: arrows 0→1→3→2→4→2→4… The cycle is 2→4→2, entered at 2. Phase 1: slow visits 1, 3, 2, 4 and fast 3, 4, 4, 4, so they meet at 4. Phase 2: slow2 goes 1, 3, 2 while slow goes 2, 4, 2: they meet at 2, the answer.',
    time: 'O(n): both phases take a linear number of steps.',
    space: 'O(1): a few indices, and the array is not modified.',
    watch: ['`slow`, `fast` and `slow2` are indices; following one means jumping to `nums[i]`.'],
  },
  patterns: ['Fast and slow pointers', 'Cycle detection'],
  hints: [
    'Sorting or a set is easy but breaks the constraints. Every value is a valid index: what structure does "follow the value as an index" form?',
    'A linked list where index i points to nums[i]. What does a duplicate value create?',
    'Two arrows into the same node: a cycle whose entrance is the duplicate. Use Floyd\'s algorithm to find the entrance.',
  ],
  interview: {
    clarify: ['Can I modify the array? (no)', 'Extra space? (O(1))', 'Can the duplicate repeat more than twice? (yes)'],
    edgeCases: ['The duplicate appears many times (`[3,3,3,3,3]`)', 'n = 1 (`[1,1]`)'],
    bruteForce: 'A set of seen values: O(n) time, O(n) space. Sorting: O(n log n), but modifies the array.',
    optimize: 'The array is a functional graph; Floyd\'s cycle detection finds the cycle entrance (the duplicate) in O(n) time and O(1) space. Binary search on the value range (count values ≤ mid) is an O(n log n), O(1)-space alternative.',
    followUps: ['Linked List Cycle II (142): the same phase 2.', 'Missing Number (268).'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: withDup(n, r) }) } },
  notes: [
    { match: 'slow, fast = 0, 0', text: 'Both start at index 0, which no arrow points to.' },
    { match: 'slow = nums[slow]', text: 'Slow follows one arrow.' },
    { match: 'fast = nums[nums[fast]]', text: 'Fast follows two arrows.' },
    { match: 'if slow == fast', text: 'Have they met inside the cycle?' },
    { match: 'break', text: 'Phase 1 done.' },
    { match: 'slow2 = 0', text: 'Phase 2: a second slow pointer from the start.' },
    { match: 'while True', text: 'Repeat until the pointers meet.' },
    { match: 'slow2 = nums[slow2]', text: 'Both move one step.' },
    { match: 'if slow == slow2', text: 'Did they meet? That is the cycle entrance.' },
    { match: 'return slow', text: 'The cycle entrance is the duplicate value.' },
  ],
} satisfies ProblemConfig;
