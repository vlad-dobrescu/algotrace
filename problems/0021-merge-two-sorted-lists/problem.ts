import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 21,
  slug: 'merge-two-sorted-lists',
  title: 'Merge Two Sorted Lists',
  difficulty: 'Easy',
  category: 'Linked List',
  driver: 'result = Solution().mergeTwoLists(list1, list2)',
  inputs: [{ name: 'list1', kind: 'linkedList' }, { name: 'list2', kind: 'linkedList' }],
  output: 'linkedList',
  examples: [
    { label: 'Example 1', args: { list1: '[1,2,4]', list2: '[1,3,4]' }, expected: '[1,1,2,3,4,4]' },
    { label: 'Example 2', args: { list1: '[]', list2: '[]' }, expected: '[]' },
    { label: 'Example 3', args: { list1: '[]', list2: '[0]' }, expected: '[0]' },
  ],
  explain: {
    summary: 'Splice two sorted linked lists into one sorted list (reusing their nodes) and return its head.',
    steps: [
      '**A dummy head.** `dummy` is a placeholder node before the real head. Appending to `node.next` then works the same for the first node as for every other, with no "is the result empty?" case.',
      '**Take the smaller front.** While both lists have nodes, link the smaller of the two front nodes after `node` and advance that list.',
      '**Advance the tail.** `node = node.next` keeps `node` at the end of the merged list.',
      '**Attach the leftover.** When one list runs out, the other is already sorted and every value in it is ≥ everything merged: link it in one step. `list1 or list2` evaluates to whichever is not `None`.',
    ],
    example: '`1→2→4` and `1→3→4`: take 1 (from list2, since 1 < 1 is false), 1, 2, 3, 4; list1 is empty, attach the remaining `4`. Result `1→1→2→3→4→4`.',
    time: 'O(n + m): each node is linked once (n, m = list lengths).',
    space: 'O(1): only pointers; the nodes are reused.',
    watch: ['`node` is the tail of the merged list; `dummy.next` is its head.'],
  },
  patterns: ['Linked list', 'Dummy node', 'Merge'],
  hints: [
    'Which node comes first in the merged list?',
    'The smaller of the two heads. After taking it, the problem is the same with a shorter list.',
    'Keep a tail pointer, starting from a dummy node; repeatedly link the smaller front node. Attach the rest when one list ends.',
  ],
  interview: {
    clarify: ['Splice the existing nodes or build new ones? (splice)', 'Sorted ascending? (yes)'],
    edgeCases: ['One or both lists empty', 'All of one list before the other', 'Equal values'],
    bruteForce: 'Collect all values, sort, rebuild: O((n + m) log(n + m)).',
    optimize: 'Both lists are sorted, so the next node is always one of the two fronts: one linear pass.',
    followUps: ['Recursive version (O(n + m) stack).', 'Merge k Sorted Lists (23).'],
  },
  complexity: { time: 'O(n + m)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ list1: gen.sorted(n, r, false), list2: gen.sorted(n, r, false) }) } },
  notes: [
    { match: 'dummy = node = ListNode()', text: 'A placeholder before the merged head; `node` is the merged tail.' },
    { match: 'while list1 and list2', text: 'While both lists still have nodes.' },
    { match: 'if list1.val < list2.val', text: 'Which front node is smaller?' },
    { match: 'node.next = list1', text: 'Link list1\'s front node.' },
    { match: 'list1 = list1.next', text: 'Advance list1.' },
    { match: 'node.next = list2', text: 'Link list2\'s front node.' },
    { match: 'list2 = list2.next', text: 'Advance list2.' },
    { match: 'node = node.next', text: 'The tail moves to the node just linked.' },
    { match: 'node.next = list1 or list2', text: 'One list is empty; attach the rest of the other.' },
    { match: 'return dummy.next', text: 'The real head is right after the dummy.' },
  ],
} satisfies ProblemConfig;
