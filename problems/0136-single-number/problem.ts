import type { ProblemConfig } from '../../src/core/problem.ts';

const pairs = (n: number, rand: () => number) => {
  const a: number[] = [];
  for (let i = 0; i < n >> 1; i++) { const v = Math.floor(rand() * 1000); a.push(v, v); }
  a.push(1001);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return JSON.stringify(a);
};

export default {
  id: 136,
  slug: 'single-number',
  title: 'Single Number',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  driver: 'result = Solution().singleNumber(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[2,2,1]' }, expected: '1' },
    { label: 'Example 2', args: { nums: '[4,1,2,1,2]' }, expected: '4' },
    { label: 'Example 3', args: { nums: '[1]' }, expected: '1' },
  ],
  explain: {
    summary: 'Every number in `nums` appears twice except one. Find that one in O(n) time and O(1) extra space.',
    steps: [
      '**XOR (`^`) compares bits:** each result bit is 1 when the two input bits differ. Three facts follow: `x ^ x = 0`, `x ^ 0 = x`, and XOR is commutative and associative, so order does not matter.',
      '**XOR everything together.** Rearranged, every pair cancels to 0, and what is left is `0 ^ single = single`.',
      '`res` starts at 0 because XOR with 0 changes nothing.',
    ],
    example: '`[4,1,2,1,2]`: 4 ^ 1 ^ 2 ^ 1 ^ 2 = 4 ^ (1 ^ 1) ^ (2 ^ 2) = 4 ^ 0 ^ 0 = 4. In bits: 100 → 101 → 111 → 110 → 100.',
    time: 'O(n): one pass.',
    space: 'O(1).',
    watch: ['The bits of `res` flip on and off; paired numbers undo each other.'],
  },
  patterns: ['Bit manipulation', 'XOR'],
  hints: [
    'A hash set solves it with O(n) space. Which operation makes two equal numbers cancel out?',
    'XOR: x ^ x = 0, and x ^ 0 = x.',
    'XOR all the numbers together.',
  ],
  interview: {
    clarify: ['Exactly one single number? (yes)', 'Negative numbers? (yes, XOR still works)'],
    edgeCases: ['One element', 'Negative numbers', 'The single number is 0'],
    bruteForce: 'Count with a dict, or sort and scan pairs: O(n) space or O(n log n) time.',
    optimize: 'XOR cancels pairs in place: O(n) time, O(1) space.',
    followUps: ['Single Number II (137): others appear three times (count bits mod 3).', 'Single Number III (260): two singles (split by a differing bit).', 'Missing Number (268).'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: pairs(n, r) }) } },
  notes: [
    { match: 'res = 0', text: 'XOR of everything so far; 0 changes nothing.' },
    { match: 'for n in nums', text: 'Fold in every number.' },
    { match: 'res = n ^ res', text: 'Equal numbers cancel: x ^ x = 0.' },
    { match: 'return res', text: 'Only the unpaired number is left.' },
  ],
} satisfies ProblemConfig;
