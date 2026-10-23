import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 494,
  slug: 'target-sum',
  title: 'Target Sum',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  driver: 'result = Solution().findTargetSumWays(nums, target)',
  inputs: [{ name: 'nums', kind: 'value' }, { name: 'target', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Small', args: { nums: '[1,2,1]', target: '2' }, expected: '2' },
    { label: 'Example 1', args: { nums: '[1,1,1,1,1]', target: '3' }, expected: '5' },
    { label: 'Example 2', args: { nums: '[1]', target: '1' }, expected: '1' },
  ],
  explain: {
    summary: 'Put a `+` or `-` in front of every number in `nums` and add them up. Count the sign choices whose sum is `target`.',
    steps: [
      '**One decision per number:** add it or subtract it. That is 2ⁿ sign patterns.',
      '**The state is (index, running total).** `backtrack(i, total)` counts the ways to finish from number i when the numbers before it sum to `total`. Different sign patterns often reach the same state (+1 −1 and −1 +1 both give 0), so the work can be shared.',
      '**Memoize.** `dp` stores each state\'s count, so each (i, total) pair is solved once.',
      '**Base case:** after the last number, the pattern counts if the total equals the target.',
    ],
    example: '`[1,2,1]`, target 2: +1 +2 −1 = 2 and −1 +2 +1 = 2, so the answer is 2. In Example 1 states repeat: +1 −1 and −1 +1 both reach (2, 0), which is solved only once.',
    time: 'O(n·S): n positions × at most 2S + 1 running totals (S = sum of nums).',
    space: 'O(n·S) for the memo.',
    watch: ['Repeated (i, total) states return from `dp` without exploring again.'],
  },
  patterns: ['DP', 'Memoization', 'Subset sum'],
  hints: [
    'Each number gets one of two signs. How many patterns are there, and what is shared between them?',
    'After deciding the first i signs, only the running total matters for the rest.',
    'Memoize on (index, total): ways(i, t) = ways(i + 1, t + nums[i]) + ways(i + 1, t − nums[i]).',
    'Algebra: the + group must sum to (total + target) / 2, which turns it into a subset-count knapsack.',
  ],
  interview: {
    clarify: ['Non-negative numbers? (yes)', 'Can nums contain zeros? (yes: each zero doubles the count)'],
    edgeCases: ['Zeros in nums', 'Target larger than the total (0)', 'Negative target'],
    bruteForce: 'Try all 2ⁿ sign patterns.',
    optimize: 'Memoizing (i, total) bounds the work by n·(2S + 1). Rewriting it as "count subsets summing to (S + target) / 2" gives a 1-D knapsack in O(n·S) time, O(S) space.',
    followUps: ['Partition Equal Subset Sum (416).', 'Return the sign patterns.'],
  },
  complexity: { time: 'O(n·S)', space: 'O(n·S)' },
  scale: { sizes: [4, 8, 12, 16, 20], inputs: { random: (n, r) => ({ nums: gen.ints(n, r, 0, 3), target: '1' }) } },
  view: { callLabel: { backtrack: '{i},{total}' } },
  notes: [
    { match: 'dp = {}', text: '(index, running total) -> number of ways to finish.' },
    { match: 'def backtrack(i, total)', text: 'Ways to reach target from number i on, with `total` so far.' },
    { match: 'if i == len(nums)', text: 'Every number has a sign?' },
    { match: 'return 1 if total == target else 0', text: 'This pattern counts only if it hits the target.' },
    { match: 'if (i, total) in dp', text: 'Seen this state before?' },
    { match: 'return dp[(i, total)]', text: 'Reuse its count.' },
    { match: 'dp[(i, total)] = backtrack(i + 1, total + nums[i])', text: 'Ways with +nums[i] plus ways with −nums[i].' },
    { match: 'return backtrack(0, 0)', text: 'Start before the first number with total 0.' },
  ],
} satisfies ProblemConfig;
