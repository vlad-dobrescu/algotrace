import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 49,
  slug: 'group-anagrams',
  title: 'Group Anagrams',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  driver: 'result = Solution().groupAnagrams(strs)',
  inputs: [{ name: 'strs', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { strs: '["eat","tea","tan","ate","nat","bat"]' }, expected: '[["eat","tea","ate"],["tan","nat"],["bat"]]' },
    { label: 'Example 2', args: { strs: '[""]' }, expected: '[[""]]' },
    { label: 'Example 3', args: { strs: '["a"]' }, expected: '[["a"]]' },
  ],
  explain: {
    summary: 'Group the strings of `strs` so that anagrams (same letters, same counts, any order) end up in the same list. The groups may come in any order.',
    steps: [
      '**Give every anagram group one key.** Rearranging letters does not change the word sorted: `"eat"`, `"tea"` and `"ate"` all sort to `"aet"`. So the sorted word is a key shared by exactly one group.',
      '**Sorting a string.** `sorted(s)` returns a list of characters; `"".join(...)` glues them back into a string, which can be a dict key.',
      '**Collect.** `defaultdict(list)` creates an empty list the first time a key is used, so `res[key].append(s)` works without checking. The dict values are the groups, in the order their keys first appeared.',
      '**A faster key.** Counting the 26 letters and using the counts as a tuple key avoids the sort (O(k) per word instead of O(k log k)); it is the same idea with a different key.',
    ],
    example: '`"eat"` → `"aet"`, `"tea"` → `"aet"`, `"tan"` → `"ant"`, `"ate"` → `"aet"`, `"nat"` → `"ant"`, `"bat"` → `"abt"`. Three keys, three groups: `[["eat","tea","ate"],["tan","nat"],["bat"]]`.',
    time: 'O(m·k log k): m strings of length up to k, each sorted once.',
    space: 'O(m·k) for the keys and the groups.',
    watch: ['Words with the same sorted letters pile up under one key in `res`.'],
  },
  patterns: ['Hash map', 'Canonical key'],
  hints: [
    'What do all anagrams of one word have in common, that other words do not?',
    'Use that common thing as a hash map key, and the map value as the list of words.',
    'Sorting the word gives such a key in O(k log k). Can you build one in O(k)?',
    'Count the 26 letters and use the counts (as a tuple) as the key.',
  ],
  interview: {
    clarify: ['Only lowercase letters? (yes)', 'Does the order of groups or words matter? (no)', 'Can strings be empty? (yes, `""` is its own group)'],
    edgeCases: ['The empty string', 'All words are anagrams of each other', 'No two words are anagrams'],
    bruteForce: 'Compare every pair of words with an anagram check and merge groups: O(m²·k).',
    optimize: 'Map each word to a canonical key so anagrams collide in one hash map bucket: the sorted word (O(m·k log k)) or the letter-count tuple (O(m·k)).',
    followUps: ['Valid Anagram (242): the single-pair check.', 'What if the alphabet were all of Unicode? (use the sorted string or a Counter as the key)'],
  },
  complexity: { time: 'O(m·k log k)', space: 'O(m·k)' },
  scale: { inputs: { random: (n, r) => ({ strs: gen.words(n, r, 4, 'abc') }) }, note: 'n words of length 4 over "abc", so many fall into the same group.' },
  notes: [
    { match: 'res = defaultdict(list)', text: 'Sorted letters -> the words with those letters; missing keys start as empty lists.' },
    { match: 'for s in strs', text: 'Process each word.' },
    { match: 'key = "".join(sorted(s))', text: 'Sort the letters: every anagram of this word gives the same string.' },
    { match: 'res[key].append(s)', text: 'File the word under its key, next to its anagrams.' },
    { match: 'return list(res.values())', text: 'Each list under one key is one group.' },
  ],
} satisfies ProblemConfig;
