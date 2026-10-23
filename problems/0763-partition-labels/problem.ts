import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 763,
  slug: 'partition-labels',
  title: 'Partition Labels',
  difficulty: 'Medium',
  category: 'Greedy',
  driver: 'result = Solution().partitionLabels(s)',
  inputs: [{ name: 's', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Short', args: { s: '"abacdcfgf"' }, expected: '[3,3,3]' },
    { label: 'Example 1', args: { s: '"ababcbacadefegdehijhklij"' }, expected: '[9,7,8]' },
    { label: 'Example 2', args: { s: '"eccbbbbdec"' }, expected: '[10]' },
  ],
  explain: {
    summary: 'Split `s` into as many parts as possible so that each letter appears in at most one part. Return the sizes of the parts, in order.',
    steps: [
      '**A part containing letter c must reach c\'s last occurrence.** So first record `lastIndex[c]` for every letter.',
      '**Grow the current part.** Walk left to right; `end` is the furthest last-occurrence of any letter in the current part. The part cannot close before `end`.',
      '**Close as soon as possible.** When `i == end`, every letter seen in this part has no copies later, so cutting here is safe; cutting as early as possible gives the most parts.',
      '`size` counts the characters in the current part.',
    ],
    example: '`"abacdcfgf"`: last a = 2, b = 1, c = 5, d = 4, f = 8, g = 7. a,b,a: end 2 at i = 2 → part of 3. c,d,c: end 5 → 3. f,g,f: end 8 → 3. Answer `[3,3,3]`.',
    time: 'O(n): two passes (n = len(s)).',
    space: 'O(1): at most 26 entries in `lastIndex`.',
    watch: ['`end` only moves right; the part closes when `i` catches up with it.'],
  },
  patterns: ['Greedy', 'Hash map', 'Intervals'],
  hints: [
    'If a part contains the letter a, where must that part end at the earliest?',
    'At or after the last a in the string. Precompute each letter\'s last index.',
    'Walk the string, extending the current part\'s end to cover every letter\'s last index; close the part when the index reaches the end.',
  ],
  interview: {
    clarify: ['Lowercase letters only? (yes)', 'Return sizes, not the strings? (yes)'],
    edgeCases: ['All letters distinct (all parts of size 1)', 'One letter at both ends (one part)', 'One character'],
    bruteForce: 'Try every cut and check that no letter crosses it: O(n²) or worse.',
    optimize: 'Each letter defines an interval [first, last]; merging overlapping intervals gives the parts. Tracking the furthest last index does that merge in one pass: O(n).',
    followUps: ['Merge Intervals (56): the same idea, stated with intervals.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ s: gen.string(n, r, 'abcdefghijklmnopqrstuvwxyz') }) } },
  notes: [
    { match: 'lastIndex = {}', text: 'Letter -> the last index where it appears.' },
    { match: 'for i, c in enumerate(s):', text: 'Walk the string with indices.' },
    { match: 'lastIndex[c] = i', text: 'Later occurrences overwrite earlier ones, leaving the last.' },
    { match: 'res = []', text: 'Sizes of the parts.' },
    { match: 'size, end = 0, 0', text: 'Current part\'s size and the furthest point it must reach.' },
    { match: 'size += 1', text: 'This character joins the current part.' },
    { match: 'end = max(end, lastIndex[c])', text: 'The part must reach this letter\'s last occurrence.' },
    { match: 'if i == end', text: 'Have we reached the end the part needs?' },
    { match: 'res.append(size)', text: 'Close the part here.' },
    { match: 'size = 0', text: 'Start a new part.' },
    { match: 'return res', text: 'Return the result.' },
  ],
} satisfies ProblemConfig;
