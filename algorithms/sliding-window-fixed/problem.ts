import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'sliding-window-fixed',
  title: 'Sliding window (fixed size): best sum of k in a row',
  category: 'Sliding Window',
  order: 1,
  blurb: 'Slide by adding the item that enters and subtracting the one that leaves.',
  usedBy: [567, 239, 643],
  driver: 'result = Solution().maxWindowSum(nums, k)',
  inputs: [
    { name: 'nums', kind: 'value' },
    { name: 'k', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'k = 3', args: { nums: '[2,1,5,1,3,2]', k: '3' }, expected: '9' },
    { label: 'Negatives', args: { nums: '[-1,4,-2,5,-3]', k: '2' }, expected: '3' },
  ],
  explain: {
    summary: 'Return the largest sum of any k consecutive numbers.',
    time: 'O(n): k steps for the first window, then 2 per slide for the other n − k windows, so about n + k ≤ 2n steps.',
    space: 'O(1).',
  },
  lesson: {
    why: 'You want the best sum of k numbers in a row. Summing every window from scratch costs k additions for each of the n − k + 1 windows, about n · k: 10⁹ for n = 10⁵ and k = 10⁴. But neighbouring windows share k − 1 items, so the next sum is the previous one plus the item that enters minus the item that leaves: two operations per window.',
    idea: 'Two windows next to each other overlap in all but two items. So instead of adding up k numbers again, take the old sum, add the one item that just came in on the right and subtract the one that just fell off on the left. The window slides like a frame along a film strip: one new frame in, one old frame out.',
    terms: [
      ['Window', 'The k consecutive items `nums[l..r]` you are looking at, with `r - l + 1 = k`.'],
      ['Running sum', 'The window\'s sum kept in a variable and updated as the window moves, instead of recomputed.'],
      ['Entering / leaving item', 'When the right end moves to `r`, `nums[r]` enters and `nums[r - k]` leaves.'],
      ['Window state', 'Whatever you keep about the window: a sum, a `Counter` of characters, a deque of candidates for the maximum.'],
    ],
    steps: [
      {
        title: 'Sum the first window',
        text: '`window = sum(nums[:k])`: items 0..k−1. This costs k steps, and it is the only window that does.',
      },
      {
        title: 'Slide one step',
        text: 'Moving right, item `r` enters and item `l = r - k` leaves. So `window += nums[r] - nums[l]`: one addition and one subtraction, whatever k is.',
      },
      {
        title: 'Track the best',
        text: '`best = max(best, window)` after every slide; the answer is the best of the n − k + 1 windows.',
      },
      {
        title: 'Swap the sum for what you need',
        text: 'The same slide works with letter counts (Permutation in String: count the entering letter, uncount the leaving one) or with a deque that keeps the maximum (Sliding Window Maximum).',
      },
    ],
    trace: {
      caption: '`nums = [2,1,5,1,3,2]`, `k = 3`.',
      head: ['Window', 'Enters', 'Leaves', '`window`', '`best`'],
      rows: [
        ['`[2,1,5]` (0..2)', '', '', '2 + 1 + 5 = 8', '8'],
        ['`[1,5,1]` (1..3)', '1', '2', '8 + 1 − 2 = 7', '8'],
        ['`[5,1,3]` (2..4)', '3', '1', '7 + 3 − 1 = 9', '9'],
        ['`[1,3,2]` (3..5)', '2', '5', '9 + 2 − 5 = 6', '9'],
      ],
      note: '4 windows: 3 additions for the first, then 2 operations per slide.',
    },
    template: {
      note: 'Build the first window, then slide: one item in, one item out, update the answer.',
      code: `def fixed_window(nums, k):
    state = build(nums[:k])          # the first window, k work once
    best = score(state)
    for r in range(k, len(nums)):
        add(state, nums[r])          # enters on the right
        remove(state, nums[r - k])   # leaves on the left
        best = better(best, score(state))
    return best

# Anagram / permutation in a string (567): the state is a letter count
need = Counter(p)
have = Counter(s[:len(p)])
found = have == need
for r in range(len(p), len(s)):
    have[s[r]] += 1
    have[s[r - len(p)]] -= 1          # a 0 count still compares equal in Python 3.10+
    found = found or have == need`,
    },
    variants: [
      ['Max average subarray (643)', 'The same running sum; divide the best sum by k at the end.'],
      ['Permutation in String (567), Find All Anagrams (438)', 'The state is a count of letters (26 slots); compare with the pattern\'s count each step. A `matches` counter makes each step O(1) instead of O(26).'],
      ['Sliding Window Maximum (239)', 'A sum is easy to undo, a maximum is not. Keep a monotonic deque of indexes with decreasing values; the front is the maximum, and it is dropped when it leaves the window.'],
      ['Count windows meeting a condition', 'Check the condition once per window and add 1.'],
    ],
    spot: [
      '"k consecutive", "subarray of length k", "every window of size k".',
      'An anagram or permutation of a fixed-length pattern inside a string: compare counts per window.',
      'A brute force that recomputes a sum or a count over every window of the same size.',
    ],
    pitfalls: [
      'Off by one on the leaving item: when `r` enters, the item that leaves is `r - k`, not `r - k + 1`.',
      'Starting `best` at 0: with negative numbers every window sum can be below 0. Start from the first window.',
      'Forgetting `k > len(nums)` if the problem allows it.',
      'Trying to "subtract" a maximum or minimum: those cannot be undone with arithmetic; use a deque or a heap.',
    ],
    edgeCases: [
      '`k == len(nums)`: one window, the loop body never runs.',
      '`k == 1`: the answer is just the best single item.',
      'All negative numbers: the best sum is negative.',
      '`k > len(nums)`: no window exists; return what the problem asks (often 0 or an error).',
    ],
    followUps: [
      ['What is the cost?', 'O(n): k operations for the first window, then two per step. O(1) extra for a sum; O(alphabet) for a letter count; O(k) for a deque.'],
      ['How would you get the maximum of every window?', 'A monotonic deque: push indexes while popping smaller values from the back, pop the front when it leaves. Each index enters and leaves once: O(n).'],
      ['What if the window size is not fixed?', 'Then it is the variable-size window: grow on the right, shrink on the left while a condition fails.'],
    ],
    takeaway: 'Next window = previous window + the item that enters − the item that leaves. k work once, then O(1) per step.',
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r), k: '3' }) } },
  notes: [
    { match: 'window = sum(nums[:k])', text: 'Sum of the first window, nums[0..k-1].' },
    { match: 'best = window', text: 'Best so far.' },
    { match: 'for r in range(k, len(nums))', text: '`r` = the item entering the window.' },
    { match: 'l = r - k', text: '`l` = the item leaving the window.' },
    { match: 'window += nums[r] - nums[l]', text: 'Slide: add the new item, drop the old one. O(1).' },
    { match: 'best = max(best, window)', text: 'Keep the best window sum.' },
    { match: 'return best', text: 'Largest sum of k consecutive items.' },
  ],
  view: { arrays: { nums: { window: ['l', 'r'] } } },
} satisfies AlgorithmConfig;
