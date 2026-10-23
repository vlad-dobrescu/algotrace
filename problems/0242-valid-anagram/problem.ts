import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 242,
  slug: 'valid-anagram',
  title: 'Valid Anagram',
  difficulty: 'Easy',
  category: 'Arrays & Hashing',
  driver: 'result = Solution().isAnagram(s, t)',
  inputs: [{ name: 's', kind: 'value' }, { name: 't', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { s: '"anagram"', t: '"nagaram"' }, expected: 'true' },
    { label: 'Example 2', args: { s: '"rat"', t: '"car"' }, expected: 'false' },
    { label: 'Different lengths', args: { s: '"ab"', t: '"a"' }, expected: 'false' },
  ],
  explain: {
    summary: 'Return `true` if `t` is an anagram of `s`: the same letters, each used the same number of times, possibly in another order.',
    steps: [
      '**Different lengths cannot match.** Return `false` right away.',
      '**Count each string.** A dict maps each character to how many times it appears. `d.get(c, 0)` returns 0 for a character not seen yet, so `1 + d.get(c, 0)` is the new count.',
      '**One loop fills both.** The strings have the same length, so index `i` is valid in both.',
      '**Compare the counts.** Two dicts are `==` when they have the same keys with the same values: exactly the anagram condition.',
    ],
    example: 'For `"rat"` and `"car"`: countS = `{r:1, a:1, t:1}`, countT = `{c:1, a:1, r:1}`. `t` is in one and `c` in the other, so they differ: `false`.',
    time: 'O(n) for the counting, n = len(s); comparing dicts is O(k) for k distinct letters (at most 26).',
    space: 'O(k): one count per distinct character, so O(1) for lowercase English letters.',
  },
  patterns: ['Hash map', 'Counting'],
  hints: [
    'What stays the same when you rearrange letters?',
    'The number of times each letter appears.',
    'Count the characters of each string in a hash map and compare the two maps.',
  ],
  interview: {
    clarify: ['Only lowercase English letters? (yes; the follow-up asks about Unicode)', 'Is case significant? (assume yes)'],
    edgeCases: ['Different lengths', 'Same letters, different counts (`"aab"` vs `"abb"`)', 'Identical strings'],
    bruteForce: 'Sort both strings and compare: O(n log n) time.',
    optimize: 'Counting avoids the sort: O(n). With only 26 letters, a fixed array of 26 counts works too, and one array (add for s, subtract for t) is enough.',
    followUps: ['Unicode input: the dict version already handles it; an array of 26 does not.', 'Group Anagrams (49).'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: {
    inputs: { random: (n, r) => { const s = JSON.parse(gen.string(n, r)) as string; return { s: JSON.stringify(s), t: JSON.stringify([...s].reverse().join('')) }; } },
    note: 'Anagram pairs, so the loop always runs to the end.',
  },
  notes: [
    { match: 'if len(s) != len(t)', text: 'Strings of different length can never be anagrams.' },
    { match: 'return False', text: 'Lengths differ: not an anagram.' },
    { match: 'countS, countT = {}, {}', text: 'Two dicts: character -> how many times it appears.' },
    { match: 'for i in range(len(s))', text: 'Walk both strings together (same length).' },
    { match: 'countS[s[i]] = 1 +', text: 'Count this character of `s`; `get` returns 0 the first time.' },
    { match: 'countT[t[i]] = 1 +', text: 'Count this character of `t`.' },
    { match: 'return countS == countT', text: 'Anagrams exactly when every character has the same count in both.' },
  ],
} satisfies ProblemConfig;
