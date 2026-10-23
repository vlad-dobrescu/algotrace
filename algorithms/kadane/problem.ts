import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'kadane',
  title: "Kadane's algorithm: best subarray sum",
  category: 'Greedy',
  order: 2,
  blurb: 'Keep the best sum ending here; restart when the past only drags you down.',
  usedBy: [53, 152, 918, 121],
  driver: 'result = Solution().maxSubArray(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example', args: { nums: '[-2,1,-3,4,-1,2,1,-5,4]' }, expected: '6' },
    { label: 'All negative', args: { nums: '[-3,-1,-2]' }, expected: '-1' },
  ],
  explain: {
    summary: 'Return the largest sum of a non-empty contiguous subarray.',
    time: 'O(n): one pass with two `max` calls per item: 10⁵ steps instead of 5·10⁹ for trying every subarray.',
    space: 'O(1): two numbers.',
  },
  lesson: {
    why: "The best sum of consecutive numbers: trying every start and every end is n²/2 subarrays (5·10⁹ for n = 10⁵). Kadane's algorithm needs one pass, because of one observation: the best subarray *ending at* index i is either `nums[i]` alone, or the best subarray ending at i − 1 extended by `nums[i]`. Nothing else can be better.",
    idea: 'Walk along the array carrying a running sum, like carrying a bag of coins where some coins are debts. At every step ask one question: is the bag I am carrying worth more than nothing? If it has gone negative, carrying it only drags the next numbers down, so drop it and start fresh with the current number. Keep note of the best bag you ever held.',
    terms: [
      ['Subarray', 'A run of consecutive items, at least one.'],
      ['`cur`', 'The best sum of a subarray that ends exactly at the current item.'],
      ['`best`', 'The best `cur` seen so far. It is the answer, because the best subarray ends somewhere.'],
      ['Greedy', 'Making the locally best choice at each step (extend or restart) and never revisiting it. Kadane is also the simplest dynamic programming: `cur` is `dp[i]` with only the last value kept.'],
      ['Recurrence', '`cur(i) = max(nums[i], cur(i - 1) + nums[i])`: the formula that builds the answer at i from the answer at i − 1.'],
    ],
    steps: [
      {
        title: 'Ask: what is the best subarray ending here?',
        text: 'A subarray ending at index i is either `nums[i]` alone, or a subarray ending at i − 1 plus `nums[i]`. The best of the second kind extends the best one ending at i − 1, which is the old `cur`.',
      },
      {
        title: 'Extend or restart',
        text: '`cur = max(n, cur + n)`. Restarting wins exactly when the old `cur` is negative: a negative running sum only makes anything that includes it smaller, so you drop it.',
      },
      {
        title: 'Remember the best ending anywhere',
        text: '`best = max(best, cur)` after every item.',
      },
      {
        title: 'Start best at the first item',
        text: '`best = nums[0]`, not 0: if every number is negative, the answer is the largest single number, which is below 0.',
      },
      {
        title: 'It is a one-variable DP',
        text: '`cur` is `dp[i]`, the best sum ending at i, keeping only the previous value. Maximum Product Subarray (152) keeps both a best and a worst product ending here, because a negative times a negative becomes the best.',
      },
    ],
    trace: {
      caption: '`nums = [-2,1,-3,4,-1,2,1,-5,4]`, with `cur` starting at 0.',
      head: ['n', 'Extend `cur + n`', 'Restart `n`', '`cur`', '`best`'],
      rows: [
        ['−2', '−2', '−2', '−2', '−2'],
        ['1', '−1', '1', '1 (restart)', '1'],
        ['−3', '−2', '−3', '−2', '1'],
        ['4', '2', '4', '4 (restart)', '4'],
        ['−1', '3', '−1', '3', '4'],
        ['2', '5', '2', '5', '5'],
        ['1', '6', '1', '6', '6'],
        ['−5', '1', '−5', '1', '6'],
        ['4', '5', '4', '5', '6'],
      ],
      note: 'The best sum, 6, is the run `[4, -1, 2, 1]`, which began at the restart on 4.',
    },
    template: {
      note: 'Sum, and the product version that tracks both extremes. Track `start` indexes if you need the subarray itself.',
      code: `def max_subarray(nums):
    best = cur = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)        # extend the run, or restart at x
        best = max(best, cur)
    return best

def max_product(nums):              # 152: a negative flips min and max
    best = hi = lo = nums[0]
    for x in nums[1:]:
        hi, lo = max(x, hi * x, lo * x), min(x, hi * x, lo * x)
        best = max(best, hi)
    return best`,
    },
    variants: [
      ['Maximum Product Subarray (152)', 'Keep the largest *and* smallest product ending here: a negative number turns the smallest into the largest.'],
      ['Best Time to Buy and Sell Stock (121)', 'Track the lowest price so far and the best `price - lowest`; the same as Kadane on daily changes.'],
      ['Maximum Sum Circular Subarray (918)', 'Either the normal Kadane answer, or the total minus the *minimum* subarray (the part you skip in the middle). If all are negative, take the normal answer.'],
      ['Return the subarray', 'Remember `start` when you restart and copy `(start, i)` when `best` improves.'],
      ['Minimum subarray sum', 'Swap `max` for `min`.'],
    ],
    spot: [
      '"Maximum subarray sum", "largest sum of consecutive…".',
      '"Best profit with one buy and one sell" (121): the same idea on daily price changes.',
      'Any "best contiguous run" where each step is a choice between extending the run and starting over.',
    ],
    pitfalls: [
      'Starting `best` at 0: an all-negative input then returns 0, which is not a subarray sum.',
      'Resetting `cur` to 0 instead of to `n`: that allows an empty subarray.',
      'Using it for products without also tracking the minimum: −2 · −3 is the best product.',
      'Updating `hi` and then using the *new* `hi` to compute `lo` in 152: compute both from the old values at once (the tuple assignment above).',
    ],
    edgeCases: [
      'All negative (`[-3,-1,-2]`): the answer is the largest single number, −1.',
      'A single item: that item.',
      'Zeros in 152: a 0 resets both `hi` and `lo`, which the `max(x, …)` handles.',
      'All positive: the whole array.',
    ],
    followUps: [
      ['Why is it correct?', 'The best subarray ending at i either is `nums[i]` alone or includes i − 1, and then its part ending at i − 1 must itself be the best one ending there. So `cur` is right at every i by induction, and the answer ends at some i.'],
      ['Complexity?', 'O(n) time, one pass; O(1) space, two numbers.'],
      ['Can you do it with divide and conquer?', 'Yes, O(n log n): the best subarray is in the left half, the right half, or crosses the middle (best suffix of left + best prefix of right). Interviewers sometimes ask for it as a follow-up.'],
      ['What if you may delete one item (1186)?', 'Keep two states: the best sum ending here with no deletion, and with one deletion used.'],
    ],
    takeaway: 'At each item, extend the best run that ends just before it or restart here, whichever is larger, and keep the best ever. One pass, O(1) memory.',
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, -20, 20) }) } },
  notes: [
    { match: 'best = nums[0]', text: 'Best sum seen so far (at least one item).' },
    { match: 'cur = 0', text: 'Best sum of a subarray ending at the current item.' },
    { match: 'for n in nums:', text: 'Next item.' },
    { match: 'cur = max(n, cur + n)', text: 'Extend the previous subarray, or start fresh here if that is better.' },
    { match: 'best = max(best, cur)', text: 'Keep the overall best.' },
    { match: 'return best', text: 'Largest subarray sum.' },
  ],
} satisfies AlgorithmConfig;
