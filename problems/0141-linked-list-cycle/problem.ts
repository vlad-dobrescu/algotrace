import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 141,
  slug: 'linked-list-cycle',
  title: 'Linked List Cycle',
  difficulty: 'Easy',
  category: 'Linked List',
  driver: 'result = Solution().hasCycle(head)',
  inputs: [{ name: 'head', kind: 'linkedList', cycle: 'pos' }, { name: 'pos', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { head: '[3,2,0,-4]', pos: '1' }, expected: 'true' },
    { label: 'Example 2', args: { head: '[1,2]', pos: '0' }, expected: 'true' },
    { label: 'Example 3', args: { head: '[1]', pos: '-1' }, expected: 'false' },
    { label: 'No cycle', args: { head: '[1,2,3,4,5]', pos: '-1' }, expected: 'false' },
  ],
  explain: {
    summary: 'Return `true` if following `next` pointers from `head` ever revisits a node (the list has a cycle). `pos` is only how the input builds the cycle: the tail links to node #pos, or nowhere if -1.',
    steps: [
      '**Two runners.** `slow` moves one node per step, `fast` two. This is *Floyd\'s cycle detection* (tortoise and hare).',
      '**No cycle:** `fast` reaches the end (`None`) and the loop stops.',
      '**Cycle:** both runners end up going round the loop. Each step, fast gains exactly one node on slow, so the gap shrinks by one every step and must hit 0: they meet.',
      '`slow == fast` compares node identity here (ListNode has no custom equality), which is what "same node" means.',
    ],
    example: 'For `3→2→0→-4→(back to 2)`: slow 2, fast 0; slow 0, fast 2; slow -4, fast -4: they meet, `true`.',
    time: 'O(n): fast reaches the end in n/2 steps, or slow is caught within one lap of the cycle (n = number of nodes).',
    space: 'O(1): two pointers (a set of visited nodes would be O(n)).',
    watch: ['Inside the cycle, the distance from fast to slow drops by one each step.'],
  },
  patterns: ['Fast and slow pointers', 'Linked list'],
  hints: [
    'The easy way remembers every visited node in a set. Can you do it with O(1) memory?',
    'Think of two runners on a circular track at different speeds.',
    'Move one pointer by one and another by two. If there is a cycle, they meet; if not, the fast one hits the end.',
  ],
  interview: {
    clarify: ['Is `pos` passed to my function? (no, only the head)', 'Can the list be empty? (yes)'],
    edgeCases: ['Empty list', 'One node pointing to itself', 'The cycle is the whole list'],
    bruteForce: 'Store visited nodes in a hash set; a repeat means a cycle: O(n) time, O(n) space.',
    optimize: 'Floyd\'s fast/slow pointers detect the cycle with O(1) extra space.',
    followUps: ['Linked List Cycle II (142): find where the cycle starts (reset one pointer to head, move both by one).', 'Find the Duplicate Number (287): the same idea on an array.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: {
    inputs: {
      'no cycle': (n, r) => ({ head: gen.ints(n, r), pos: '-1' }),
      'cycle to head': (n, r) => ({ head: gen.ints(n, r), pos: '0' }),
    },
  },
  notes: [
    { match: 'slow, fast = head, head', text: 'Both runners start at the head.' },
    { match: 'while fast and fast.next', text: 'Can fast take two more steps? (If not, the list ends: no cycle.)' },
    { match: 'slow = slow.next', text: 'Slow moves one node.' },
    { match: 'fast = fast.next.next', text: 'Fast moves two nodes.' },
    { match: 'if slow == fast', text: 'Are they on the same node?' },
    { match: 'return True', text: 'Fast lapped slow: there is a cycle.' },
    { match: 'return False', text: 'Fast reached the end: no cycle.' },
  ],
} satisfies ProblemConfig;
