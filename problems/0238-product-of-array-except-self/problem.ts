import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 238,
  slug: 'product-of-array-except-self',
  title: 'Product of Array Except Self',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  driver: 'result = Solution().productExceptSelf(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[1,2,3,4]' }, expected: '[24,12,8,6]' },
    { label: 'Example 2', args: { nums: '[-1,1,0,-3,3]' }, expected: '[0,0,9,0,0]' },
  ],
  explain: {
    summary: 'Return an array where `answer[i]` is the product of every element of `nums` except `nums[i]`, in O(n) time and without using division.',
    steps: [
      '**Split the product at i.** Everything except `nums[i]` is (all elements to the left of i) × (all elements to the right of i). Call these the *prefix product* and the *postfix product* of i.',
      '**Left to right: prefixes.** `prefix` is the product of `nums[0..i-1]`. Write it into `res[i]`, then multiply `nums[i]` in, so it is ready for i + 1. The first prefix is 1, the empty product.',
      '**Right to left: postfixes.** `postfix` is the product of `nums[i+1..n-1]`. Multiply it into `res[i]`, which already holds the prefix, then multiply `nums[i]` in.',
      '**Why no division.** Dividing the total by `nums[i]` fails when `nums[i]` is 0; prefix × postfix never divides.',
    ],
    example: 'For `[1,2,3,4]`: after the first pass `res = [1,1,2,6]` (prefixes). The second pass multiplies postfixes 1, 4, 12, 24 from the right: `res = [24,12,8,6]`.',
    time: 'O(n): two passes over n = len(nums).',
    space: 'O(1) extra: the output array does not count, and the prefixes live in it.',
    watch: ['After the first loop `res` holds prefix products; the second loop finishes each cell from the right.'],
  },
  patterns: ['Prefix products', 'Two passes'],
  hints: [
    'The product of everything except i splits into two parts. Which ones?',
    'The product of the elements to the left of i, times the product of those to the right.',
    'Compute all left products in one pass and all right products in another.',
    'Keep a running product while walking, and store the left products directly in the output to use O(1) extra space.',
  ],
  interview: {
    clarify: ['Is division allowed? (no)', 'Can there be zeros? (yes)', 'Does the output array count as extra space? (no)'],
    edgeCases: ['One zero (only its position is non-zero)', 'Two or more zeros (all zeros)', 'Negative numbers'],
    bruteForce: 'For each i, multiply all other elements: O(n²).',
    optimize: 'Each product is reused work: the product left of i is the product left of i - 1 times `nums[i - 1]`. Two running products give O(n), and storing the prefixes in `res` makes the extra space O(1).',
    followUps: ['With division allowed: handle zero count 0, 1, and 2+ separately.', 'Trapping Rain Water (42) uses the same left-pass/right-pass idea with max instead of product.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, -2, 2) }) } },
  notes: [
    { match: 'res = [1] * (len(nums))', text: 'The output; each cell will become prefix × postfix.' },
    { match: 'prefix = 1', text: 'Product of the elements left of i; empty so far, so 1.' },
    { match: 'for i in range(len(nums)):', text: 'Left to right.' },
    { match: 'res[i] = prefix', text: 'Store the product of everything left of i.' },
    { match: 'prefix *= nums[i]', text: 'Include nums[i] for the next index.' },
    { match: 'postfix = 1', text: 'Product of the elements right of i; empty so far, so 1.' },
    { match: 'for i in range(len(nums) - 1, -1, -1)', text: 'Right to left.' },
    { match: 'res[i] *= postfix', text: 'Left product × right product = everything except nums[i].' },
    { match: 'postfix *= nums[i]', text: 'Include nums[i] for the index to its left.' },
    { match: 'return res', text: 'Every cell is complete.' },
  ],
} satisfies ProblemConfig;
