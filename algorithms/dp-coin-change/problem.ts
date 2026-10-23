import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'dp-coin-change',
  title: '1-D DP over amounts: the fewest coins',
  category: '1-D Dynamic Programming',
  order: 2,
  blurb: 'Try every choice for the last step and reuse the best answers for what is left: where greedy fails, DP is exact.',
  usedBy: [322, 518, 139, 300, 416, 91],
  driver: 'result = Solution().coinChange(coins, amount)',
  inputs: [
    { name: 'coins', kind: 'value' },
    { name: 'amount', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Greedy fails', args: { coins: '[1,3,4]', amount: '6' }, expected: '2' },
    { label: 'Example', args: { coins: '[1,2,5]', amount: '11' }, expected: '3' },
    { label: 'Impossible', args: { coins: '[2]', amount: '3' }, expected: '-1' },
  ],
  explain: {
    summary: 'Given coin values (each usable any number of times), return the fewest coins that add up to `amount`, or -1 if no combination does (322. Coin Change).',
    time: 'O(A · k): for each of the A amounts, try each of the k coins once. 10⁴ amounts × 12 coins = 1.2·10⁵ steps.',
    space: 'O(A): one table entry per amount from 0 to A.',
  },
  lesson: {
    why: 'The obvious idea, "take the biggest coin that fits, repeat", is greedy, and it is wrong: with coins `[1,3,4]` and amount 6 it takes 4 + 1 + 1 (three coins) while 3 + 3 uses two. Trying every combination is exponential. Dynamic programming gets the exact answer in A · k steps by building up from small amounts.',
    idea: 'Whatever the best way to pay 6 is, it has a *last* coin. If the last coin is 3, the rest is the best way to pay 3, plus one coin. You do not know which coin is last, so try each one and keep the cheapest. That only works if you already know the best answers for every smaller amount, so compute them in order: 0, 1, 2, …, up to the amount. Each answer is used again and again by the bigger ones, but computed only once.',
    terms: [
      ['State `dp[a]`', 'The fewest coins that add up to exactly a. `dp[0] = 0` (no coins pay nothing).'],
      ['Transition', '`dp[a] = min(dp[a - c] + 1)` over every coin `c ≤ a`: the last coin is c, and the rest is the best way to pay a − c.'],
      ['`inf`', '"Not possible (yet)". `inf + 1` is still `inf`, so impossible amounts never win a `min`.'],
      ['Unbounded choice', 'Each coin can be used again: `dp[a - c]` may itself use c. (In 0/1 problems each item is used at most once, which needs a different loop order.)'],
      ['Bottom-up', 'Filling the table from the smallest state up, so every `dp[a - c]` is ready when `dp[a]` needs it.'],
    ],
    steps: [
      {
        title: 'Define the state and the base case',
        text: '`dp = [0] + [inf] * amount`: paying 0 takes 0 coins, and every other amount is impossible until shown otherwise.',
      },
      {
        title: 'Go through the amounts in increasing order',
        text: '`for a in range(1, amount + 1)`. Every `a - c` is smaller than `a`, so its answer is already final.',
      },
      {
        title: 'Try every coin as the last coin',
        text: 'For each `c` with `c <= a`, paying a with last coin c costs `dp[a - c] + 1`. If that beats the current `dp[a]`, keep it. After all coins, `dp[a]` is the best over every possible last coin.',
      },
      {
        title: 'Why it is exact',
        text: 'Every way to pay a ends with some coin c, and its remaining coins pay a − c, so they use at least `dp[a - c]` coins. Trying every c therefore covers every way. Greedy only tries the biggest c.',
      },
      {
        title: 'Read the answer',
        text: '`dp[amount]`, or -1 if it is still `inf` (no combination works).',
      },
    ],
    trace: {
      caption: '`coins = [1,3,4]`, `amount = 6`. Each row fills one entry; the options are `dp[a - c] + 1` for each coin that fits.',
      head: ['a', 'c = 1', 'c = 3', 'c = 4', '`dp[a]`'],
      rows: [
        ['1', 'dp[0] + 1 = 1', '', '', '1'],
        ['2', 'dp[1] + 1 = 2', '', '', '2'],
        ['3', 'dp[2] + 1 = 3', 'dp[0] + 1 = 1', '', '1'],
        ['4', 'dp[3] + 1 = 2', 'dp[1] + 1 = 2', 'dp[0] + 1 = 1', '1'],
        ['5', 'dp[4] + 1 = 2', 'dp[2] + 1 = 3', 'dp[1] + 1 = 2', '2'],
        ['6', 'dp[5] + 1 = 3', 'dp[3] + 1 = 2', 'dp[2] + 1 = 3', '2'],
      ],
      note: '`dp = [0,1,2,1,1,2,2]`. The 2 at amount 6 comes from 3 + 3, which greedy (4 first) never tries.',
    },
    template: {
      note: 'The "try every last choice" DP, top-down and bottom-up, and the counting version (518), where the loop order matters.',
      code: `from functools import cache
from math import inf

def coin_change(coins, amount):           # fewest coins, bottom-up
    dp = [0] + [inf] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != inf else -1

def coin_change_td(coins, amount):        # the same, top-down
    @cache
    def best(a):
        if a == 0:
            return 0
        return min((best(a - c) + 1 for c in coins if c <= a), default=inf)
    r = best(amount)
    return r if r != inf else -1

def count_ways(coins, amount):            # 518: combinations, not orders
    ways = [1] + [0] * amount
    for c in coins:                       # coins outside: each combination counted once
        for a in range(c, amount + 1):
            ways[a] += ways[a - c]
    return ways[amount]`,
    },
    variants: [
      ['Coin Change II (518)', 'Count combinations: loop coins on the outside so `1+2` and `2+1` are the same; amounts outside would count orders (377 Combination Sum IV).'],
      ['Word Break (139)', '`dp[i]` = can the first i letters be split; the "last choice" is the last word `s[j:i]`.'],
      ['Perfect Squares (279)', 'Coin change where the coins are 1, 4, 9, 16, …'],
      ['Partition Equal Subset Sum (416)', '0/1 version (each number once): a boolean `dp[s]`, looping s *downward* so a number is not reused.'],
      ['Decode Ways (91)', 'The last choice is a 1-digit or a 2-digit code; count instead of minimize.'],
      ['Longest Increasing Subsequence (300)', 'The last choice is the previous element j < i of the subsequence.'],
    ],
    spot: [
      '"Fewest / minimum number of…", "number of ways to make…" a total from items that can repeat.',
      'A greedy rule looks tempting but a small counterexample breaks it.',
      'The target is small enough to index an array (amount ≤ 10⁴), so a table over all smaller targets fits.',
      'The answer for x depends on answers for x minus something.',
    ],
    pitfalls: [
      'Using greedy (biggest coin first): wrong for coin sets like `[1,3,4]`.',
      'Initializing `dp` with 0 instead of `inf`: every amount looks payable with 0 coins.',
      'Returning `inf` instead of -1 for impossible amounts.',
      'In counting problems, swapping the loop order: amounts outside counts every order of the same coins.',
      'Top-down on a large amount: about `amount` levels of recursion, past Python\'s limit for amount = 10⁴. Prefer the table.',
    ],
    edgeCases: [
      '`amount = 0`: the answer is 0, not -1.',
      'No combination (`[2]`, 3): -1.',
      'A coin larger than the amount: skipped by `c <= a`.',
      'A single coin of value 1: the answer is the amount itself.',
    ],
    followUps: [
      ['Complexity?', 'O(A · k) time, O(A) space, where A is the amount and k the number of coins. It is *pseudo-polynomial*: it depends on the value of A, not on the number of digits in it.'],
      ['When is greedy correct?', 'For "canonical" coin systems like real currencies (1, 2, 5, 10, …). In general it is not, and proving canonicity is hard, so use DP.'],
      ['Can you return the coins used?', 'Store which coin gave each `dp[a]`; then walk back from `amount`, subtracting that coin each time.'],
      ['BFS would also work. Why?', 'Each coin is an edge of cost 1 between amounts, so the fewest coins is the shortest path from 0 to `amount`: BFS, same O(A · k).'],
    ],
    takeaway: 'Ask "what was the last choice?", try every option for it, and reuse the stored best answer for what remains. Fill the table from small to large; `inf` marks what is not possible.',
  },
  complexity: { time: 'O(A·k)', space: 'O(A)' },
  scale: {
    sizes: [8, 16, 32, 64, 128, 256],
    inputs: { random: (n) => ({ coins: '[1,3,4,7]', amount: String(n) }) },
    note: 'Amount n with 4 coins: the work grows with the amount, not with the number of coins.',
  },
  notes: [
    { match: 'dp = [0] + [inf] * amount', text: '`dp[a]` = fewest coins for amount a. Amount 0 needs 0 coins; the rest is unknown (`inf`) so far.' },
    { match: 'for a in range(1, amount + 1)', text: 'Smaller amounts first, so every `dp[a - c]` is already final.' },
    { match: 'for c in coins', text: 'Try each coin as the last coin.' },
    { match: 'if c <= a and dp[a - c] + 1 < dp[a]', text: 'Does it fit, and is "best for a − c, plus this coin" better than what we have?' },
    { match: 'dp[a] = dp[a - c] + 1', text: 'Keep the better way to pay a.' },
    { match: 'return dp[amount]', text: 'The fewest coins for the full amount, or -1 if it stayed impossible.' },
  ],
} satisfies AlgorithmConfig;
