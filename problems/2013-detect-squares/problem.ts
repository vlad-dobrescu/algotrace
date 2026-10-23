import type { ProblemConfig } from '../../src/core/problem.ts';

const stream = (n: number, rand: () => number) => {
  const ops = ['DetectSquares'];
  const args: number[][][] = [[]];
  for (let i = 0; i < n; i++) { ops.push('add'); args.push([[Math.floor(rand() * 6), Math.floor(rand() * 6)]]); }
  ops.push('count'); args.push([[3, 3]]);
  return { ops: JSON.stringify(ops), args: JSON.stringify(args) };
};

export default {
  id: 2013,
  slug: 'detect-squares',
  title: 'Detect Squares',
  difficulty: 'Medium',
  category: 'Math & Geometry',
  driver: 'obj = DetectSquares()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [{ name: 'ops', kind: 'value' }, { name: 'args', kind: 'value' }],
  output: 'value',
  examples: [
    {
      label: 'Example 1',
      args: { ops: '["DetectSquares","add","add","add","count","count","add","count"]', args: '[[],[[3,10]],[[11,2]],[[3,2]],[[11,10]],[[14,8]],[[11,2]],[[11,10]]]' },
      expected: '[null,null,null,null,1,0,null,2]',
    },
  ],
  explain: {
    summary: 'Points on a plane are added one at a time (duplicates allowed). `count(point)` returns how many ways to pick three stored points that form, with the query point, an axis-aligned square of positive area.',
    steps: [
      '**Fix the diagonal.** In an axis-aligned square, the query point and the opposite corner differ by the same amount in x and y. So try every stored point (x, y) as the opposite corner: it must satisfy `|px − x| == |py − y|`, and not share a row or column with the query (that would have zero area).',
      '**The other two corners are then determined**: `(x, py)` and `(px, y)`.',
      '**Multiply counts.** Duplicate points give separate squares, so the number of squares with this diagonal is `count(x, py) × count(px, y)`. `ptsCount` maps each point (as a tuple, since lists cannot be dict keys) to how often it was added.',
      '**Each stored copy is tried as a diagonal**, so duplicates of the diagonal corner are counted too.',
    ],
    example: 'After adding (3,10), (11,2), (3,2): count(11,10) tries (3,2) as the diagonal (|8| = |8|): corners (3,10) and (11,2) each appear once → 1. After adding (11,2) again, the same diagonal gives 1 × 2 = 2.',
    time: 'O(1) to add; O(n) per count, n = points added.',
    space: 'O(n) for the list and the counts.',
    watch: ['`ptsCount` counts duplicates; each diagonal contributes a product of two counts.'],
  },
  patterns: ['Hash map', 'Geometry', 'Design'],
  hints: [
    'An axis-aligned square is determined by two opposite corners. Which pairs can be opposite corners?',
    'Points where the x distance equals the y distance (and is not zero).',
    'For each stored point that is a valid diagonal partner, look up the two remaining corners in a counter and multiply their counts.',
  ],
  interview: {
    clarify: ['Duplicates count separately? (yes)', 'Axis-aligned squares only? (yes)', 'Positive area only? (yes)'],
    edgeCases: ['Duplicate points', 'The query point is itself stored', 'Points on the same row or column as the query'],
    bruteForce: 'Try every triple of stored points: O(n³) per count.',
    optimize: 'Choosing only the diagonal corner fixes the square, and a hash map counts the other two in O(1): O(n) per count. Iterating distinct points with their counts instead of the raw list is faster with many duplicates.',
    followUps: ['Count rectangles instead of squares.', 'Iterate over points in the same column as the query to cut the work.'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => stream(n, r) }, note: 'n random adds on a 6 × 6 grid, then one count.' },
  view: { hide: ['ops', 'args'] },
  notes: [
    { match: 'self.ptsCount = defaultdict(int)', text: 'Point -> how many times it was added.' },
    { match: 'self.pts = []', text: 'Every added point, duplicates included.' },
    { match: 'self.ptsCount[tuple(point)] += 1', text: 'Count it (tuples can be dict keys, lists cannot).' },
    { match: 'self.pts.append(point)', text: 'Store it for count().' },
    { match: 'res = 0', text: 'Squares found.' },
    { match: 'px, py = point', text: 'The query point.' },
    { match: 'for x, y in self.pts', text: 'Try each stored point as the opposite (diagonal) corner.' },
    { match: 'if (abs(py - y) != abs(px - x))', text: 'Not on a diagonal, or on the same row or column (zero area)?' },
    { match: 'continue', text: 'It cannot be the opposite corner.' },
    { match: 'res += self.ptsCount[(x, py)] * self.ptsCount[(px, y)]', text: 'Each copy of the two other corners gives a square.' },
    { match: 'return res', text: 'Number of squares.' },
  ],
} satisfies ProblemConfig;
