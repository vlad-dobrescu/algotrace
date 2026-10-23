import type { ProblemConfig } from '../../src/core/problem.ts';

/** n random numbers added one by one, then one findMedian. */
const stream = (n: number, rand: () => number) => {
  const nums = Array.from({ length: n }, () => Math.floor(rand() * 1000));
  return {
    ops: JSON.stringify(['MedianFinder', ...nums.map(() => 'addNum'), 'findMedian']),
    args: JSON.stringify([[], ...nums.map((x) => [x]), []]),
  };
};

export default {
  id: 295,
  slug: 'find-median-from-data-stream',
  title: 'Find Median from Data Stream',
  difficulty: 'Hard',
  category: 'Heap / Priority Queue',
  driver: 'obj = MedianFinder()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [
    { name: 'ops', kind: 'value' },
    { name: 'args', kind: 'value' },
  ],
  output: 'value',
  examples: [
    {
      label: 'Every branch',
      args: { ops: '["MedianFinder","addNum","findMedian","addNum","findMedian","addNum","findMedian","addNum","findMedian","addNum","findMedian","addNum","findMedian"]', args: '[[],[5],[],[15],[],[1],[],[3],[],[8],[],[10],[]]' },
      expected: '[null,null,5,null,10.0,null,5,null,4.0,null,5,null,6.5]',
    },
    {
      label: 'Example 1',
      args: { ops: '["MedianFinder","addNum","addNum","findMedian","addNum","findMedian"]', args: '[[],[1],[2],[],[3],[]]' },
      expected: '[null,null,null,1.5,null,2]',
    },
  ],
  explain: {
    summary: 'Design a structure that takes numbers one at a time (`addNum`) and can return the median of everything added so far (`findMedian`) at any moment.',
    steps: [
      '**Split the numbers into two halves.** `smaller` holds the lower half and `larger` the upper half. The median only depends on the biggest number of the lower half and the smallest of the upper half.',
      '**Two heaps give those two numbers instantly.** `larger` is a min-heap, so `larger[0]` is its smallest. `heapq` only does min-heaps, so `smaller` stores every number negated: its smallest entry is minus the biggest number, and `-smaller[0]` is the biggest of the lower half.',
      '**Add, then repair.** A new number goes into `smaller`. If it is bigger than `larger[0]`, it belongs in the upper half, so it moves over. Then, if one half has 2 more numbers than the other, its top moves across, so the sizes differ by at most 1.',
      '**Read the median from the tops.** An odd count: the bigger half\'s top is the middle number. An even count: the average of the two tops.',
    ],
    example:
      'Add 5, 15, 1, 3: the halves become {1, 3} and {5, 15}, so the median is (3 + 5) / 2 = 4.0. Add 8: it is bigger than 5, so it moves to the upper half {5, 8, 15}, which is now the bigger one: the median is its top, 5.',
    time: 'O(log n) per `addNum`: a constant number of heap pushes and pops. O(1) per `findMedian`: it only reads the two tops.',
    space: 'O(n): every number added is kept in one of the two heaps.',
    watch: [
      '`smaller` shows negated numbers: -5 at the top means 5 is the biggest number of the lower half.',
      'After every `addNum`, the two heaps differ in size by at most 1, and every number in `smaller` is at most `larger[0]`.',
    ],
  },
  patterns: ['Two heaps', 'Design'],
  hints: [
    'The median only depends on the middle one or two numbers. Which structure gives you the middle quickly while numbers keep arriving?',
    'Keep the lower half and the upper half separately. You need the biggest of the lower half and the smallest of the upper half.',
    'A max-heap for the lower half and a min-heap for the upper half. In Python, a max-heap is a min-heap of negated numbers.',
    'After each insert, move one number across when needed so that every lower number ≤ every upper number and the sizes differ by at most 1.',
  ],
  interview: {
    clarify: ['How often is `findMedian` called compared with `addNum`? (both often)', 'Is `findMedian` ever called before any number is added? (no)', 'Integers only? (yes; the median of an even count can be a .5)'],
    edgeCases: ['A single number', 'All numbers equal', 'Numbers arriving in increasing or decreasing order: every insert pushes one across', 'Negative numbers (careful with the negation in the max-heap)'],
    bruteForce: 'Keep a sorted list and insert each number at its place (`bisect.insort`): O(n) per insert because of the shifting, O(1) to read the median.',
    optimize: 'Only the middle matters, so keep two heaps whose tops are the middle: O(log n) per insert, O(1) per median.',
    followUps: ['All numbers in 0..100: a count array gives O(1) inserts and O(100) medians.', '99% of numbers in 0..100: counts for that range plus small heaps for the outliers.', 'Sliding Window Median (480): the same two heaps, with lazy deletion for numbers that leave the window.'],
  },
  complexity: { time: 'O(log n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => stream(n, r) }, note: 'n numbers added, then one findMedian; the time shown is for the whole stream, O(n log n).' },
  view: { hide: ['ops', 'args'], arrays: { 'self.smaller': { label: 'smaller (negated)' }, 'self.larger': { label: 'larger' } } },
  notes: [
    { match: 'self.larger = []', text: '`larger`: a min-heap of the upper half; `larger[0]` is its smallest number.' },
    { match: 'self.smaller = []', text: '`smaller`: the lower half, negated so that the min-heap acts as a max-heap.' },
    { match: 'heapq.heappush(self.smaller, -num)', text: 'Put the new number in the lower half (negated).' },
    { match: 'if self.smaller and self.larger and', text: 'Is the biggest of the lower half bigger than the smallest of the upper half? Then it is on the wrong side.' },
    { match: 'val = -heapq.heappop(self.smaller)', text: 'Take the biggest number out of the lower half (undo the negation).' },
    { match: 'heapq.heappush(self.larger, val)', text: '...and put it in the upper half.' },
    { match: 'if len(self.smaller) > len(self.larger) + 1', text: 'Is the lower half 2 numbers bigger? Then one moves up.' },
    { match: 'if len(self.larger) > len(self.smaller) + 1', text: 'Is the upper half 2 numbers bigger? Then one moves down.' },
    { match: 'val = heapq.heappop(self.larger)', text: 'Take the smallest number out of the upper half...' },
    { match: 'heapq.heappush(self.smaller, -val)', text: '...and put it in the lower half, negated.' },
    { match: 'if len(self.smaller) > len(self.larger):', text: 'More numbers in the lower half (odd count)?' },
    { match: 'return -self.smaller[0]', text: 'Then its biggest number is the middle one.' },
    { match: 'if len(self.larger) > len(self.smaller):', text: 'More numbers in the upper half (odd count)?' },
    { match: 'return self.larger[0]', text: 'Then its smallest number is the middle one.' },
    { match: 'return ((-self.smaller[0])', text: 'Same size (even count): the median is the average of the two middle numbers.' },
  ],
} satisfies ProblemConfig;
