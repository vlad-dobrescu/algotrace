import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'binary-search',
  title: 'Binary search: first index ≥ target',
  category: 'Binary Search',
  order: 1,
  blurb: 'The one template that never goes off by one: half-open [lo, hi).',
  usedBy: [704, 74, 875, 153, 33, 981],
  driver: 'result = Solution().lowerBound(nums, target)',
  inputs: [
    { name: 'nums', kind: 'value' },
    { name: 'target', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Present', args: { nums: '[1,3,5,7,9,11,13]', target: '9' }, expected: '4' },
    { label: 'Between', args: { nums: '[1,3,5,7,9,11,13]', target: '6' }, expected: '3' },
    { label: 'Duplicates', args: { nums: '[2,4,4,4,8]', target: '4' }, expected: '1' },
    { label: 'Past the end', args: { nums: '[1,2,3]', target: '10' }, expected: '3' },
  ],
  explain: {
    summary: 'In a sorted array, return the first index whose value is `>= target` (where target would be inserted). Return `len(nums)` if every value is smaller.',
    time: 'O(log n): every step halves the range, so after k steps about n / 2ᵏ candidates are left. That reaches 1 at k = log₂ n: 20 steps for 10⁶ items, 30 for 10⁹.',
    space: 'O(1): three integers.',
  },
  lesson: {
    why: 'Finding a value in an unsorted array means checking every item: n steps. In a sorted array, one look at the middle tells you which half cannot hold the answer, so you drop it. Halving 10⁶ items reaches 1 after 20 looks. The idea is simple; the off-by-one details are not, so this lesson uses one template that avoids them.',
    idea: 'Guess a number between 1 and 100: you ask "is it bigger than 50?", and whatever the answer, half the numbers are gone. A sorted array lets you ask the same question of its middle item. The trick that makes binary search painless is to think of it as finding a **boundary**: every index is either "too small" (`nums[i] < target`) or "big enough", all the too-small ones come first, and you want the first big-enough one. Each look at the middle moves one end of the unknown zone to the middle.',
    terms: [
      ['Search space', 'The indexes that could still be the answer.'],
      ['Half-open range `[lo, hi)`', '`lo` is included, `hi` is not: the candidates are `lo, lo + 1, …, hi - 1`. It is empty when `lo == hi`.'],
      ['Lower bound', 'The first index whose value is ≥ target: where target would be inserted to keep the array sorted. Python: `bisect_left(nums, target)`.'],
      ['Upper bound', 'The first index whose value is > target. `upper - lower` = how many times target appears. Python: `bisect_right`.'],
      ['Predicate', 'The yes/no question asked at `mid`, here `nums[mid] < target`. Binary search needs it to be yes, yes, …, yes, no, no, …: it flips once.'],
      ['log₂ n', 'How many times you can halve n before reaching 1: 10 for 1,000, 20 for 10⁶, 30 for 10⁹.'],
    ],
    steps: [
      {
        title: 'Start with every index, plus "past the end"',
        text: '`lo, hi = 0, len(nums)`. `hi = len(nums)` leaves room for the answer "every value is smaller than target".',
      },
      {
        title: 'Look at the middle',
        text: '`mid = (lo + hi) // 2`. Because `lo < hi`, `mid` is always a real index, so reading `nums[mid]` is safe.',
      },
      {
        title: 'Too small: the answer is to the right',
        text: 'If `nums[mid] < target`, then `mid` and everything left of it are too small, because the array is sorted. Drop them: `lo = mid + 1`.',
      },
      {
        title: 'Big enough: keep mid, drop the right',
        text: 'Otherwise `nums[mid] >= target`: `mid` could be the answer, and everything to its right comes later, so it is not the *first*. Make `mid` the new end: `hi = mid`.',
      },
      {
        title: 'Stop when one candidate is left',
        text: 'Each step removes at least one index, so the loop ends with `lo == hi`, and that index is the answer. To ask "is target present?", check `lo < len(nums) and nums[lo] == target` afterwards.',
      },
    ],
    trace: {
      caption: '`nums = [1,3,5,7,9,11,13]`, `target = 9`.',
      head: ['Range `[lo, hi)`', 'mid', '`nums[mid]`', 'Decision'],
      rows: [
        ['[0, 7)', '3', '7', '7 < 9: `lo = 4`'],
        ['[4, 7)', '5', '11', '11 ≥ 9: `hi = 5`'],
        ['[4, 5)', '4', '9', '9 ≥ 9: `hi = 4`'],
        ['[4, 4)', '', '', 'empty range: return 4'],
      ],
      note: '3 looks for 7 items; about 20 for 10⁶.',
    },
    template: {
      note: 'One template for every "first index where the condition becomes true" question. Change only `ok(mid)`.',
      code: `def first_true(lo, hi, ok):      # ok is False...False True...True on [lo, hi)
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid                 # mid might be the answer: keep it
        else:
            lo = mid + 1             # mid is not: drop it and everything left
    return lo                        # hi (the original) if nothing is true

# lower bound:   first_true(0, len(nums), lambda i: nums[i] >= target)
# exact search:  i = lower bound; found if i < len(nums) and nums[i] == target
# last index ≤ x: first_true(0, len(nums), lambda i: nums[i] > x) - 1

from bisect import bisect_left, bisect_right   # the same, built in`,
    },
    variants: [
      ['Exact match (704)', 'Take the lower bound i; the target is present when `i < len(nums) and nums[i] == target`.'],
      ['Count occurrences / first and last (34)', 'First = `bisect_left`, last = `bisect_right - 1`.'],
      ['2-D sorted matrix (74)', 'Treat the m × n matrix as one sorted array of m·n items: index k is `matrix[k // n][k % n]`.'],
      ['Rotated sorted array (33, 153)', 'At least one half around `mid` is sorted. Compare `nums[mid]` with `nums[hi]` to tell which, then check whether the target lies in the sorted half.'],
      ['Time-based key-value store (981)', 'Timestamps per key are sorted: `bisect_right(times, t) - 1` is the latest one ≤ t.'],
      ['Binary search on the answer', 'No array at all: search the range of possible answers with a feasibility test (next lesson).'],
    ],
    spot: [
      'The array is sorted (or sorted after a rotation) and you need a position, not every item.',
      '"First / last index where…", "insert position", "smallest value that is at least…".',
      'n up to 10⁹ or 10¹⁸: only O(log n) is fast enough.',
    ],
    pitfalls: [
      'Mixing templates: `while lo <= hi` together with `hi = mid` loops forever. With `[lo, hi)` it is always `lo < hi`, `lo = mid + 1`, `hi = mid`.',
      'Starting with `hi = len(nums) - 1`: the answer "all values are smaller" then has no index to land on.',
      'Reading `nums[lo]` after the loop without checking `lo < len(nums)`.',
      'Searching an unsorted array, or one sorted in the other direction: the predicate no longer flips once.',
      'Writing `mid = (lo + hi) / 2` in Python: `/` gives a float; use `//`.',
    ],
    edgeCases: [
      'Empty array: `lo = hi = 0` from the start; return 0.',
      'Target smaller than everything (answer 0) or larger than everything (answer `len(nums)`).',
      'Duplicates: lower bound returns the *first* copy (`[2,4,4,4,8]`, 4 → 1).',
      'One item: one comparison decides it.',
    ],
    followUps: [
      ['Why does `mid = (lo + hi) // 2` never get stuck?', 'With `lo < hi`, `mid` is at least `lo` and less than `hi`, so both `lo = mid + 1` and `hi = mid` make the range strictly smaller.'],
      ['What about overflow?', 'Python integers do not overflow. In C++ or Java write `lo + (hi - lo) / 2`, since `lo + hi` can pass 2³¹.'],
      ['Find the last index where something is true?', 'Search the first index where it becomes false and subtract 1, or flip the predicate.'],
      ['Can binary search work on a linked list?', 'Not in O(log n): reaching the middle already costs O(n). A balanced BST or a skip list gives the same log-time search for linked structures.'],
    ],
    takeaway: 'Keep the candidates in `[lo, hi)`. If `nums[mid]` is too small, `lo = mid + 1`; otherwise `hi = mid`. When `lo == hi`, that is the answer, after log₂ n steps.',
  },
  complexity: { time: 'O(log n)', space: 'O(1)' },
  scale: {
    sizes: [8, 32, 128, 512, 2048, 8192],
    inputs: { sorted: (n, r) => ({ nums: gen.sorted(n, r), target: String(Math.floor(r() * n)) }) },
  },
  notes: [
    { match: 'lo, hi = 0, len(nums)', text: 'Search space [lo, hi): every index, plus "past the end".' },
    { match: 'while lo < hi', text: 'More than one candidate left?' },
    { match: 'mid = (lo + hi) // 2', text: 'Look at the middle of the range.' },
    { match: 'if nums[mid] < target', text: 'Is the middle value still too small?' },
    { match: 'lo = mid + 1', text: 'Too small: the answer is to the right of `mid`.' },
    { match: 'hi = mid', text: 'Big enough: `mid` may be the answer, so keep it as the right end.' },
    { match: 'return lo', text: 'One candidate left: the first index with value ≥ target.' },
  ],
} satisfies AlgorithmConfig;
