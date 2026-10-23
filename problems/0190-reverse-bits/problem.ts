import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 190,
  slug: 'reverse-bits',
  title: 'Reverse Bits',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  driver: 'result = Solution().reverseBits(n)',
  inputs: [{ name: 'n', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { n: '43261596' }, expected: '964176192' },
    { label: 'Example 2', args: { n: '2147483644' }, expected: '1073741822' },
  ],
  explain: {
    summary: 'Reverse the order of the 32 bits of an unsigned integer: bit 0 becomes bit 31, bit 1 becomes bit 30, and so on.',
    steps: [
      '**Read bit i.** `(n >> i) & 1` shifts bit i down to position 0 and masks everything else away (`& 1` keeps only the lowest bit).',
      '**Write it at the mirrored position.** `bit << (31 - i)` moves it to position 31 − i.',
      '**Combine with OR.** `res | ...` sets that bit in the result; the other bits of `res` are untouched.',
      'All 32 positions are processed, including leading zeros: they become trailing zeros.',
    ],
    example: 'If n ends in ...1100 (bits 0 and 1 are 0, bits 2 and 3 are 1), then bits 31 and 30 of the result are 0, and bits 29 and 28 are 1.',
    time: 'O(1): always 32 iterations.',
    space: 'O(1).',
    watch: ['`bit` is read from the right end of n and written at the left end of res.'],
  },
  patterns: ['Bit manipulation'],
  hints: [
    'How do you read the i-th bit of n?',
    'Shift right by i and AND with 1. Where should that bit go in the answer?',
    'Position 31 − i: shift it left by 31 − i and OR it into the result.',
  ],
  interview: {
    clarify: ['Exactly 32 bits, unsigned? (yes)', 'Called many times? (follow-up: cache reversed bytes)'],
    edgeCases: ['n = 0', 'All ones', 'Only the highest bit set'],
    bruteForce: '`int(bin(n)[2:].zfill(32)[::-1], 2)`: string work, fine in Python.',
    optimize: 'The loop is already O(1). For many calls, reverse 8 bits at a time with a 256-entry table, or swap halves with masks (16, 8, 4, 2, 1).',
    followUps: ['Number of 1 Bits (191).', 'Reverse Integer (7).'],
  },
  complexity: { time: 'O(1)', space: 'O(1)' },
  notes: [
    { match: 'res = 0', text: 'The reversed number, built bit by bit.' },
    { match: 'for i in range(32)', text: 'Every bit position of a 32-bit integer.' },
    { match: 'bit = (n >> i) & 1', text: 'Bit i of n (shift it down, keep only it).' },
    { match: 'res = res | (bit << (31 - i))', text: 'Place it at the mirrored position 31 − i.' },
    { match: 'return res', text: 'All 32 bits reversed.' },
  ],
} satisfies ProblemConfig;
