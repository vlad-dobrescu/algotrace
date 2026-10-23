import type { ProblemConfig } from '../../src/core/problem.ts';

const missing = (n: number, rand: () => number) => {
  const a = Array.from({ length: n + 1 }, (_, i) => i);
  a.splice(Math.floor(rand() * (n + 1)), 1);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return JSON.stringify(a);
};

export default {
  id: 268,
  slug: 'missing-number',
  title: 'Missing Number',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  driver: 'result = Solution().missingNumber(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[3,0,1]' }, expected: '2' },
    { label: 'Example 2', args: { nums: '[0,1]' }, expected: '2' },
    { label: 'Example 3', args: { nums: '[9,6,4,2,3,5,7,0,1]' }, expected: '8' },
  ],
  explain: {
    summary: '`nums` holds n distinct numbers from the range 0..n, so exactly one number of the range is missing. Find it in O(n) time and O(1) space.',
    steps: [
      '**Sum difference.** (0 + 1 + ... + n) − sum(nums) is exactly the missing number, because every other number cancels.',
      '**Compute it in one loop.** Start `res` at n (the one range value with no index), then add each index i and subtract each value `nums[i]`. The indices 0..n−1 plus n cover the whole range.',
      'Adding and subtracting as you go keeps the running total small, which matters in languages with fixed-size integers. XOR-ing indices and values works the same way.',
    ],
    example: '`[3,0,1]`: res = 3; i = 0: + 0 − 3 → 0; i = 1: + 1 − 0 → 1; i = 2: + 2 − 1 → 2. Missing: 2.',
    time: 'O(n): one pass.',
    space: 'O(1).',
    watch: ['`res` ends at (sum of the range) − (sum of nums).'],
  },
  patterns: ['Math', 'Bit manipulation', 'XOR'],
  hints: [
    'What would the numbers add up to if none were missing?',
    'n(n + 1) / 2. The difference from the actual sum is the missing number.',
    'Do it in one loop: res = n, then add i − nums[i] for every index. (XOR of all indices and values also works.)',
  ],
  interview: {
    clarify: ['Values distinct and in 0..n? (yes)', 'Exactly one missing? (yes)'],
    edgeCases: ['0 is missing', 'n is missing', 'One element'],
    bruteForce: 'Sort and find the gap: O(n log n). Or a set of values: O(n) space.',
    optimize: 'The sum (or XOR) of the full range minus that of the array leaves exactly the missing number: O(n), O(1).',
    followUps: ['Find All Numbers Disappeared in an Array (448).', 'First Missing Positive (41).', 'Single Number (136): the XOR view.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: missing(n, r) }) } },
  notes: [
    { match: 'res = len(nums)', text: 'Start with n, the one range value that is not an index.' },
    { match: 'for i in range(len(nums))', text: 'Each index...' },
    { match: 'res += i - nums[i]', text: 'Add the index (a range value) and subtract the actual value.' },
    { match: 'return res', text: 'Everything cancels except the missing number.' },
  ],
} satisfies ProblemConfig;
