import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 230,
  slug: 'kth-smallest-element-in-a-bst',
  title: 'Kth Smallest Element in a BST',
  difficulty: 'Medium',
  category: 'Trees',
  driver: 'result = Solution().kthSmallest(root, k)',
  inputs: [
    { name: 'root', kind: 'tree' },
    { name: 'k', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { root: '[3,1,4,null,2]', k: '1' }, expected: '1' },
    { label: 'Example 2', args: { root: '[5,3,6,2,4,null,null,1]', k: '3' }, expected: '3' },
    { label: 'Largest', args: { root: '[5,3,6,2,4,null,null,1]', k: '6' }, expected: '6' },
  ],
  explain: {
    summary: 'Return the k-th smallest value (counting from 1) in a binary search tree.',
    steps: [
      '**Key fact.** An **in-order** traversal (left subtree, then the node, then the right subtree) of a BST visits the values in sorted order. So the k-th node visited in-order is the answer.',
      "This solution does in-order **iteratively**, with an explicit `stack` instead of recursion. The stack holds nodes we passed on the way down and must come back to: 'visit these after their left side is done'.",
      '**Dive left.** From `cur`, push every node while going left. The last node pushed is the smallest value not visited yet.',
      '**Visit.** Pop it. It is the next value in sorted order, so decrease `k`. When `k` reaches 0, this is the k-th smallest.',
      '**Go right.** The next values in sorted order are in the popped node\'s right subtree, so set `cur = cur.right` and repeat (dive left from there).',
    ],
    example:
      'Example 2 (k = 3): push 5, 3, 2, 1. Pop 1 (k→2), pop 2 (k→1), pop 3 (k→0) → answer 3.',
    time: 'O(h + k): dive down at most h levels, then visit k nodes.',
    space: 'O(h): the stack holds at most one path.',
    watch: [
      'The numbers next to nodes are the in-order visit order: 1st, 2nd, 3rd...',
      'The `stack` row shows the waiting nodes. Its right end is the top.',
    ],
  },
  patterns: ['In-order traversal', 'Iterative stack', 'BST property'],
  hints: [
    'An in-order traversal of a BST visits the values in sorted order.',
    'So the answer is the k-th node visited in-order, and you can stop right there.',
    'Iteratively: push nodes while going left. Pop one (the next smallest), count it, then move to its right child.',
    'Decrement k at every pop and return the value when k reaches 0.',
  ],
  interview: {
    clarify: ['Is k always valid (1 ≤ k ≤ n)?', 'Is it a valid BST with distinct values?', 'Will this be called many times while the tree changes? (That is the follow-up.)'],
    edgeCases: ['k = 1: the leftmost node', 'k = n: the rightmost node', 'A tree that is one long path'],
    bruteForce: 'Collect every value (in-order, or any order then sort) and return the (k-1)-th: O(n) time and O(n) memory even when k is small.',
    optimize: 'Stop the in-order traversal after k pops. The explicit stack only holds the current left path: O(h + k) time, O(h) memory.',
    followUps: ['The BST changes often and kth is queried often: store subtree sizes in each node, then walk down in O(h).', 'Recursive in-order with a counter.'],
  },
  complexity: { time: 'O(h + k)', space: 'O(h)' },
  scale: {
    inputs: {
      'balanced, k = n/2': (n) => ({ root: gen.tree.balancedBst(n), k: String(Math.max(1, n >> 1)) }),
      'left path, k = 1': (n) => ({ root: gen.tree.skewedBst(n, 'left'), k: '1' }),
    },
    note: 'On a left path h = n, so even k = 1 costs O(n): the stack holds the whole path first.',
  },
  notes: [
    { match: 'stack, cur = [], root', text: '`stack` holds nodes waiting to be visited. `cur` is where we are.' },
    { match: 'while cur or stack', text: 'Keep going while there is a subtree to explore or a node waiting.' },
    { match: 'while cur:', text: 'Dive left as far as possible.' },
    { match: 'stack.append(cur)', text: 'Remember this node. We visit it after its whole left side.' },
    { match: 'cur = cur.left', text: 'Step to the left child.' },
    { match: 'cur = stack.pop()', text: 'Take the smallest waiting node: the next value in sorted order.' },
    { match: 'k -= 1', text: 'Count this visit.' },
    { match: 'if k == 0', text: 'Was that the k-th visit?' },
    { match: 'return cur.val', text: 'Found the k-th smallest.' },
    { match: 'cur = cur.right', text: "Next come the values in this node's right subtree." },
  ],
  view: {
    marks: [{ at: 'k -= 1', node: 'cur', badge: 'order' }],
  },
} satisfies ProblemConfig;
