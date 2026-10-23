import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 206,
  slug: 'reverse-linked-list',
  title: 'Reverse Linked List',
  difficulty: 'Easy',
  category: 'Linked List',
  driver: 'result = Solution().reverseList(head)',
  inputs: [{ name: 'head', kind: 'linkedList' }],
  output: 'linkedList',
  examples: [
    { label: 'Example 1', args: { head: '[1,2,3,4,5]' }, expected: '[5,4,3,2,1]' },
    { label: 'Example 2', args: { head: '[1,2]' }, expected: '[2,1]' },
    { label: 'Example 3', args: { head: '[]' }, expected: '[]' },
  ],
  explain: {
    summary: 'Reverse a singly linked list (each node points only to the next one) and return the new head.',
    steps: [
      '**Flip one arrow at a time.** Walk the list with `curr`; `prev` is the node before it, whose arrow has already been flipped. Everything up to `prev` is the reversed part.',
      '**Save the rest first.** `curr.next = prev` would lose the way forward, so store `temp = curr.next` before flipping.',
      '**Flip and advance.** Point `curr` back at `prev`, then move both one step: `prev = curr`, `curr = temp`.',
      '**When `curr` is `None`**, every arrow is flipped and `prev` is the old tail, the new head.',
    ],
    example: '`1→2→3`: flip 1 (1→None), prev = 1; flip 2 (2→1), prev = 2; flip 3 (3→2), prev = 3. Result `3→2→1`.',
    time: 'O(n): each node is visited once (n = number of nodes).',
    space: 'O(1): three pointers (the recursive version uses O(n) stack).',
    watch: ['The list splits into a reversed part ending at `prev` and an untouched part starting at `curr`.'],
  },
  patterns: ['Linked list', 'Pointer manipulation'],
  hints: [
    'To reverse, each node\'s `next` must point to the node before it. What do you need to remember while walking?',
    'The previous node, and the next node (before you overwrite `next`).',
    'Keep `prev` and `curr`; save `curr.next`, set `curr.next = prev`, then step both forward.',
  ],
  interview: {
    clarify: ['Return the new head? (yes)', 'Can the list be empty? (yes)'],
    edgeCases: ['Empty list', 'One node', 'Two nodes'],
    bruteForce: 'Copy the values into an array and rebuild the list backwards: O(n) time, O(n) space.',
    optimize: 'Re-point the arrows in place with three pointers: O(n) time, O(1) space.',
    followUps: ['Recursive version: reverse the rest, then `head.next.next = head`.', 'Reverse Linked List II (92): only between positions left and right.', 'Reverse Nodes in k-Group (25).'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { list: (n, r) => ({ head: gen.ints(n, r) }) } },
  notes: [
    { match: 'prev, curr = None, head', text: 'Nothing reversed yet; start at the head.' },
    { match: 'while curr', text: 'Until every node has been flipped.' },
    { match: 'temp = curr.next', text: 'Remember the rest of the list before cutting the link.' },
    { match: 'curr.next = prev', text: 'Flip the arrow: curr now points back to prev.' },
    { match: 'prev = curr', text: 'curr joins the reversed part.' },
    { match: 'curr = temp', text: 'Move on to the rest of the list.' },
    { match: 'return prev', text: 'The old tail is the new head.' },
  ],
} satisfies ProblemConfig;
