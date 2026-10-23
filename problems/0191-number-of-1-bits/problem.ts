import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 191,
  slug: 'number-of-1-bits',
  title: 'Number of 1 Bits',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  driver: 'result = Solution().hammingWeight(n)',
  inputs: [{ name: 'n', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { n: '11' }, expected: '3' },
    { label: 'Example 2', args: { n: '128' }, expected: '1' },
    { label: 'Example 3', args: { n: '2147483645' }, expected: '30' },
  ],
  explain: {
    summary: 'Return the number of 1 bits in the binary form of the positive integer `n` (its *Hamming weight*).',
    steps: [
      '**Read the lowest bit.** `n % 2` is 1 exactly when the last binary digit is 1.',
      '**Shift it away.** `n >> 1` moves every bit one place right, dropping the lowest bit (like integer division by 2).',
      '**Repeat until n is 0**: every 1 bit has passed through the lowest position once.',
    ],
    example: '11 is `1011`: lowest bits 1, 1, 0, 1 as it shifts: 1011 → 101 → 10 → 1 → 0. Count 3.',
    time: 'O(log n): one step per binary digit, at most 32.',
    space: 'O(1).',
    watch: ['`n` loses its lowest bit each step; `res` counts the 1s that fall off.'],
  },
  patterns: ['Bit manipulation'],
  hints: [
    'How do you read the last bit of a number?',
    '`n % 2` or `n & 1`. How do you move on to the next bit?',
    'Shift right by one and repeat until n is 0.',
  ],
  interview: {
    clarify: ['Unsigned 32-bit input? (yes)', 'Called many times? (follow-up: precompute or use the n & (n − 1) trick)'],
    edgeCases: ['n = 1', 'Powers of two', 'All 32 bits set'],
    bruteForce: '`bin(n).count("1")`: fine in Python, but interviews want the bit loop.',
    optimize: '`n &= n - 1` clears the lowest 1 bit, so the loop runs once per 1 bit instead of once per bit.',
    followUps: ['Counting Bits (338): for every number up to n.', 'Hamming Distance (461): popcount of x ^ y.'],
  },
  complexity: { time: 'O(log n)', space: 'O(1)' },
  scale: { sizes: [2, 16, 256, 4096, 65536, 1048576], inputs: { 'all ones': (n) => ({ n: String(n - 1) }) }, note: 'n − 1 has every bit below the top set: log₂ n iterations.' },
  notes: [
    { match: 'res = 0', text: '1 bits counted so far.' },
    { match: 'while n', text: 'While any bit is still set.' },
    { match: 'res += n % 2', text: 'Add the lowest bit (0 or 1).' },
    { match: 'n = n >> 1', text: 'Shift right: drop the lowest bit.' },
    { match: 'return res', text: 'Number of 1 bits.' },
  ],
} satisfies ProblemConfig;
