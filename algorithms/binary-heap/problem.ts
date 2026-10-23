import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'binary-heap',
  title: 'Binary heap: sift up and sift down',
  category: 'Heap / Priority Queue',
  order: 1,
  blurb: 'What `heapq` does inside: a tree stored in a list, repaired in O(log n).',
  usedBy: [703, 1046, 973, 215, 295],
  driver: 'obj = MinHeap()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [
    { name: 'ops', kind: 'value' },
    { name: 'args', kind: 'value' },
  ],
  output: 'value',
  examples: [
    {
      label: 'Push 5 values, pop 2',
      args: { ops: '["MinHeap","push","push","push","push","push","pop","pop"]', args: '[[],[5],[3],[8],[1],[4],[],[]]' },
      expected: '[null,null,null,null,null,null,1,3]',
    },
  ],
  explain: {
    summary: 'Implement a min-heap: push a value and pop the smallest, both in O(log n).',
    time: 'O(log n) per push and pop: a complete tree with n items has about log₂ n levels (17 for 10⁵), and each swap moves one level.',
    space: 'O(n) for the list.',
  },
  lesson: {
    why: 'Many problems need "give me the smallest item" over and over while new items keep arriving: the next event, the closest point, the k-th largest so far. A sorted list makes taking the smallest cheap, but each insert shifts up to n items; an unsorted list makes inserting cheap, but finding the smallest scans all n. A **binary heap** does both in O(log n): at most about 17 swaps for 10⁵ items. Python\'s `heapq` is exactly this, and the lesson shows what it does inside.',
    idea: 'A heap is a tournament bracket that is only partly sorted: every parent beats (is smaller than) its children, so the overall winner is at the top, but siblings are in no particular order. Keeping only that rule is much cheaper than keeping everything sorted. A newcomer starts at the bottom and wins its way up; when the champion leaves, the last player is put on top and loses its way down. Either way it walks one root-to-leaf path: log₂ n steps.',
    terms: [
      ['Min-heap', 'A binary tree where every parent is ≤ its children, so the smallest value is at the root.'],
      ['Max-heap', 'The same with every parent ≥ its children. Python only has min-heaps; store `-x` to get a max-heap.'],
      ['Complete tree', 'Every level is full except maybe the last, which fills from the left. That shape is what lets the tree live in a plain list.'],
      ['List layout', 'The tree stored level by level: the children of index i are `2i + 1` and `2i + 2`, and its parent is `(i - 1) // 2`.'],
      ['Sift up', 'Swap a value with its parent while it is smaller: used after a push.'],
      ['Sift down', 'Swap a value with its smaller child while that child is smaller: used after a pop.'],
      ['Heapify', 'Turn an unsorted list into a heap in place by sifting down from the middle backwards: O(n), not O(n log n).'],
    ],
    steps: [
      {
        title: 'Store the tree in a list',
        text: 'Index 0 is the root, 1 and 2 are its children, 3–6 the next level, and so on. Parents and children are found with arithmetic, not pointers.',
      },
      {
        title: 'Push: append, then sift up',
        text: '`heap.append(val)` puts the value in the next free leaf, so the tree stays complete. It may be smaller than its parent, so while `heap[parent] > heap[i]`, swap them and move up. Only this one path can be out of order, and it has at most log₂ n levels.',
      },
      {
        title: 'Pop: take the root, fill the hole from the end',
        text: 'The answer is `heap[0]`. Remove the last leaf and put it at the root: the tree stays complete, but the new root is probably too big.',
      },
      {
        title: 'Sift down: swap with the smaller child',
        text: 'While a child is smaller, swap with the *smaller* of the two children, so the new parent is ≤ both. Swapping with the larger child would put a too-big value above its sibling.',
      },
      {
        title: 'In practice, use heapq',
        text: '`heappush(h, x)`, `heappop(h)`, `h[0]` to peek, `heapify(h)` to build one in O(n). It is a min-heap: push `-x` for a max-heap, or tuples `(priority, item)` to order by priority.',
      },
    ],
    trace: {
      caption: 'Push 5, 3, 8, 1, 4, then pop twice. The list is the tree read level by level.',
      head: ['Operation', 'Swaps', 'List after'],
      rows: [
        ['push 5', 'none', '`[5]`'],
        ['push 3', '3 < parent 5: swap', '`[3, 5]`'],
        ['push 8', 'none (3 ≤ 8)', '`[3, 5, 8]`'],
        ['push 1', '1 < 5: swap; 1 < 3: swap', '`[1, 3, 8, 5]`'],
        ['push 4', 'none (3 ≤ 4)', '`[1, 3, 8, 5, 4]`'],
        ['pop → 1', 'last item 4 goes to the root; 4 > 3: swap with 3', '`[3, 4, 8, 5]`'],
        ['pop → 3', 'last item 5 goes to the root; 5 > 4: swap with 4', '`[4, 5, 8]`'],
      ],
      note: 'Pushing 1 climbed from index 3 to the root in 2 swaps: the height of a 4-item heap.',
    },
    template: {
      note: 'In an interview you use `heapq`, not your own heap. These are the calls and the idioms that matter.',
      code: `import heapq

h = []
heapq.heappush(h, 5)            # O(log n)
smallest = h[0]                  # peek, O(1)
x = heapq.heappop(h)             # O(log n)
heapq.heapify(nums)              # in place, O(n)
heapq.heappushpop(h, x)          # push then pop, faster than both
heapq.nlargest(k, nums)          # O(n log k)

# Max-heap: negate on the way in and out
heapq.heappush(h, -x); biggest = -heapq.heappop(h)

# Priority with data: tuples compare item by item
heapq.heappush(h, (dist, node))
heapq.heappush(h, (priority, counter, obj))   # counter breaks ties: objs never compared`,
    },
    variants: [
      ['Kth Largest in a Stream (703), Last Stone Weight (1046)', 'A heap you push to and pop from as values arrive. 1046 uses a max-heap (negated values).'],
      ['K Closest Points (973), Kth Largest (215)', 'A size-k heap (next lesson): O(n log k).'],
      ['Median of a stream (295)', 'A max-heap of the lower half and a min-heap of the upper half, sizes kept within 1; the median is at the top of one or both.'],
      ['Merge k sorted lists (23)', 'Keep the front of each list in a min-heap of `(value, i, node)`; pop the smallest, push its successor.'],
      ['Dijkstra, Prim, task schedulers (621)', 'The heap always hands out the cheapest next item.'],
    ],
    spot: [
      '"k-th largest / smallest", "top k", "k closest": a heap of size k.',
      'Repeatedly take the smallest or largest while new items arrive (merge k lists, simulations, Dijkstra).',
      '"Median of a stream": two heaps, one per half (295).',
    ],
    pitfalls: [
      'Sifting down with the larger child: the swapped-in value ends up above a smaller sibling.',
      'Forgetting that `heapq` is a min-heap: for the largest, push `-x` and negate on the way out.',
      'Treating the heap as sorted: only `heap[0]` is guaranteed; `heap[1]` is not the second smallest in general.',
      'Pushing tuples whose second item cannot be compared (`(dist, node)` with equal dists and `ListNode`s): add a counter as a tie-breaker.',
      'Calling `heappop` on an empty heap: `IndexError`. Check `if h:` first.',
    ],
    edgeCases: [
      'Pop from a one-item heap: `heap.pop()` empties it; there is nothing to sift.',
      'Equal values: the heap rule uses ≤, so duplicates are fine.',
      'Negative numbers with the negation trick: `-(-3) = 3`, no special case.',
    ],
    followUps: [
      ['Why is heapify O(n)?', 'Most nodes are near the bottom and sift down only a little: half the nodes move 0 levels, a quarter 1, an eighth 2… The sum n·(0/2 + 1/4 + 2/8 + …) is about n.'],
      ['How do you decrease a key?', '`heapq` cannot find an item fast. Push the new (smaller) entry and skip stale entries when they are popped ("lazy deletion"), as Dijkstra does.'],
      ['Heap or sorted array or BST?', 'Heap: O(log n) push/pop-min, O(1) peek, no search. Sorted array: O(1) min, O(n) insert. Balanced BST: O(log n) for everything including search and max, with more code.'],
    ],
    takeaway: 'A complete tree in a list, every parent ≤ its children. Push = append and sift up; pop = move the last item to the root and sift down. Both walk one path: O(log n).',
  },
  complexity: { time: 'O(log n)', space: 'O(n)' },
  notes: [
    { match: 'self.heap = []', text: 'The heap, stored level by level in a list.' },
    { match: 'heap = self.heap', text: 'A shorter name for the same list.' },
    { match: 'heap.append(val)', text: 'Put the new value in the next free leaf.' },
    { match: 'i = len(heap) - 1', text: '`i` = where the new value is.' },
    { match: 'while i > 0:', text: 'Sift up until the root.' },
    { match: 'parent = (i - 1) // 2', text: 'Index of the parent.' },
    { match: 'if heap[parent] <= heap[i]', text: 'Is the heap rule already fine here?' },
    { match: 'break', exact: true, text: 'Parent is smaller: done.' },
    { match: 'heap[parent], heap[i] = heap[i], heap[parent]', text: 'Child is smaller: swap it up.' },
    { match: 'i = parent', text: 'Continue from the parent\'s position.' },
    { match: 'top = heap[0]', text: 'The smallest value is the root.' },
    { match: 'last = heap.pop()', text: 'Remove the last leaf...' },
    { match: 'if heap:', text: 'Anything left?' },
    { match: 'heap[0] = last', text: '...and put it at the root, where it probably does not belong.' },
    { match: 'i = 0', text: 'Sift down from the root.' },
    { match: 'while True:', text: 'Until the heap rule holds.' },
    { match: 'smallest = i', text: 'Which of node / left child / right child is smallest?' },
    { match: 'for child in', text: 'Check both children.' },
    { match: 'if child < len(heap) and', text: 'Does this child exist and is it smaller?' },
    { match: 'smallest = child', text: 'New smallest.' },
    { match: 'if smallest == i:', text: 'Already smaller than both children?' },
    { match: 'heap[i], heap[smallest]', text: 'Swap with the smaller child.' },
    { match: 'i = smallest', text: 'Continue one level down.' },
    { match: 'return top', text: 'Return the old minimum.' },
  ],
  view: { hide: ['ops', 'args'] },
} satisfies AlgorithmConfig;
