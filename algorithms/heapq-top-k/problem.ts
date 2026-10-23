import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'heapq-top-k',
  title: 'heapq: keep the k largest with a size-k min-heap',
  category: 'Heap / Priority Queue',
  order: 2,
  blurb: 'The heap root is the weakest of the k best: evict it when something better comes.',
  usedBy: [703, 215, 973, 347],
  driver: 'result = Solution().kLargest(nums, k)',
  inputs: [
    { name: 'nums', kind: 'value' },
    { name: 'k', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'k = 3', args: { nums: '[3,1,5,12,2,11]', k: '3' }, expected: '[12,11,5]' },
    { label: 'k = 1', args: { nums: '[4,9,2]', k: '1' }, expected: '[9]' },
  ],
  explain: {
    summary: 'Return the k largest numbers (largest first) without sorting the whole input.',
    time: 'O(n log k): each of the n numbers costs one push and at most one pop on a heap of at most k + 1 items.',
    space: 'O(k) for the heap.',
  },
  lesson: {
    why: 'To get the k largest numbers you could sort everything: O(n log n). When k is much smaller than n, or the numbers arrive one by one and you cannot keep them all, that is wasteful. Keep only the best k so far in a **min-heap**: its root is the weakest of them, the one a newcomer has to beat. Each number then costs O(log k), so for n = 10⁶ and k = 10 it is about 3.3·10⁶ steps instead of 2·10⁷.',
    idea: 'Imagine a VIP room with k seats and a bouncer who only remembers the *weakest* person inside. Every newcomer is compared with that one person: stronger, and the weakest is thrown out; weaker, and the newcomer never gets in. A min-heap is exactly that room, because its root is the smallest item kept. You never compare against the whole group, so each newcomer costs log k, not k.',
    terms: [
      ['Size-k min-heap', 'A heap that never keeps more than k items; `heap[0]` is the smallest of them, the k-th largest seen so far.'],
      ['`heapq`', 'Python\'s module that runs a min-heap on a plain list: `heappush(h, x)`, `heappop(h)`, `h[0]`.'],
      ['Top k', 'The k largest (or smallest, or most frequent) items, usually in any order unless the problem says otherwise.'],
      ['Stream', 'Numbers arriving one at a time; you must answer after each one without seeing the future.'],
    ],
    steps: [
      {
        title: 'Keep the best k so far',
        text: 'After each number, the heap should hold the k largest numbers seen up to now.',
      },
      {
        title: 'Push, then trim',
        text: '`heappush(heap, n)`. If that makes k + 1 items, `heappop(heap)` removes the smallest. It cannot be among the k largest: there are k larger numbers in the heap.',
      },
      {
        title: 'Why a min-heap for the largest',
        text: 'The question for each newcomer is "does it beat the weakest of the current top k?". The weakest is the minimum, and a min-heap keeps it at `heap[0]`, removable in O(log k).',
      },
      {
        title: 'Read the answer',
        text: 'At the end the heap holds exactly the k largest, in heap order. The k-th largest is `heap[0]` (215, 703); `sorted(heap, reverse=True)` lists them biggest first.',
      },
    ],
    trace: {
      caption: '`nums = [3,1,5,12,2,11]`, `k = 3`. The heap is written sorted, for reading.',
      head: ['n', 'Pop (one too many)', 'Heap after'],
      rows: [
        ['3', '', '`3`'],
        ['1', '', '`1 3`'],
        ['5', '', '`1 3 5`'],
        ['12', '1', '`3 5 12`'],
        ['2', '2, the number just pushed', '`3 5 12`'],
        ['11', '3', '`5 11 12`'],
      ],
      note: 'The answer is `[12, 11, 5]`. The heap never held more than 4 numbers.',
    },
    template: {
      note: 'Largest k → min-heap of size k. Smallest k → max-heap of size k (negate). For "by some score", push `(score, item)`.',
      code: `import heapq

def top_k(items, k, score=lambda x: x):
    heap = []                               # the k best so far; heap[0] = weakest
    for x in items:
        heapq.heappush(heap, (score(x), x))
        if len(heap) > k:
            heapq.heappop(heap)             # drop the weakest
    return [x for _, x in heap]

# k-th largest so far, as a stream (703): the answer is heap[0]
# k closest points (973): score = -(x*x + y*y), so the farthest is the weakest
# one-liner when the input is a list: heapq.nlargest(k, nums)`,
    },
    variants: [
      ['Kth Largest Element (215)', 'Size-k min-heap; the answer is `heap[0]` at the end. Or quickselect, O(n) average.'],
      ['Kth Largest in a Stream (703)', 'Keep the heap between calls; each `add` pushes, trims and returns `heap[0]`.'],
      ['K Closest Points (973)', 'The "weakest" is the farthest, so push `(-distance, point)` and keep k.'],
      ['Top K Frequent (347)', 'Count with a `Counter`, then a size-k heap of `(count, value)`; or bucket by count for O(n).'],
      ['Smallest k', 'Mirror it: a max-heap of size k (push `-x`), throwing out the largest.'],
    ],
    spot: [
      '"k largest", "k-th largest", "k most frequent", "k closest points".',
      'A stream where you must answer "the k-th largest so far" after every number.',
      'k much smaller than n, so sorting everything does more work than needed.',
    ],
    pitfalls: [
      'Putting everything in a max-heap and popping k times: correct, but it keeps all n numbers in memory.',
      'Popping before pushing: you can throw away a number that belongs in the top k. Push first, then trim.',
      'Returning the heap as if it were sorted: it is in heap order; sort it when the order matters.',
      'Using a *max*-heap for the k largest: then the root is the best item, not the one to evict.',
      'Comparing tuples with unorderable second items: add an index as a tie-breaker.',
    ],
    edgeCases: [
      'k ≥ n: nothing is ever popped; all items are the answer.',
      'k = 1: the heap holds just the maximum so far.',
      'Duplicates: they can fill several of the k seats; that is usually what "k-th largest" means (215 counts duplicates).',
      'k = 0: return `[]` before the loop.',
    ],
    followUps: [
      ['What is the complexity?', 'O(n log k) time: n pushes and up to n pops on a heap of size ≤ k + 1. O(k) space. For k ≪ n that beats sorting\'s O(n log n).'],
      ['Can you do better?', 'Quickselect: O(n) on average, O(1) extra, but not for a stream. For integer counts (347), bucket sort by count is O(n).'],
      ['Why a min-heap for the largest items?', 'You need fast access to the item you would throw out, which is the smallest of the kept k.'],
      ['What if k is close to n?', 'Then keep the n − k smallest instead, or just sort: O(n log n) is fine and simplest.'],
    ],
    takeaway: 'For the k largest, keep a min-heap of size k: push each number, and pop when it grows past k. The root is the bar to beat. O(n log k) time, O(k) memory.',
  },
  complexity: { time: 'O(n log k)', space: 'O(k)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, 0, 999), k: '5' }) }, note: 'k is fixed at 5.' },
  notes: [
    { match: 'heap = []', text: 'Min-heap of the best k so far.' },
    { match: 'for n in nums:', text: 'Next candidate.' },
    { match: 'heappush(heap, n)', text: 'Add it (O(log k)).' },
    { match: 'if len(heap) > k', text: 'One too many?' },
    { match: 'heappop(heap)', text: 'Drop the smallest: it is not in the top k.' },
    { match: 'return sorted', text: 'The k largest, biggest first.' },
  ],
} satisfies AlgorithmConfig;
