import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 198,
  slug: 'house-robber',
  title: 'House Robber',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  driver: 'result = Solution().rob(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[1,2,3,1]' }, expected: '4' },
    { label: 'Example 2', args: { nums: '[2,7,9,3,1]' }, expected: '12' },
    { label: 'Skip two', args: { nums: '[2,1,1,2]' }, expected: '4' },
  ],
  explain: {
    summary: '`nums[i]` is the money in house i along a street. You cannot rob two adjacent houses. Return the most money you can rob.',
    steps: [
      '**One choice per house.** For house i, either rob it (then house i − 1 is off-limits, so add its money to the best up to i − 2) or skip it (keep the best up to i − 1). best(i) = max(nums[i] + best(i − 2), best(i − 1)).',
      '**Only two previous values matter.** `rob1` is the best up to two houses back and `rob2` the best up to the previous house; both start at 0 (no houses yet).',
      '**Slide.** Compute the new best into `temp`, then shift: `rob1` takes `rob2`\'s value and `rob2` takes the new one.',
      'The last `rob2` is the best for the whole street.',
    ],
    example: '`[2,7,9,3,1]`: bests are 2, 7, 11 (2 + 9), 11 (skip the 3), 12 (11 + 1). Answer 12.',
    time: 'O(n): one pass.',
    space: 'O(1): two running values.',
    watch: ['`rob2` is the best total for the houses seen so far.'],
  },
  patterns: ['DP', 'Take or skip'],
  hints: [
    'For the last house, what are your two options?',
    'Rob it (and use the best result two houses back) or skip it (use the best result one house back).',
    'Scan left to right keeping just those two best values.',
  ],
  interview: {
    clarify: ['Non-negative amounts? (yes)', 'Can the street be empty? (no, at least one house)'],
    edgeCases: ['One house', 'Two houses', 'Skipping two houses in a row is best (`[2,1,1,2]`)'],
    bruteForce: 'Try every valid subset of houses: O(2ⁿ).',
    optimize: 'The best up to house i depends only on the best up to i − 1 and i − 2: O(n) time, O(1) space.',
    followUps: ['House Robber II (213): the street is a circle.', 'House Robber III (337): houses in a binary tree.', 'Return which houses to rob.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, 0, 100) }) } },
  notes: [
    { match: 'rob1, rob2 = 0, 0', text: 'Best total up to two houses back, and up to the previous house.' },
    { match: 'for n in nums', text: 'Decide about each house in turn.' },
    { match: 'temp = max(n + rob1, rob2)', text: 'Rob this house (plus the best two back) or skip it (best one back).' },
    { match: 'rob1 = rob2', text: 'Shift: the previous best is now two back...' },
    { match: 'rob2 = temp', text: '...and the new best is the latest.' },
    { match: 'return rob2', text: 'The best total for the whole street.' },
  ],
} satisfies ProblemConfig;
