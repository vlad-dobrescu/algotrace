import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 125,
  slug: 'valid-palindrome',
  title: 'Valid Palindrome',
  difficulty: 'Easy',
  category: 'Two Pointers',
  driver: 'result = Solution().isPalindrome(s)',
  inputs: [{ name: 's', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Short', args: { s: '"No lemon, no melon"' }, expected: 'true' },
    { label: 'Example 1', args: { s: '"A man, a plan, a canal: Panama"' }, expected: 'true' },
    { label: 'Example 2', args: { s: '"race a car"' }, expected: 'false' },
    { label: 'Example 3', args: { s: '" "' }, expected: 'true' },
  ],
  explain: {
    summary: 'Return `true` if `s` reads the same forwards and backwards after lowercasing it and dropping every character that is not a letter or digit.',
    steps: [
      '**Compare from both ends.** A palindrome mirrors around its centre, so `s[l]` must match `s[r]` for the outermost pair, then the next pair inwards, and so on. Two pointers do this without building a cleaned copy.',
      '**Skip what does not count.** `isalnum()` is true for letters and digits. Move `l` right and `r` left past spaces and punctuation; the `l < r` check keeps them from crossing.',
      '**Compare case-insensitively** with `lower()`. One mismatch proves it is not a palindrome.',
      '**Move both inwards.** `l, r = l + 1, r - 1` updates both at once (tuple assignment). When they meet, every pair matched.',
    ],
    example: 'For `"race a car"`: r→r, a→a, c→c, e vs a: mismatch, `false`. The space between "race" and "a" is skipped by `l`.',
    time: 'O(n): `l` only moves right and `r` only moves left, so together they take at most n steps (n = len(s)).',
    space: 'O(1): only two indices (a cleaned copy would cost O(n)).',
  },
  patterns: ['Two pointers'],
  hints: [
    'The easy way: build the cleaned lowercase string and compare it with its reverse. Can you avoid the copy?',
    'Put one pointer at each end and compare the characters they point to.',
    'Before comparing, move each pointer past characters that are not letters or digits.',
  ],
  interview: {
    clarify: ['Which characters count? (letters and digits)', 'Is the comparison case-insensitive? (yes)'],
    edgeCases: ['Only punctuation or spaces (true: the cleaned string is empty)', 'A single character', 'Digits next to letters (`"0P"` is false)'],
    bruteForce: 'Filter and lowercase into a new string, then compare with its reverse `t[::-1]`: O(n) time but O(n) space.',
    optimize: 'Two pointers moving inwards skip non-alphanumerics in place: O(n) time, O(1) space.',
    followUps: ['Valid Palindrome II (680): may delete one character.', 'Longest Palindromic Substring (5).'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { palindrome: (n, r) => { const h = JSON.parse(gen.string(n >> 1, r, 'ab, ')) as string; return { s: JSON.stringify(h + [...h].reverse().join('')) }; } } },
  notes: [
    { match: 'l, r = 0, len(s) - 1', text: 'One pointer at each end.' },
    { match: 'while l < r:', text: 'Until the pointers meet in the middle.' },
    { match: 'while l < r and not s[l]', text: 'Is the left character punctuation or a space?' },
    { match: 'l += 1', text: 'Skip it.' },
    { match: 'while r > l and not s[r]', text: 'Is the right character punctuation or a space?' },
    { match: 'r -= 1', text: 'Skip it.' },
    { match: 'if s[l].lower() != s[r].lower()', text: 'Do the mirrored characters differ (ignoring case)?' },
    { match: 'return False', text: 'A mismatch: not a palindrome.' },
    { match: 'l, r = l + 1, r - 1', text: 'This pair matches; move both inwards.' },
    { match: 'return True', text: 'Every mirrored pair matched.' },
  ],
} satisfies ProblemConfig;
