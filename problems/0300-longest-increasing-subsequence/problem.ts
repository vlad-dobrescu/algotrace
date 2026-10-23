import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 300,
  slug: 'longest-increasing-subsequence',
  title: 'Longest Increasing Subsequence',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  driver: 'result = Solution().lengthOfLIS(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[10,9,2,5,3,7,101,18]' }, expected: '4' },
    { label: 'Example 2', args: { nums: '[0,1,0,3,2,3]' }, expected: '4' },
    { label: 'Example 3', args: { nums: '[7,7,7,7,7,7,7]' }, expected: '1' },
  ],
  explain: {
    summary: 'Return the length of the longest strictly increasing *subsequence* of `nums`: elements kept in order, but not necessarily adjacent.',
    steps: [
      '**`LIS[i]` is the longest increasing subsequence that starts at i.** It is at least 1 (just `nums[i]`).',
      '**Choose what comes next.** After `nums[i]`, the subsequence can continue with any later `nums[j]` that is bigger, and then follow the best subsequence from j. So LIS[i] = 1 + max(LIS[j]) over j > i with nums[j] > nums[i].',
      '**Fill from the right**, so every `LIS[j]` with j > i is final when i needs it.',
      'The answer is the best starting point: `max(LIS)`.',
    ],
    example: '`[0,1,0,3,2,3]`: from the right, LIS = [4,3,3,1,2,1]. The last 3 alone is 1; the 2 can be followed by it (2); the 3 at index 3 has nothing bigger after it (1); the 0 at index 2 continues with 2 → 3 (3). Index 0 is best: 0, 1, 2, 3 (length 4).',
    time: 'O(n²): every pair i < j is compared once.',
    space: 'O(n) for the table.',
    watch: ['`LIS[i]` grows each time a bigger element to its right offers a longer chain.'],
  },
  patterns: ['DP', 'Subsequence'],
  hints: [
    'Trying all 2ⁿ subsequences is too slow. If a subsequence starts at i, what can come next?',
    'Any later element that is bigger. Then the best continuation is the best subsequence starting there.',
    'LIS[i] = 1 + max(LIS[j]) for j > i with nums[j] > nums[i]; fill from the right and return the max.',
  ],
  interview: {
    clarify: ['Strictly increasing? (yes, equal values do not count)', 'Return the length only? (yes)'],
    edgeCases: ['All equal', 'Strictly decreasing (1)', 'Already sorted (n)'],
    bruteForce: 'Enumerate all subsequences: O(2ⁿ·n).',
    optimize: 'The DP over starting positions is O(n²). The patience-sorting method keeps, for each length, the smallest possible tail and binary searches it: O(n log n).',
    followUps: ['O(n log n) with `bisect_left` on a tails array.', 'Russian Doll Envelopes (354).', 'Number of LIS (673).'],
  },
  complexity: { time: 'O(n²)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, 0, 1000) }) } },
  notes: [
    { match: 'LIS = [1] * len(nums)', text: 'LIS[i]: longest increasing subsequence starting at i (at least the element itself).' },
    { match: 'for i in range(len(nums) - 1, -1, -1)', text: 'From the last element to the first.' },
    { match: 'for j in range(i + 1, len(nums))', text: 'Every possible next element after i.' },
    { match: 'if nums[i] < nums[j]', text: 'Can nums[j] follow nums[i] (strictly bigger)?' },
    { match: 'LIS[i] = max(LIS[i], 1 + LIS[j])', text: 'Then nums[i] followed by the best chain from j is a candidate.' },
    { match: 'return max(LIS)', text: 'The best starting point gives the answer.' },
  ],
} satisfies ProblemConfig;
