import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 39,
  slug: 'combination-sum',
  title: 'Combination Sum',
  difficulty: 'Medium',
  category: 'Backtracking',
  driver: 'result = Solution().combinationSum(candidates, target)',
  inputs: [
    { name: 'candidates', kind: 'value' },
    { name: 'target', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Small', args: { candidates: '[2,3]', target: '6' }, expected: '[[2,2,2],[3,3]]' },
    { label: 'Example 1', args: { candidates: '[2,3,6,7]', target: '7' }, expected: '[[2,2,3],[7]]' },
    { label: 'Example 2', args: { candidates: '[2,3,5]', target: '8' }, expected: '[[2,2,2,2],[2,3,3],[3,5]]' },
    { label: 'No answer', args: { candidates: '[2]', target: '1' }, expected: '[]' },
  ],
  explain: {
    summary: 'Return every combination of numbers from `candidates` that adds up to `target`. Each number can be used any number of times, and the order inside a combination does not matter.',
    steps: [
      '**One decision at a time.** `bk(i, cur, total)` only looks at `candidates[i]`: either use it once more and stay at `i`, or skip it for good and move to `i + 1`.',
      '**Stop early.** When `total == target`, save a copy of `cur`. When `total > target`, or `i` is past the last candidate, this branch can never give an answer, so return.',
      '**Choose, explore, un-choose.** `cur.append` before the first call and `cur.pop()` after it, so the second call sees `cur` exactly as it was.',
      'Because `i` never moves backwards, `[2,2,3]` is only ever built in that order, so no combination is found twice.',
    ],
    example:
      'For `[2,3,6,7]` and target 7: using 2 three times gives 6, a fourth 2 gives 8 (too big), and 6 + 3 = 9 is too big too. Back at 2 + 2 = 4, adding 3 gives 7: save `[2,2,3]`. Much later, after skipping 2, 3 and 6, using 7 once saves `[7]`.',
    time: 'Exponential: every call makes two calls, and a branch ends after at most n skips plus t/m uses (t = target, m = the smallest candidate), so up to about 2^(n + t/m) calls. Stopping as soon as `total > target` cuts most of them in practice.',
    space: 'O(n + t/m): the recursion depth and `cur`, besides the output.',
    watch: [
      'Each box in the recursion tree is one call: its arguments say which candidate it decides on and the total so far.',
      '`cur` grows on the first branch (use it again) and is popped back before the second (skip it).',
    ],
  },
  patterns: ['Backtracking', 'DFS'],
  hints: [
    'Think of it as yes/no decisions: for the current candidate, use it once more, or move past it for good.',
    'Carry the running total, so a branch can stop as soon as it reaches or passes `target`.',
    'Keep one shared list for the current combination: append before exploring, pop after, and copy it when the total hits `target`.',
    'After using `candidates[i]`, stay at `i` (it may be used again); when skipping it, go to `i + 1`. Never going back is what avoids duplicates like `[3,2,2]`.',
  ],
  interview: {
    clarify: ['Are the candidates distinct? (yes)', 'Are they all positive? (yes: that is what makes stopping at `total > target` safe)', 'Can a number be reused? (yes, any number of times)', 'Does the order of the combinations matter? (no)'],
    edgeCases: ['No combination works (`[2]`, target 1): return `[]`', '`target` is itself a candidate', 'A single candidate that divides `target`'],
    bruteForce: 'Try every sequence of candidates whose sum stays within target and keep those that hit it exactly: exponential, and without a fixed order every combination shows up in many orders that must be deduplicated.',
    optimize: 'Only move the index forward, so each combination is built once, and stop a branch the moment the total passes target. Sorting the candidates first lets a loop-based version break out as soon as one candidate overshoots.',
    followUps: ['Combination Sum II (40): each number at most once, and the input has duplicates.', 'Combination Sum IV (377): count ordered ways instead of listing them, a DP.', 'Subsets (78) and Permutations (46) use the same choose / explore / un-choose shape.'],
  },
  complexity: { time: 'O(2^(n + t/m))', space: 'O(n + t/m)' },
  scale: {
    inputs: {
      'one candidate': (n) => ({ candidates: '[2]', target: String(n) }),
      'four candidates': (n) => ({ candidates: '[2,3,5,7]', target: String(n) }),
    },
    sizes: [4, 8, 12, 16, 20, 24],
    note: 'n here is the target.',
  },
  notes: [
    { match: 'res = []', text: 'Every combination that adds up to `target` goes here.' },
    { match: 'def bk', text: 'Define the helper: `i` is the candidate to decide on, `cur` the combination so far, `total` its sum.' },
    { match: 'if total == target', text: 'Does the combination add up to `target`?' },
    { match: 'res.append(cur.copy())', text: 'Found one: save a copy, because `cur` keeps changing after this.' },
    { match: 'return', exact: true, text: 'Nothing more to try on this branch: back to the caller.' },
    { match: 'if total > target or i >= len(candidates)', text: 'Dead end? Over the target, or no candidates left.' },
    { match: 'cur.append(candidates[i])', text: 'Choice 1: use `candidates[i]` (again).' },
    { match: 'bk(i, cur, total + candidates[i])', text: 'Explore with it, staying at `i`: the same number may be used again.' },
    { match: 'cur.pop()', text: 'Undo the choice, so `cur` is back to what it was.' },
    { match: 'bk(i + 1, cur, total)', text: 'Choice 2: never use `candidates[i]` again, move on to the next one.' },
    { match: 'bk(0, [], 0)', text: 'Start at the first candidate, with nothing chosen and a sum of 0.' },
    { match: 'return res', text: 'Return every combination found.' },
  ],
} satisfies ProblemConfig;
