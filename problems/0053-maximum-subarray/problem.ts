import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 53,
  slug: 'maximum-subarray',
  title: 'Maximum Subarray',
  difficulty: 'Medium',
  category: 'Greedy',
  driver: 'result = Solution().maxSubArray(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[-2,1,-3,4,-1,2,1,-5,4]' }, expected: '6' },
    { label: 'Example 2', args: { nums: '[1]' }, expected: '1' },
    { label: 'Example 3', args: { nums: '[5,4,-1,7,8]' }, expected: '23' },
    { label: 'All negative', args: { nums: '[-3,-1,-2]' }, expected: '-1' },
  ],
  explain: {
    summary: 'Return the largest sum of a non-empty contiguous subarray of `nums`.',
    steps: [
      '**`curSum` is the best sum of a subarray ending at the current element.** Either it extends the subarray ending just before, or it starts fresh here.',
      '**A negative prefix only hurts.** If the running sum is below 0, any subarray that continues it would be larger without it, so reset `curSum` to 0 before adding the next number. This is *Kadane\'s algorithm*.',
      '**Record the best** `curSum` after each element.',
      '`maxSub` starts at `nums[0]`, not 0, so an all-negative array returns its largest element rather than the empty sum 0.',
    ],
    example: '`[-2,1,-3,4,-1,2,1,-5,4]`: running sums -2 → reset → 1 → -2 → reset → 4, 3, 5, 6, 1, 5. The best is 6 (`[4,-1,2,1]`).',
    time: 'O(n): one pass (n = len(nums)).',
    space: 'O(1).',
    watch: ['`curSum` resets to 0 whenever it has gone negative.'],
  },
  patterns: ['Kadane', 'Greedy', 'DP'],
  hints: [
    'Checking every subarray is O(n²). Think about the best subarray that ends at index i.',
    'It either extends the best subarray ending at i − 1, or starts at i. When is starting fresh better?',
    'When the previous running sum is negative. Keep a running sum, reset it below zero, and track the maximum.',
  ],
  interview: {
    clarify: ['Non-empty subarray? (yes)', 'All negative possible? (yes)'],
    edgeCases: ['All negative numbers', 'One element', 'All positive (the whole array)'],
    bruteForce: 'Sum every subarray with a running sum per start: O(n²).',
    optimize: 'The best sum ending at i depends only on the best ending at i − 1 (a 1-D DP), which Kadane keeps in one variable: O(n), O(1).',
    followUps: ['Return the subarray\'s indices too.', 'Divide and conquer in O(n log n).', 'Maximum Product Subarray (152), Maximum Sum Circular Subarray (918).'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, -50, 50) }) } },
  notes: [
    { match: 'maxSub = nums[0]', text: 'Best subarray sum so far (at least one element).' },
    { match: 'curSum = 0', text: 'Sum of the subarray ending at the current element.' },
    { match: 'for n in nums', text: 'Extend by each element in turn.' },
    { match: 'if curSum < 0', text: 'Would the previous part drag the sum down?' },
    { match: 'curSum = 0', text: 'Drop it: start a new subarray here.', exact: false },
    { match: 'curSum += n', text: 'Include this element.' },
    { match: 'maxSub = max(maxSub, curSum)', text: 'Keep the best sum seen.' },
    { match: 'return maxSub', text: 'Return the result.' },
  ],
} satisfies ProblemConfig;
