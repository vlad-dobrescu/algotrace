import type { ProblemConfig } from '../../src/core/problem.ts';

const rotated = (n: number, k: number) => JSON.stringify(Array.from({ length: n }, (_, i) => ((i + k) % n) * 2));

export default {
  id: 153,
  slug: 'find-minimum-in-rotated-sorted-array',
  title: 'Find Minimum in Rotated Sorted Array',
  difficulty: 'Medium',
  category: 'Binary Search',
  driver: 'result = Solution().findMin(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[3,4,5,1,2]' }, expected: '1' },
    { label: 'Example 2', args: { nums: '[4,5,6,7,0,1,2]' }, expected: '0' },
    { label: 'Example 3', args: { nums: '[11,13,15,17]' }, expected: '11' },
  ],
  explain: {
    summary: 'A sorted array of distinct numbers was *rotated*: its end was moved to the front (`[0,1,2,4,5,6,7]` → `[4,5,6,7,0,1,2]`). Find the minimum in O(log n).',
    steps: [
      '**Two sorted runs.** A rotated array is a left run of big values followed by a right run of small values. The minimum is the first element of the right run.',
      '**Already sorted range: done.** If `nums[l] < nums[r]`, the range `l..r` is not rotated, so `nums[l]` is its minimum.',
      '**Otherwise look at the middle.** If `nums[m] >= nums[l]`, m is still in the left (big) run, so the minimum is to the right: `l = m + 1`. Otherwise m is in the right run, and the minimum is m or to its left: `r = m - 1` (m itself was already recorded in `res`).',
      '**`res` tracks every middle seen**, so discarding m in `r = m - 1` loses nothing.',
    ],
    example: '`[4,5,6,7,0,1,2]`: l = 0, r = 6, not sorted. m = 3 (7 ≥ 4, left run) → l = 4. Now `nums[4..6] = [0,1,2]` is sorted: res = min(7, 0) = 0.',
    time: 'O(log n): the range halves every step (n = len(nums)).',
    space: 'O(1).',
    watch: ['`m` lands in the left (big) run or the right (small) run; the window moves toward the right run\'s start.'],
  },
  patterns: ['Binary search', 'Rotated array'],
  hints: [
    'What does a rotated sorted array look like? Draw it.',
    'Two increasing runs; the minimum starts the second. Comparing the middle with which element tells you which run it is in?',
    'If `nums[m] >= nums[l]`, the middle is in the first run, so search right; otherwise search left. If `nums[l] < nums[r]`, the range is already sorted.',
  ],
  interview: {
    clarify: ['Distinct values? (yes; with duplicates it is problem 154 and worst case O(n))', 'Could it be rotated n times (not rotated at all)? (yes)'],
    edgeCases: ['Not rotated', 'Rotated by one (minimum at the end)', 'Two elements', 'One element'],
    bruteForce: '`min(nums)`: O(n).',
    optimize: 'Comparing the middle with an end tells which sorted run it is in, so half the range can be discarded each step: O(log n).',
    followUps: ['Search in Rotated Sorted Array (33).', 'With duplicates (154).'],
  },
  complexity: { time: 'O(log n)', space: 'O(1)' },
  scale: { sizes: [8, 32, 128, 512, 2048, 8192], inputs: { rotated: (n) => ({ nums: rotated(n, Math.floor(n / 3)) }) } },
  notes: [
    { match: 'res = nums[0]', text: 'Smallest value seen so far.' },
    { match: 'l, r = 0, len(nums) - 1', text: 'The minimum is somewhere in nums[l..r].' },
    { match: 'while l <= r', text: 'While the range is not empty.' },
    { match: 'if nums[l] < nums[r]', text: 'Is this range already sorted (not rotated)?' },
    { match: 'res = min(res, nums[l])', text: 'Then its first element is its minimum.' },
    { match: 'break', text: 'Nothing smaller can be further on.' },
    { match: 'm = (l + r) // 2', text: 'The middle of the range.' },
    { match: 'res = min(res, nums[m])', text: 'The middle might be the minimum.' },
    { match: 'if nums[m] >= nums[l]', text: 'Is the middle in the left run (the big values)?' },
    { match: 'l = m + 1', text: 'The small values start to its right.' },
    { match: 'r = m - 1', text: 'The middle is in the small run: the start of it is m or to the left.' },
    { match: 'return res', text: 'The minimum.' },
  ],
} satisfies ProblemConfig;
