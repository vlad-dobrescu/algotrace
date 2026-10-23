import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 115,
  slug: 'distinct-subsequences',
  title: 'Distinct Subsequences',
  difficulty: 'Hard',
  category: '2-D Dynamic Programming',
  driver: 'result = Solution().numDistinct(s, t)',
  inputs: [{ name: 's', kind: 'value' }, { name: 't', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { s: '"rabbbit"', t: '"rabbit"' }, expected: '3' },
    { label: 'Example 2', args: { s: '"babgbag"', t: '"bag"' }, expected: '5' },
  ],
  explain: {
    summary: 'Count the ways to delete characters from `s` so that what remains equals `t`: the number of times `t` appears as a subsequence of `s` (different positions count separately).',
    steps: [
      '**Suffix table.** `dp[i][j]` counts the ways `t[j:]` appears as a subsequence of `s[i:]`.',
      '**Empty `t` appears exactly once** in any suffix (delete everything): the last column is all 1. An empty `s` cannot contain a non-empty `t`: the last row is 0 elsewhere.',
      '**Skip `s[i]`:** always allowed, giving `dp[i + 1][j]` ways.',
      '**Use `s[i]` to match `t[j]`:** only if they are equal, adding `dp[i + 1][j + 1]` ways.',
      '**Fill from the bottom-right**; `dp[0][0]` is the answer.',
    ],
    example: '"rabbbit" / "rabbit": the three b\'s in s can supply t\'s two b\'s in C(3, 2) = 3 ways, and every other letter is forced. The table adds these choices up: 3.',
    time: 'O(m·n): one step per cell (m = len(s), n = len(t)).',
    space: 'O(m·n) for the table (one row is enough).',
    watch: ['Each cell adds "skip s[i]" (below) and, on a match, "use it" (diagonal).'],
  },
  patterns: ['DP', 'Grid DP', 'Two strings', 'Counting'],
  hints: [
    'Look at the first character of s. What can you do with it?',
    'Skip it, or, if it equals the first character of t, use it to match. Both lead to smaller suffix problems.',
    'dp[i][j] = dp[i+1][j] + (s[i] == t[j]) · dp[i+1][j+1], with dp[i][len(t)] = 1.',
  ],
  interview: {
    clarify: ['Does the answer fit in 32 bits? (guaranteed)', 'Case-sensitive? (yes)'],
    edgeCases: ['t longer than s (0)', 't empty (1)', 'Repeated letters (many ways)'],
    bruteForce: 'Try all 2ᵐ subsets of s\'s positions: exponential.',
    optimize: 'Only (m + 1)(n + 1) suffix pairs exist: O(m·n), and O(n) space by keeping one row.',
    followUps: ['Longest Common Subsequence (1143).', 'Number of Matching Subsequences (792).'],
  },
  complexity: { time: 'O(m·n)', space: 'O(m·n)' },
  scale: { sizes: [4, 8, 16, 32], inputs: { random: (n, r) => ({ s: gen.string(2 * n, r, 'ab'), t: gen.string(n >> 1, r, 'ab') }) } },
  notes: [
    { match: 'dp = [[0] * (len(t) + 1)', text: 'dp[i][j] = ways t[j:] appears in s[i:].' },
    { match: 'for i in range(len(s) + 1):', text: 'For every suffix of s...' },
    { match: 'dp[i][len(t)] = 1', text: '...the empty t appears once (delete everything).' },
    { match: 'for i in range(len(s) - 1, -1, -1)', text: 'Rows from the bottom...' },
    { match: 'for j in range(len(t) - 1, -1, -1)', text: '...cells from the right.' },
    { match: 'dp[i][j] = dp[i + 1][j]', text: 'Ways that skip s[i].' },
    { match: 'if s[i] == t[j]', text: 'Can s[i] match t[j]?' },
    { match: 'dp[i][j] += dp[i + 1][j + 1]', text: 'Plus ways that use it.' },
    { match: 'return dp[0][0]', text: 'Ways t appears in all of s.' },
  ],
} satisfies ProblemConfig;
