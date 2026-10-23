import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 97,
  slug: 'interleaving-string',
  title: 'Interleaving String',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  driver: 'result = Solution().isInterleave(s1, s2, s3)',
  inputs: [{ name: 's1', kind: 'value' }, { name: 's2', kind: 'value' }, { name: 's3', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Small', args: { s1: '"ab"', s2: '"ac"', s3: '"aacb"' }, expected: 'true' },
    { label: 'Example 1', args: { s1: '"aabcc"', s2: '"dbbca"', s3: '"aadbbcbcac"' }, expected: 'true' },
    { label: 'Example 2', args: { s1: '"aabcc"', s2: '"dbbca"', s3: '"aadbbbaccc"' }, expected: 'false' },
  ],
  explain: {
    summary: 'Is `s3` formed by interleaving `s1` and `s2`, i.e. merging their characters while keeping each string\'s own order?',
    steps: [
      '**State: how much of each string is used.** If `i` characters of s1 and `j` of s2 are used, the next character of s3 is `s3[i + j]`. `dp[i][j]` is `True` if the remaining suffixes `s1[i:]` and `s2[j:]` can interleave into `s3[i + j:]`.',
      '**Two ways to continue.** Take `s1[i]` if it equals `s3[i + j]` and `dp[i + 1][j]` is true; or take `s2[j]` likewise with `dp[i][j + 1]`.',
      '**Base case:** both strings used up, nothing left to form: `dp[len(s1)][len(s2)] = True`.',
      '**Fill from the bottom-right** so the cells below and to the right are ready.',
      'A length mismatch makes it impossible from the start.',
    ],
    example: '"ab" + "ac" → "aacb": take a (s1), a (s2), c (s2), b (s1). Greedily taking s1\'s a then b would fail at "c"; the table tries both choices everywhere.',
    time: 'O(m·n): one constant-time step per cell.',
    space: 'O(m·n) for the table (one row is enough).',
    watch: ['A cell turns True when the next character of s3 can come from s1 (down) or s2 (right).'],
  },
  patterns: ['DP', 'Grid DP', 'Two strings'],
  hints: [
    'Greedily taking from whichever string matches can fail when both match. What decides the rest of the problem?',
    'How many characters of s1 and s2 are used so far. Then the position in s3 is fixed too.',
    'dp[i][j] = (s1[i] == s3[i+j] and dp[i+1][j]) or (s2[j] == s3[i+j] and dp[i][j+1]).',
  ],
  interview: {
    clarify: ['Must all characters of s1 and s2 be used? (yes)', 'Empty strings allowed? (yes)'],
    edgeCases: ['Lengths do not add up', 'One string empty', 'Both strings match the same next character'],
    bruteForce: 'Recursion choosing s1 or s2 at each step: O(2^(m+n)).',
    optimize: 'Only (m + 1)(n + 1) states exist: O(m·n) with a table, O(n) space with a single row.',
    followUps: ['Return one valid interleaving.', 'Longest Common Subsequence (1143): similar table.'],
  },
  complexity: { time: 'O(m·n)', space: 'O(m·n)' },
  scale: {
    sizes: [4, 8, 16, 32],
    inputs: { random: (n, r) => { const a = JSON.parse(gen.string(n, r, 'ab')) as string; const b = JSON.parse(gen.string(n, r, 'ab')) as string; return { s1: JSON.stringify(a), s2: JSON.stringify(b), s3: JSON.stringify(a + b) }; } },
  },
  notes: [
    { match: 'if len(s1) + len(s2) != len(s3)', text: 'Do the lengths add up?' },
    { match: 'return False', text: 'No: impossible.' },
    { match: 'dp = [[False] * (len(s2) + 1)', text: 'dp[i][j]: can s1[i:] and s2[j:] form s3[i + j:]?' },
    { match: 'dp[len(s1)][len(s2)] = True', text: 'Nothing left of either string forms nothing left of s3.' },
    { match: 'for i in range(len(s1), -1, -1)', text: 'Rows from the bottom...' },
    { match: 'for j in range(len(s2), -1, -1)', text: '...cells from the right.' },
    { match: 'if i < len(s1) and s1[i] == s3[i + j] and dp[i + 1][j]', text: 'Can s3\'s next character come from s1, with the rest working out?' },
    { match: 'if j < len(s2) and s2[j] == s3[i + j] and dp[i][j + 1]', text: 'Or from s2?' },
    { match: 'dp[i][j] = True', text: 'Then this state works.' },
    { match: 'return dp[0][0]', text: 'Can the full strings form s3?' },
  ],
} satisfies ProblemConfig;
