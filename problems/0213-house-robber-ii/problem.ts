import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 213,
  slug: 'house-robber-ii',
  title: 'House Robber II',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  driver: 'result = Solution().rob(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[2,3,2]' }, expected: '3' },
    { label: 'Example 2', args: { nums: '[1,2,3,1]' }, expected: '4' },
    { label: 'Example 3', args: { nums: '[1,2,3]' }, expected: '3' },
  ],
  explain: {
    summary: 'House Robber, but the houses stand in a circle: the first and the last house are neighbours. Return the most money you can rob without robbing two adjacent houses.',
    steps: [
      '**The circle adds one rule:** you cannot rob both the first and the last house.',
      '**Split into two straight streets.** Either the first house is excluded (rob among `nums[1:]`) or the last one is (rob among `nums[:-1]`). Every valid plan fits at least one case, and neither case can break the circle rule.',
      '**Solve each with House Robber (198)**: `helper` is that linear algorithm.',
      '**`nums[0]` handles one house**: then both slices are empty and return 0. Slicing (`nums[1:]`, `nums[:-1]`) makes copies.',
    ],
    example: '`[2,3,2]`: without the first house, `[3,2]` gives 3; without the last, `[2,3]` gives 3. Answer 3 (robbing 2 and 2 is forbidden because they are adjacent in the circle).',
    time: 'O(n): two linear passes.',
    space: 'O(n) for the two slices (O(1) with index ranges instead).',
    watch: ['Each helper call solves one straight street.'],
  },
  patterns: ['DP', 'Take or skip', 'Circular array'],
  hints: [
    'How does the circle change House Robber (198)?',
    'The first and last houses cannot both be robbed. So at least one of them is skipped.',
    'Run the linear solution twice: without the first house and without the last; take the max.',
  ],
  interview: {
    clarify: ['At least one house? (yes)', 'Non-negative amounts? (yes)'],
    edgeCases: ['One house', 'Two houses', 'The best plan uses neither end'],
    bruteForce: 'Try all subsets respecting the circle: O(2ⁿ).',
    optimize: 'Breaking the circle into two straight cases reduces it to two O(n) House Robber passes.',
    followUps: ['House Robber III (337): a tree.'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, 0, 100) }) } },
  notes: [
    { match: 'return max(nums[0]', text: 'One house alone, or the best street without the first, or without the last house.' },
    { match: 'rob1, rob2 = 0, 0', text: 'Best up to two houses back, and up to the previous one.' },
    { match: 'for n in nums', text: 'Each house of this straight street.' },
    { match: 'newRob = max(rob1 + n, rob2)', text: 'Rob it (plus the best two back) or skip it.' },
    { match: 'rob1 = rob2', text: 'Shift the window...' },
    { match: 'rob2 = newRob', text: '...by one house.' },
    { match: 'return rob2', text: 'Best for this street.' },
  ],
} satisfies ProblemConfig;
