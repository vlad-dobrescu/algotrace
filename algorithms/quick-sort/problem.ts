import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'quick-sort',
  title: 'Quick sort: partition around a pivot',
  category: 'Foundations',
  order: 5,
  blurb: 'In-place partitioning with two pointers; the same partition powers quickselect (k-th largest).',
  usedBy: [215, 75],
  driver: 'result = Solution().sortArray(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Six', args: { nums: '[3,6,1,5,2,4]' }, expected: '[1,2,3,4,5,6]' },
    { label: 'Duplicates', args: { nums: '[2,3,2,1]' }, expected: '[1,2,2,3]' },
  ],
  explain: {
    summary: 'Sort a list in place by repeatedly partitioning it around a pivot.',
    time: 'O(n log n) on average: each level of partitions scans n items in total, and pivots that split roughly in half give about log₂ n levels. Worst case O(n²): if the pivot is always the largest item (sorted input with this pivot choice), the ranges shrink by one, n + (n − 1) + … ≈ n²/2 = 5·10⁹ for n = 10⁵.',
    space: 'O(log n) on average for the recursion stack; the sort itself only swaps inside `nums`. In the worst case the stack is n deep.',
  },
  lesson: {
    why: 'Merge sort needs O(n) extra memory for the merged lists. Quick sort sorts **in place**: it only swaps items inside the list. Its core step, **partition**, is useful on its own: one pass puts one item exactly where it belongs in sorted order, and that is how quickselect finds the k-th largest item in O(n) average time (215. Kth Largest Element).',
    idea: 'Pick one item, the pivot, and ask every other item a single question: "are you smaller?". Put the yes answers on the left and the no answers on the right, and the pivot lands exactly where it belongs in the final sorted order; it never moves again. Then do the same inside each side. If the pivot tends to land near the middle, each round halves the problem, like merge sort, but with no extra list.',
    terms: [
      ['Pivot', 'The item we partition around; here the last item of the range.'],
      ['Partition', 'Rearrange `nums[lo..hi]` so the items smaller than the pivot come before it and the rest after it. The pivot then sits where it belongs in the sorted list.'],
      ['Lomuto scheme', 'This partition: one scanning pointer `j` and one boundary `i` of the small zone. The other common one, Hoare\'s, moves two pointers toward each other.'],
      ['In place', 'Using O(1) extra memory besides the recursion: only swaps inside `nums`.'],
      ['Average vs worst case', 'Average: over random pivots, the expected cost (O(n log n)). Worst: the most unlucky pivots, smallest or largest every time (O(n²)).'],
      ['Quickselect', 'Partition, then recurse only into the side that holds the index you want: finds the k-th smallest item in O(n) on average.'],
    ],
    steps: [
      {
        title: 'Pick a pivot',
        text: '`pivot = nums[hi]`, the last item of the range.',
      },
      {
        title: 'Sweep with two pointers',
        text: '`j` visits every item from `lo` to `hi - 1`. `i` marks the end of the *small zone*: everything in `nums[lo..i-1]` is smaller than the pivot. When `nums[j] < pivot`, swap it to position `i` and grow the zone with `i += 1`. Larger items are skipped; they end up after the zone.',
      },
      {
        title: 'Drop the pivot into the gap',
        text: 'After the sweep, `nums[i]` is the first item that is not small. Swap the pivot (at `hi`) with it. Everything left of `i` is now smaller and everything right is at least the pivot: the pivot is in its final place.',
      },
      {
        title: 'Recurse on both sides',
        text: 'Sort `lo..i-1` and `i+1..hi` the same way; the pivot never moves again. A range of 0 or 1 items (`lo >= hi`) is already sorted: the base case.',
      },
      {
        title: 'Quickselect: recurse into one side only',
        text: 'To find the item that belongs at index k, partition once: if `i == k` you are done, otherwise recurse only into the side that contains k. On average that is n + n/2 + n/4 + … ≈ 2n steps.',
      },
    ],
    trace: {
      caption: 'The first partition of `[3,6,1,5,2,4]`: `lo = 0`, `hi = 5`, pivot 4.',
      head: ['j', '`nums[j]`', 'Action', '`i` after', '`nums`'],
      rows: [
        ['0', '3', '3 < 4: swap into slot 0 (itself)', '1', '`[3,6,1,5,2,4]`'],
        ['1', '6', '6 ≥ 4: skip', '1', '`[3,6,1,5,2,4]`'],
        ['2', '1', '1 < 4: swap slots 1 and 2', '2', '`[3,1,6,5,2,4]`'],
        ['3', '5', '5 ≥ 4: skip', '2', '`[3,1,6,5,2,4]`'],
        ['4', '2', '2 < 4: swap slots 2 and 4', '3', '`[3,1,2,5,6,4]`'],
        ['end', '4', 'pivot into slot 3', '3', '`[3,1,2,4,6,5]`'],
      ],
      note: '4 is at index 3, its sorted position. Next the code sorts `[3,1,2]` (indices 0–2) and `[6,5]` (4–5).',
    },
    template: {
      note: 'In an interview you most often need partition plus quickselect (215 Kth Largest Element). Choose the pivot at random to make the bad case unlikely.',
      code: `import random

def partition(nums, lo, hi):
    p = random.randint(lo, hi)
    nums[p], nums[hi] = nums[hi], nums[p]     # random pivot, moved to the end
    pivot, i = nums[hi], lo
    for j in range(lo, hi):
        if nums[j] < pivot:
            nums[i], nums[j] = nums[j], nums[i]
            i += 1
    nums[i], nums[hi] = nums[hi], nums[i]
    return i                                  # the pivot's final index

def quickselect(nums, k):                     # k-th smallest, 0-based
    lo, hi = 0, len(nums) - 1
    while True:
        i = partition(nums, lo, hi)
        if i == k:
            return nums[i]
        if i < k:
            lo = i + 1
        else:
            hi = i - 1`,
    },
    variants: [
      ['Quickselect (215)', 'k-th largest = index `n - k` in ascending order. One side per round: n + n/2 + n/4 + … ≈ 2n on average.'],
      ['Three-way partition / Dutch flag (75 Sort Colors)', 'Three zones, `< pivot`, `== pivot`, `> pivot`, with pointers `lo`, `mid`, `hi`. Handles many duplicates, and sorts 0/1/2 arrays in one pass.'],
      ['Hoare partition', 'Two pointers from both ends, swapping a too-big left item with a too-small right item. Fewer swaps; trickier bounds.'],
      ['Top k by partition', 'After quickselect for index k, everything left of it is the k smallest (unordered): 973 K Closest Points.'],
    ],
    spot: [
      'Sort in place, or with O(1) extra memory.',
      '"k-th largest / smallest" or "top k" without sorting everything: quickselect.',
      'Group an array by a condition in one pass (everything smaller first, 75. Sort Colors): that is a partition.',
    ],
    pitfalls: [
      'Sorted input with "last item as pivot" peels off one item per level: O(n²) time and n levels of recursion. Swap a random item to `hi` first.',
      'Many equal items with a two-way partition: every equal item goes to one side, which is again O(n²). Use a three-way partition.',
      'Recursing on `lo..i` instead of `lo..i-1`: the pivot is included again and the range may never shrink.',
      'Forgetting the final swap that puts the pivot at `i`.',
      'Off-by-one between "k-th largest" (1-based, from the top) and the index you select (`n - k`, 0-based, ascending).',
    ],
    edgeCases: [
      'Empty array or one item: `lo >= hi`, nothing to do.',
      'All items equal: two-way partition degrades; mention three-way.',
      'Already sorted or reverse sorted input: the classic worst case for a fixed pivot.',
      'Quickselect with k at either end (smallest or largest): still correct; just the shortest or longest path.',
    ],
    followUps: [
      ['What is the worst case and how do you avoid it?', 'O(n²), when every pivot is the smallest or largest item. A random pivot makes it astronomically unlikely; median-of-medians guarantees O(n) for selection but is rarely coded in interviews.'],
      ['Quickselect or a heap for the k-th largest?', 'Quickselect: O(n) average, O(1) extra, but changes the array. Size-k min-heap: O(n log k), O(k) extra, works on a stream. Sorting: O(n log n), simplest to write.'],
      ['Is quick sort stable?', 'No: a swap can jump an item over an equal one. Use merge sort, or sort by `(key, original index)`.'],
      ['How deep does the recursion go?', 'O(log n) on average, O(n) in the worst case. Recursing into the smaller side first and looping on the larger keeps it O(log n).'],
    ],
    takeaway: 'Partition puts the pivot in its final place in one pass: small items swapped to the front, pivot into the gap. Recurse on both sides to sort (O(n log n) on average), on one side to select (O(n) on average).',
  },
  complexity: { time: 'O(n log n)', space: 'O(log n)' },
  scale: {
    inputs: {
      random: (n, r) => ({ nums: gen.ints(n, r, 0, 999) }),
      sorted: (n) => ({ nums: JSON.stringify(Array.from({ length: n }, (_, i) => i)) }),
    },
    note: 'Sorted input is the worst case for "last item as pivot".',
  },
  notes: [
    { match: 'def quicksort(lo, hi)', text: 'Sort nums[lo..hi] in place.' },
    { match: 'if lo >= hi', text: 'Base case: 0 or 1 items.' },
    { match: 'return', exact: true, text: 'Nothing to sort here.' },
    { match: 'pivot = nums[hi]', text: 'Take the last item as the pivot.' },
    { match: 'i = lo', text: '`nums[lo..i-1]` will hold the items smaller than the pivot (empty for now).' },
    { match: 'for j in range(lo, hi)', text: '`j` scans every item except the pivot.' },
    { match: 'if nums[j] < pivot', text: 'Does this item belong on the small side?' },
    { match: 'nums[i], nums[j] = nums[j], nums[i]', text: 'Swap it into the small zone...' },
    { match: 'i += 1', text: '...and grow the small zone.' },
    { match: 'nums[i], nums[hi] = nums[hi], nums[i]', text: 'Put the pivot right after the small zone: its final position.' },
    { match: 'quicksort(lo, i - 1)', text: 'Sort the items smaller than the pivot.' },
    { match: 'quicksort(i + 1, hi)', text: 'Sort the items bigger than (or equal to) the pivot.' },
    { match: 'quicksort(0, len(nums) - 1)', text: 'Sort the whole list.' },
    { match: 'return nums', text: 'Sorted in place.' },
  ],
  view: { arrays: { nums: { window: ['lo', 'hi'], pointers: [{ label: 'i', expr: 'i' }, { label: 'j', expr: 'j' }] } }, callLabel: { quicksort: '{lo}..{hi}' } },
} satisfies AlgorithmConfig;
