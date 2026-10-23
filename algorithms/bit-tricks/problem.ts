import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'bit-tricks',
  title: 'Bit tricks: isolate and clear the lowest set bit',
  category: 'Bit Manipulation',
  order: 1,
  blurb: '`n & -n`, `n & (n - 1)` and XOR: the moves behind most bit problems.',
  usedBy: [191, 338, 136, 268, 371, 190],
  driver: 'result = Solution().popcount(n)',
  inputs: [{ name: 'n', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'n = 44', args: { n: '44' }, expected: '3' },
    { label: 'n = 255', args: { n: '255' }, expected: '8' },
  ],
  explain: {
    summary: 'Count the 1 bits of n by removing them one at a time.',
    time: 'O(number of 1 bits), at most O(log n): 3 iterations for 44, 8 for 255.',
    space: 'O(1).',
  },
  lesson: {
    why: 'Counting the 1 bits of n the obvious way checks every bit (`n & 1`, then shift), about log₂ n times: 32 for a 32-bit number, whatever the bits are. The trick `n & -n` jumps straight to the lowest 1 bit, so removing one bit per step takes exactly as many steps as there are 1 bits. The same few moves (`n & -n`, `n & (n − 1)`, XOR) are behind most bit-manipulation problems.',
    idea: 'In binary, subtracting 1 flips the lowest 1 bit to 0 and every 0 below it to 1: 44 = `101100` becomes 43 = `101011`. Everything above that bit is unchanged. So `n & (n - 1)` erases exactly the lowest 1, and `n & -n` keeps exactly it. These two facts, plus "XOR of a number with itself is 0", solve most bit problems.',
    terms: [
      ['Bit k', 'The binary digit worth 2ᵏ. 44 = 32 + 8 + 4 = `101100`: bits 5, 3 and 2 are set.'],
      ['`&`, `|`, `^`', 'Bit by bit: AND (1 if both are 1), OR (1 if either is), XOR (1 if exactly one is).'],
      ['`<<`, `>>`, `~`', 'Shift left (× 2ᵏ), shift right (÷ 2ᵏ, rounding down), and flip every bit (`~n == -n - 1` in Python).'],
      ['Two\'s complement', 'How negative numbers are stored: `-n` = flip every bit of n, then add 1.'],
      ['Mask', 'A number used to select bits: `1 << k` selects bit k; `0xFFFFFFFF` selects the low 32 bits.'],
      ['Popcount', 'The number of 1 bits. Python: `bin(n).count("1")` or `n.bit_count()` (3.10+).'],
    ],
    steps: [
      {
        title: 'See why `n & -n` isolates the lowest 1',
        text: 'Flipping n turns its lowest 1 into a 0 and the 0s below it into 1s. Adding 1 carries through those 1s and stops exactly there, making it 1 again. Above that position `-n` holds the flipped bits of n, so `&` gives 0; below it both are 0. Only the lowest set bit survives.',
      },
      {
        title: 'Clear it with XOR',
        text: '`n ^= low`: XOR with a number that has a single 1 flips just that bit, here from 1 to 0.',
      },
      {
        title: 'Count until nothing is left',
        text: 'Each iteration removes exactly one 1 bit, so the loop runs once per set bit and stops when `n == 0`.',
      },
      {
        title: 'Know the neighbouring tricks',
        text: '`n & (n - 1)` also clears the lowest 1 bit, in one line. `n & (n - 1) == 0` tests for a power of two. `x ^ x == 0` and `x ^ 0 == x`, so XOR-ing all the numbers cancels every pair and leaves the one without a partner (136 Single Number, 268 Missing Number).',
      },
    ],
    trace: {
      caption: '`n = 44`. `-n` is shown in its low 8 bits.',
      head: ['`n`', '`-n`', '`low = n & -n`', '`n` after `n ^= low`', 'count'],
      rows: [
        ['`101100` (44)', '`11010100`', '`000100` (4)', '`101000` (40)', '1'],
        ['`101000` (40)', '`11011000`', '`001000` (8)', '`100000` (32)', '2'],
        ['`100000` (32)', '`11100000`', '`100000` (32)', '`0`', '3'],
      ],
      note: '3 iterations for 3 one bits. Checking bit by bit would take 6 for 44, and 32 for a 32-bit number.',
    },
    template: {
      note: 'The moves to know by heart.',
      code: `(n >> k) & 1          # read bit k
n | (1 << k)          # set bit k
n & ~(1 << k)         # clear bit k
n ^ (1 << k)          # flip bit k
n & (n - 1)           # drop the lowest 1 bit;  == 0 means n is a power of two (n > 0)
n & -n                # keep only the lowest 1 bit
a ^ a == 0, a ^ 0 == a   # XOR cancels pairs: XOR of all items leaves the single one

def popcount(n):                 # 191: one step per 1 bit
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count

bits = [0] * (n + 1)             # 338: bits[i] = bits[i >> 1] + (i & 1)
for i in range(1, n + 1):
    bits[i] = bits[i >> 1] + (i & 1)

for mask in range(1 << m):       # every subset of m items
    subset = [i for i in range(m) if mask >> i & 1]`,
    },
    variants: [
      ['Number of 1 Bits (191), Counting Bits (338)', 'Drop the lowest bit until 0; or reuse `bits[i >> 1]` for every i in O(n).'],
      ['Single Number (136)', 'XOR everything: pairs cancel, the single number remains. O(n), O(1).'],
      ['Missing Number (268)', 'XOR all indexes 0..n and all values; or `n(n + 1)/2 - sum(nums)`.'],
      ['Reverse Bits (190)', 'Take the low bit 32 times: `res = (res << 1) | (n & 1)`, `n >>= 1`.'],
      ['Sum of Two Integers (371)', 'XOR adds without carries, `(a & b) << 1` is the carry; repeat. In Python mask to 32 bits and convert back to negative at the end.'],
      ['Bitmask subsets / DP', 'Bit i of a mask = item i chosen. `dp[mask]` over subsets of up to about 20 items (2²⁰ ≈ 10⁶ states).'],
    ],
    spot: [
      '"Number of 1 bits", "power of two", "single number", "missing number".',
      '"Without using + or −" (371): XOR adds without the carry; `&` and `<<` make the carry.',
      'Subsets of up to about 20 items as bitmasks: bit i says whether item i is in.',
    ],
    pitfalls: [
      'Python integers are unbounded: `-n` has infinitely many leading 1 bits, and `~n` is `-n - 1`. Mask with `& 0xFFFFFFFF` when the problem means 32-bit.',
      'Operator precedence: `n & 1 == 0` means `n & (1 == 0)`. Write `(n & 1) == 0`.',
      'Shifting a negative number right in Python never reaches 0, so a `while n:` shift loop never ends.',
      'Treating `n & (n - 1) == 0` as a power-of-two test without checking `n > 0`: 0 passes it.',
    ],
    edgeCases: [
      'n = 0: zero 1 bits; the loop does not run.',
      'Negative inputs in 32-bit problems: convert with `n & 0xFFFFFFFF`, and back with `n - (1 << 32)` if bit 31 is set.',
      'The largest value, 2³¹ − 1: 31 ones.',
    ],
    followUps: [
      ['Complexity of popcount?', 'O(number of 1 bits) with `n & (n - 1)`, at most O(log n) = 32 steps for 32-bit numbers. O(1) space.'],
      ['How would you do it for many queries?', 'A lookup table of popcounts for all 8- or 16-bit values, then add 4 or 2 table lookups per number.'],
      ['Why does `n & -n` work?', '`-n` is `~n + 1`: flipping makes the low zeros into ones, and the +1 carries through them back to the lowest set bit. Only that bit is 1 in both n and -n.'],
    ],
    takeaway: '`n & -n` keeps only the lowest 1 bit and `n & (n - 1)` removes it. Loop on that and you touch only the bits that are set.',
  },
  complexity: { time: 'O(log n)', space: 'O(1)' },
  notes: [
    { match: 'count = 0', text: 'Set bits removed so far.' },
    { match: 'while n:', text: 'Any 1 bits left?' },
    { match: 'low = n & -n', text: 'Keep only the lowest 1 bit.' },
    { match: 'n ^= low', text: 'Clear that bit.' },
    { match: 'count += 1', text: 'One more bit counted.' },
    { match: 'return count', text: 'Number of 1 bits.' },
  ],
} satisfies AlgorithmConfig;
