import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'linked-list-dummy',
  title: 'Linked list: dummy head and prev/cur pointers',
  category: 'Linked List',
  order: 1,
  blurb: 'Delete nodes by re-pointing `prev.next`; a dummy node removes the head special case.',
  usedBy: [21, 19, 2, 23, 25],
  driver: 'result = Solution().removeElements(head, val)',
  inputs: [
    { name: 'head', kind: 'linkedList' },
    { name: 'val', kind: 'value' },
  ],
  output: 'linkedList',
  examples: [
    { label: 'Middle', args: { head: '[1,2,6,3,6]', val: '6' }, expected: '[1,2,3]' },
    { label: 'Head', args: { head: '[7,7,1]', val: '7' }, expected: '[1]' },
    { label: 'Nothing', args: { head: '[1,2]', val: '5' }, expected: '[1,2]' },
  ],
  explain: {
    summary: 'Remove every node whose value equals `val`, and return the new head.',
    time: 'O(n): every node is checked once, with O(1) pointer work each.',
    space: 'O(1): one dummy node and two pointers, whatever the length.',
  },
  lesson: {
    why: 'A linked list has no indexes: each node only knows the next one. To delete a node you change the `next` of the node *before* it, and the head has no node before it. Without care that means separate code for "the head is removed", and again for "the head is removed several times in a row". A **dummy** node in front of the head gives every real node a predecessor, so one loop handles every case.',
    idea: 'In a linked list you never delete a node directly; you make its predecessor skip over it. That works for every node except the head, which has no predecessor. So give it one: a fake node in front of the list. Now every real node, the head included, has a node before it, and one rule handles every case. When you are done, the real list starts right after the fake node.',
    terms: [
      ['Node', 'An object with a value `val` and a pointer `next` to the following node (`None` at the end).'],
      ['Head', 'The first node. A list is passed around as its head; an empty list is `None`.'],
      ['Dummy (sentinel) node', 'An extra node before the head that holds no real data. The real list starts at `dummy.next`.'],
      ['`prev` / `cur`', '`cur` is the node being checked; `prev` is the last node that stays in the list.'],
      ['Unlink', '`prev.next = cur.next`: nothing points to `cur` any more, so it is out of the list (Python frees it later).'],
      ['Tail', 'The last node of the list being built; append with `tail.next = node; tail = node`.'],
    ],
    steps: [
      {
        title: 'Put a dummy before the head',
        text: '`dummy = ListNode(0, head)`. Even the first real node now has a predecessor, and the answer is `dummy.next` whatever happened to the old head.',
      },
      {
        title: 'Walk with prev and cur',
        text: 'Start with `prev, cur = dummy, head`, and stop when `cur` is `None`, past the last node.',
      },
      {
        title: 'To delete cur, link around it',
        text: '`prev.next = cur.next`: the list jumps from `prev` straight to the node after `cur`. Nothing points at `cur` any more, so it is gone. Do not move `prev`: the next node might have to go too.',
      },
      {
        title: 'To keep cur, make it prev',
        text: '`prev = cur`: it is now the last node that stays.',
      },
      {
        title: 'Always move cur on',
        text: '`cur = cur.next` in both cases, so each node is looked at once.',
      },
    ],
    trace: {
      caption: '`head = [1,2,6,3,6]`, `val = 6`. D is the dummy.',
      head: ['`cur`', 'Remove?', 'Pointer change', '`prev` after', 'List from D'],
      rows: [
        ['1', 'no', '', '1', '`D→1→2→6→3→6`'],
        ['2', 'no', '', '2', '`D→1→2→6→3→6`'],
        ['6', 'yes', '`2.next = 3`', '2 (stays)', '`D→1→2→3→6`'],
        ['3', 'no', '', '3', '`D→1→2→3→6`'],
        ['6', 'yes', '`3.next = None`', '3 (stays)', '`D→1→2→3`'],
      ],
      note: 'The answer is `dummy.next`, node 1. On `[7,7,1]` the dummy is what makes it work: `dummy.next` moves from the first 7 to the second, then to 1.',
    },
    template: {
      note: 'Two uses of the same dummy: editing a list in place, and building a new one.',
      code: `# Edit in place: remove / skip nodes
dummy = ListNode(0, head)
prev, cur = dummy, head
while cur:
    if should_remove(cur):
        prev.next = cur.next     # skip cur; prev stays
    else:
        prev = cur
    cur = cur.next
return dummy.next

# Build a new list: merge two sorted lists (21)
dummy = tail = ListNode()
while a and b:
    if a.val <= b.val:
        tail.next, a = a, a.next
    else:
        tail.next, b = b, b.next
    tail = tail.next
tail.next = a or b               # attach the rest
return dummy.next`,
    },
    variants: [
      ['Merge Two Sorted Lists (21)', 'Build with a `tail` that starts at the dummy; attach the leftover list at the end.'],
      ['Remove Nth Node From End (19)', 'Move a lead pointer n steps ahead of a trailing one that starts at the dummy; when the lead hits the end, the trailing one is just before the node to remove.'],
      ['Add Two Numbers (2)', 'Build the sum digit by digit after a dummy, carrying `total // 10`.'],
      ['Reverse a sublist (92), Reverse in k-groups (25)', 'A dummy before the head means "the node before the part to reverse" always exists, even when the part starts at the head.'],
      ['Partition / odd-even list (86, 328)', 'Two dummies, one per group; append each node to its group, then join the two lists.'],
    ],
    spot: [
      'Remove, insert or reorder nodes when the head itself might change (merge lists, remove the n-th node from the end, add two numbers).',
      'You catch yourself writing `if node is head:` special cases.',
      'Building a new list node by node: append to a `tail` that starts at a dummy, return `dummy.next`.',
    ],
    pitfalls: [
      'Moving `prev` after a deletion: with two matching nodes in a row, the second one is kept.',
      'Returning `head` instead of `dummy.next`: if the old head was deleted, you return a removed node.',
      'Reading `cur.next` after `cur` became `None`: the `while cur:` check has to come first.',
      'Losing the rest of the list: save `cur.next` before you change `cur.next` (in reversal and reordering).',
      'Forgetting to end the new list (`tail.next = None`) when you reuse nodes: an old `next` can create a cycle.',
    ],
    edgeCases: [
      'Empty list (`head = None`): the loop never runs; `dummy.next` is `None`.',
      'Every node removed (`[7,7,7]`, val 7): `prev` stays at the dummy; the answer is empty.',
      'The head removed several times in a row: the dummy handles it with no special case.',
      'A one-node list.',
    ],
    followUps: [
      ['Can you do it without a dummy?', 'Yes: first skip matching nodes at the head (`while head and head.val == val`), then run the loop. The dummy just removes that special case.'],
      ['Can you do it recursively?', '`head.next = remove(head.next)`, then return `head.next` if the head matches, else `head`. O(n) stack depth, so it fails on 10⁵ nodes in Python.'],
      ['What is the cost?', 'O(n) time, one look per node; O(1) extra space, one dummy and two pointers.'],
    ],
    takeaway: 'Put a dummy before the head, walk with `prev` and `cur`, delete with `prev.next = cur.next`, return `dummy.next`. No special cases.',
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ head: gen.ints(n, r, 1, 4), val: '2' }) } },
  notes: [
    { match: 'dummy = ListNode(0, head)', text: 'A node before the head, so the head can be removed like any other node.' },
    { match: 'prev, cur = dummy, head', text: '`prev` = last kept node, `cur` = node being checked.' },
    { match: 'while cur:', text: 'Until we fall off the end of the list.' },
    { match: 'if cur.val == val', text: 'Does `cur` have to go?' },
    { match: 'prev.next = cur.next', text: 'Link around `cur`: the list now skips it.' },
    { match: 'prev = cur', text: 'Keep `cur`: it becomes the last kept node.' },
    { match: 'cur = cur.next', text: 'Move to the next node.' },
    { match: 'return dummy.next', text: 'The real head is whatever follows the dummy.' },
  ],
} satisfies AlgorithmConfig;
