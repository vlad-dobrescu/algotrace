import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 1,
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'Easy',
  category: 'Arrays & Hashing',
  driver: 'result = Solution().twoSum(nums, target)',
  inputs: [{ name: 'nums', kind: 'value' }, { name: 'target', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[2,7,11,15]', target: '9' }, expected: '[0, 1]' },
    { label: 'Example 2', args: { nums: '[3,2,4]', target: '6' }, expected: '[1, 2]' },
    { label: 'Example 3', args: { nums: '[3,3]', target: '6' }, expected: '[0, 1]' },
    { label: 'Pair at the end', args: { nums: '[3,1,6,2,9,4]', target: '13' }, expected: '[4, 5]' },
  ],
  explain: {
    summary: 'Find the indices of the two numbers in `nums` that add up to `target`. Exactly one such pair exists, and an element cannot be used twice.',
    steps: [
      '**Turn the pair search into a lookup.** For the current number `n`, the partner it needs is `diff = target - n`. The question becomes: did `diff` appear earlier?',
      '**A hash map answers that in O(1).** `prevMap` maps each value seen so far to its index.',
      '**Check, then store.** Look up `diff` before storing `n`; this way `n` is never paired with itself (`[3,3]` with target 6 still works, because the first 3 is already stored when the second arrives).',
      'The first time the lookup succeeds, return the stored index and the current one.',
    ],
    example: 'For `[2,7,11,15]`, target 9: at i = 0, n = 2 needs 7, which is not stored yet, so store `{2: 0}`. At i = 1, n = 7 needs 2, and 2 is in the map at index 0: return `[0, 1]`.',
    time: 'O(n): one pass with O(1) average map operations (n = len(nums)).',
    space: 'O(n) for the map.',
    watch: ['`prevMap` holds every number to the left of `i`, mapped to its index.'],
  },
  patterns: ['Hash map', 'Complement lookup'],
  hints: [
    'For a fixed number `n`, which value would complete the pair?',
    '`target - n`. Can you check quickly whether it appeared earlier?',
    'Store value -> index in a hash map as you go, and look the complement up before storing the current number.',
  ],
  interview: {
    clarify: ['Exactly one answer? (yes)', 'Can I use the same element twice? (no, but equal values at two indices are fine)', 'Is the array sorted? (no; if it were, two pointers would use O(1) space)'],
    edgeCases: ['Duplicate values (`[3,3]`)', 'Negative numbers', 'The pair is the last two elements'],
    bruteForce: 'Try every pair i < j: O(n²) time, O(1) space.',
    optimize: 'For each number, the partner is fixed (`target - n`), so instead of scanning for it, look it up in a hash map of earlier values: O(n) time, O(n) space.',
    followUps: ['Two Sum II (167): sorted input, O(1) space with two pointers.', '3Sum (15).'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: {
    inputs: {
      'pair at the end': (n) => ({ nums: JSON.stringify(Array.from({ length: n }, (_, i) => i * 2)), target: String((n - 2) * 2 + (n - 1) * 2) }),
      random: (n, r) => { const nums = JSON.parse(gen.ints(n, r, 0, 1000)) as number[]; return { nums: JSON.stringify(nums), target: String(nums[n - 2] + nums[n - 1]) }; },
    },
  },
  notes: [
    { match: 'prevMap = {}', text: 'Value -> index for every number seen so far.' },
    { match: 'for i, n in enumerate(nums)', text: 'Visit each number with its index.' },
    { match: 'diff = target - n', text: 'The partner this number needs.' },
    { match: 'if diff in prevMap', text: 'Did the partner appear earlier?' },
    { match: 'return [prevMap[diff], i]', text: 'Found the pair: the partner\'s index and this one.' },
    { match: 'prevMap[n] = i', text: 'Remember this number for the ones after it.' },
  ],
} satisfies ProblemConfig;
