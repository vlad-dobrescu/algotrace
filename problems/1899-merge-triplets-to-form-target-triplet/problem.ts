import type { ProblemConfig } from '../../src/core/problem.ts';

const triplets = (n: number, rand: () => number) =>
  JSON.stringify(Array.from({ length: n }, () => [0, 0, 0].map(() => 1 + Math.floor(rand() * 9))));

export default {
  id: 1899,
  slug: 'merge-triplets-to-form-target-triplet',
  title: 'Merge Triplets to Form Target Triplet',
  difficulty: 'Medium',
  category: 'Greedy',
  driver: 'result = Solution().mergeTriplets(triplets, target)',
  inputs: [{ name: 'triplets', kind: 'value' }, { name: 'target', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { triplets: '[[2,5,3],[1,8,4],[1,7,5]]', target: '[2,7,5]' }, expected: 'true' },
    { label: 'Example 2', args: { triplets: '[[3,4,5],[4,5,6]]', target: '[3,2,5]' }, expected: 'false' },
    { label: 'Example 3', args: { triplets: '[[2,5,3],[2,3,4],[1,2,5],[5,2,3]]', target: '[5,5,5]' }, expected: 'true' },
  ],
  explain: {
    summary: 'A merge replaces a triplet with the element-wise maximum of two triplets. Using any number of merges, can you make `target` appear?',
    steps: [
      '**Merging only takes maxima**, so values never go down. A triplet with any value above the target\'s in the same position can never be used: it would push that position past the target forever.',
      '**Merge all the safe triplets.** Merging every triplet that is ≤ target in all three positions never overshoots, and gives the largest result possible without overshooting.',
      '**Success means each position is hit exactly.** For each position i, some safe triplet must have `t[i] == target[i]`. `good` collects the positions that have been matched.',
      '**All three matched** → the merge of the safe triplets equals `target`.',
    ],
    example: 'Example 1: [1,8,4] has 8 > 7, so skip it. [2,5,3] matches position 0 (2). [1,7,5] matches positions 1 and 2. `good = {0,1,2}`: `true`.',
    time: 'O(n): one pass over the triplets.',
    space: 'O(1): `good` holds at most 3 indices.',
    watch: ['`good` fills up with the positions where a usable triplet equals the target.'],
  },
  patterns: ['Greedy'],
  hints: [
    'What does a merge do to each position\'s value?',
    'It can only increase it. So which triplets can never take part?',
    'Ignore triplets that exceed the target anywhere. From the rest, check that each of the three target values appears in the right position.',
  ],
  interview: {
    clarify: ['Can a triplet be merged several times? (yes)', 'Is the target required to appear exactly? (yes)'],
    edgeCases: ['A triplet already equal to the target', 'Every triplet overshoots somewhere', 'Matches for only two positions'],
    bruteForce: 'Try all subsets of triplets to merge: O(2ⁿ).',
    optimize: 'Merging every non-overshooting triplet is always best, so check each one once: O(n).',
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ triplets: triplets(n, r), target: '[9,9,10]' }) }, note: 'The target is never reached, so every triplet is checked.' },
  notes: [
    { match: 'good = set()', text: 'Positions (0, 1, 2) where a usable triplet hits the target value.' },
    { match: 'for t in triplets', text: 'Look at each triplet.' },
    { match: 'if t[0] > target[0] or', text: 'Does it overshoot the target anywhere?' },
    { match: 'continue', text: 'Merging it would overshoot forever: skip it.' },
    { match: 'for i, v in enumerate(t)', text: 'Check each of its three values.' },
    { match: 'if v == target[i]', text: 'Does it equal the target in this position?' },
    { match: 'good.add(i)', text: 'This position can be matched.' },
    { match: 'return len(good) == 3', text: 'All three positions matched by usable triplets?' },
  ],
} satisfies ProblemConfig;
