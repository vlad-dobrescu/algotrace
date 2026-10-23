import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 70,
  slug: 'climbing-stairs',
  title: 'Climbing Stairs',
  difficulty: 'Easy',
  category: '1-D Dynamic Programming',
  driver: 'result = Solution().climbStairs(n)',
  inputs: [{ name: 'n', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { n: '2' }, expected: '2' },
    { label: 'Example 2', args: { n: '3' }, expected: '3' },
    { label: 'n = 6', args: { n: '6' }, expected: '13' },
  ],
  explain: {
    summary: 'You climb a staircase of n steps, taking 1 or 2 steps at a time. In how many distinct ways can you reach the top?',
    steps: [
      '**Think about the last move.** To stand on step i you came from step i − 1 (one step) or i − 2 (two steps). So ways(i) = ways(i − 1) + ways(i − 2): the Fibonacci recurrence.',
      '**This is dynamic programming (DP):** the answer for i is built from answers to smaller subproblems, each computed once instead of re-exploring every path (a plain recursion would be O(2ⁿ)).',
      '**Two variables are enough.** Each value needs only the two before it. Read from the top down: `one` is the number of ways from the step just below, `two` from two below; both start at 1 (the top itself, and one step under it).',
      '**Slide them.** The new `one` is `one + two`; the old `one` becomes `two`. `temp` keeps the old value during the update.',
    ],
    example: 'n = 6: the pairs go (1,1) → (2,1) → (3,2) → (5,3) → (8,5) → (13,8). Answer 13.',
    time: 'O(n): n − 1 updates.',
    space: 'O(1): two numbers instead of an array of n.',
    watch: ['`one` and `two` are the last two Fibonacci numbers.'],
  },
  patterns: ['DP', 'Fibonacci'],
  hints: [
    'How can you arrive at step n?',
    'From step n − 1 or from step n − 2. So the count for n is the sum of the counts for n − 1 and n − 2.',
    'Compute bottom-up keeping only the last two values.',
  ],
  interview: {
    clarify: ['Range of n? (1 to 45, so the answer fits in an int)', 'Only 1 or 2 steps at a time? (yes)'],
    edgeCases: ['n = 1', 'n = 2'],
    bruteForce: 'Recursion trying 1 and 2 at every step: O(2ⁿ).',
    optimize: 'Each subproblem is needed many times; computing each once (memoization or bottom-up) gives O(n), and keeping only two values gives O(1) space.',
    followUps: ['Steps of size 1..k (sliding sum).', 'Matrix exponentiation for O(log n).', 'Min Cost Climbing Stairs (746).'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { sizes: [2, 8, 16, 32, 64, 128], inputs: { n: (n) => ({ n: String(n) }) } },
  notes: [
    { match: 'one, two = 1, 1', text: 'Ways to finish from the last two positions (both 1).' },
    { match: 'for i in range(n - 1)', text: 'Move one step further from the top, n − 1 times.' },
    { match: 'temp = one', text: 'Keep the old value.' },
    { match: 'one = one + two', text: 'Ways from here = ways after a 1-step + ways after a 2-step.' },
    { match: 'two = temp', text: 'Shift the window down by one step.' },
    { match: 'return one', text: 'Ways to climb from the bottom.' },
  ],
} satisfies ProblemConfig;
