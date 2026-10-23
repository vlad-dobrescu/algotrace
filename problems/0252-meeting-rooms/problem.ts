import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 252,
  slug: 'meeting-rooms',
  title: 'Meeting Rooms',
  difficulty: 'Easy',
  category: 'Intervals',
  driver: 'result = Solution().canAttendMeetings(intervals)',
  inputs: [{ name: 'intervals', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { intervals: '[[0,30],[5,10],[15,20]]' }, expected: 'false' },
    { label: 'Example 2', args: { intervals: '[[7,10],[2,4]]' }, expected: 'true' },
    { label: 'Back to back', args: { intervals: '[[5,8],[1,5],[8,9]]' }, expected: 'true' },
  ],
  explain: {
    summary: 'Given meeting times `[start, end]`, decide whether one person can attend all of them, i.e. whether no two meetings overlap. A meeting ending at 5 and one starting at 5 do not overlap.',
    steps: [
      '**Sort by start time.** `key=lambda i: i[0]` sorts by each pair\'s first element (a *lambda* is a small inline function).',
      '**Only neighbours can clash.** After sorting, if any two meetings overlap, then some meeting overlaps the one right after it: a later meeting starts even later.',
      '**Check each neighbouring pair:** an overlap means the earlier one ends after the next one starts.',
    ],
    example: '`[[0,30],[5,10],[15,20]]` sorted is the same; [0,30] ends at 30, after [5,10] starts at 5: `false`.',
    time: 'O(n log n) for the sort; the check is O(n).',
    space: 'O(1) extra (the sort is in place).',
    watch: ['Only adjacent meetings are compared.'],
  },
  patterns: ['Intervals', 'Sorting'],
  hints: [
    'Comparing every pair is O(n²). What ordering would make overlaps easy to spot?',
    'Sort by start. Which pairs then need checking?',
    'Only neighbours: if meeting i ends after meeting i + 1 starts, there is a conflict.',
  ],
  interview: {
    clarify: ['Do touching meetings conflict? (no)', 'Can the list be empty? (yes, then true)'],
    edgeCases: ['No meetings or one meeting', 'Back-to-back meetings', 'One meeting inside another'],
    bruteForce: 'Compare every pair: O(n²).',
    optimize: 'Sorting puts potential conflicts next to each other: O(n log n).',
    followUps: ['Meeting Rooms II (253): how many rooms are needed.'],
  },
  complexity: { time: 'O(n log n)', space: 'O(1)' },
  scale: { inputs: { 'no overlap': (n) => ({ intervals: JSON.stringify(Array.from({ length: n }, (_, i) => [3 * (n - i), 3 * (n - i) + 2])) }) } },
  notes: [
    { match: 'intervals.sort(key=lambda i: i[0])', text: 'Sort the meetings by start time.' },
    { match: 'for i in range(1, len(intervals))', text: 'Compare each meeting with the one before it.' },
    { match: 'i1 = intervals[i - 1]', text: 'The earlier meeting.' },
    { match: 'i2 = intervals[i]', text: 'The next meeting.' },
    { match: 'if i1[1] > i2[0]', text: 'Does the earlier one end after the next one starts?' },
    { match: 'return False', text: 'Overlap: cannot attend both.' },
    { match: 'return True', text: 'No two meetings overlap.' },
  ],
} satisfies ProblemConfig;
