import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 371,
  slug: 'sum-of-two-integers',
  title: 'Sum of Two Integers',
  difficulty: 'Medium',
  category: 'Bit Manipulation',
  driver: 'result = Solution().getSum(a, b)',
  inputs: [{ name: 'a', kind: 'value' }, { name: 'b', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { a: '1', b: '2' }, expected: '3' },
    { label: 'Example 2', args: { a: '2', b: '3' }, expected: '5' },
    { label: 'Negative', args: { a: '-2', b: '3' }, expected: '1' },
  ],
  explain: {
    summary: 'Return a + b without using the `+` or `-` operators.',
    steps: [
      '**Binary addition in two parts.** Adding bit by bit, each position produces a sum bit and maybe a carry. `a ^ b` is the sum ignoring carries (1 + 1 gives 0). `(a & b) << 1` is the carries: a 1 wherever both bits are 1, moved one position left.',
      '**Repeat until no carry is left.** Add the carries to the partial sum the same way. Each round the carries move left, so after at most 32 rounds they are gone.',
      '**Python integers have no fixed width**, so negative numbers would carry forever. `& mask` keeps everything to 32 bits, like a C int, using *two\'s complement* (the bit pattern of −x is that of 2³² − x).',
      '**Convert back.** If the 32-bit result is above `max_int`, its top bit is set, so it is negative: `~(a ^ mask)` turns the 32-bit pattern into the matching negative Python int.',
    ],
    example: '2 + 3: `010 ^ 011 = 001`, carry `(010 & 011) << 1 = 100`. Then `001 ^ 100 = 101`, carry 0. Result 5.',
    time: 'O(1): at most 32 rounds.',
    space: 'O(1).',
    watch: ['`b` holds the carries; it shifts left each round until it is 0.'],
  },
  patterns: ['Bit manipulation'],
  hints: [
    'Add two single bits: what is the sum bit and what is the carry, in terms of bit operations?',
    'Sum bit = a XOR b, carry = a AND b, shifted left by one.',
    'Repeat with (sum, carry) until the carry is 0. In Python, mask to 32 bits to handle negatives.',
  ],
  interview: {
    clarify: ['32-bit integers? (yes)', 'Negative numbers? (yes)'],
    edgeCases: ['One operand 0', 'Negative plus positive', 'Both negative'],
    bruteForce: '`sum([a, b])` sidesteps the rule; increment in a loop is O(|b|).',
    optimize: 'XOR and AND simulate the adder circuit: O(1) for fixed width. In Java or C++ no mask is needed.',
    followUps: ['Subtraction: a + (~b + 1).', 'Multiply without `*` (shift and add).'],
  },
  complexity: { time: 'O(1)', space: 'O(1)' },
  notes: [
    { match: 'mask = 0xFFFFFFFF', text: 'Thirty-two 1 bits: keeps results to 32 bits.' },
    { match: 'max_int = 0x7FFFFFFF', text: 'The largest positive 32-bit integer.' },
    { match: 'while b != 0', text: 'While there are carries to add.' },
    { match: 'carry = ((a & b) << 1) & mask', text: 'Where both bits are 1, a carry goes one position left.' },
    { match: 'a = (a ^ b) & mask', text: 'Sum of the bits, ignoring carries.' },
    { match: 'b = carry', text: 'Next, add the carries.' },
    { match: 'return a if a <= max_int else ~(a ^ mask)', text: 'Read the 32-bit result back as a signed Python int.' },
  ],
} satisfies ProblemConfig;
