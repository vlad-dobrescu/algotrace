import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 152,
  slug: 'maximum-product-subarray',
  title: 'Maximum Product Subarray',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  driver: 'result = Solution().maxProduct(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[2,3,-2,4]' }, expected: '6' },
    { label: 'Example 2', args: { nums: '[-2,0,-1]' }, expected: '0' },
    { label: 'Two negatives', args: { nums: '[-2,3,-4]' }, expected: '24' },
  ],
  explain: {
    summary: 'Return the largest product of a non-empty contiguous subarray of `nums`.',
    steps: [
      '**Unlike sums, a negative number can turn the worst product into the best.** -4 times a very negative product is a big positive one. So for subarrays ending at each position, track both the largest and the smallest product.',
      '**Three candidates.** The best (or worst) product ending at `n` is one of: `n` alone (start fresh), `n × curMax`, or `n × curMin`. Take the max for `curMax` and the min for `curMin`.',
      '**Use the old `curMax` for both.** `tmp` saves `curMax * n` before `curMax` is overwritten, since `curMin` needs the old value.',
      '**A zero resets naturally**: both become 0, and the next element alone wins as "start fresh".',
    ],
    example: '`[-2,3,-4]`: after -2: max -2, min -2. After 3: max 3, min -6. After -4: max = max(-12, 24, -4) = 24. Answer 24.',
    time: 'O(n): one pass.',
    space: 'O(1).',
    watch: ['`curMin` keeps the most negative product, ready to flip sign.'],
  },
  patterns: ['DP', 'Kadane variant'],
  hints: [
    'Kadane\'s algorithm (53) tracks the best sum ending here. Why does the same idea fail for products?',
    'A negative number flips the largest product into the smallest and vice versa.',
    'Track both the maximum and the minimum product ending at each position; each new value is n, n·max or n·min.',
  ],
  interview: {
    clarify: ['Non-empty subarray? (yes)', 'Does the product fit in 32 bits? (guaranteed)'],
    edgeCases: ['A single negative number', 'Zeros splitting the array', 'An odd number of negatives'],
    bruteForce: 'Product of every subarray with a running product per start: O(n²).',
    optimize: 'Only the extreme products ending at the previous index matter, because multiplying by n is monotone (increasing or decreasing) in the old product: O(n), O(1).',
    followUps: ['Maximum Subarray (53).', 'Prefix and suffix products: the answer is the max over all prefix and suffix products between zeros.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, -3, 3) }) } },
  notes: [
    { match: 'res = nums[0]', text: 'Best product found so far.' },
    { match: 'curMin, curMax = 1, 1', text: 'Smallest and largest product of a subarray ending at the previous element.' },
    { match: 'for n in nums', text: 'Extend by each element.' },
    { match: 'tmp = curMax * n', text: 'Save this before curMax changes.' },
    { match: 'curMax = max(n * curMax, n * curMin, n)', text: 'Largest product ending here: extend the max, extend the min (if n < 0), or start fresh.' },
    { match: 'curMin = min(tmp, n * curMin, n)', text: 'Smallest product ending here, from the same three candidates.' },
    { match: 'res = max(res, curMax)', text: 'Keep the best.' },
    { match: 'return res', text: 'Return the result.' },
  ],
} satisfies ProblemConfig;
