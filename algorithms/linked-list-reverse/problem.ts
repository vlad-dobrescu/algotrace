import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'linked-list-reverse',
  title: 'Reverse a linked list in place: prev, cur, next',
  category: 'Linked List',
  order: 2,
  blurb: 'Turn every arrow around in one pass with three pointers; reverse just a part by remembering its two ends.',
  usedBy: [206, 143, 234, 25, 2],
  driver: 'result = Solution().reverseBetween(head, left, right)',
  inputs: [
    { name: 'head', kind: 'linkedList' },
    { name: 'left', kind: 'value' },
    { name: 'right', kind: 'value' },
  ],
  output: 'linkedList',
  examples: [
    { label: 'Middle part', args: { head: '[1,2,3,4,5]', left: '2', right: '4' }, expected: '[1,4,3,2,5]' },
    { label: 'Whole list', args: { head: '[1,2,3]', left: '1', right: '3' }, expected: '[3,2,1]' },
    { label: 'One node', args: { head: '[5]', left: '1', right: '1' }, expected: '[5]' },
  ],
  explain: {
    summary: 'Reverse the nodes from position `left` to position `right` (1-based) and return the head (92. Reverse Linked List II). With `left = 1` and `right = n` it is the whole-list reversal of 206.',
    time: 'O(n): walk `left − 1` nodes to the start of the part, then one constant-time step per reversed node.',
    space: 'O(1): a dummy node and four pointers, whatever the length. The nodes are relinked, not copied.',
  },
  lesson: {
    why: 'Reversing comes up inside many linked-list problems: palindrome checks (234), reordering (143), reversing in groups (25). Copying the values into an array and writing them back costs O(n) extra memory and is usually not allowed ("in place"). The in-place way turns each `next` arrow around as you walk, with three pointers, in one pass and O(1) memory.',
    idea: 'Walk along a line of people who each point at the person ahead of them, and make each one point backwards instead. The danger is that once someone turns around, you no longer know who was ahead of them. So before turning anyone around, note who is next (`nxt`). Keep `prev` as the last person already turned. Each step: remember the next, turn the current one toward `prev`, then move both pointers one step forward.',
    terms: [
      ['Node, `next`', 'An object with a value and a pointer `next` to the following node; the last node\'s `next` is `None`.'],
      ['In place', 'Changing the `next` pointers of the existing nodes instead of building new ones: O(1) extra memory.'],
      ['`prev`, `cur`, `nxt`', '`cur` is the node being turned around; `prev` is the node it should now point to; `nxt` remembers where the rest of the list continues.'],
      ['`before`', 'The node just in front of the part to reverse. A dummy node in front of the head makes sure it exists even when `left = 1`.'],
      ['Segment', 'The nodes at positions `left..right`. After reversing, its old first node is its new last node.'],
    ],
    steps: [
      {
        title: 'Find the node before the segment',
        text: 'Put a dummy in front of the head and walk `left − 1` steps: `before = before.next`. Now `before.next` is the first node to reverse. With the dummy, `left = 1` needs no special case.',
      },
      {
        title: 'Save the rest before you break the link',
        text: '`nxt = cur.next` first. The next line overwrites `cur.next`, and without `nxt` the rest of the list would be lost.',
      },
      {
        title: 'Turn the arrow around',
        text: '`cur.next = prev`: `cur` now points back to the node before it in the segment (`None` for the first one; that is fixed in the last step).',
      },
      {
        title: 'Move forward',
        text: '`prev = cur`, then `cur = nxt`. After k steps, the first k nodes of the segment are reversed and `prev` is their new head. The loop runs exactly `right − left + 1` times.',
      },
      {
        title: 'Reconnect the two ends',
        text: '`before.next` is still the segment\'s old first node, now its last: link it to `cur`, the first node after the segment (`before.next.next = cur`). Then hang the new segment head on `before` (`before.next = prev`). Return `dummy.next`.',
      },
    ],
    trace: {
      caption: '`head = [1,2,3,4,5]`, `left = 2`, `right = 4`. After the walk, `before` is node 1 and `cur` is node 2.',
      head: ['Round', '`cur`', '`nxt`', 'Turned', 'Reversed part (`prev` first)'],
      rows: [
        ['1', '2', '3', '2 → None', '`2`'],
        ['2', '3', '4', '3 → 2', '`3 → 2`'],
        ['3', '4', '5', '4 → 3', '`4 → 3 → 2`'],
        ['link', '5', '', '2 → 5 and 1 → 4', '`1 → 4 → 3 → 2 → 5`'],
      ],
      note: 'Three arrows turned, two reconnected, no node created except the dummy.',
    },
    template: {
      note: 'The whole-list reversal (206) is the loop alone. Memorize the four lines in this order: save, turn, step, step.',
      code: `def reverse(head):                      # 206, iterative
    prev, cur = None, head
    while cur:
        nxt = cur.next                  # 1. save the rest
        cur.next = prev                 # 2. turn the arrow
        prev, cur = cur, nxt            # 3. step forward
    return prev                         # the old tail is the new head

def reverse_rec(head):                  # 206, recursive: O(n) stack
    if not head or not head.next:
        return head
    new_head = reverse_rec(head.next)
    head.next.next = head               # the node after head points back to it
    head.next = None
    return new_head

# Reverse the second half (palindrome check, 234; reorder, 143)
slow = fast = head
while fast and fast.next:
    slow, fast = slow.next, fast.next.next
second = reverse(slow)`,
    },
    variants: [
      ['Reverse Linked List (206)', 'The loop with `prev = None`, `cur = head`; return `prev`.'],
      ['Reverse a part (92)', 'This lesson: a dummy, walk to `before`, reverse k nodes, reconnect both ends.'],
      ['Reverse in k-groups (25)', 'Repeat the part reversal: check that k nodes remain, reverse them, reconnect, and move `before` to the group\'s new tail.'],
      ['Palindrome Linked List (234)', 'Find the middle with fast/slow pointers, reverse the second half, compare the two halves node by node.'],
      ['Reorder List (143)', 'Middle, reverse the second half, then weave the halves together.'],
      ['Add Two Numbers II (445)', 'Reverse both lists so the digits line up from the ones place, add, reverse the result (or use stacks).'],
    ],
    spot: [
      '"Reverse", "in place", "O(1) extra memory" on a linked list.',
      'You need to walk a list backwards, or compare its first half with its second half.',
      '"Every k nodes", "between positions m and n".',
    ],
    pitfalls: [
      'Overwriting `cur.next` before saving it: the rest of the list is lost.',
      'Returning `head` instead of `prev` after a full reversal: `head` is now the last node.',
      'In the part reversal, forgetting one of the two reconnections: the list is cut, or the reversed part points to `None`.',
      'Walking `left` steps instead of `left − 1` from the dummy: `before` ends one node too far.',
      'Recursive reversal on 10⁵ nodes: Python\'s recursion limit (about 1,000) is hit.',
    ],
    edgeCases: [
      'Empty list or one node: nothing to turn; return it as is.',
      '`left == right`: a segment of one node; the list is unchanged.',
      '`left = 1`: the head itself moves; the dummy handles it.',
      '`right = n`: `cur` ends as `None`, and the old segment start correctly points to `None`.',
    ],
    followUps: [
      ['Complexity?', 'O(n) time: each node is visited at most twice (walk, reverse). O(1) extra space iteratively; O(n) stack space recursively.'],
      ['Can you do it in one pass for the part?', 'Yes, that is this code: the walk to `before` and the reversal together touch each node once.'],
      ['Recursive or iterative?', 'Iterative: O(1) space and no recursion limit. The recursive version is a good test of understanding "trust the call", and interviewers sometimes ask for both.'],
      ['Doubly linked list?', 'Swap `prev` and `next` in every node, then the old tail is the head.'],
    ],
    takeaway: 'Save the next node, turn the arrow back, step `prev` and `cur` forward. For a part, stand on the node before it (a dummy makes it exist), reverse k nodes, and reconnect both ends.',
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { whole: (n, r) => ({ head: gen.ints(n, r, 1, 99), left: '1', right: String(n) }) }, note: 'Reverse the whole list of n nodes.' },
  notes: [
    { match: 'dummy = ListNode(0, head)', text: 'A dummy before the head, so the node before the segment always exists.' },
    { match: 'before = dummy', text: 'Walk from the dummy to the node just before position `left`.' },
    { match: 'for _ in range(left - 1)', text: 'left − 1 steps.' },
    { match: 'before = before.next', text: 'One node forward.' },
    { match: 'prev, cur = None, before.next', text: '`cur` is the first node to reverse; nothing is reversed yet.' },
    { match: 'for _ in range(right - left + 1)', text: 'Turn around exactly the right − left + 1 nodes of the segment.' },
    { match: 'nxt = cur.next', text: 'Save the rest of the list before breaking the link.' },
    { match: 'cur.next = prev', text: 'Turn the arrow: `cur` now points back.' },
    { match: 'prev = cur', text: '`cur` is reversed: it is the new head of the reversed part.' },
    { match: 'cur = nxt', text: 'Move on to the saved next node.' },
    { match: 'before.next.next = cur', text: 'The old first node of the segment is now its tail: link it to the node after the segment.' },
    { match: 'before.next = prev', text: 'Hang the reversed segment back on the node before it.' },
    { match: 'return dummy.next', text: 'The real head (it changed if `left` was 1).' },
  ],
} satisfies AlgorithmConfig;
