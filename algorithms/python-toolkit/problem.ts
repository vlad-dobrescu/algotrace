import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'python-toolkit',
  title: 'Python for interviews: Counter, heapq, sorting keys, bisect',
  category: 'Foundations',
  order: 2,
  blurb: 'The standard-library pieces that turn 20 lines of C++ into 3: and what each one costs.',
  usedBy: [347, 49, 242, 215, 973, 981, 56],
  driver: 'result = Solution().topKFrequent(words, k)',
  inputs: [
    { name: 'words', kind: 'value' },
    { name: 'k', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Example', args: { words: '["i","love","code","i","love","coding"]', k: '2' }, expected: '["i","love"]' },
    { label: 'Ties', args: { words: '["the","day","is","sunny","the","the","the","sunny","is","is"]', k: '4' }, expected: '["the","is","sunny","day"]' },
  ],
  explain: {
    summary: 'Return the `k` most frequent words, most frequent first; words with the same count come in alphabetical order (692. Top K Frequent Words).',
    time: 'O(n + m + k log m): `Counter` reads the n words once, `heapify` builds a heap of the m distinct words in O(m), and each of the k pops costs O(log m).',
    space: 'O(m): the counts and the heap, one entry per distinct word.',
  },
  lesson: {
    why: 'Interviews are timed, and in Python most of the plumbing is already written: counting, heaps, sorted search, queues. Knowing these tools by heart saves minutes and bugs, and knowing what each one *costs* lets you state your complexity correctly. This lesson solves one problem with three of them, then lists the rest.',
    idea: 'Each tool replaces a loop you would otherwise write by hand. `Counter(words)` is the "count every item" loop. A heap of tuples is "repeatedly give me the best item", where the tuple says what *best* means: Python compares tuples item by item, so `(-freq, word)` means "highest count first, then alphabetical". The same trick drives `sort(key=…)`: describe the order as a tuple, and let Python do the comparing.',
    terms: [
      ['`Counter`', 'From `collections`: a dict from item to count. `Counter(words)` counts in one pass; missing keys read as 0; `most_common(k)` gives the top k.'],
      ['`defaultdict(list)`', 'A dict that creates a default value (`[]`, `0`, `set()`) the first time a key is read, so `groups[key].append(x)` needs no setup.'],
      ['Tuple comparison', '`(a, b) < (c, d)` compares a with c first, and only on a tie compares b with d. `(-2, "i") < (-2, "love") < (-1, "code")`.'],
      ['`heapq`', 'Functions that keep a plain list as a min-heap: `heappush`, `heappop`, `heapify` (O(n) in place), and `h[0]` to peek.'],
      ['Key function', '`sorted(xs, key=f)` sorts by `f(x)` instead of x. `key=lambda w: (-count[w], w)` sorts by count descending, then alphabetically.'],
      ['`bisect`', 'Binary search on a sorted list: `bisect_left(a, x)` is the first index with `a[i] >= x`, `bisect_right(a, x)` the first with `a[i] > x`.'],
    ],
    steps: [
      {
        title: 'Count with `Counter`',
        text: '`count = Counter(words)` gives `{"i": 2, "love": 2, "code": 1, "coding": 1}` in one O(n) pass. It is a dict, so `count.items()` gives `(word, freq)` pairs.',
      },
      {
        title: 'Encode the order in a tuple',
        text: 'We want the highest count first, then alphabetical. `heapq` is a **min**-heap, so negate the count: the smallest `-freq` is the largest count. On equal counts the second item decides, and strings compare alphabetically. So `(-freq, word)` is exactly the order we want.',
      },
      {
        title: 'Build the heap in one go',
        text: 'The list comprehension makes the m tuples; `heapify(heap)` rearranges them into a heap in O(m), faster than m `heappush` calls (O(m log m)).',
      },
      {
        title: 'Pop k times',
        text: 'Each `heappop` returns the smallest tuple left, which is the next word in the answer, in O(log m). k pops give the top k already in order.',
      },
      {
        title: 'Or sort with a key',
        text: 'The same answer in one line: `sorted(count, key=lambda w: (-count[w], w))[:k]`, O(m log m). Choose the heap when k is much smaller than m, the sort when you want short code.',
      },
    ],
    trace: {
      caption: '`words = ["i","love","code","i","love","coding"]`, `k = 2`.',
      head: ['Step', 'Result'],
      rows: [
        ['`Counter(words)`', '`{"i": 2, "love": 2, "code": 1, "coding": 1}`'],
        ['tuples `(-freq, word)`', '`(-2,"i")`, `(-2,"love")`, `(-1,"code")`, `(-1,"coding")`'],
        ['`heapify`', 'the smallest tuple, `(-2,"i")`, is at `heap[0]`'],
        ['pop 1', '`(-2,"i")`: count 2, and "i" < "love"; `res = ["i"]`'],
        ['pop 2', '`(-2,"love")`; `res = ["i","love"]`'],
      ],
      note: '"code" and "coding" (count 1) stay in the heap: only k pops are paid for.',
    },
    template: {
      note: 'The cheat sheet. Each line is a pattern that shows up again and again in the NeetCode list, with its cost.',
      code: `from collections import Counter, defaultdict, deque
from heapq import heappush, heappop, heapify, nlargest
from bisect import bisect_left, bisect_right, insort
from functools import cache

cnt = Counter(s)                    # O(n); cnt[x] is 0 when missing; cnt.most_common(k)
groups = defaultdict(list)          # groups[key].append(x), no KeyError
q = deque([start])                  # q.append(x), q.popleft(): both O(1); list.pop(0) is O(n)
stack = []                          # stack.append(x), stack.pop(), stack[-1]

h = []                              # min-heap; negate for a max-heap
heappush(h, (priority, item))       # O(log n); h[0] is the smallest
nlargest(k, nums)                   # O(n log k)

nums.sort()                         # in place, O(n log n), stable
sorted(pts, key=lambda p: p[0] ** 2 + p[1] ** 2)   # new list, sort by a computed key
intervals.sort(key=lambda x: x[0])  # by start
words.sort(key=lambda w: (-cnt[w], w))             # count desc, then alphabetical

i = bisect_left(a, x)               # first index with a[i] >= x, O(log n)
j = bisect_right(a, x)              # first index with a[i] > x; j - i = copies of x
insort(a, x)                        # insert keeping a sorted: O(n) (shifts items)

for i, x in enumerate(nums): ...    # index and value
for a, b in zip(xs, ys): ...        # pairs, stops at the shorter
a, b = b, a                         # swap, no temp variable
grid = [[0] * cols for _ in range(rows)]   # NOT [[0] * cols] * rows (shared rows)
float('inf'), -float('inf')         # sentinels for min / max
divmod(n, 10), n // 2, -7 // 2 == -4       # // floors toward minus infinity`,
    },
    variants: [
      ['Counting (242, 347)', '`Counter(s) == Counter(t)` for anagrams; `Counter(nums).most_common(k)` for the k most frequent (it sorts, O(m log m)).'],
      ['Grouping (49)', '`defaultdict(list)` keyed by a tuple: `groups[tuple(sorted(w))].append(w)`.'],
      ['Top k by score (973, 215)', '`nlargest(k, pts, key=…)` or a size-k heap of `(score, item)` tuples.'],
      ['Ordering by several fields (56, 179, 406)', 'A tuple key; negate the numeric fields you want descending.'],
      ['Sorted lookups (981)', 'Keep a list of timestamps sorted and `bisect_right(times, t) - 1` for the latest one ≤ t.'],
      ['Queues and BFS', '`deque` for every BFS; `deque(maxlen=k)` keeps only the last k items.'],
      ['Memoization', '`@cache` on a nested function turns recursion into top-down DP.'],
    ],
    spot: [
      '"Count", "frequency", "anagram", "group by": `Counter` or `defaultdict`.',
      '"Top k", "k-th", "closest", "smallest so far": `heapq`.',
      '"Sorted by … then by …": a tuple key, or tuples in a heap.',
      '"Latest before", "first at least", "insert position": `bisect`.',
    ],
    pitfalls: [
      '`heapq` is a min-heap: for the largest, push `-x` (or `(-score, item)`) and undo the sign when you pop.',
      'Comparing tuples whose later items cannot be compared (two `ListNode`s with equal priority): add a counter as a tie-breaker, `(priority, i, node)`.',
      '`list.pop(0)` and `x in list` are O(n): use `deque.popleft()` and a `set`.',
      '`[[0] * cols] * rows` makes `rows` references to one list: writing `grid[0][0]` changes every row.',
      '`sort()` returns `None`: `nums = nums.sort()` loses the list. Use `nums.sort()` or `nums = sorted(nums)`.',
      'Mutable default arguments: `def f(path=[])` shares one list across calls.',
    ],
    edgeCases: [
      'k equal to the number of distinct words: pop them all.',
      'Ties: the tuple order decides; check that the second field sorts the way the problem wants (here alphabetical, ascending).',
      'Negative zero and floats are not an issue here, but `-7 // 2 == -4` (floor) surprises C++ programmers, who expect −3.',
    ],
    followUps: [
      ['What does `Counter.most_common(k)` cost?', 'It uses `heapq.nlargest` when k is given: O(m log k). Without k it sorts all m items: O(m log m).'],
      ['Why heapify instead of pushing one by one?', '`heapify` sifts down from the middle backwards: O(m) total. m pushes cost O(m log m).'],
      ['Can you do Top K Frequent in O(n)?', 'For 347 (numbers, no alphabetical tie-break): bucket sort by count, `buckets[c]` = values seen c times, read from the highest bucket down.'],
      ['Is Python\'s sort stable?', 'Yes (Timsort). Sorting by a secondary key first and then by the primary key gives a correct two-level order.'],
    ],
    takeaway: 'Count with `Counter`, group with `defaultdict`, take the best with `heapq`, order with a tuple key, search sorted data with `bisect`, and queue with `deque`. Know each one\'s cost as well as its name.',
  },
  complexity: { time: 'O(n + k log m)', space: 'O(m)' },
  scale: {
    inputs: { random: (n, r) => ({ words: gen.words(n, r, 3, 'abcd'), k: '3' }) },
    note: 'n random 3-letter words over 4 letters, k = 3.',
  },
  notes: [
    { match: 'count = Counter(words)', text: 'Count every word in one pass: a dict from word to how often it appears.' },
    { match: 'heap = [(-freq, word)', text: 'One tuple per distinct word. Negated count first, so the most frequent is the smallest; the word breaks ties alphabetically.' },
    { match: 'heapify(heap)', text: 'Rearrange the list into a min-heap in O(m): the best word is now at `heap[0]`.' },
    { match: 'res = []', text: 'The answer, filled in order.' },
    { match: 'for _ in range(k)', text: 'Take exactly k words.' },
    { match: 'freq, word = heappop(heap)', text: 'Pop the smallest tuple: the most frequent word left (alphabetically first on a tie).' },
    { match: 'res.append(word)', text: 'It is the next word of the answer.' },
    { match: 'return res', text: 'The k most frequent words, already in order.' },
  ],
} satisfies AlgorithmConfig;
