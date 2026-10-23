import type { ProblemConfig } from '../../src/core/problem.ts';

const rotated = (n: number, k: number) => JSON.stringify(Array.from({ length: n }, (_, i) => ((i + k) % n) * 2));

export default {
  id: 33,
  slug: 'search-in-rotated-sorted-array',
  title: 'Search in Rotated Sorted Array',
  difficulty: 'Medium',
  category: 'Binary Search',
  driver: 'result = Solution().search(nums, target)',
  inputs: [{ name: 'nums', kind: 'value' }, { name: 'target', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[4,5,6,7,0,1,2]', target: '0' }, expected: '4' },
    { label: 'Example 2', args: { nums: '[4,5,6,7,0,1,2]', target: '3' }, expected: '-1' },
    { label: 'Example 3', args: { nums: '[1]', target: '0' }, expected: '-1' },
    { label: 'In the left run', args: { nums: '[6,7,8,9,1,2,3,4,5]', target: '7' }, expected: '1' },
  ],
  explain: {
    summary: 'Search for `target` in a sorted array of distinct numbers that was rotated at an unknown point (`[4,5,6,7,0,1,2]`). Return its index or -1, in O(log n).',
    steps: [
      '**One half is always sorted.** Split `l..r` at `mid`: the rotation point lies in at most one of the two halves, so the other half is a normal sorted range.',
      '**Find out which.** If `nums[l] <= nums[mid]`, the left half `l..mid` is sorted. Otherwise the right half `mid..r` is.',
      '**Use the sorted half to decide.** A sorted range contains the target exactly when the target lies between its ends. Left half sorted: if `nums[l] <= target < nums[mid]` search left, else search right. Right half sorted: if `nums[mid] < target <= nums[r]` search right, else left.',
      'The code writes those tests negated ("outside the sorted half → go to the other side").',
    ],
    example: '`[4,5,6,7,0,1,2]`, target 0: mid = 3 (7). Left half `[4..7]` is sorted, and 0 < 4 is outside it → l = 4. mid = 5 (1): left half `[0,1]` sorted, 0 is inside → r = 4. mid = 4: found.',
    time: 'O(log n): each step discards half of the range (n = len(nums)).',
    space: 'O(1).',
    watch: ['Whichever half is sorted decides where `l` or `r` moves.'],
  },
  patterns: ['Binary search', 'Rotated array'],
  hints: [
    'If you split the array in the middle, what can you say about the two halves?',
    'At least one half is sorted. How can you tell which one by comparing the ends?',
    'If the target lies within the sorted half\'s range, search there; otherwise search the other half.',
  ],
  interview: {
    clarify: ['Distinct values? (yes)', 'Return -1 when missing? (yes)'],
    edgeCases: ['One element', 'Not rotated', 'Target at the rotation point', 'Target equal to an end of a half'],
    bruteForce: 'Linear scan: O(n). Or find the rotation point (problem 153) and binary search the right run: two passes of O(log n).',
    optimize: 'In one pass: at every step one half is sorted, and a range check on it decides the direction: O(log n).',
    followUps: ['With duplicates (81): `nums[l] == nums[mid]` gives no information, worst case O(n).'],
  },
  complexity: { time: 'O(log n)', space: 'O(1)' },
  scale: { sizes: [8, 32, 128, 512, 2048, 8192], inputs: { 'not found': (n) => ({ nums: rotated(n, Math.floor(n / 3)), target: '-1' }) } },
  notes: [
    { match: 'l, r = 0, len(nums) - 1', text: 'The target, if present, is in nums[l..r].' },
    { match: 'while l <= r', text: 'While the range is not empty.' },
    { match: 'mid = (l + r) // 2', text: 'The middle of the range.' },
    { match: 'if target == nums[mid]', text: 'Is the middle the target?' },
    { match: 'return mid', text: 'Found it.' },
    { match: 'if nums[l] <= nums[mid]', text: 'Is the left half l..mid sorted?' },
    { match: 'if target > nums[mid] or target < nums[l]', text: 'Is the target outside the sorted left half\'s range?' },
    { match: 'if target < nums[mid] or target > nums[r]', text: 'The right half is sorted. Is the target outside its range?' },
    { match: 'l = mid + 1', text: 'Search the right half.' },
    { match: 'r = mid - 1', text: 'Search the left half.' },
    { match: 'return -1', text: 'The range is empty: not found.' },
  ],
} satisfies ProblemConfig;
