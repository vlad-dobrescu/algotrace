import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 739,
  slug: 'daily-temperatures',
  title: 'Daily Temperatures',
  difficulty: 'Medium',
  category: 'Stack',
  driver: 'result = Solution().dailyTemperatures(temperatures)',
  inputs: [{ name: 'temperatures', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { temperatures: '[73,74,75,71,69,72,76,73]' }, expected: '[1,1,4,2,1,1,0,0]' },
    { label: 'Example 2', args: { temperatures: '[30,40,50,60]' }, expected: '[1,1,1,0]' },
    { label: 'Example 3', args: { temperatures: '[30,60,90]' }, expected: '[1,1,0]' },
  ],
  explain: {
    summary: 'For each day, return how many days you have to wait for a strictly warmer temperature, or 0 if none comes.',
    steps: [
      '**Days still waiting go on a stack.** A day leaves the stack the moment a warmer day arrives, so the stack only holds days whose answer is unknown.',
      '**The stack is monotonic.** From bottom to top its temperatures never increase: a warmer day would already have popped the cooler ones below it. A *monotonic stack* is a stack kept sorted this way.',
      '**A new day resolves the cooler days on top.** While today is warmer than the top, pop it and set its answer to `i - stackInd`, the distance in days. Stop at the first day that is not cooler: everything under it is at least as warm.',
      '**Then today waits too:** push `(t, i)`. Days left on the stack at the end never got a warmer day and keep their 0.',
    ],
    example: 'For `[73,74,75,71,69,72,76,73]`: 75, 71, 69 wait on the stack. 72 pops 69 (1 day) and 71 (2 days), then stops at 75. 76 pops 72 (1) and 75 (4 days: index 6 − 2).',
    time: 'O(n): every day is pushed once and popped at most once (n = number of days).',
    space: 'O(n) for the stack (a strictly falling sequence never pops).',
    watch: ['Temperatures on `stack` never increase from bottom to top.'],
  },
  patterns: ['Monotonic stack'],
  hints: [
    'For each day, scanning ahead for a warmer day is O(n²). Think the other way: when a warm day arrives, which earlier days does it answer?',
    'All the earlier, cooler days that are still waiting. Which of them are the most recent?',
    'Keep waiting days on a stack; a new day pops every cooler day on top and fills in their answers.',
  ],
  interview: {
    clarify: ['Strictly warmer? (yes)', 'Temperature range? (30 to 100, which allows a bucket approach too)'],
    edgeCases: ['Strictly decreasing temperatures (all 0)', 'Equal temperatures (equal is not warmer)', 'One day'],
    bruteForce: 'For each day, scan forward until a warmer one: O(n²).',
    optimize: 'The scans repeat work. A monotonic stack lets each day be resolved exactly once, when its warmer day arrives: O(n).',
    followUps: ['Next Greater Element I/II (496, 503).', 'Iterate from the right and jump using already computed answers (O(1) extra space).'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: {
    inputs: {
      random: (n, r) => ({ temperatures: gen.ints(n, r, 30, 100) }),
      falling: (n) => ({ temperatures: JSON.stringify(Array.from({ length: n }, (_, i) => 100 - (i % 70))) }),
    },
  },
  // `stack[-1][1]` reads like a grid index; it is a stack of pairs
  view: { arrays: { stack: { as: 'stack' } } },
  notes: [
    { match: 'res = [0] * len(temperatures)', text: 'Answers; days that never see a warmer day keep 0.' },
    { match: 'stack = []', text: 'Days still waiting for a warmer day, as (temperature, index).' },
    { match: 'for i, t in enumerate(temperatures)', text: 'Today is day i with temperature t.' },
    { match: 'while stack and t > stack[-1][0]', text: 'Is today warmer than the most recent waiting day?' },
    { match: 'stackT, stackInd = stack.pop()', text: 'That day\'s wait is over: take it off the stack.' },
    { match: 'res[stackInd] = i - stackInd', text: 'It waited i − stackInd days.' },
    { match: 'stack.append((t, i))', text: 'Today now waits for a warmer day.' },
    { match: 'return res', text: 'Return the result.' },
  ],
} satisfies ProblemConfig;
