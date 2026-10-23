import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'binary-search-answer',
  title: 'Binary search on the answer: integer square root',
  category: 'Binary Search',
  order: 2,
  blurb: 'No array at all: search the range of possible answers with a yes/no test.',
  usedBy: [875, 1011, 4],
  driver: 'result = Solution().mySqrt(x)',
  inputs: [{ name: 'x', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'x = 8', args: { x: '8' }, expected: '2' },
    { label: 'x = 49', args: { x: '49' }, expected: '7' },
    { label: 'x = 1000', args: { x: '1000' }, expected: '31' },
  ],
  explain: {
    summary: 'Return ⌊√x⌋, the largest integer whose square is at most x, without using `sqrt`.',
    time: 'O(log x): the range of candidates halves with every test, so about log₂ x tests: 9 for x = 1000, about 31 for x = 2·10⁹.',
    space: 'O(1).',
  },
  lesson: {
    why: 'Some problems ask for the smallest or largest number that satisfies a condition: the integer square root, the slowest eating speed that still finishes in time (875), the smallest ship capacity (1011). There is no array to search, but there is a range of possible answers and a yes/no test. If the test is "yes" up to some point and "no" after it, you can binary search the range: about 30 tests for answers up to 10⁹ instead of trying each one.',
    idea: 'Sometimes "find the best value" is hard but "is this value good enough?" is easy. If being good enough is monotone (once a speed is fast enough, every faster speed is too), then the candidate answers line up as no, no, …, no, yes, yes, …, and you can binary search for the boundary without ever building an array. You ask about 30 yes/no questions for a range of 10⁹ answers.',
    terms: [
      ['Answer space', 'The range of values the answer could take, `lo..hi`. Pick `lo` and `hi` so the answer is surely inside.'],
      ['Feasibility test', 'A function `ok(v)` that says whether value v works (can Koko finish at speed v? does capacity v ship everything in d days?).'],
      ['Monotonic test', 'A yes/no check that flips only once along the range. `mid * mid <= x` is yes for 0, 1, …, ⌊√x⌋ and no after.'],
      ['⌊√x⌋', 'The square root rounded down: the largest integer whose square is at most x. ⌊√8⌋ = 2, because 2² = 4 ≤ 8 < 9 = 3².'],
      ['Round up `mid`', '`(lo + hi + 1) // 2`. Needed with `lo = mid`, or two candidates `lo, lo + 1` would give `mid = lo` forever.'],
    ],
    steps: [
      {
        title: 'Bound the answer',
        text: 'It is somewhere in `[0, x]`. So `lo, hi = 0, x`, both ends included this time: the answer is always in `lo..hi`.',
      },
      {
        title: 'Write the test',
        text: 'For a guess `mid`, ask: is `mid * mid <= x`? Yes means `mid` is not too big; no means it is. Comparing squares avoids `sqrt` and floating point.',
      },
      {
        title: 'Keep the last yes',
        text: 'If `mid` passes, the answer is `mid` or bigger: `lo = mid`. If it fails, the answer is smaller: `hi = mid - 1`.',
      },
      {
        title: 'Round mid up',
        text: 'Because a yes sets `lo = mid`, use `mid = (lo + hi + 1) // 2`. With `lo = 2, hi = 3`, rounding down gives `mid = 2`; a yes leaves `lo = 2` and the loop never ends. Rounding up tests 3.',
      },
      {
        title: 'Stop when lo == hi',
        text: 'One candidate is left, and every step kept the answer inside the range: return `lo`.',
      },
    ],
    trace: {
      caption: '`x = 8`: the candidates shrink from 0..8 to just 2.',
      head: ['Range `[lo, hi]`', 'mid', '`mid * mid`', 'Decision'],
      rows: [
        ['[0, 8]', '4', '16', '16 > 8: `hi = 3`'],
        ['[0, 3]', '2', '4', '4 ≤ 8: `lo = 2`'],
        ['[2, 3]', '3', '9', '9 > 8: `hi = 2`'],
        ['[2, 2]', '', '', 'one candidate: return 2'],
      ],
      note: 'For `x = 1000` it takes 9 tests to reach 31 (31² = 961 ≤ 1000 < 1024 = 32²).',
    },
    template: {
      note: 'Two mirror versions. *Minimize* (smallest v that works) is the usual one: 875, 1011, 410. *Maximize* (largest v that works) is this lesson\'s square root.',
      code: `# Smallest v in [lo, hi] with ok(v) True   (ok: False...False True...True)
while lo < hi:
    mid = (lo + hi) // 2
    if ok(mid):
        hi = mid          # mid works; maybe something smaller does too
    else:
        lo = mid + 1
return lo

# Largest v in [lo, hi] with ok(v) True    (ok: True...True False...False)
while lo < hi:
    mid = (lo + hi + 1) // 2      # round up, or lo = mid can loop forever
    if ok(mid):
        lo = mid
    else:
        hi = mid - 1
return lo

# Typical ok for 875 Koko: can she eat every pile at speed k within h hours?
def ok(k):
    return sum((p + k - 1) // k for p in piles) <= h    # ceil(p / k) hours per pile`,
    },
    variants: [
      ['Minimum speed (875 Koko Eating Bananas)', 'Range 1..max(piles); `ok(k)` = total hours `sum(ceil(p / k))` ≤ h. O(n log max).'],
      ['Minimum capacity (1011 Ship Packages)', 'Range max(weights)..sum(weights); `ok(c)` = a greedy pass filling days in order needs ≤ d days.'],
      ['Minimize the largest part (410 Split Array Largest Sum)', 'Same as 1011: the feasibility test is a greedy split.'],
      ['Real-valued answers', 'Loop a fixed number of times (say 100) with `lo, hi = mid` on floats instead of `lo < hi`.'],
      ['Median of two sorted arrays (4)', 'Binary search the cut position in the shorter array: the "answer" is how many items it contributes to the left half.'],
    ],
    spot: [
      '"Minimum speed / capacity / time such that it can be done", "maximize the smallest…".',
      'Checking one candidate answer is easy (often a greedy pass), but finding it directly is not.',
      'Answers up to 10⁹ or more, where trying each one is impossible.',
    ],
    pitfalls: [
      'Rounding `mid` down while using `lo = mid`: an endless loop once two candidates are left.',
      'A test that is not monotonic: if yes and no alternate, binary search silently returns a wrong answer.',
      'Bounds that miss the answer: Koko\'s speed must start at 1 (not 0, a division by zero) and go up to `max(piles)`.',
      'Overflow in other languages: `mid * mid` can exceed 32 bits in C++ or Java (Python integers do not overflow).',
      'Using float division for "hours needed": `ceil(p / k)` with floats can round wrong for big numbers; use `(p + k - 1) // k`.',
    ],
    edgeCases: [
      'x = 0 or x = 1: the range is a single value already (`lo == hi`).',
      'The answer at either end of the range: the smallest or largest candidate. Test both by hand.',
      'Huge inputs (x = 2³¹ − 1): about 31 iterations, no issue in Python.',
      'A test that is true everywhere or false everywhere: decide what to return (often the problem guarantees an answer).',
    ],
    followUps: [
      ['What is the complexity?', 'O(log R) tests, where R = hi − lo is the size of the answer range, times the cost of one test. Koko: O(n · log max(piles)).'],
      ['How do you know binary search applies?', 'Show monotonicity: if speed k finishes in time, any speed above k does too. Say this out loud in the interview.'],
      ['Could you compute √x with Newton\'s method?', 'Yes: `r = (r + x // r) // 2` from `r = x` converges in O(log log x) steps. Binary search is the expected answer; Newton is a nice extra.'],
    ],
    takeaway: 'No array needed: binary search the range of answers with a yes/no test that flips once. Keep the last yes with `lo = mid`, and round `mid` up.',
  },
  complexity: { time: 'O(log n)', space: 'O(1)' },
  scale: { sizes: [16, 256, 4096, 65536, 1048576, 16777216], inputs: { x: (n) => ({ x: String(n) }) }, note: 'n is the value x.' },
  notes: [
    { match: 'lo, hi = 0, x', text: 'The answer is somewhere in [0, x].' },
    { match: 'while lo < hi', text: 'More than one candidate left?' },
    { match: 'mid = (lo + hi + 1) // 2', text: 'Middle, rounded up (so `lo = mid` always makes progress).' },
    { match: 'if mid * mid <= x', text: 'Test: is `mid` small enough?' },
    { match: 'lo = mid', text: 'Yes: the answer is `mid` or bigger.' },
    { match: 'hi = mid - 1', text: 'No: the answer is smaller than `mid`.' },
    { match: 'return lo', text: 'The last value that passed the test.' },
  ],
} satisfies AlgorithmConfig;
