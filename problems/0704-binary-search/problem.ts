import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 704,
  slug: 'binary-search',
  title: 'Binary Search',
  difficulty: 'Easy',
  category: 'Binary Search',
  driver: 'result = Solution().search(nums, target)',
  inputs: [{ name: 'nums', kind: 'value' }, { name: 'target', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[-1,0,3,5,9,12]', target: '9' }, expected: '4' },
    { label: 'Example 2', args: { nums: '[-1,0,3,5,9,12]', target: '2' }, expected: '-1' },
    { label: 'Longer', args: { nums: '[1,4,6,9,11,15,18,21,27,30,34]', target: '27' }, expected: '8' },
  ],
  explain: {
    summary: 'Return the index of `target` in the sorted array `nums`, or -1 if it is absent, in O(log n) time.',
    steps: [
      '**Keep a range that must contain the target if it exists:** `nums[l..r]`, the whole array at first.',
      '**Look at the middle** `m`. Because `nums` is sorted, one comparison tells you which half can still hold the target.',
      '**Too big:** everything from m rightwards is too big as well, so `r = m - 1`. **Too small:** `l = m + 1`. **Equal:** found.',
      '**Stop when the range is empty** (`l > r`): the target is not there.',
      '`l + (r - l) // 2` equals `(l + r) // 2`; the first form avoids integer overflow in languages with fixed-size ints (Python ints never overflow).',
    ],
    example: 'In `[-1,0,3,5,9,12]` for 9: l = 0, r = 5, m = 2 (3 < 9) → l = 3; m = 4 (9): found at 4.',
    time: 'O(log n): the range halves every step (n = len(nums)); 10⁶ elements need about 20 steps.',
    space: 'O(1).',
    watch: ['The shaded window `l..r` halves each step.'],
  },
  patterns: ['Binary search'],
  hints: [
    'The array is sorted. What does comparing the target with the middle element tell you?',
    'Which half the target must be in, if it is anywhere.',
    'Keep `l` and `r`, look at the middle, discard the half that cannot contain the target; stop when `l > r`.',
  ],
  interview: {
    clarify: ['Are values distinct? (yes)', 'Sorted ascending? (yes)'],
    edgeCases: ['One element', 'Target smaller than all or larger than all', 'Target at either end'],
    bruteForce: 'Linear scan: O(n).',
    optimize: 'Sortedness lets one comparison discard half of the remaining range: O(log n).',
    followUps: ['Find the first or last occurrence with duplicates (lower / upper bound).', '`bisect.bisect_left` does this in Python.'],
  },
  complexity: { time: 'O(log n)', space: 'O(1)' },
  scale: { inputs: { 'not found': (n, r) => ({ nums: gen.sorted(n, r), target: '1000000' }) }, sizes: [8, 32, 128, 512, 2048, 8192], note: 'Logarithmic: each 4× larger input adds only two steps.' },
  notes: [
    { match: 'l, r = 0, len(nums) - 1', text: 'The target, if present, is somewhere in nums[l..r].' },
    { match: 'while l <= r', text: 'While the range is not empty.' },
    { match: 'm = l + ((r - l) // 2)', text: 'The middle of the range.' },
    { match: 'if nums[m] > target', text: 'Is the middle too big?' },
    { match: 'r = m - 1', text: 'Then so is everything to its right: keep the left half.' },
    { match: 'elif nums[m] < target', text: 'Is the middle too small?' },
    { match: 'l = m + 1', text: 'Then so is everything to its left: keep the right half.' },
    { match: 'return m', text: 'Found the target.' },
    { match: 'return -1', text: 'The range is empty: the target is not in the array.' },
  ],
} satisfies ProblemConfig;
