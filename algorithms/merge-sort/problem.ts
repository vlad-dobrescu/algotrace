import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'merge-sort',
  title: 'Merge sort: divide, sort halves, merge',
  category: 'Foundations',
  order: 4,
  blurb: 'Divide and conquer in its purest form, and the two-pointer merge reused by many problems.',
  usedBy: [21, 23, 148],
  driver: 'result = Solution().sortArray(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Six', args: { nums: '[5,2,4,6,1,3]' }, expected: '[1,2,3,4,5,6]' },
    { label: 'Duplicates', args: { nums: '[3,1,3,2]' }, expected: '[1,2,3,3]' },
    { label: 'Sorted', args: { nums: '[1,2,3]' }, expected: '[1,2,3]' },
  ],
  explain: {
    summary: 'Sort a list of numbers in O(n log n) with divide and conquer.',
    time: 'O(n log n): halving n items reaches size 1 after log₂ n levels (17 levels for n = 10⁵), and on each level the merges together place all n items once. About n · log₂ n ≈ 1.7·10⁶ steps for n = 10⁵, against 5·10⁹ for an n² sort.',
    space: 'O(n): the slices and merged lists along one chain of calls add up to less than 2n items; the recursion itself is only log₂ n deep.',
  },
  lesson: {
    why: 'The simple sorts (bubble, insertion) compare items pair by pair: about n²/2 comparisons, which is 5·10⁹ for n = 10⁵, far too slow. Merge sort gets that down to about n · log₂ n ≈ 1.7·10⁶ by splitting the work in halves. Its last step, the **merge**, is also a pattern of its own (Merge Two Sorted Lists, Merge k Sorted Lists).',
    idea: 'Sorting is hard, but merging is easy: if two piles of cards are each already sorted, you get one sorted pile by repeatedly taking the smaller of the two top cards. So keep cutting the list in half until each piece has one item (one item is sorted), then merge the pieces back together, pair by pair. Each round of merging touches every item once, and there are only log₂ n rounds of halving.',
    terms: [
      ['Divide and conquer', 'Split the problem into parts, solve each part the same way, combine the answers.'],
      ['Merge', 'Turn two sorted lists into one sorted list by repeatedly taking the smaller of their front items.'],
      ['Level', 'All the calls at the same depth of the call tree. Level k holds 2ᵏ pieces of about n / 2ᵏ items: n items in total per level.'],
      ['Stable', 'Equal items keep their original order. It matters when you sort records by one field and then by another.'],
      ['Slice `nums[:mid]`', 'In Python a slice builds a new list (a copy), costing O(length). Here it is part of the O(n) work per level.'],
    ],
    steps: [
      {
        title: 'Base case: 0 or 1 items are already sorted',
        text: '`if len(nums) <= 1: return nums`. This is where the splitting stops.',
      },
      {
        title: 'Split in half and sort each half',
        text: '`mid = len(nums) // 2`, then `left = self.sortArray(nums[:mid])` and `right = self.sortArray(nums[mid:])`. Trust the recursion: both come back sorted.',
      },
      {
        title: 'Merge with two pointers',
        text: '`i` points at the smallest unused item of `left`, `j` at that of `right`. The smallest item left overall must be one of those two, so compare them, append the smaller and move its pointer. Each comparison places one item.',
      },
      {
        title: 'Append the leftovers',
        text: 'When one side runs out, the rest of the other side is sorted and larger than everything placed so far: `merged.extend(left[i:])` and `merged.extend(right[j:])`. One of the two is empty.',
      },
      {
        title: 'Take from the left on ties',
        text: 'Comparing with `<=` (not `<`) takes the left item when they are equal, so equal items keep their order: that is what makes merge sort stable.',
      },
    ],
    trace: {
      caption: 'The last merge of `[5,2,4,6,1,3]`. The two halves came back sorted as `[2,4,5]` and `[1,3,6]`.',
      head: ['#', '`left[i]`', '`right[j]`', 'Take', '`merged`'],
      rows: [
        ['1', '2 (i = 0)', '1 (j = 0)', '1 from right', '`[1]`'],
        ['2', '2 (i = 0)', '3 (j = 1)', '2 from left', '`[1,2]`'],
        ['3', '4 (i = 1)', '3 (j = 1)', '3 from right', '`[1,2,3]`'],
        ['4', '4 (i = 1)', '6 (j = 2)', '4 from left', '`[1,2,3,4]`'],
        ['5', '5 (i = 2)', '6 (j = 2)', '5 from left', '`[1,2,3,4,5]`'],
        ['6', 'left is used up', '6 (j = 2)', 'the rest of right', '`[1,2,3,4,5,6]`'],
      ],
      note: '5 comparisons for 6 items: a merge of a and b items needs at most a + b − 1.',
    },
    template: {
      note: 'The merge on its own is the reusable part: two pointers over two sorted sequences. It works the same on lists, linked lists (relink nodes instead of appending) and k lists (with a heap).',
      code: `def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:          # <= keeps it stable
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    out.extend(a[i:])             # one of these two is empty
    out.extend(b[j:])
    return out

def merge_sort(nums):
    if len(nums) <= 1:
        return nums
    mid = len(nums) // 2
    return merge(merge_sort(nums[:mid]), merge_sort(nums[mid:]))`,
    },
    variants: [
      ['Merge two sorted linked lists (21)', 'The same loop with a dummy head: relink `tail.next` to the smaller node instead of appending. O(1) extra space.'],
      ['Sort a linked list (148)', 'Find the middle with fast and slow pointers, cut, sort both halves, merge. O(n log n) time with no random access.'],
      ['Merge k sorted lists (23)', 'Either merge pairs round by round (log k rounds of n work) or keep the k front items in a min-heap: O(n log k) either way.'],
      ['Count inversions', 'During the merge, when you take `b[j]`, every remaining item of `a` is larger: add `len(a) - i` pairs. Also 315 Count of Smaller Numbers After Self, 493 Reverse Pairs.'],
      ['Bottom-up merge sort', 'No recursion: merge runs of width 1, then 2, 4, 8… Same O(n log n), handy when recursion depth is a concern.'],
    ],
    spot: [
      'Sort in O(n log n), or sort a linked list (merging needs no random access).',
      'Combine two or k sorted sequences into one.',
      'Count pairs that are out of order (inversions): count them during the merge.',
    ],
    pitfalls: [
      'Comparing with `<` in the merge: the result is still sorted but no longer stable.',
      'Forgetting the leftovers after the loop: the tail of one half disappears.',
      'A base case of `len(nums) == 0` only: a single item splits into `[]` and `[x]` and recurses forever.',
      'Saying "O(1) space": the merged lists and slices take O(n) extra memory (plus O(log n) for the recursion).',
    ],
    edgeCases: [
      'Empty list and single item: returned as they are by the base case.',
      'All items equal, or already sorted: still O(n log n); merge sort has no bad input.',
      'Odd length: `mid = len // 2` gives the right half one more item; both halves still shrink.',
      'Negative numbers and duplicates: comparisons handle them; duplicates keep their order.',
    ],
    followUps: [
      ['Why O(n log n)?', 'Halving n until pieces have size 1 takes log₂ n levels. Each level merges n items in total, at O(1) per item. n · log₂ n ≈ 1.7·10⁶ for n = 10⁵.'],
      ['Merge sort or quick sort?', 'Merge sort: guaranteed O(n log n), stable, good for linked lists and external (on-disk) sorting, but O(n) extra memory. Quick sort: in place and fast in practice, O(n²) worst case, not stable.'],
      ['What does Python\'s `sorted` use?', 'Timsort: a merge sort that first finds runs that are already sorted. Stable, O(n log n) worst case, O(n) on sorted input.'],
      ['Can you sort faster than n log n?', 'Not by comparisons alone (there are n! orders to tell apart, and log₂ n! ≈ n log₂ n). With small integer keys, counting sort or bucket sort is O(n + range).'],
    ],
    takeaway: 'Split until the pieces are trivially sorted, then merge: two pointers, always take the smaller front item. log n levels × n items per level = O(n log n).',
  },
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, 0, 99) }) } },
  notes: [
    { match: 'if len(nums) <= 1', text: 'Base case: 0 or 1 items are already sorted.' },
    { match: 'return nums', exact: true, text: 'Nothing to sort.' },
    { match: 'mid = len(nums) // 2', text: 'Split point: the first half is nums[:mid].' },
    { match: 'left = self.sortArray', text: 'Sort the left half (recursively).' },
    { match: 'right = self.sortArray', text: 'Sort the right half (recursively).' },
    { match: 'merged = []', text: 'Now merge the two sorted halves.' },
    { match: 'i = j = 0', text: '`i` walks `left`, `j` walks `right`.' },
    { match: 'while i < len(left) and j < len(right)', text: 'Both halves still have items?' },
    { match: 'if left[i] <= right[j]', text: 'Which front item is smaller?' },
    { match: 'merged.append(left[i])', text: 'Take from the left half.' },
    { match: 'i += 1', text: 'Next item of the left half.' },
    { match: 'merged.append(right[j])', text: 'Take from the right half.' },
    { match: 'j += 1', text: 'Next item of the right half.' },
    { match: 'merged.extend(left[i:])', text: 'One half ran out: copy what is left of the other.' },
    { match: 'merged.extend(right[j:])', text: 'One half ran out: copy what is left of the other.' },
    { match: 'return merged', text: 'This piece is sorted.' },
  ],
  view: { arrays: { nums: { noAutoPointers: true } } },
} satisfies AlgorithmConfig;
