import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'two-pointers',
  title: 'Two pointers from both ends: squares of a sorted array',
  category: 'Two Pointers',
  order: 1,
  blurb: 'In a sorted array the extremes are at the ends: move inward, one step per decision.',
  usedBy: [125, 167, 15, 11, 42],
  driver: 'result = Solution().sortedSquares(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Negatives', args: { nums: '[-4,-1,0,3,10]' }, expected: '[0,1,9,16,100]' },
    { label: 'Mostly negative', args: { nums: '[-7,-3,2,3,11]' }, expected: '[4,9,9,49,121]' },
  ],
  explain: {
    summary: 'Given a sorted array (with negatives), return the squares of its numbers, also sorted.',
    time: 'O(n): one comparison and one placement per slot, n slots. Square-then-sort costs n · log₂ n ≈ 1.7·10⁶ for n = 10⁵; this is 10⁵.',
    space: 'O(n) for the output; O(1) besides it (two pointers and a counter).',
  },
  lesson: {
    why: 'Squaring every number and sorting the result works, but sorting costs O(n log n). The input is already sorted, and you should use that: in a sorted array the most extreme values sit at the two **ends**. Two pointers that start at the ends and move inward use this to finish in one pass, O(n).',
    idea: 'Look at the whole list of pairs (i, j) as a table: n² cells. In a sorted array one comparison at the ends can rule out a whole row or column of that table at once. Here, if `abs(nums[l])` beats `abs(nums[r])`, the left end makes the biggest remaining square no matter which other number you compare it with, so you place it and never look at it again. Each step throws away one item, so n steps finish the job.',
    terms: [
      ['Pointer', 'Here just an index into the array (`l`, `r`), not a memory address.'],
      ['Opposite-ends pointers', '`l` starts at 0, `r` at n - 1, and they move toward each other until they meet.'],
      ['Same-direction pointers', 'Both start at the left; a fast one reads, a slow one writes or marks a boundary (Remove Duplicates, Move Zeroes). Also called read/write pointers.'],
      ['Absolute value', '`abs(x)`: x without its sign. Squares order by it: (−4)² = 16 > 3² = 9.'],
      ['Invariant', 'A fact that holds before every step. Here: everything outside `l..r` is already placed in `res[k+1..]`.'],
    ],
    steps: [
      {
        title: 'Find where the biggest answer is',
        text: 'The largest square comes from the number with the largest absolute value. In a sorted array that is the leftmost number (most negative) or the rightmost (most positive). Nothing in the middle can beat both ends.',
      },
      {
        title: 'Compare the two ends',
        text: '`l = 0`, `r = len(nums) - 1`. If `abs(nums[l]) > abs(nums[r])`, the left end gives the largest square not yet placed; otherwise the right end does.',
      },
      {
        title: 'Place it at the back, move that pointer',
        text: 'Fill `res` from the last slot `k` down: `res[k] = nums[l] * nums[l]` and `l += 1` (or the same with `r`). The used number is discarded for good: it can never be the largest again.',
      },
      {
        title: 'Why one pass is enough',
        text: 'Every step places one square and discards one number, so after n steps everything is placed. "Each comparison discards one end" is what makes every two-pointer solution O(n) (Two Sum II, Container With Most Water).',
      },
    ],
    trace: {
      caption: '`nums = [-4,-1,0,3,10]`, filling `res` from the back.',
      head: ['k', '`nums[l]`', '`nums[r]`', 'Larger square', '`res`'],
      rows: [
        ['4', '−4 (l = 0)', '10 (r = 4)', '10 → 100, r moves', '`[0,0,0,0,100]`'],
        ['3', '−4 (l = 0)', '3 (r = 3)', '−4 → 16, l moves', '`[0,0,0,16,100]`'],
        ['2', '−1 (l = 1)', '3 (r = 3)', '3 → 9, r moves', '`[0,0,9,16,100]`'],
        ['1', '−1 (l = 1)', '0 (r = 2)', '−1 → 1, l moves', '`[0,1,9,16,100]`'],
        ['0', '0 (l = 2)', '0 (r = 2)', '0 → 0', '`[0,1,9,16,100]`'],
      ],
      note: 'Five comparisons for five numbers.',
    },
    template: {
      note: 'Opposite ends for pairs in a sorted array; same direction for rewriting an array in place.',
      code: `# Opposite ends: pair with sum target in sorted nums (167)
l, r = 0, len(nums) - 1
while l < r:
    s = nums[l] + nums[r]
    if s == target:
        return [l, r]
    if s < target:
        l += 1          # need more: the smallest item cannot work with anything
    else:
        r -= 1          # need less: the largest item cannot work with anything

# Same direction: keep the items you want at the front (in place)
w = 0
for x in nums:          # the read pointer
    if keep(x):
        nums[w] = x     # the write pointer
        w += 1
return w                # nums[:w] is the result`,
    },
    variants: [
      ['Pair sum in sorted array (167)', 'Sum too small → `l += 1`; too big → `r -= 1`. Each step rules out one item for every partner.'],
      ['3Sum (15)', 'Sort, fix the first number i, run the pair search on `i+1..n-1` for `-nums[i]`. Skip equal neighbours to avoid duplicate triples. O(n²).'],
      ['Container With Most Water (11)', 'Area is limited by the shorter wall, so move the shorter one: keeping it can only give smaller areas.'],
      ['Palindrome check (125)', 'Compare `s[l]` and `s[r]`, move both inward; skip non-alphanumeric characters.'],
      ['Read / write pointers (26, 283)', 'The fast pointer scans, the slow one marks where the next kept item goes. O(n) time, O(1) space.'],
      ['Trapping Rain Water (42)', 'Keep `left_max` and `right_max`; move the side with the smaller max, because that side\'s water level is already decided.'],
    ],
    spot: [
      'The input is sorted (or can be) and you need pairs, extremes, or to work in from both sides.',
      '"Two numbers with sum x" in a sorted array, "container with most water", "is it a palindrome".',
      'A brute force over every pair (i, j) where one comparison tells you which side can be dropped.',
    ],
    pitfalls: [
      'Filling `res` from the front: the ends give the *largest* squares, so fill from the back.',
      'Moving both pointers in one step: a number gets skipped without being placed.',
      'Comparing `nums[l] > nums[r]` instead of absolute values: −4 is smaller than 3, but its square is bigger.',
      '`while l <= r` versus `while l < r`: pairs need two different items (`<`); visiting every item once needs `<=` (or a counted loop like here).',
      'Using two pointers on unsorted data for pair sums: the "move the smaller side" argument needs sorted order. Sort first, or use a hash map.',
    ],
    edgeCases: [
      'One item: `l == r` from the start; the loop handles it once.',
      'All negative or all positive: one pointer does all the moving.',
      'Duplicates (3Sum): skip equal values after using one, or the output repeats triples.',
      'Equal absolute values (`[-3, 3]`): either end works; the `else` branch takes the right one.',
    ],
    followUps: [
      ['Why is it correct to discard an end?', 'Show that the discarded item cannot be part of a better answer: here, its square is the largest left, so it belongs exactly at `res[k]`. For pair sums: if `nums[l] + nums[r] < target`, then `nums[l]` plus anything smaller than `nums[r]` is also too small.'],
      ['Can you do it in place, O(1) extra?', 'Not for this one with sorted output (the squares need new positions); `res` is the output, so extra space besides it is O(1).'],
      ['What if the array is not sorted?', 'Sorting costs O(n log n) and then two pointers is O(n). For a single pair sum, a hash map is O(n) with no sort.'],
    ],
    takeaway: 'In a sorted array the value you need next is often at one of the two ends: compare them, use one, move that pointer. n steps, O(n).',
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { inputs: { sorted: (n, r) => ({ nums: gen.sorted(n, r) }) } },
  notes: [
    { match: 'res = [0] * len(nums)', text: 'Output, filled from the back (largest square first).' },
    { match: 'l, r = 0, len(nums) - 1', text: 'One pointer at each end.' },
    { match: 'for k in range', text: '`k` = the slot to fill next, from the last one down.' },
    { match: 'if abs(nums[l]) > abs(nums[r])', text: 'Which end has the larger absolute value?' },
    { match: 'res[k] = nums[l] * nums[l]', text: 'The left end gives the largest remaining square.' },
    { match: 'l += 1', text: 'Discard the left end.' },
    { match: 'res[k] = nums[r] * nums[r]', text: 'The right end gives the largest remaining square.' },
    { match: 'r -= 1', text: 'Discard the right end.' },
    { match: 'return res', text: 'Every slot is filled, in sorted order.' },
  ],
} satisfies AlgorithmConfig;
