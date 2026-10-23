import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'prefix-sums',
  title: 'Prefix sums: any range sum in O(1)',
  category: 'Arrays & Hashing',
  order: 2,
  blurb: 'Precompute running totals once; every subarray sum becomes one subtraction.',
  usedBy: [238, 560, 303],
  driver: 'result = Solution().rangeSums(nums, queries)',
  inputs: [
    { name: 'nums', kind: 'value' },
    { name: 'queries', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Three queries', args: { nums: '[3,-1,4,1,5]', queries: '[[0,2],[1,3],[2,4]]' }, expected: '[6,4,10]' },
    { label: 'Whole array', args: { nums: '[2,2,2]', queries: '[[0,2],[1,1]]' }, expected: '[6,2]' },
  ],
  explain: {
    summary: 'Answer many questions "what is the sum of `nums[l..r]`?" quickly.',
    time: 'O(n + q): n additions to build the totals, then one subtraction per query. For n = q = 10⁵ that is 2·10⁵ steps instead of up to 10¹⁰.',
    space: 'O(n) for the n + 1 running totals.',
  },
  lesson: {
    why: 'Suppose you get q questions "what is the sum of `nums[l..r]`?". Adding up each range directly costs up to n steps per question, n · q in total: 10¹⁰ for n = q = 10⁵. Compute running totals once (n steps) and every question becomes a single subtraction.',
    idea: 'Write down a running total as you walk the array: after each item, "everything so far adds up to this". The sum of any stretch in the middle is then the difference of two totals: everything up to the end of the stretch, minus everything before its start. Like reading two odometer values to get the distance of one leg of a trip.',
    terms: [
      ['Prefix', 'The first i items of the array, `nums[0..i-1]`.'],
      ['Prefix sum', '`prefix[i]` = the sum of the first i items. `prefix[0] = 0` (no items).'],
      ['Range sum', 'The sum of `nums[l..r]`, both ends included.'],
      ['Query', 'One question to answer; here a pair `[l, r]`.'],
      ['Suffix', 'The items from some index to the end. Some problems need both prefix and suffix totals (238).'],
    ],
    steps: [
      {
        title: 'Build the running totals',
        text: '`prefix = [0] * (len(nums) + 1)`, then `prefix[i + 1] = prefix[i] + nums[i]`: the total of the first i + 1 items is the total of the first i plus the next one. One pass.',
      },
      {
        title: 'A range is one subtraction',
        text: '`prefix[r + 1]` adds indices 0..r, `prefix[l]` adds 0..l-1. Subtracting leaves exactly l..r: `sum(nums[l..r]) = prefix[r + 1] - prefix[l]`.',
      },
      {
        title: 'The leading 0 removes a special case',
        text: 'With `prefix[0] = 0`, a range that starts at index 0 is just `prefix[r + 1] - 0`. Without it you would need an `if l == 0`.',
      },
      {
        title: 'The same idea, other shapes',
        text: 'Products work the same way (Product of Array Except Self: everything to the left times everything to the right). "How many subarrays sum to k" becomes "how many earlier totals equal `total - k`", counted in a hash map (560).',
      },
    ],
    trace: {
      caption: '`nums = [3,-1,4,1,5]`: build the totals, then answer the three queries.',
      head: ['Step', 'Computation', 'Result'],
      rows: [
        ['build', '`prefix[1] = 0 + 3`', '3'],
        ['build', '`prefix[2] = 3 + (-1)`', '2'],
        ['build', '`prefix[3] = 2 + 4`', '6'],
        ['build', '`prefix[4] = 6 + 1`', '7'],
        ['build', '`prefix[5] = 7 + 5`', '12'],
        ['query 0..2', '`prefix[3] - prefix[0]` = 6 − 0', '6 (= 3 − 1 + 4)'],
        ['query 1..3', '`prefix[4] - prefix[1]` = 7 − 3', '4 (= −1 + 4 + 1)'],
        ['query 2..4', '`prefix[5] - prefix[2]` = 12 − 2', '10 (= 4 + 1 + 5)'],
      ],
      note: '`prefix = [0, 3, 2, 6, 7, 12]`. Each query is one subtraction, however long the range.',
    },
    template: {
      note: 'Two templates: the table for range queries, and the running total with a hash map for "subarrays with sum k".',
      code: `# Range sums: build once, answer each query in O(1)
prefix = [0] * (len(nums) + 1)
for i, x in enumerate(nums):
    prefix[i + 1] = prefix[i] + x
range_sum = lambda l, r: prefix[r + 1] - prefix[l]     # nums[l..r]

# Count subarrays with sum k (works with negatives)
seen = {0: 1}               # total -> how many prefixes had it; the empty prefix
total = count = 0
for x in nums:
    total += x
    count += seen.get(total - k, 0)   # earlier prefixes that leave exactly k
    seen[total] = seen.get(total, 0) + 1
return count`,
    },
    variants: [
      ['Subarray sum equals k (560)', 'A subarray `i..j` sums to k exactly when `prefix[j + 1] - prefix[i] = k`. Walk once, count earlier totals equal to `total - k` in a dict. O(n), and unlike the sliding window it handles negatives.'],
      ['Product except self (238)', 'Left products times right products: one pass left to right, one right to left, no division.'],
      ['2-D prefix sums (304)', '`P[r + 1][c + 1] = grid[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]`; a rectangle is four lookups (inclusion–exclusion).'],
      ['Difference array', 'The reverse trick, for many range *updates*: add v at `l` and subtract it at `r + 1`, then one prefix-sum pass gives the final array.'],
      ['Prefix counts / XOR', 'Any operation you can "undo" works: counts of a letter, XOR (`a ^ a = 0`), sums modulo k (974 Subarray Sums Divisible by K).'],
    ],
    spot: [
      '"Sum of a subarray / range", asked many times.',
      '"Number of subarrays with sum k": running totals plus a hash map of how often each total occurred.',
      '"Product of everything except…", or anything that combines a left part and a right part.',
    ],
    pitfalls: [
      'Off by one: with the leading 0 the sum of l..r is `prefix[r + 1] - prefix[l]`, not `prefix[r] - prefix[l]`.',
      'Rebuilding the totals inside the query loop: that is the slow version again.',
      'Prefix sums assume the array does not change. With updates between queries you need a Fenwick or segment tree.',
      'For 560, forgetting `seen = {0: 1}`: subarrays that start at index 0 are never counted.',
      'For 560, adding the current total to `seen` before counting: an empty subarray gets counted when k = 0.',
    ],
    edgeCases: [
      'A query with `l == r`: a single item, `prefix[l + 1] - prefix[l] = nums[l]`.',
      'The whole array: `prefix[n] - prefix[0]`.',
      'Negative numbers and zeros: prefix sums do not care; the sliding window would.',
      'k = 0 in 560: zeros in the array create many matching subarrays; the dict counts them all.',
    ],
    followUps: [
      ['What if the array changes between queries?', 'Updating one item changes up to n prefix sums. A Fenwick tree (binary indexed tree) or segment tree does both updates and range sums in O(log n).'],
      ['Can you avoid the extra array?', 'If you can overwrite the input, store the totals in `nums` itself (O(1) extra). For 560, the dict is needed.'],
      ['Why not a sliding window for 560?', 'With negative numbers, shrinking the window can increase the sum, so there is no rule for when to move the left end. Prefix sums do not need that rule.'],
    ],
    takeaway: 'Pay n once for running totals; then any range sum is `prefix[r + 1] - prefix[l]`, O(1).',
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r), queries: JSON.stringify(Array.from({ length: 5 }, () => [0, n - 1])) }) }, note: 'A fixed 5 queries per size.' },
  notes: [
    { match: 'prefix = [0] * (len(nums) + 1)', text: '`prefix[k]` will be the sum of the first k items.' },
    { match: 'for i in range(len(nums))', text: 'Build the running totals.' },
    { match: 'prefix[i + 1] = prefix[i] + nums[i]', text: 'Total of the first i+1 items = total of the first i, plus nums[i].' },
    { match: 'res = []', text: 'Answers, one per query.' },
    { match: 'for l, r in queries', text: 'Next query: the sum of nums[l..r].' },
    { match: 'res.append(prefix[r + 1] - prefix[l])', text: 'First r+1 items minus the first l items = items l..r.' },
    { match: 'return res', text: 'All queries answered.' },
  ],
} satisfies AlgorithmConfig;
