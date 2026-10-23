import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 647,
  slug: 'palindromic-substrings',
  title: 'Palindromic Substrings',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  driver: 'result = Solution().countSubstrings(s)',
  inputs: [{ name: 's', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { s: '"abc"' }, expected: '3' },
    { label: 'Example 2', args: { s: '"aaa"' }, expected: '6' },
    { label: 'Mixed', args: { s: '"abba"' }, expected: '6' },
  ],
  explain: {
    summary: 'Count the substrings of `s` that are palindromes. Substrings at different positions count separately, even if they are equal.',
    steps: [
      '**Every palindrome has one centre**: a character (odd length) or a gap between two characters (even length).',
      '**Expanding from a centre counts all palindromes with that centre.** Each successful expansion step is a new, longer palindrome; the first mismatch means no longer one exists with this centre.',
      '**Sum over all 2n − 1 centres.** `countPali(s, i, i)` counts odd ones around i, `countPali(s, i, i + 1)` even ones.',
    ],
    example: '"abba": odd centres give a, b, b, a (4). Gaps: "ab" no, "bb" yes, then "abba" yes, "ba" no (2). Total 6.',
    time: 'O(n²): 2n − 1 centres, each expanding at most n/2 times.',
    space: 'O(1).',
    watch: ['Each loop iteration in `countPali` is one more palindrome.'],
  },
  patterns: ['Expand around centre', 'Palindrome'],
  hints: [
    'Checking each of the n² substrings is O(n³). Look at the problem from the palindrome\'s centre.',
    'If s[l..r] is a palindrome, is s[l−1..r+1] one? Only if s[l−1] == s[r+1].',
    'Expand around each character and each gap, counting every successful step.',
  ],
  interview: {
    clarify: ['Do equal substrings at different positions count twice? (yes)', 'Single characters count? (yes)'],
    edgeCases: ['One character', 'All equal characters (n(n+1)/2)', 'No palindromes longer than 1'],
    bruteForce: 'Check all substrings: O(n³).',
    optimize: 'Expand around centres: O(n²) time, O(1) space. A DP table `dp[l][r]` also gives O(n²) but uses O(n²) space.',
    followUps: ['Longest Palindromic Substring (5).', 'Manacher\'s algorithm: O(n).'],
  },
  complexity: { time: 'O(n²)', space: 'O(1)' },
  scale: { inputs: { 'all a': (n) => ({ s: JSON.stringify('a'.repeat(n)) }), random: (n, r) => ({ s: gen.string(n, r, 'ab') }) } },
  notes: [
    { match: 'res = 0', text: 'Palindromes counted so far.' },
    { match: 'for i in range(len(s))', text: 'Each position gives two centres.' },
    { match: 'res += self.countPali(s, i, i)', text: 'Palindromes centred on s[i] (odd length).' },
    { match: 'res += self.countPali(s, i, i + 1)', text: 'Palindromes centred between s[i] and s[i + 1] (even length).' },
    { match: 'while l >= 0 and r < len(s) and s[l] == s[r]', text: 'Is s[l..r] still a palindrome?' },
    { match: 'res += 1', text: 'Yes: count it.' },
    { match: 'l -= 1', text: 'Try one character wider on the left...' },
    { match: 'r += 1', text: '...and on the right.' },
    { match: 'return res', text: 'Return the count.' },
  ],
} satisfies ProblemConfig;
