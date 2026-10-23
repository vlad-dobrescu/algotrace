import type { ProblemConfig } from '../../src/core/problem.ts';

const digits = (n: number, rand: () => number) => JSON.stringify(Array.from({ length: n }, (_, i) => (i === n - 1 ? 1 + Math.floor(rand() * 9) : Math.floor(rand() * 10))));

export default {
  id: 2,
  slug: 'add-two-numbers',
  title: 'Add Two Numbers',
  difficulty: 'Medium',
  category: 'Linked List',
  driver: 'result = Solution().addTwoNumbers(l1, l2)',
  inputs: [{ name: 'l1', kind: 'linkedList' }, { name: 'l2', kind: 'linkedList' }],
  output: 'linkedList',
  examples: [
    { label: 'Example 1', args: { l1: '[2,4,3]', l2: '[5,6,4]' }, expected: '[7,0,8]' },
    { label: 'Example 2', args: { l1: '[0]', l2: '[0]' }, expected: '[0]' },
    { label: 'Example 3', args: { l1: '[9,9,9,9,9,9,9]', l2: '[9,9,9,9]' }, expected: '[8,9,9,9,0,0,0,1]' },
  ],
  explain: {
    summary: 'Two non-negative numbers are stored as linked lists of digits, least significant digit first (342 is `2→4→3`). Return their sum as a list in the same format.',
    steps: [
      '**The digits are already in the order you add them**: ones first, like column addition on paper.',
      '**Add column by column.** Digit sum = `v1 + v2 + carry`. The new digit is `val % 10`, and the carry into the next column is `val // 10` (0 or 1).',
      '**A shorter list counts as zeros.** `l1.val if l1 else 0` is Python\'s conditional expression.',
      '**Keep going while there is a carry**, even after both lists end: 5 + 5 needs a new final digit 1.',
      'A dummy head lets every new digit be appended the same way.',
    ],
    example: '342 + 465: 2 + 5 = 7; 4 + 6 = 10 → digit 0, carry 1; 3 + 4 + 1 = 8. Result `7→0→8` (807).',
    time: 'O(max(m, n)): one step per digit of the longer number.',
    space: 'O(max(m, n)) for the result list (O(1) besides it).',
    watch: ['`carry` is 0 or 1 and moves into the next column.'],
  },
  patterns: ['Linked list', 'Dummy node', 'Math'],
  hints: [
    'How do you add two numbers on paper?',
    'Column by column from the right, carrying a 1. Which digit comes first in these lists?',
    'The ones digit, so walk both lists together, add with a carry, and append `sum % 10`. Do not forget a final carry.',
  ],
  interview: {
    clarify: ['Leading zeros? (none, except the number 0)', 'Can the lists differ in length? (yes)'],
    edgeCases: ['Different lengths', 'A carry past the last digit (`[5] + [5]`)', 'Both zero'],
    bruteForce: 'Convert both lists to integers, add, convert back. Works in Python (big ints) but overflows in most languages.',
    optimize: 'Digit-by-digit addition with a carry needs no big numbers and is a single pass.',
    followUps: ['Add Two Numbers II (445): most significant digit first (use stacks or reverse).'],
  },
  complexity: { time: 'O(max(m, n))', space: 'O(max(m, n))' },
  scale: { inputs: { random: (n, r) => ({ l1: digits(n, r), l2: digits(n, r) }) } },
  notes: [
    { match: 'dummy = ListNode()', text: 'A placeholder before the result\'s first digit.' },
    { match: 'cur = dummy', text: '`cur` is the last digit written.' },
    { match: 'carry = 0', text: 'Carry into the next column.' },
    { match: 'while l1 or l2 or carry', text: 'While there are digits or a carry left.' },
    { match: 'v1 = l1.val if l1 else 0', text: 'This column\'s digit from l1 (0 once l1 has ended).' },
    { match: 'v2 = l2.val if l2 else 0', text: 'This column\'s digit from l2.' },
    { match: 'val = v1 + v2 + carry', text: 'Column sum, 0 to 19.' },
    { match: 'carry = val // 10', text: 'The tens part carries into the next column.' },
    { match: 'val = val % 10', text: 'The ones part is this column\'s digit.' },
    { match: 'cur.next = ListNode(val)', text: 'Append the digit.' },
    { match: 'cur = cur.next', text: 'Move to the new last digit.' },
    { match: 'l1 = l1.next if l1 else None', text: 'Next column of l1.' },
    { match: 'l2 = l2.next if l2 else None', text: 'Next column of l2.' },
    { match: 'return dummy.next', text: 'The first real digit.' },
  ],
} satisfies ProblemConfig;
