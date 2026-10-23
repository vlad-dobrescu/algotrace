import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 121,
  slug: 'best-time-to-buy-and-sell-stock',
  title: 'Best Time to Buy and Sell Stock',
  difficulty: 'Easy',
  category: 'Sliding Window',
  driver: 'result = Solution().maxProfit(prices)',
  inputs: [{ name: 'prices', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { prices: '[7,1,5,3,6,4]' }, expected: '5' },
    { label: 'Example 2', args: { prices: '[7,6,4,3,1]' }, expected: '0' },
    { label: 'New low later', args: { prices: '[3,8,2,5,1,4]' }, expected: '5' },
  ],
  explain: {
    summary: '`prices[i]` is a stock\'s price on day i. Buy on one day and sell on a later day to maximize the profit; return it, or 0 if no profit is possible.',
    steps: [
      '**`l` is the buy day, `r` the sell day.** Profit is `prices[r] - prices[l]`, and the best buy day for selling at r is the cheapest day before r.',
      '**Price went up: try selling.** If `prices[l] < prices[r]`, record the profit if it is the best so far.',
      '**Price is a new low: buy here instead.** If `prices[r] <= prices[l]`, then for every later sell day, buying at r beats buying at l. Move `l` to r.',
      '**Always advance `r`.** Each day is looked at once as a sell day.',
    ],
    example: 'For `[7,1,5,3,6,4]`: 1 < 7, so l = 1. Then sell at 5 (profit 4), at 3 (2), at 6 (5), at 4 (3). Best: 5.',
    time: 'O(n): `r` visits every day once (n = len(prices)).',
    space: 'O(1).',
    watch: ['`l` only jumps when a new lowest price appears.'],
  },
  patterns: ['Sliding window', 'Running minimum'],
  hints: [
    'If you sell on day r, which day should you have bought on?',
    'The cheapest day before r. Can you keep track of it while scanning?',
    'Scan once: keep the index of the lowest price so far and the best profit selling today.',
  ],
  interview: {
    clarify: ['Only one buy and one sell? (yes)', 'Can I sell on the day I buy? (that is a profit of 0)'],
    edgeCases: ['Prices only fall (answer 0)', 'One day', 'The lowest price comes after the highest'],
    bruteForce: 'Try every buy/sell pair: O(n²).',
    optimize: 'For each sell day you only need the minimum price before it, which a single running value tracks: O(n).',
    followUps: ['Unlimited transactions (122).', 'With cooldown (309), with a fee (714), at most k transactions (188): DP on states.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ prices: gen.ints(n, r, 1, 100) }) } },
  notes: [
    { match: 'l, r = 0, 1', text: 'Buy on day l, sell on day r.' },
    { match: 'maxP = 0', text: 'Best profit so far (0 means do not trade).' },
    { match: 'while r < len(prices)', text: 'Try every day as the sell day.' },
    { match: 'if prices[l] < prices[r]', text: 'Is selling today profitable?' },
    { match: 'profit = prices[r] - prices[l]', text: 'Profit from buying at l and selling at r.' },
    { match: 'maxP = max(maxP, profit)', text: 'Keep the best.' },
    { match: 'l = r', text: 'A new lowest price: buying here is better for every later day.' },
    { match: 'r += 1', text: 'Next sell day.' },
    { match: 'return maxP', text: 'The best profit.' },
  ],
} satisfies ProblemConfig;
