import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 435,
  slug: 'non-overlapping-intervals',
  title: 'Non-overlapping Intervals',
  difficulty: 'Medium',
  category: 'Intervals',
  driver: 'result = Solution().eraseOverlapIntervals(intervals)',
  inputs: [{ name: 'intervals', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { intervals: '[[1,2],[2,3],[3,4],[1,3]]' }, expected: '1' },
    { label: 'Example 2', args: { intervals: '[[1,2],[1,2],[1,2]]' }, expected: '2' },
    { label: 'Example 3', args: { intervals: '[[1,2],[2,3]]' }, expected: '0' },
    { label: 'Long one inside', args: { intervals: '[[1,10],[2,3],[4,5],[6,7]]' }, expected: '1' },
  ],
  explain: {
    summary: 'Return the minimum number of intervals to remove so that the rest do not overlap. Intervals that only touch (`[1,2]` and `[2,3]`) do not overlap.',
    steps: [
      '**Sort by start** and walk left to right, remembering `prevEnd`, the end of the last interval kept.',
      '**No overlap** (`start >= prevEnd`): keep it; it becomes the last kept interval.',
      '**Overlap:** one of the two must go. Remove the one that **ends later** and keep the earlier end (`min(end, prevEnd)`). An earlier end leaves more room for everything after it, so this choice is never worse. This is a *greedy* choice: a locally best decision that is provably part of an optimal answer.',
      'Count every removal in `res`.',
    ],
    example: '`[[1,10],[2,3],[4,5],[6,7]]`: keep [1,10]; [2,3] overlaps, remove the one ending later ([1,10]) and keep end 3; [4,5] and [6,7] fit. One removal.',
    time: 'O(n log n) for the sort; the scan is O(n).',
    space: 'O(1) extra besides the sort (Python\'s sort uses up to O(n)).',
    watch: ['`prevEnd` drops to the smaller end whenever two intervals clash.'],
  },
  patterns: ['Intervals', 'Greedy', 'Sorting'],
  hints: [
    'Removing as few as possible is the same as keeping as many as possible. Which interval would you keep first?',
    'Sort the intervals. When two overlap, which one is better to keep for the future?',
    'The one that ends first. Track the end of the last kept interval and count the ones you drop.',
  ],
  interview: {
    clarify: ['Do touching intervals overlap? (no)', 'Can intervals repeat? (yes)'],
    edgeCases: ['Identical intervals', 'One long interval covering many short ones', 'Already non-overlapping'],
    bruteForce: 'Try every subset to keep: O(2ⁿ).',
    optimize: 'Keeping the interval with the earliest end is always safe (exchange argument), so one greedy pass after sorting: O(n log n).',
    followUps: ['Sorting by end makes the rule simpler: keep an interval if it starts after the last kept end.', 'Minimum Number of Arrows to Burst Balloons (452).'],
  },
  complexity: { time: 'O(n log n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ intervals: gen.intervals(n, r) }) } },
  notes: [
    { match: 'intervals.sort()', text: 'Sort by start (lists compare by their first element first).' },
    { match: 'res = 0', text: 'Intervals removed so far.' },
    { match: 'prevEnd = intervals[0][1]', text: 'End of the last interval kept.' },
    { match: 'for start, end in intervals[1:]', text: 'Every other interval, in order of start.' },
    { match: 'if start >= prevEnd', text: 'Does it start after the last kept interval ends?' },
    { match: 'prevEnd = end', text: 'No overlap: keep it.' },
    { match: 'res += 1', text: 'Overlap: one of the two has to go.' },
    { match: 'prevEnd = min(end, prevEnd)', text: 'Remove the one ending later; keep the earlier end.' },
    { match: 'return res', text: 'The minimum number of removals.' },
  ],
} satisfies ProblemConfig;
