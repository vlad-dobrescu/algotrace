import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 128,
  slug: 'longest-consecutive-sequence',
  title: 'Longest Consecutive Sequence',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  driver: 'result = Solution().longestConsecutive(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[100,4,200,1,3,2]' }, expected: '4' },
    { label: 'Example 2', args: { nums: '[0,3,7,2,5,8,4,6,0,1]' }, expected: '9' },
    { label: 'Example 3', args: { nums: '[1,0,1,2]' }, expected: '3' },
  ],
  explain: {
    summary: 'Return the length of the longest run of consecutive integers (like 1, 2, 3, 4) that can be formed from the values in `nums`, in O(n) time. The values do not have to be adjacent in the array.',
    steps: [
      '**Put everything in a set.** Then "is x present?" is O(1) on average, and duplicates disappear.',
      '**Only start counting at the start of a run.** `n` starts a run exactly when `n - 1` is not in the set. Every other number is in the middle of some run that will be counted from its start.',
      '**Count up from a start.** Check `n + 1`, `n + 2`, ... while they are present; the run has `length` numbers.',
      '**Why this is O(n), not O(n²).** The inner `while` only runs from run starts, and each number is stepped over by exactly one run (the one containing it). So all the `while` steps together are at most n.',
    ],
    example: 'For `[100,4,200,1,3,2]`: 100 is a start (99 missing), run length 1. 4 is not (3 present). 200 is a start, length 1. 1 is a start: 2, 3, 4 are present, 5 is not, so length 4.',
    time: 'O(n): building the set is O(n), and the starts-only rule makes the counting O(n) in total.',
    space: 'O(n) for the set.',
    watch: ['`length` only grows inside a run that started at a number with no left neighbour.'],
  },
  patterns: ['Hash set'],
  hints: [
    'Sorting solves it in O(n log n). What data structure answers "is x + 1 present?" in O(1)?',
    'With a set, you could count up from every number, but that repeats work. Which numbers are worth counting from?',
    'Only the numbers whose `n - 1` is missing: they start a sequence.',
  ],
  interview: {
    clarify: ['Do duplicates count twice? (no, a run uses distinct values)', 'Can the array be empty? (yes, answer 0)', 'Negative numbers? (yes)'],
    edgeCases: ['Empty array', 'All duplicates', 'Negative and positive numbers in one run (-1, 0, 1)'],
    bruteForce: 'For each number, count up while the next value exists, searching the array each time: O(n³), or O(n²) with a set.',
    optimize: 'Sorting gives O(n log n). The O(n) insight is to start counting only at run starts (n - 1 missing), so every number is visited a constant number of times.',
    followUps: ['Union-find over neighbours also works in about O(n).'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: {
    inputs: {
      'one run, shuffled': (n, r) => ({ nums: gen.permutation(n, r) }),
      random: (n, r) => ({ nums: gen.ints(n, r, 0, 2 * n) }),
    },
  },
  notes: [
    { match: 'numSet = set(nums)', text: 'All values in a set: O(1) membership, duplicates removed.' },
    { match: 'longest = 0', text: 'The longest run found so far.' },
    { match: 'for n in numSet', text: 'Consider each distinct value.' },
    { match: 'if (n - 1) not in numSet', text: 'Is n the start of a run (no n - 1 before it)?' },
    { match: 'length = 1', text: 'The run so far is just n.' },
    { match: 'while (n + length) in numSet', text: 'Is the next number in the run present?' },
    { match: 'length += 1', text: 'Yes: the run is one longer.' },
    { match: 'longest = max(', text: 'Keep the longest run.' },
    { match: 'return longest', text: 'Return the result.' },
  ],
} satisfies ProblemConfig;
