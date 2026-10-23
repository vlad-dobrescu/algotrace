import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'intervals-sweep',
  title: 'Intervals: sort by start, sweep, track what is open',
  category: 'Intervals',
  order: 1,
  blurb: 'After sorting, overlaps are neighbours; a heap of end times says what is still open.',
  usedBy: [56, 57, 435, 252, 253, 1851],
  driver: 'result = Solution().maxOverlap(intervals)',
  inputs: [{ name: 'intervals', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Meetings', args: { intervals: '[[0,30],[5,10],[15,20],[12,25]]' }, expected: '3' },
    { label: 'Back to back', args: { intervals: '[[1,3],[3,5],[5,7]]' }, expected: '1' },
  ],
  explain: {
    summary: 'Intervals are `[start, end)` meetings. Return the largest number that overlap at any moment: the rooms needed (Meeting Rooms II).',
    time: 'O(n log n): the sort, plus one push and at most one pop per interval on a heap of at most n items.',
    space: 'O(n) for the heap: all the meetings can overlap at once.',
  },
  lesson: {
    why: 'Interval problems (merge overlapping meetings, count the rooms needed, remove the fewest intervals so none overlap) look like they need every pair compared: n²/2 pairs, 5·10⁹ for n = 10⁵. **Sorting by start** changes that. You then meet the intervals in time order, and everything that could overlap the current one has already been seen, so one sweep with a little memory of what is still open answers the question in O(n log n).',
    idea: 'Lay the meetings out on a timeline and walk along it from left to right. At any moment, only the meetings that have started and not yet ended matter. Sorting by start time lets you walk in time order; a small memory of what is still open (the latest end for merging, a heap of end times for counting rooms) replaces comparing every pair.',
    terms: [
      ['Interval `[start, end)`', 'A meeting from `start` up to, but not including, `end`. So `[1,3]` and `[3,5]` do not overlap.'],
      ['Overlap', 'Two intervals `[a, b)` and `[c, d)` overlap when `a < d and c < b`. After sorting by start, just `c < b`.'],
      ['Open', 'Started but not yet ended at the current time.'],
      ['Heap of ends', 'The end times of the open meetings, in a min-heap: `ends[0]` is the one that finishes first.'],
      ['Sweep line', 'Processing events in time order as if a vertical line moved across the timeline.'],
      ['`sort(key=…)`', '`intervals.sort(key=lambda x: x[0])` sorts by start. Plain `sort()` also works: lists compare item by item, start first.'],
    ],
    steps: [
      {
        title: 'Sort by start',
        text: '`intervals.sort(key=lambda x: x[0])`. Every new interval now starts no earlier than all the previous ones.',
      },
      {
        title: 'Close what has ended',
        text: 'Before opening the next interval, pop every end time ≤ its start: those meetings are over. The heap gives the earliest end in O(1), so you stop as soon as `ends[0]` is still in the future.',
      },
      {
        title: 'Open the new one',
        text: '`heappush(ends, end)`. The heap now holds exactly the meetings in progress at time `start`.',
      },
      {
        title: 'The answer is the largest heap size',
        text: 'The number of open meetings only goes up when one starts, so checking `len(ends)` right after each push catches the peak: that is the number of rooms.',
      },
      {
        title: 'Other interval problems start the same way',
        text: 'Merge Intervals (56) keeps only the last merged interval: if the next start is ≤ its end, extend it, otherwise start a new one. Non-overlapping Intervals (435) sorts by end and keeps the earliest-ending ones.',
      },
    ],
    trace: {
      caption: '`[[0,30],[5,10],[15,20],[12,25]]`, sorted by start: `[0,30], [5,10], [12,25], [15,20]`.',
      head: ['Interval', 'Closed first', 'Open ends after', 'Open now', '`best`'],
      rows: [
        ['`[0,30]`', '', '`{30}`', '1', '1'],
        ['`[5,10]`', '', '`{10, 30}`', '2', '2'],
        ['`[12,25]`', '10 (10 ≤ 12)', '`{25, 30}`', '2', '2'],
        ['`[15,20]`', '', '`{20, 25, 30}`', '3', '3'],
      ],
      note: 'At time 15 three meetings are in progress, so 3 rooms are needed.',
    },
    template: {
      note: 'Merging (56) and counting overlaps (253) cover most of the category.',
      code: `# Merge overlapping intervals (56)
intervals.sort()
merged = [intervals[0]]
for start, end in intervals[1:]:
    if start <= merged[-1][1]:                 # overlaps the last one (touching counts here)
        merged[-1][1] = max(merged[-1][1], end)
    else:
        merged.append([start, end])

# Max overlap = rooms needed (253): heap of open end times
import heapq
intervals.sort()
ends = []
for start, end in intervals:
    if ends and ends[0] <= start:              # the earliest one has finished
        heapq.heappop(ends)
    heapq.heappush(ends, end)
rooms = len(ends)

# Or with sorted events: +1 at each start, -1 at each end
events = sorted([(s, 1) for s, _ in intervals] + [(e, -1) for _, e in intervals])`,
    },
    variants: [
      ['Merge Intervals (56)', 'Sort by start; extend the last merged interval while the next one starts before it ends.'],
      ['Insert Interval (57)', 'Already sorted: copy the ones that end before the new one, merge the overlapping ones, copy the rest. O(n), no sort.'],
      ['Non-overlapping Intervals (435)', 'Greedy: sort by *end*, keep each interval that starts after the last kept end; the answer is how many you dropped.'],
      ['Meeting Rooms (252)', 'Sort by start; any `start < previous end` means a conflict.'],
      ['Meeting Rooms II (253)', 'Heap of end times (this lesson), or sorted start and end arrays with two pointers.'],
      ['Minimum Interval to Include Each Query (1851)', 'Sort queries and intervals; push intervals that have started into a heap by size, pop those that ended.'],
    ],
    spot: [
      '"Meetings", "rooms", "overlapping", "merge", "schedule", "minimum arrows / removals".',
      'Pairs `[start, end]` and a question about overlap at some moment.',
      'n up to 10⁵, so comparing all pairs is too slow.',
    ],
    pitfalls: [
      'Forgetting to sort, or sorting by end when the sweep needs start order (or the reverse).',
      'The boundary: whether `[1,3]` and `[3,5]` overlap depends on the problem. Here `<=` closes a meeting that ends exactly when the next one starts.',
      'Comparing only with the previous interval: an earlier, longer one may still be open (`[1,10]`, `[2,3]`, `[4,5]`).',
      'Merging with `merged[-1][1] = end` instead of `max(…, end)`: a short interval inside a long one shrinks it.',
      'Sorting the input in place when the caller still needs the original order: copy first, or sort indices.',
    ],
    edgeCases: [
      'Zero or one interval: nothing to merge; rooms = 0 or 1.',
      'Intervals that touch (`[1,3]`, `[3,5]`): decide by the problem statement.',
      'One interval containing all the others.',
      'Identical intervals: they all overlap each other.',
    ],
    followUps: [
      ['Why is it O(n log n)?', 'The sort is n log n. The sweep is n steps, each with at most one push and one pop on a heap of size ≤ n: also O(n log n). Space O(n).'],
      ['What if the intervals arrive one at a time?', 'Keep them in a sorted structure (`SortedList` or a balanced BST) and merge with neighbours on insert: O(log n) per insert (352 Data Stream as Disjoint Intervals).'],
      ['Which room does each meeting get?', 'Store `(end, room_id)` in the heap; a meeting takes the room id of the interval it pops, or a new id.'],
      ['Sort by start or by end?', 'Start: when you merge or count what is open. End: when you greedily pick as many non-overlapping intervals as possible.'],
    ],
    takeaway: 'Sort by start, sweep in time order, and keep what is still open: a heap of end times, or just the last merged interval. The sort is the O(n log n).',
  },
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ intervals: gen.intervals(n, r) }) } },
  notes: [
    { match: 'intervals.sort', text: 'Sort by start time.' },
    { match: 'ends = []', text: 'Min-heap of end times of open intervals.' },
    { match: 'best = 0', text: 'Most open at once.' },
    { match: 'for start, end in intervals', text: 'Next interval, in start order.' },
    { match: 'while ends and ends[0] <= start', text: 'Has the earliest open interval ended by now?' },
    { match: 'heappop(ends)', text: 'Close it.' },
    { match: 'heappush(ends, end)', text: 'Open this one.' },
    { match: 'best = max(best, len(ends))', text: 'How many are open right now?' },
    { match: 'return best', text: 'The peak overlap.' },
  ],
} satisfies AlgorithmConfig;
