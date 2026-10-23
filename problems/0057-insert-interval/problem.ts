import type { ProblemConfig } from '../../src/core/problem.ts';

/** n sorted, non-overlapping intervals with small gaps, plus a new one across the middle. */
const disjoint = (n: number, rand: () => number) => {
  let x = 0;
  const iv = Array.from({ length: n }, () => {
    const s = x + 1 + Math.floor(rand() * 3);
    x = s + 1 + Math.floor(rand() * 3);
    return [s, x];
  });
  return iv;
};

export default {
  id: 57,
  slug: 'insert-interval',
  title: 'Insert Interval',
  difficulty: 'Medium',
  category: 'Intervals',
  driver: 'result = Solution().insert(intervals, newInterval)',
  inputs: [
    { name: 'intervals', kind: 'value' },
    { name: 'newInterval', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Example 2', args: { intervals: '[[1,2],[3,5],[6,7],[8,10],[12,16]]', newInterval: '[4,8]' }, expected: '[[1,2],[3,10],[12,16]]' },
    { label: 'Example 1', args: { intervals: '[[1,3],[6,9]]', newInterval: '[2,5]' }, expected: '[[1,5],[6,9]]' },
    { label: 'Goes last', args: { intervals: '[[1,2],[3,4]]', newInterval: '[6,7]' }, expected: '[[1,2],[3,4],[6,7]]' },
  ],
  explain: {
    summary: '`intervals` is sorted by start and no two of them overlap. Insert `newInterval`, merging it with every interval it overlaps, and return the list, still sorted and without overlaps.',
    steps: [
      'Walk the intervals left to right. Each one is in exactly one of three places compared with `newInterval`.',
      '**Entirely after it** (`start > newInterval[1]`): `newInterval` and everything from here on can never overlap again, so append `newInterval` and return it followed by the rest, untouched.',
      '**Entirely before it** (`end < newInterval[0]`): it cannot touch `newInterval`, so copy it to the result.',
      '**Overlapping**: absorb it. `newInterval` grows to cover both: the smaller start and the larger end. It may keep growing as more intervals overlap.',
      'If the loop ends without finding an interval after it, `newInterval` belongs at the end.',
    ],
    example:
      'For `[[1,2],[3,5],[6,7],[8,10],[12,16]]` and `[4,8]`: `[1,2]` ends before 4, copy it. `[3,5]` overlaps, so the new interval becomes `[3,8]`; `[6,7]` overlaps, still `[3,8]`; `[8,10]` touches at 8, so `[3,10]`. `[12,16]` starts after 10: append `[3,10]`, then `[12,16]`.',
    time: 'O(n): one pass over the intervals (the slice at the end copies the rest once).',
    space: 'O(n) for the result.',
    watch: ['`newInterval` grows each time the third branch runs.', 'Once an interval starts after `newInterval` ends, the loop stops early and the rest is copied as is.'],
  },
  patterns: ['Intervals', 'Merge'],
  hints: [
    'The list is already sorted and disjoint. Compare each interval with the new one: before it, after it, or overlapping?',
    'An interval that ends before the new one starts can be copied as is.',
    'An overlapping interval merges into the new one: take the min of the starts and the max of the ends.',
    'The first interval that starts after the new one ends: everything from there on is untouched, so add the new interval and the rest.',
  ],
  interview: {
    clarify: ['Do intervals that only touch (`[1,3]` and `[3,5]`) count as overlapping? (yes)', 'Is `intervals` sorted and non-overlapping? (yes)', 'Can `intervals` be empty? (yes)'],
    edgeCases: ['Empty `intervals`', 'The new interval goes first or last', 'It swallows every interval', 'It only touches a neighbour at one point'],
    bruteForce: 'Append the new interval, sort everything and run Merge Intervals: O(n log n), and it ignores that the input is already sorted.',
    optimize: 'Because the input is sorted and disjoint, one pass splits it into "before", "overlapping" and "after": O(n). Binary search can find where the overlap starts and ends in O(log n), but building the output is O(n) anyway.',
    followUps: ['Merge Intervals (56): the input is not sorted.', 'Non-overlapping Intervals (435): remove the fewest intervals to leave no overlaps.'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: {
    inputs: {
      'new one in the middle': (n, r) => {
        const iv = disjoint(n, r);
        const m = iv[Math.floor(n / 2)];
        return { intervals: JSON.stringify(iv), newInterval: JSON.stringify([m[0], m[1] + 2]) };
      },
      'new one last': (n, r) => {
        const iv = disjoint(n, r);
        const end = iv[n - 1][1];
        return { intervals: JSON.stringify(iv), newInterval: JSON.stringify([end + 2, end + 3]) };
      },
    },
  },
  // both lists of intervals on the same number line as `res`
  view: { arrays: { intervals: { as: 'intervals' } } },
  notes: [
    { match: 'res = []', text: 'The intervals of the answer, in order.' },
    { match: 'for i in range(len(intervals))', text: 'Look at each interval in order.' },
    { match: 'if intervals[i][0] > newInterval[1]', text: 'Does this interval start after the new one ends?' },
    { match: 'res.append(newInterval)', text: 'Then the new interval goes here: nothing later can overlap it.' },
    { match: 'return res + intervals[i:]', text: 'Return the answer so far followed by every remaining interval, untouched.' },
    { match: 'elif intervals[i][1] < newInterval[0]', text: 'Does this interval end before the new one starts?' },
    { match: 'res.append(intervals[i])', text: 'Then it cannot overlap: copy it.' },
    { match: 'newInterval = [min(', text: 'They overlap: merge them into one interval covering both.' },
    { match: 'return res', exact: true, text: 'Return the answer.' },
  ],
} satisfies ProblemConfig;
