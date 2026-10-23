import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 217,
  slug: 'contains-duplicate',
  title: 'Contains Duplicate',
  difficulty: 'Easy',
  category: 'Arrays & Hashing',
  driver: 'result = Solution().containsDuplicate(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[1,2,3,1]' }, expected: 'true' },
    { label: 'Example 2', args: { nums: '[1,2,3,4]' }, expected: 'false' },
    { label: 'Example 3', args: { nums: '[1,1,1,3,3,4,3,2,4,2]' }, expected: 'true' },
  ],
  explain: {
    summary: 'Return `true` if some value appears at least twice in `nums`, and `false` if every value is distinct.',
    steps: [
      '**Remember what you have seen.** A hash set stores values and answers "is x in here?" in O(1) on average, because it jumps straight to the bucket for x instead of scanning.',
      '**Check before adding.** For each number, if it is already in the set, an earlier element had the same value: return `true` at once.',
      '**Otherwise add it** so later numbers can be checked against it.',
      'If the loop ends, no number was seen twice: return `false`.',
    ],
    example: 'For `[1,2,3,1]`: the set grows to `{1}`, `{1,2}`, `{1,2,3}`; then 1 is already in it, so the answer is `true` after four checks.',
    time: 'O(n): one pass, and each set lookup and insert is O(1) on average (n = len(nums)).',
    space: 'O(n): in the worst case (all distinct) every number goes into the set.',
    watch: ['The set holds exactly the numbers to the left of the current one.'],
  },
  patterns: ['Hash set'],
  hints: [
    'The brute force compares every pair. What would let you answer "have I seen this value before?" faster?',
    'A hash set answers membership in O(1) on average.',
    'Walk through the array once: check the set first, then add the number.',
  ],
  interview: {
    clarify: ['Can the array be empty? (then there is no duplicate)', 'Any memory limit? (if O(1) extra space is required, sort instead)'],
    edgeCases: ['One element', 'The duplicate is the very last element', 'Negative numbers'],
    bruteForce: 'Compare every pair i < j: O(n²) time, O(1) space.',
    optimize: 'The repeated work is re-scanning earlier elements. A set remembers them, so each check is O(1): O(n) time for O(n) space. Sorting first (duplicates become neighbours) is the O(n log n) time, O(1) space middle ground.',
    followUps: ['Contains Duplicate II (219): duplicates at most k apart (a sliding window set).'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: {
    inputs: {
      distinct: (n) => ({ nums: JSON.stringify(Array.from({ length: n }, (_, i) => i)) }),
      random: (n, r) => ({ nums: gen.ints(n, r, 0, 4 * n) }),
    },
    note: 'All-distinct input is the worst case: the loop never stops early.',
  },
  notes: [
    { match: 'hashset = set()', text: 'Every number seen so far; membership checks are O(1) on average.' },
    { match: 'for n in nums', text: 'Look at each number once.' },
    { match: 'if n in hashset', text: 'Was this value already seen earlier?' },
    { match: 'return True', text: 'Yes: two elements share this value.' },
    { match: 'hashset.add(n)', text: 'Remember it for the numbers that follow.' },
    { match: 'return False', text: 'No value repeated.' },
  ],
} satisfies ProblemConfig;
