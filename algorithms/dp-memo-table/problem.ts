import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'dp-memo-table',
  title: 'Dynamic programming: memoization vs table',
  category: '1-D Dynamic Programming',
  order: 1,
  blurb: 'The same recurrence twice: top-down with a cache, then bottom-up with an array.',
  usedBy: [70, 746, 198, 213, 91, 322, 139, 300],
  driver: 'result = [Solution().climbStairsMemo(n), Solution().climbStairsTable(n)]',
  inputs: [{ name: 'n', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'n = 5', args: { n: '5' }, expected: '[8,8]' },
    { label: 'n = 3', args: { n: '3' }, expected: '[3,3]' },
  ],
  explain: {
    summary: 'Count the ways to climb n stairs taking 1 or 2 steps at a time, computed two ways.',
    time: 'O(n) for both versions: n subproblems, O(1) each. For n = 45 that is 45 steps instead of about 3.7·10⁹ calls of plain recursion.',
    space: 'O(n) for the memo or the table, plus O(n) recursion depth for the memo version. Keeping only the last two values makes the table version O(1).',
  },
  lesson: {
    why: 'Counting the ways to climb n stairs (1 or 2 steps at a time) has the recurrence `ways(i) = ways(i − 1) + ways(i − 2)`, the same shape as Fibonacci. As plain recursion it recomputes the same stairs over and over: 15 calls for n = 5, about 3.7 billion for n = 45. **Dynamic programming** computes each subproblem once and stores it, which turns that into n steps.',
    idea: 'If someone asks you 1 + 1 + 1 + 1 + 1 you count to 5; if they then add "+ 1" you answer 6 at once, because you remember the 5. Dynamic programming is that: when a recursion keeps asking the same smaller questions, write each answer down the first time and reuse it. Every DP solution is the same four decisions: what one answer means (the state), how it is built from smaller answers (the recurrence), the smallest answers you know directly (base cases), and an order that computes smaller ones first.',
    terms: [
      ['Subproblem', 'A smaller version of the question: here `ways(i)` for i < n.'],
      ['State', 'The few numbers that pin down a subproblem (here just i). Everything the future depends on must be in it.'],
      ['Recurrence (transition)', 'The formula from smaller states: `ways(i) = ways(i - 1) + ways(i - 2)`, because the last move was a 1-step or a 2-step.'],
      ['Overlapping subproblems', 'The same subproblem is needed by several bigger ones: `ways(3)` by both `ways(4)` and `ways(5)`. That repetition is what DP removes.'],
      ['Memoization (top-down)', 'Keep the recursion, but store each answer the first time it is computed and return it directly after that. `@functools.cache` does it for you.'],
      ['Tabulation (bottom-up)', 'Fill an array from the smallest subproblem up, so every value you need is already there.'],
      ['Optimal substructure', 'The best answer is built from best answers of subproblems. It is what lets "min cost" and "max profit" problems use DP.'],
    ],
    steps: [
      {
        title: 'Define the state',
        text: '`ways(i)` = the number of ways to reach stair i. Getting this sentence right is most of every DP problem.',
      },
      {
        title: 'Find the recurrence from the last move',
        text: 'What was the last move onto stair i? Either a 1-step from i − 1 or a 2-step from i − 2, and those are different ways. So `ways(i) = ways(i - 1) + ways(i - 2)`.',
      },
      {
        title: 'Set the base cases',
        text: '`ways(0) = 1` (stay put: one way) and `ways(1) = 1`. The recurrence reads two earlier values, so it needs two base cases.',
      },
      {
        title: 'Top-down: recursion plus a memo',
        text: 'Before computing `ways(i)`, check `if i in memo`; after computing it, store it. Each stair is expanded once, and every later call returns at once. (`@cache` from `functools` does the same.)',
      },
      {
        title: 'Bottom-up: fill a table in order',
        text: '`dp[0] = dp[1] = 1`, then for i from 2 to n, `dp[i] = dp[i - 1] + dp[i - 2]`. Going up in i guarantees both inputs are ready. No recursion, and because only the last two values are read, two variables would do.',
      },
    ],
    trace: {
      caption: '`n = 5`: the memoized calls, then the table.',
      head: ['Step', 'What happens', 'Stored'],
      rows: [
        ['`ways(5)` → `ways(4)` → `ways(3)` → `ways(2)`', 'go down to the base cases', ''],
        ['`ways(1)`, `ways(0)`', 'base cases: 1 and 1', ''],
        ['finish `ways(2)`', '1 + 1', 'memo[2] = 2'],
        ['`ways(3)` calls `ways(1)`', '2 + 1', 'memo[3] = 3'],
        ['`ways(4)` calls `ways(2)`', 'memo hit, no recursion: 3 + 2', 'memo[4] = 5'],
        ['`ways(5)` calls `ways(3)`', 'memo hit: 5 + 3', 'memo[5] = 8'],
        ['the table version', '`dp = [1, 1, 2, 3, 5, 8]`', 'dp[5] = 8'],
      ],
      note: '9 calls with the memo instead of 15 without it, and the gap explodes as n grows.',
    },
    template: {
      note: 'Three forms of the same DP. Interviewers like seeing the progression: recursion with a cache, then a table, then only the last few values.',
      code: `from functools import cache

@cache                                   # 1. top-down: recursion + memo
def ways(i):
    if i <= 1:
        return 1
    return ways(i - 1) + ways(i - 2)

def ways_table(n):                       # 2. bottom-up table
    dp = [0] * (n + 1)
    dp[0] = dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]

def ways_O1(n):                          # 3. keep only what the recurrence reads
    a, b = 1, 1                          # dp[i - 2], dp[i - 1]
    for _ in range(n - 1):
        a, b = b, a + b
    return b

# Other 1-D recurrences:
# House Robber (198):   dp[i] = max(dp[i - 1], dp[i - 2] + nums[i])     take or skip
# Coin Change (322):    dp[a] = min(dp[a - c] + 1 for c in coins if c <= a)
# Word Break (139):     dp[i] = any(dp[j] and s[j:i] in words for j < i)
# LIS (300):            dp[i] = 1 + max(dp[j] for j < i if nums[j] < nums[i])`,
    },
    variants: [
      ['Count the ways (70, 91 Decode Ways)', 'Add up the ways of the states you can come from. Decode Ways: from i − 1 if the digit is 1–9, from i − 2 if the two digits form 10–26.'],
      ['Min or max cost (746, 322)', 'Take `min` or `max` over the choices instead of a sum. Unreachable states start at infinity.'],
      ['Take or skip (198, 213)', '`dp[i] = max(skip: dp[i - 1], take: dp[i - 2] + nums[i])`. Circular (213): run twice, without the first and without the last house.'],
      ['Can it be done (139)', 'Booleans: `dp[i]` is true if some earlier true state connects to i.'],
      ['Look back at all earlier states (300 LIS)', 'O(n²) with a loop over every j < i; O(n log n) with patience sorting and `bisect`.'],
    ],
    spot: [
      '"Number of ways", "minimum cost", "maximum profit", "can it be done", with choices that lead to the same subproblems.',
      'A recursive brute force whose calls repeat with the same arguments.',
      'Decisions in a row, each depending on a few earlier answers (House Robber, Decode Ways, Coin Change).',
    ],
    pitfalls: [
      'A state that leaves out something the future depends on: the recurrence then gives wrong answers.',
      'Filling the table in the wrong order: reading `dp[i - 1]` before it is written gives 0.',
      'A memo dict that survives between test cases (a mutable default argument or a global).',
      'Off-by-one between "first i items" (`dp` has n + 1 slots) and "ending at index i" (n slots). Write down what `dp[i]` means before coding.',
      'Deep recursion: top-down `ways(10**4)` passes Python\'s recursion limit; use the table.',
    ],
    edgeCases: [
      'n = 0 and n = 1: the base cases; `dp[1]` must not be written when n = 0 (index out of range).',
      'Unreachable states in min problems (Coin Change with coins `[2]`, amount 3): return −1, not infinity.',
      'Very large answers: Python is fine; other languages may need modulo 10⁹ + 7 as the problem says.',
    ],
    followUps: [
      ['How do you find the recurrence?', 'Look at the *last* decision: the last step was 1 or 2 stairs; the last house was robbed or not; the last coin was c. Each option leaves a smaller state.'],
      ['Top-down or bottom-up?', 'Top-down: easier to write from the recursion, computes only the states it needs, but uses the call stack. Bottom-up: no recursion limit, and it makes space optimizations possible.'],
      ['Can you reduce the memory?', 'If `dp[i]` reads only `dp[i - 1]` and `dp[i - 2]`, keep two variables: O(1) space.'],
      ['What is the complexity of a DP?', 'Number of states × work per state. Climbing stairs: n states × O(1). Coin Change: amount × number of coins.'],
    ],
    takeaway: 'State, recurrence, base cases, order. Then either cache the recursion (top-down) or fill a table from small to large (bottom-up): every subproblem is solved once.',
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { sizes: [5, 10, 20, 40, 80, 160], inputs: { n: (n) => ({ n: String(n) }) }, note: 'n is the number of stairs.' },
  notes: [
    { match: 'memo = {}', text: 'Cache: i → number of ways to reach stair i.' },
    { match: 'def ways(i)', text: 'Ways to reach stair i (top-down).' },
    { match: 'if i <= 1', text: 'Base case: stairs 0 and 1 have one way each.' },
    { match: 'return 1', exact: true, text: 'One way.' },
    { match: 'if i in memo', text: 'Computed before?' },
    { match: 'return memo[i]', text: 'Reuse the stored answer.' },
    { match: 'memo[i] = ways(i - 1) + ways(i - 2)', text: 'Compute once from the two smaller subproblems, and store it.' },
    { match: 'return ways(n)', text: 'Start from the top stair.' },
    { match: 'dp = [0] * (n + 1)', text: 'Bottom-up: dp[i] = ways to reach stair i.' },
    { match: 'dp[0] = dp[1] = 1', text: 'Base cases.' },
    { match: 'for i in range(2, n + 1)', text: 'Fill from small to large, so the inputs are ready.' },
    { match: 'dp[i] = dp[i - 1] + dp[i - 2]', text: 'Same recurrence, read from the table.' },
    { match: 'return dp[n]', text: 'The answer for n.' },
  ],
} satisfies AlgorithmConfig;
