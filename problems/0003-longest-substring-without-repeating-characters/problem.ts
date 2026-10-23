import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 3,
  slug: 'longest-substring-without-repeating-characters',
  title: 'Longest Substring Without Repeating Characters',
  difficulty: 'Medium',
  category: 'Sliding Window',
  driver: 'result = Solution().lengthOfLongestSubstring(s)',
  inputs: [{ name: 's', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { s: '"abcabcbb"' }, expected: '3' },
    { label: 'Example 2', args: { s: '"bbbbb"' }, expected: '1' },
    { label: 'Example 3', args: { s: '"pwwkew"' }, expected: '3' },
  ],
  explain: {
    summary: 'Return the length of the longest substring (contiguous run of characters) of `s` in which no character repeats.',
    steps: [
      '**A sliding window.** `s[l..r]` is the current substring, and `charSet` holds its characters. A *sliding window* is a range whose two ends only move rightwards, so the whole scan is linear.',
      '**Grow on the right.** Each step tries to add `s[r]`.',
      '**Shrink on the left while there is a repeat.** If `s[r]` is already in the window, remove `s[l]` and advance `l` until the old copy of `s[r]` is gone.',
      '**Then add `s[r]` and measure.** The window `l..r` has no repeats, so its length `r - l + 1` is a candidate.',
    ],
    example: 'For `"pwwkew"`: window "pw" (2). The second w is a repeat: drop p, drop w, leaving "w". Grow to "wk", then "wke" (3). The last w is a repeat: drop the first w, leaving "kew" (3). Answer 3.',
    time: 'O(n): `r` and `l` each move at most n times (n = len(s)).',
    space: 'O(m) for the set, m = size of the alphabet (at most the window length).',
    watch: ['`charSet` always holds exactly the characters in the shaded window `l..r`.'],
  },
  patterns: ['Sliding window', 'Hash set'],
  hints: [
    'Checking every substring is O(n³). If `s[l..r]` has no repeats, what about `s[l..r-1]`?',
    'It has none either. So keep a window and extend it to the right while it stays valid.',
    'When the new character is already in the window, move the left end forward until it is not. A set tells you what is in the window.',
  ],
  interview: {
    clarify: ['Which characters? (letters, digits, symbols and spaces)', 'Substring, not subsequence? (yes, contiguous)'],
    edgeCases: ['Empty string (0)', 'All the same character (1)', 'All distinct (the whole length)'],
    bruteForce: 'Check every substring for repeats: O(n³), or O(n²) by extending each start until a repeat.',
    optimize: 'The window only ever needs to move forward: on a repeat, advance the left end past the earlier copy. O(n) total.',
    followUps: ['Store the last index of each character in a dict and jump `l` directly past the repeat.', 'At most k distinct characters (340).'],
  },
  complexity: { time: 'O(n)', space: 'O(m)' },
  scale: { inputs: { random: (n, r) => ({ s: gen.string(n, r, 'abcdefgh') }) } },
  notes: [
    { match: 'charSet = set()', text: 'Characters in the current window.' },
    { match: 'l = 0', text: 'Left end of the window.' },
    { match: 'res = 0', text: 'Longest window without repeats so far.' },
    { match: 'for r in range(len(s))', text: 'Extend the window to the right by s[r].' },
    { match: 'while s[r] in charSet', text: 'Is s[r] already in the window?' },
    { match: 'charSet.remove(s[l])', text: 'Drop the leftmost character...' },
    { match: 'l += 1', text: '...and move the left end past it.' },
    { match: 'charSet.add(s[r])', text: 'Now s[r] fits: add it.' },
    { match: 'res = max(res, r - l + 1)', text: 'The window l..r has no repeats: measure it.' },
    { match: 'return res', text: 'Return the result.' },
  ],
} satisfies ProblemConfig;
