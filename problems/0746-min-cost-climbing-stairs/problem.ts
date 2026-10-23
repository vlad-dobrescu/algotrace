import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 746,
  slug: 'min-cost-climbing-stairs',
  title: 'Min Cost Climbing Stairs',
  difficulty: 'Easy',
  category: '1-D Dynamic Programming',
  driver: 'result = Solution().minCostClimbingStairs(cost)',
  inputs: [{ name: 'cost', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { cost: '[10,15,20]' }, expected: '15' },
    { label: 'Example 2', args: { cost: '[1,100,1,1,1,100,1,1,100,1]' }, expected: '6' },
  ],
  explain: {
    summary: 'Stepping on stair i costs `cost[i]`; after paying you may climb 1 or 2 stairs. You can start on stair 0 or 1. Return the minimum cost to reach the top (just past the last stair).',
    steps: [
      '**Work backwards.** Let best(i) be the cheapest way from stair i to the top: pay `cost[i]`, then continue from i + 1 or i + 2, whichever is cheaper. So best(i) = cost[i] + min(best(i + 1), best(i + 2)).',
      '**The last two stairs need no update**: from either one, a single climb reaches the top, so best = cost.',
      '**Store the answers in `cost` itself.** Going from right to left, `cost[i]` becomes best(i) using values already computed to its right. This reuses the input as the DP table.',
      '**Start on stair 0 or 1**: the answer is the smaller of the two.',
    ],
    example: '`[10,15,20]`: best(2) = 20, best(1) = 15, best(0) = 10 + min(15, 20) = 25. Answer min(25, 15) = 15.',
    time: 'O(n): one backward pass.',
    space: 'O(1) extra: the input array holds the DP values.',
    watch: ['Cells right of `i` already hold the cheapest cost from there to the top.'],
  },
  patterns: ['DP'],
  hints: [
    'From stair i, what are your options and what do they cost?',
    'Pay cost[i], then go on from i + 1 or i + 2. If you knew the best cost from those two, you would know it for i.',
    'Fill in the best costs from the top stair down; the answer is min(best[0], best[1]).',
  ],
  interview: {
    clarify: ['Is the top one past the last index? (yes)', 'May I modify the input? (if not, use two variables)'],
    edgeCases: ['Two stairs', 'All costs equal', 'Zero costs'],
    bruteForce: 'Recursion over both choices at every stair: O(2ⁿ).',
    optimize: 'Each stair\'s best cost depends only on the next two, so one backward pass: O(n), O(1).',
    followUps: ['Climbing Stairs (70).', 'House Robber (198): a similar "skip or take" recurrence.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ cost: gen.ints(n, r, 0, 100) }) } },
  notes: [
    { match: 'for i in range(len(cost) - 3, -1, -1)', text: 'From the third-to-last stair down to stair 0.' },
    { match: 'cost[i] += min(cost[i + 1], cost[i + 2])', text: 'Cheapest from i = its cost + the cheaper of the next two stairs\' best.' },
    { match: 'return min(cost[0], cost[1])', text: 'Start on whichever of the first two stairs is cheaper.' },
  ],
} satisfies ProblemConfig;
