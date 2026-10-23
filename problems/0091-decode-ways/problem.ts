import type { ProblemConfig } from '../../src/core/problem.ts';

const digits = (n: number, rand: () => number) => JSON.stringify(Array.from({ length: n }, () => '1122634'[Math.floor(rand() * 7)]).join(''));

export default {
  id: 91,
  slug: 'decode-ways',
  title: 'Decode Ways',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  driver: 'result = Solution().numDecodings(s)',
  inputs: [{ name: 's', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { s: '"12"' }, expected: '2' },
    { label: 'Example 2', args: { s: '"226"' }, expected: '3' },
    { label: 'Example 3', args: { s: '"06"' }, expected: '0' },
    { label: 'Longer', args: { s: '"11106"' }, expected: '2' },
  ],
  explain: {
    summary: 'Letters are encoded as numbers: A = 1, ..., Z = 26. Given a string of digits, count the ways to split it back into letters. A piece may not start with 0 ("06" is not a letter).',
    steps: [
      '**Decide the first piece.** From position i, the next letter uses one digit (`s[i]`, valid unless it is 0) or two digits (`s[i..i+1]`, valid if it is 10–26). So ways(i) = [one digit ok] · ways(i + 1) + [two digits ok] · ways(i + 2).',
      '**Fill from the right.** `dp[i]` is the number of ways to decode `s[i:]`. The empty suffix has exactly one decoding (`dp[len(s)] = 1`), which makes the formula work at the end.',
      '**A 0 kills the one-digit option**: `dp[i] = 0`, and it can only be used as the second digit of 10 or 20.',
      '**Two-digit check:** a first digit of 1 (10–19) or a 2 followed by 0–6 (20–26).',
    ],
    example: '"226": dp[3] = 1. i = 2 ("6"): 1. i = 1 ("2"): one digit → dp[2] = 1, and "26" is valid → + dp[3] = 1: 2. i = 0 ("2"): dp[1] = 2, "22" valid → + dp[2] = 1: 3.',
    time: 'O(n): one pass from right to left.',
    space: 'O(n) for the dict (only dp[i + 1] and dp[i + 2] are needed, so O(1) is possible).',
    watch: ['Each `dp[i]` is built from the two entries to its right.'],
  },
  patterns: ['DP'],
  hints: [
    'The first letter uses either one digit or two. After that, what is left?',
    'The same problem on a shorter suffix. Which one-digit and two-digit pieces are allowed?',
    'dp[i] = dp[i+1] if s[i] != "0", plus dp[i+2] if s[i:i+2] is between 10 and 26; fill from the right with dp[n] = 1.',
  ],
  interview: {
    clarify: ['Can the string start with 0? (yes, then 0 ways)', 'Does the answer fit in 32 bits? (yes)'],
    edgeCases: ['A leading 0', '"10", "20" (only the two-digit split)', '"30" (0 ways)', '"27" (only one-digit splits)'],
    bruteForce: 'Recursion over both choices at every position: O(2ⁿ).',
    optimize: 'The count for a suffix depends only on the next two suffixes: O(n) with memoization or bottom-up.',
    followUps: ['Decode Ways II (639): with * wildcards.', 'Climbing Stairs (70): the same recurrence without rules.'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ s: digits(n, r) }) } },
  notes: [
    { match: 'dp = {len(s): 1}', text: 'dp[i] = ways to decode s[i:]; the empty suffix decodes one way.' },
    { match: 'for i in range(len(s) - 1, -1, -1)', text: 'Fill in suffixes from the shortest to the longest.' },
    { match: 'if s[i] == "0"', text: 'Does this suffix start with 0?' },
    { match: 'dp[i] = 0', text: 'No letter starts with 0.' },
    { match: 'dp[i] = dp[i + 1]', text: 'Take one digit as a letter; the rest decodes dp[i + 1] ways.' },
    { match: 'if i + 1 < len(s) and', text: 'Do the next two digits form 10–26?' },
    { match: 'dp[i] += dp[i + 2]', text: 'Then also take two digits as a letter.' },
    { match: 'return dp[0]', text: 'Ways to decode the whole string.' },
  ],
} satisfies ProblemConfig;
