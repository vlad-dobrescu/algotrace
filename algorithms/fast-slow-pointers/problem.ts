import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'fast-slow-pointers',
  title: 'Fast and slow pointers: middle of a linked list',
  category: 'Linked List',
  order: 3,
  blurb: 'One pointer moves twice as fast: find the middle, or detect a cycle, in one pass.',
  usedBy: [141, 143, 287, 234],
  driver: 'result = Solution().middleNode(head)',
  inputs: [{ name: 'head', kind: 'linkedList' }],
  output: 'linkedList',
  examples: [
    { label: 'Odd', args: { head: '[1,2,3,4,5]' }, expected: '[3,4,5]' },
    { label: 'Even', args: { head: '[1,2,3,4,5,6]' }, expected: '[4,5,6]' },
  ],
  explain: {
    summary: 'Return the middle node of a linked list (the second middle when the length is even).',
    time: 'O(n): `fast` crosses the list once, in about n/2 rounds.',
    space: 'O(1): two pointers.',
  },
  lesson: {
    why: 'To find the middle of a linked list you could count its length n in one pass and walk n/2 nodes in a second. With two pointers moving at different speeds you get it in one pass: when the fast one reaches the end, the slow one is halfway. The same pair detects a cycle with O(1) memory, where the obvious way stores every visited node in a set.',
    idea: 'Two runners start together on a track; one runs twice as fast. When the fast one crosses the finish line, the slow one is exactly halfway: that finds the middle in one pass. And if the track is a loop with no finish line, the fast runner eventually laps the slow one: they meet, which proves there is a cycle, using nothing but two pointers.',
    terms: [
      ['`slow` / `fast`', 'Two pointers that start at the head; each round `slow` moves 1 node and `fast` moves 2.'],
      ['Cycle', 'The last node points back to an earlier node, so following `next` never reaches `None`.'],
      ['Floyd\'s cycle detection', 'Also "tortoise and hare": if `slow is fast` ever holds after they start moving, the list has a cycle.'],
      ['Cycle entry', 'The first node on the cycle. After the meeting, a pointer from the head and one from the meeting point, both at speed 1, meet exactly there.'],
      ['Identity vs equality', '`a is b` asks whether two names point to the same node; `a.val == b.val` only compares values, and different nodes can share a value.'],
    ],
    steps: [
      {
        title: 'Start both at the head',
        text: '`slow = fast = head`.',
      },
      {
        title: 'Move 1 and 2 while two steps fit',
        text: '`while fast and fast.next:` checks that `fast` can take two more steps; then `slow = slow.next` and `fast = fast.next.next`.',
      },
      {
        title: 'Why slow ends in the middle',
        text: 'After k rounds `slow` has moved k nodes and `fast` 2k. The loop stops when `fast` is at or just past the last node, about n − 1 nodes in, so k ≈ (n − 1)/2: the middle. With an even length that is the second middle.',
      },
      {
        title: 'The same pair finds cycles',
        text: "In a cycle `fast` never reaches `None`. Once both are inside the loop, `fast` gains one node on `slow` per round, so the gap shrinks by 1 each round and they must meet: `if slow is fast` means there is a cycle (141). Floyd's second phase finds where it starts (287).",
      },
    ],
    trace: {
      caption: '`head = [1,2,3,4,5]`.',
      head: ['Round', '`slow`', '`fast`', 'Check'],
      rows: [
        ['start', '1', '1', 'both at the head'],
        ['1', '2', '3', '`fast.next` was 2: two steps fit'],
        ['2', '3', '5', '`fast.next` was 4: two steps fit'],
        ['stop', '3', '5', '`fast.next` is `None`: return `slow`, node 3'],
      ],
      note: 'On `[1,2,3,4,5,6]`, `fast` goes 1 → 3 → 5 → past the end and `slow` stops at 4, the second of the two middles.',
    },
    template: {
      note: 'Middle, cycle test and cycle entry: the same two-speed loop.',
      code: `# Middle (second middle on even length)
slow = fast = head
while fast and fast.next:
    slow, fast = slow.next, fast.next.next
middle = slow

# Cycle? (141)
slow = fast = head
while fast and fast.next:
    slow, fast = slow.next, fast.next.next
    if slow is fast:
        break
else:
    return None                  # fast hit the end: no cycle

# Where does it start? (142)
p = head
while p is not slow:
    p, slow = p.next, slow.next
return p`,
    },
    variants: [
      ['Linked List Cycle (141)', 'Move both; if `slow is fast`, there is a cycle; if `fast` reaches `None`, there is none.'],
      ['Cycle entry (142)', 'Restart one pointer at the head and move both by 1: they meet at the entry. Reason: head-to-entry distance equals meeting-point-to-entry distance (modulo the cycle length).'],
      ['Reorder List (143), Palindrome List (234)', 'Find the middle, reverse the second half, then walk both halves together.'],
      ['Find the Duplicate Number (287)', 'Treat `i → nums[i]` as `next`; a repeated value is a node with two incoming edges, the entry of a cycle.'],
      ['Happy Number (202)', 'The "list" is the sequence n → sum of squared digits; detect whether it cycles without a set.'],
    ],
    spot: [
      '"Middle of a linked list", "split a list in halves" (Reorder List, palindrome list, merge sort on a list).',
      '"Does it have a cycle?" or "where does the cycle start?", with O(1) memory.',
      'An array whose values are indexes into itself (Find the Duplicate Number): treat `i → nums[i]` as a linked list.',
    ],
    pitfalls: [
      'Checking `fast.next` before `fast`: on an even list `fast` becomes `None` and `fast.next` crashes. Keep `fast and fast.next` in that order.',
      'Wanting the first middle on even lengths with this loop: start `fast` at `head.next` instead.',
      'In cycle detection, comparing values (`slow.val == fast.val`) instead of nodes (`slow is fast`).',
      'Checking `slow is fast` before moving: they start equal, so the test passes at once.',
    ],
    edgeCases: [
      'Empty list or one node: the loop never runs; the middle is the head itself.',
      'Two nodes: the middle is the second one with this loop.',
      'A cycle that includes the head, or a node pointing to itself: Floyd still meets.',
    ],
    followUps: [
      ['Why must they meet inside a cycle?', 'Once both are in the cycle, the gap between them shrinks by one node per round (fast gains 1), so it reaches 0 within one lap: O(n) rounds.'],
      ['What is the cost?', 'O(n) time; O(1) extra space. The set-based way is also O(n) time but O(n) space.'],
      ['How do you get the cycle length?', 'From the meeting point, walk one pointer around until it returns: count the steps.'],
    ],
    takeaway: 'One pointer at speed 1, one at speed 2: when the fast one reaches the end the slow one is in the middle, and if they ever meet there is a cycle.',
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ head: gen.ints(n, r, 1, 9) }) } },
  notes: [
    { match: 'slow = fast = head', text: 'Both start at the head.' },
    { match: 'while fast and fast.next', text: 'Can `fast` take two more steps?' },
    { match: 'slow = slow.next', text: '`slow` moves one node.' },
    { match: 'fast = fast.next.next', text: '`fast` moves two nodes.' },
    { match: 'return slow', text: '`fast` is at the end, so `slow` is in the middle.' },
  ],
} satisfies AlgorithmConfig;
