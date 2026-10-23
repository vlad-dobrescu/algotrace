import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 84,
  slug: 'largest-rectangle-in-histogram',
  title: 'Largest Rectangle in Histogram',
  difficulty: 'Hard',
  category: 'Stack',
  driver: 'result = Solution().largestRectangleArea(heights)',
  inputs: [{ name: 'heights', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { heights: '[2,1,5,6,2,3]' }, expected: '10' },
    { label: 'Example 2', args: { heights: '[2,4]' }, expected: '4' },
    { label: 'Rising', args: { heights: '[1,2,3,4,5]' }, expected: '9' },
  ],
  explain: {
    summary: '`heights` are the bars of a histogram, each 1 wide. Return the area of the largest rectangle that fits inside it.',
    steps: [
      '**Every best rectangle has the height of some bar** (its shortest bar). For bar `h`, the rectangle stretches left and right until a shorter bar blocks it.',
      '**A stack of bars that can still extend right.** It holds `(start, height)` with heights increasing from bottom to top: `start` is how far left that height reaches.',
      '**A shorter bar ends the taller ones.** When `h` is lower than the top, the top\'s rectangle cannot extend past i: its area is `height * (i - index)`. Pop it.',
      '**The new bar extends left.** It reaches back to the start of the last bar it popped (those were all taller), so push `(start, h)` with that earlier start.',
      '**Leftovers reach the end.** Bars still on the stack were never blocked on the right, so their width runs to `len(heights)`.',
    ],
    example: 'For `[2,1,5,6,2,3]`: at the 2 (i = 4), pop 6 (area 6·1 = 6) and 5 (5·2 = 10); push (2, 2), since height 2 reaches back to index 2. At the end the stack is (0,1), (2,2), (5,3): areas 1·6, 2·4, 3·1. Best: 10.',
    time: 'O(n): each bar is pushed and popped at most once (n = len(heights)).',
    space: 'O(n) for the stack.',
    watch: ['Heights on `stack` increase from bottom to top; a pop means a rectangle just ended at i.'],
  },
  patterns: ['Monotonic stack'],
  hints: [
    'Fix a bar and assume it is the shortest bar of the rectangle. How wide can the rectangle be?',
    'Until the first shorter bar on each side. Finding those for every bar naively is O(n²).',
    'Keep bars on a stack in increasing height. A shorter bar pops the taller ones: each popped bar now knows its right boundary, and its left boundary is where it started.',
    'Push the new bar with the start index of the last bar it popped, and finish the leftovers with width up to n.',
  ],
  interview: {
    clarify: ['Width of each bar? (1)', 'Can heights be 0? (yes)'],
    edgeCases: ['One bar', 'Increasing heights (nothing pops until the end)', 'Equal heights', 'A zero-height bar splits the histogram'],
    bruteForce: 'For every pair (i, j), area = min(heights[i..j]) × width: O(n²) with a running minimum.',
    optimize: 'Each bar needs only its nearest shorter bars on both sides; a monotonic stack finds all of them in one pass: O(n).',
    followUps: ['Maximal Rectangle (85): run this on each row of a binary matrix.'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: {
    inputs: {
      random: (n, r) => ({ heights: gen.ints(n, r, 0, 20) }),
      rising: (n) => ({ heights: JSON.stringify(Array.from({ length: n }, (_, i) => i + 1)) }),
    },
  },
  // `stack[-1][1]` reads like a grid index; it is a stack of pairs
  view: { arrays: { stack: { as: 'stack' } } },
  notes: [
    { match: 'maxArea = 0', text: 'The largest rectangle so far.' },
    { match: 'stack = []', text: 'Bars that can still extend right, as (start index, height); heights increase upwards.' },
    { match: 'for i, h in enumerate(heights)', text: 'Bar i with height h.' },
    { match: 'start = i', text: 'By default, a rectangle of height h starts here.' },
    { match: 'while stack and stack[-1][1] > h', text: 'Is the top bar taller? Then its rectangle cannot extend past i.' },
    { match: 'index, height = stack.pop()', text: 'Close that rectangle.' },
    { match: 'maxArea = max(maxArea, height * (i - index))', text: 'It spans from its start up to i − 1.' },
    { match: 'start = index', text: 'Height h also fits over the popped (taller) bars: extend its start left.' },
    { match: 'stack.append((start, h))', text: 'This height waits to see how far right it reaches.' },
    { match: 'for i, h in stack', text: 'Bars never blocked on the right...' },
    { match: 'maxArea = max(maxArea, h * (len(heights) - i))', text: '...reach all the way to the end.' },
    { match: 'return maxArea', text: 'Return the result.' },
  ],
} satisfies ProblemConfig;
