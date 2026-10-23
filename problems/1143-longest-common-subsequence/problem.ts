import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 1143,
  slug: 'longest-common-subsequence',
  title: 'Longest Common Subsequence',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  driver: 'result = Solution().longestCommonSubsequence(text1, text2)',
  inputs: [{ name: 'text1', kind: 'value' }, { name: 'text2', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { text1: '"abcde"', text2: '"ace"' }, expected: '3' },
    { label: 'Example 2', args: { text1: '"abc"', text2: '"abc"' }, expected: '3' },
    { label: 'Example 3', args: { text1: '"abc"', text2: '"def"' }, expected: '0' },
  ],
  explain: {
    summary: 'Return the length of the longest *common subsequence* of two strings: a sequence of characters that appears in both, in order, but not necessarily contiguously.',
    steps: [
      '**Subproblems on suffixes.** `dp[i][j]` is the LCS length of `text1[i:]` and `text2[j:]`. The extra last row and column are empty suffixes, with LCS 0.',
      '**First characters match:** use them both. `dp[i][j] = 1 + dp[i + 1][j + 1]`. (Matching them is never worse than skipping one.)',
      '**They differ:** at least one of them is not in the LCS. Skip the first of `text2` or the first of `text1`, whichever leaves more: `max(dp[i][j + 1], dp[i + 1][j])`.',
      '**Fill from the bottom-right**, so the three cells each entry reads (right, below, diagonal) are already done.',
    ],
    example: '"abcde" vs "ace": the matches a–a, c–c, e–e each add 1 along a diagonal; in between, the max carries the best value along. dp[0][0] = 3.',
    time: 'O(m·n): one constant-time step per cell (m, n = the two lengths).',
    space: 'O(m·n) for the table (two rows are enough).',
    watch: ['Each cell reads its right, lower and diagonal neighbours.'],
  },
  patterns: ['DP', 'Grid DP', 'Two strings'],
  hints: [
    'Compare the first characters of both strings. What if they are equal? What if they are not?',
    'Equal: take both and solve the rest. Different: one of them is not used, so try dropping each.',
    'Define dp[i][j] on suffixes and fill the (m+1) × (n+1) table from the bottom-right.',
  ],
  interview: {
    clarify: ['Subsequence, not substring? (yes)', 'Lowercase letters only? (yes)'],
    edgeCases: ['No common characters (0)', 'Identical strings', 'One string empty'],
    bruteForce: 'Enumerate all 2ᵐ subsequences of one string and check each in the other: exponential.',
    optimize: 'Only m·n suffix pairs exist; computing each once gives O(m·n). Keeping two rows reduces space to O(min(m, n)).',
    followUps: ['Print the LCS by walking the table.', 'Edit Distance (72), Distinct Subsequences (115): the same table shape.'],
  },
  complexity: { time: 'O(m·n)', space: 'O(m·n)' },
  scale: { sizes: [4, 8, 16, 32, 64], inputs: { random: (n, r) => ({ text1: gen.string(n, r, 'abc'), text2: gen.string(n, r, 'abc') }) } },
  notes: [
    { match: 'dp = [[0 for j', text: 'dp[i][j] = LCS of text1[i:] and text2[j:]; the extra row and column are empty suffixes (0).' },
    { match: 'for i in range(len(text1) - 1, -1, -1)', text: 'Rows from the bottom...' },
    { match: 'for j in range(len(text2) - 1, -1, -1)', text: '...cells from the right.' },
    { match: 'if text1[i] == text2[j]', text: 'Do the first characters of both suffixes match?' },
    { match: 'dp[i][j] = 1 + dp[i + 1][j + 1]', text: 'Use the match, then solve both shorter suffixes.' },
    { match: 'dp[i][j] = max(dp[i][j + 1], dp[i + 1][j])', text: 'Drop one character from one string, whichever is better.' },
    { match: 'return dp[0][0]', text: 'LCS of the whole strings.' },
  ],
} satisfies ProblemConfig;
