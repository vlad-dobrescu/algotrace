import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 1851,
  slug: 'minimum-interval-to-include-each-query',
  title: 'Minimum Interval to Include Each Query',
  difficulty: 'Hard',
  category: 'Intervals',
  driver: 'result = Solution().minInterval(intervals, queries)',
  inputs: [{ name: 'intervals', kind: 'value' }, { name: 'queries', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { intervals: '[[1,4],[2,4],[3,6],[4,4]]', queries: '[2,3,4,5]' }, expected: '[3,3,1,4]' },
    { label: 'Example 2', args: { intervals: '[[2,3],[2,5],[1,8],[20,25]]', queries: '[2,19,5,22]' }, expected: '[2,-1,4,6]' },
  ],
  explain: {
    summary: 'For each query point q, return the size (`right - left + 1`) of the smallest interval that contains q, or -1 if none does.',
    steps: [
      '**Answer the queries in increasing order** (`sorted(queries)`), and remember answers in a dict so they can be returned in the original order at the end.',
      '**Add intervals as they start.** With intervals sorted by start, every interval starting at or before q gets pushed onto a min-heap, keyed by size. Since queries only increase, an interval added for one query stays a candidate start for all later ones.',
      '**Drop intervals that have ended.** The heap\'s top may end before q (`minHeap[0][1] < q`); it can never contain this or any later query, so pop it. Repeat until the top is valid.',
      '**The top is the answer**: it is the smallest interval that started by q and has not ended before q. Intervals buried deeper may have ended too, but they are removed lazily once they reach the top.',
    ],
    example: 'Example 1, q = 2: push [1,4] (size 4) and [2,4] (size 3); top is size 3, ends at 4 ≥ 2: answer 3. q = 4: push [3,6] (4) and [4,4] (1): answer 1. q = 5: pop [4,4] and [2,4] (both end before 5), [1,4] too; top is [3,6]: answer 4.',
    time: 'O(n log n + q log q): sorting both lists, and every interval is pushed and popped at most once.',
    space: 'O(n + q) for the heap and the answers.',
    watch: ['Heap entries are (size, right end); the root is the smallest interval still possible.'],
  },
  patterns: ['Intervals', 'Heap', 'Offline queries', 'Sweep line'],
  hints: [
    'Checking every interval for every query is O(n·q). Would it help to process queries in a particular order?',
    'In increasing order, the set of intervals that have started only grows. Which of them is the answer?',
    'The smallest one that has not ended yet: a min-heap by size, popping intervals whose right end is before the query.',
  ],
  interview: {
    clarify: ['Inclusive ends? (yes, size = right − left + 1)', 'Return answers in the original query order? (yes)', 'Duplicate queries? (possible; the dict handles them)'],
    edgeCases: ['A query outside every interval (-1)', 'Duplicate queries', 'Nested intervals'],
    bruteForce: 'For each query scan all intervals: O(n·q).',
    optimize: 'Sorting queries ("offline" processing) lets intervals enter a heap once and leave once: O(n log n + q log q).',
    followUps: ['Online queries: a segment tree over compressed coordinates.'],
  },
  complexity: { time: 'O(n log n + q log q)', space: 'O(n + q)' },
  scale: { inputs: { random: (n, r) => ({ intervals: gen.intervals(n, r), queries: gen.ints(n, r, 0, 4 * n) }) } },
  // intervals[i][0] reads like a grid index; it is a list of intervals
  view: { arrays: { intervals: { as: 'intervals' } } },
  notes: [
    { match: 'intervals.sort()', text: 'Sort intervals by start.' },
    { match: 'minHeap = []', text: '(size, right end) of the intervals that have started.' },
    { match: 'res = {}', text: 'Query -> answer.' },
    { match: 'i = 0', text: 'Next interval to add.' },
    { match: 'for q in sorted(queries)', text: 'Answer the queries from smallest to largest.' },
    { match: 'while i < len(intervals) and intervals[i][0] <= q', text: 'Does the next interval start at or before q?' },
    { match: 'l, r = intervals[i]', text: 'Its two ends.' },
    { match: 'heapq.heappush(minHeap, (r - l + 1, r))', text: 'Add it to the candidates, keyed by size.' },
    { match: 'i += 1', text: 'Move to the next interval.' },
    { match: 'while minHeap and minHeap[0][1] < q', text: 'Does the smallest candidate end before q?' },
    { match: 'heapq.heappop(minHeap)', text: 'It can never contain q or a later query: drop it.' },
    { match: 'res[q] = minHeap[0][0] if minHeap else -1', text: 'The smallest valid interval\'s size, or -1.' },
    { match: 'return [res[q] for q in queries]', text: 'Answers in the original query order.' },
  ],
} satisfies ProblemConfig;
