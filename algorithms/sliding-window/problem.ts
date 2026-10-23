import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'sliding-window',
  title: 'Sliding window (variable size): shortest subarray with sum ≥ target',
  category: 'Sliding Window',
  order: 2,
  blurb: 'Grow on the right, shrink from the left: each index enters and leaves once.',
  usedBy: [121, 3, 424, 567, 76],
  driver: 'result = Solution().minSubArrayLen(target, nums)',
  inputs: [
    { name: 'target', kind: 'value' },
    { name: 'nums', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Example', args: { target: '7', nums: '[2,3,1,2,4,3]' }, expected: '2' },
    { label: 'Single', args: { target: '4', nums: '[1,4,4]' }, expected: '1' },
    { label: 'None', args: { target: '11', nums: '[1,1,1,1,1]' }, expected: '0' },
  ],
  explain: {
    summary: 'Given positive numbers, return the length of the shortest contiguous subarray whose sum is at least `target` (0 if none).',
    time: 'O(n): `r` moves n times and `l` at most n times in total, so at most 2n moves. The inner `while` is O(n) over the whole run, not per step.',
    space: 'O(1): a sum and two indices.',
  },
  lesson: {
    why: 'You want the shortest run of consecutive numbers whose sum reaches a target. Trying every start and every end is about n²/2 windows, and summing each one costs more on top: 5·10⁹ windows for n = 10⁵, far past the roughly 10⁸ simple steps a judge allows per second. With positive numbers there is a shortcut: grow the window on the right until it is valid, then shrink it from the left while it stays valid. Each index enters once and leaves once, about 2n steps.',
    idea: 'Think of a caterpillar crawling along the array. Its front end eats the next number; its back end lets numbers go. When the caterpillar holds enough (sum ≥ target), it tries to get shorter by letting go at the back; when it holds too little, it eats at the front. Because every number is positive, eating only raises the sum and letting go only lowers it, so neither end ever needs to move backwards. That one fact turns n² windows into 2n moves.',
    terms: [
      ['Subarray', 'A run of *consecutive* items, `nums[l..r]`. Not a subsequence, which may skip items.'],
      ['Window `nums[l..r]`', 'The subarray being looked at right now, between a left end `l` and a right end `r` (both included). Its length is `r - l + 1`.'],
      ['Window state', 'What you keep about the window so you never re-scan it: here `total`, its sum. In other problems a set of characters or a count dictionary.'],
      ['Valid window', 'One that meets the condition, here `total >= target`.'],
      ['Monotone condition', 'A condition that only gets easier as the window grows and harder as it shrinks. The method needs this: it is what makes moving `l` forward safe.'],
    ],
    steps: [
      {
        title: 'Grow on the right',
        text: 'For each `r` from 0 to n - 1, add `nums[r]` to `total`. The window is now `l..r` and `total` is still its exact sum, because you only added the one new item.',
      },
      {
        title: 'While valid, record and shrink',
        text: 'If `total >= target`, the window works: record its length `r - l + 1`, then remove `nums[l]` from `total` and do `l += 1` to try a shorter one. Repeat with `while`, not `if`: after one removal it may still be valid.',
      },
      {
        title: 'Why `l` never moves back',
        text: 'When the loop drops `nums[l]`, the window `l..r` was valid and `l..r-1` was not (otherwise `l` would have moved at the previous `r`). So `l..r` is the shortest valid window that starts at `l`, and it has been recorded: no later window needs that start. Positive numbers make this true: adding an item only raises the sum, dropping one only lowers it.',
      },
      {
        title: 'Read off the answer',
        text: 'The smallest length recorded, or 0 if no window was ever valid (`best` stayed infinite).',
      },
      {
        title: 'Count the moves',
        text: '`r` moves n times. `l` only moves forward and never passes `r + 1`, so across the *whole* run it moves at most n times. The inner `while` looks nested, but its total work is n: about 2n steps, O(n).',
      },
    ],
    trace: {
      caption: '`target = 7`, `nums = [2,3,1,2,4,3]`.',
      head: ['r', 'Add', 'Window = sum', 'Shrinking', '`best`'],
      rows: [
        ['0', '2', '`[2]` = 2', 'not valid', '∞'],
        ['1', '3', '`[2,3]` = 5', 'not valid', '∞'],
        ['2', '1', '`[2,3,1]` = 6', 'not valid', '∞'],
        ['3', '2', '`[2,3,1,2]` = 8', 'length 4 counts; drop 2 → 6', '4'],
        ['4', '4', '`[3,1,2,4]` = 10', 'length 4; drop 3 → 7, length 3; drop 1 → 6', '3'],
        ['5', '3', '`[2,4,3]` = 9', 'length 3; drop 2 → 7, length 2; drop 4 → 3', '2'],
      ],
      note: '`r` moved 6 times and `l` 5 times: 11 moves, and no window was ever summed from scratch.',
    },
    template: {
      note: 'Every variable-size window problem is this loop. Only three things change: the window state, the "valid" test, and when you record (inside the loop for *shortest*, after it for *longest*).',
      code: `def window(nums):
    state = ...                  # sum, Counter, set: what you know about nums[l..r]
    l = 0
    best = ...
    for r in range(len(nums)):
        add(state, nums[r])      # grow on the right
        while broken(state):     # shrink until the window is valid again
            remove(state, nums[l])
            l += 1
        best = max(best, r - l + 1)   # longest valid window ending at r
    return best`,
    },
    variants: [
      ['Shortest valid window', 'Record *inside* the shrinking loop, while the window is still valid (this lesson; 76 Minimum Window Substring).'],
      ['Longest valid window', 'Shrink while the window is *broken*, then record after the loop (3 Longest Substring Without Repeating Characters, 424 Longest Repeating Character Replacement).'],
      ['Count windows', '"Number of subarrays with at most k…": for each `r`, every start from `l` to `r` works, so add `r - l + 1`. "Exactly k" = at most k minus at most k - 1.'],
      ['Fixed size k', 'No shrinking test: once the window has k items, drop exactly one per step (see the fixed-size lesson; 567 Permutation in String).'],
      ['Window over a string', 'The state is a `Counter` or a `dict` of last positions; "valid" compares counts (76, 424).'],
    ],
    spot: [
      '"Longest / shortest subarray or substring such that…" over a contiguous range.',
      'A condition that only gets easier (or only harder) as the window grows: sums of non-negative numbers, the number of distinct characters, the count of a letter.',
      '"At most k distinct", "at most k replacements", "contains all of t" (3, 424, 76).',
      'n up to 10⁵: an O(n²) scan of all subarrays will time out, so a linear idea is expected.',
    ],
    pitfalls: [
      'Using it with negative numbers: shrinking can then raise the sum, and the stopping argument breaks. Use prefix sums with a hash map (560) or a monotonic deque instead.',
      'Recording the length after shrinking instead of before, for a *shortest* window: you record a window that is no longer valid.',
      'An `if` instead of a `while` for shrinking: the window stays longer than it needs to.',
      'Off-by-one on the length: a window `l..r` with both ends included has `r - l + 1` items.',
      'Rebuilding the state from scratch each step (`sum(nums[l:r+1])`): that is O(n) per step and the whole point is lost.',
    ],
    edgeCases: [
      'No valid window at all (`target` larger than the whole sum): return 0, not `inf`.',
      'A single item already reaches the target: the answer is 1, found when `l == r`.',
      'Empty input: the loop never runs; return the "nothing found" value.',
      'Very large sums: no overflow in Python, but say so if asked about C++ or Java.',
    ],
    followUps: [
      ['What if the numbers can be negative?', 'The window trick breaks. Use prefix sums: you want the latest `i < j` with `prefix[j] - prefix[i] >= target`, found with a monotonic deque of prefix indices in O(n) (LeetCode 862).'],
      ['Can you do it in O(n log n) another way?', 'Yes: prefix sums are increasing when all numbers are positive, so for each end binary-search the start: O(n log n). Mention it, then say the window is O(n).'],
      ['Why is this O(n) with a nested loop?', 'Amortized counting: `l` moves forward at most n times in total, so the inner loop does at most n iterations over the whole run.'],
      ['What if the data is a stream?', 'The window works online: each new item is one `r` step, and memory is just the window state.'],
    ],
    takeaway: 'Grow right until valid, then shrink left while valid, recording as you go. It works when the condition is monotone in the window size; each index enters and leaves once: O(n).',
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ target: String(5 * n), nums: gen.ints(n, r, 1, 20) }) } },
  notes: [
    { match: 'best = inf', text: 'Shortest valid length so far (none yet).' },
    { match: 'total = 0', text: 'Sum of the current window.' },
    { match: 'l = 0', text: 'Left end of the window.' },
    { match: 'for r in range', text: 'Grow: move the right end one step.' },
    { match: 'total += nums[r]', text: 'Add the new item to the window sum.' },
    { match: 'while total >= target', text: 'Is the window valid? Then try to shrink it.' },
    { match: 'best = min', text: 'Record this valid window\'s length.' },
    { match: 'total -= nums[l]', text: 'Drop the leftmost item from the sum...' },
    { match: 'l += 1', text: '...and move the left end past it.' },
    { match: 'return 0 if', text: 'No valid window means answer 0.' },
  ],
} satisfies AlgorithmConfig;
