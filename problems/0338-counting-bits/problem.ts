import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 338,
  slug: 'counting-bits',
  title: 'Counting Bits',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  driver: 'result = Solution().countBits(n)',
  inputs: [{ name: 'n', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { n: '2' }, expected: '[0,1,1]' },
    { label: 'Example 2', args: { n: '5' }, expected: '[0,1,1,2,1,2]' },
    { label: 'n = 9', args: { n: '9' }, expected: '[0,1,1,2,1,2,2,3,1,2]' },
  ],
  explain: {
    summary: 'For every i from 0 to n, return the number of 1 bits in i, in one O(n) pass.',
    steps: [
      '**Strip the highest bit.** Let `offset` be the largest power of two ≤ i. Then i = offset + (i − offset), and the binary form of i is a 1 followed by the bits of `i - offset`.',
      '**Reuse the smaller answer.** So `dp[i] = 1 + dp[i - offset]`, and `i - offset < i` is already computed. This is DP on bit patterns.',
      '**Track the power of two.** When i reaches `offset * 2`, that is the next power of two: update `offset`.',
    ],
    example: 'i = 7 (`111`): offset 4, so dp[7] = 1 + dp[3] = 1 + 2 = 3. i = 8: offset becomes 8, dp[8] = 1 + dp[0] = 1.',
    time: 'O(n): one O(1) step per number.',
    space: 'O(n) for the output (O(1) besides it).',
    watch: ['`offset` doubles at every power of two; each cell reads one earlier cell.'],
  },
  patterns: ['Bit manipulation', 'DP'],
  hints: [
    'Counting the bits of each number separately is O(n log n). How does i relate to a smaller number?',
    'Remove its highest bit: what remains is smaller and already counted.',
    'dp[i] = 1 + dp[i − offset] where offset is the largest power of two ≤ i. (Or dp[i] = dp[i >> 1] + (i & 1).)',
  ],
  interview: {
    clarify: ['Include 0? (yes)', 'O(n) required? (follow-up)'],
    edgeCases: ['n = 0', 'Powers of two (one bit each)'],
    bruteForce: 'Count the bits of each number: O(n log n).',
    optimize: 'Each count is one more than an already computed count, so O(n). `dp[i >> 1] + (i & 1)` is another O(n) recurrence.',
    followUps: ['Number of 1 Bits (191).'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { sizes: [8, 32, 128, 512, 2048], inputs: { n: (n) => ({ n: String(n) }) } },
  notes: [
    { match: 'dp = [0] * (n + 1)', text: 'dp[i] = number of 1 bits in i; dp[0] = 0.' },
    { match: 'offset = 1', text: 'Largest power of two seen so far.' },
    { match: 'for i in range(1, n + 1)', text: 'Every number from 1 to n.' },
    { match: 'if offset * 2 == i', text: 'Is i the next power of two?' },
    { match: 'offset = i', text: 'It becomes the new highest bit.' },
    { match: 'dp[i] = 1 + dp[i - offset]', text: 'The highest bit plus the bits of what remains.' },
    { match: 'return dp', text: 'Counts for 0..n.' },
  ],
} satisfies ProblemConfig;
