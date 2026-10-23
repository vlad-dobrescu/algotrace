import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 56,
  slug: 'merge-intervals',
  title: 'Merge Intervals',
  difficulty: 'Medium',
  category: 'Intervals',
  driver: 'result = Solution().merge(intervals)',
  inputs: [{ name: 'intervals', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { intervals: '[[1,3],[2,6],[8,10],[15,18]]' }, expected: '[[1,6],[8,10],[15,18]]' },
    { label: 'Unsorted', args: { intervals: '[[8,10],[1,4],[15,18],[2,3],[4,6]]' }, expected: '[[1,6],[8,10],[15,18]]' },
    { label: 'Touching', args: { intervals: '[[1,4],[4,5]]' }, expected: '[[1,5]]' },
  ],
  explain: {
    summary: 'Merge all overlapping intervals and return the intervals that remain, which together cover exactly the same points.',
    steps: [
      '**Sort by start.** Then any interval that overlaps the ones before it comes right after them, so one left-to-right pass is enough.',
      '**Keep a running interval.** `running` is the merged interval being built. The next interval overlaps it when it starts no later than `running` ends.',
      '**Overlap: extend.** Push `running`\'s end out to the larger of the two ends (the next one may lie entirely inside).',
      '**No overlap: close it.** `running` can never grow again, because every later interval starts even further right. Append it and start a new running interval.',
      'After the loop, the last running interval still needs appending.',
    ],
    example:
      'For `[[1,3],[2,6],[8,10],[15,18]]` (already sorted): running `[1,3]`; `[2,6]` starts at 2 ≤ 3, so running becomes `[1,6]`; `[8,10]` starts after 6, so append `[1,6]` and run `[8,10]`; `[15,18]` starts after 10, append `[8,10]`; finally append `[15,18]`.',
    time: 'O(n log n) for the sort; the pass after it is O(n).',
    space: 'O(n) for the sorted copy and the result.',
    watch: ['`running[1]` grows while intervals overlap; a new `running` starts at the first gap.'],
  },
  patterns: ['Intervals', 'Sorting'],
  hints: [
    'Would the problem be easier if the intervals were in order?',
    'Sort by start. Then an interval can only overlap the merged interval just before it.',
    'Keep the interval you are building. If the next one starts no later than its end, extend the end; otherwise it is finished.',
    'When extending, take the max of the two ends: the next interval may sit entirely inside the current one.',
  ],
  interview: {
    clarify: ['Do touching intervals (`[1,4]` and `[4,5]`) merge? (yes)', 'Is the input sorted? (no)', 'May I reorder or modify the input? (usually yes, but ask)'],
    edgeCases: ['A single interval', 'One interval contains another (`[1,10]` and `[2,3]`)', 'Every interval overlaps the next: one result', 'No overlaps at all'],
    bruteForce: 'Compare every pair and merge overlapping ones, repeating until nothing changes: O(n²) or worse.',
    optimize: 'After sorting by start, overlaps are only between neighbours, so a single pass with a running interval does it: O(n log n) overall, dominated by the sort.',
    followUps: ['Insert Interval (57): the input is already sorted, so O(n).', 'Meeting Rooms II (253): how many intervals overlap at once.', 'Interval List Intersections (986).'],
  },
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ intervals: gen.intervals(n, r) }) } },
  // both lists of intervals on the same number line as `res`
  view: { arrays: { srt: { as: 'intervals' } } },
  notes: [
    { match: 'res = []', text: 'The merged intervals, in order.' },
    { match: 'srt = sorted(intervals', text: 'Sort the intervals by start, so overlapping ones are next to each other.' },
    { match: 'running = srt[0]', text: 'Start building a merged interval from the first one.' },
    { match: 'for i in range(1, len(srt))', text: 'Look at each of the other intervals in order.' },
    { match: 'if srt[i][0] <= running[1]', text: 'Does it start before the running interval ends (overlap)?' },
    { match: 'running[1] = max(', text: 'Overlap: extend the running interval to whichever end is further right.' },
    { match: 'res.append(running)', text: 'The running interval cannot grow any more: it is finished.' },
    { match: 'running = srt[i]', text: 'Start a new running interval here.' },
    { match: 'return res', text: 'Return the merged intervals.' },
  ],
} satisfies ProblemConfig;
