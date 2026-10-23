import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 226,
  slug: 'invert-binary-tree',
  title: 'Invert Binary Tree',
  difficulty: 'Easy',
  category: 'Trees',
  driver: 'result = Solution().invertTree(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'tree',
  examples: [
    { label: 'Example 1', args: { root: '[4,2,7,1,3,6,9]' }, expected: '[4,7,2,9,6,3,1]' },
    { label: 'Example 2', args: { root: '[2,1,3]' }, expected: '[2,3,1]' },
    { label: 'Empty', args: { root: '[]' }, expected: '[]' },
  ],
  explain: {
    summary: 'Mirror the tree: every node swaps its left and right child, all the way down. Return the root.',
    steps: [
      '**Base case.** An empty tree (`root is None`) is already its own mirror, so return `None`. Every missing child of every leaf ends up here.',
      "**Swap.** For a real node, swap the two child pointers in one line: `root.left, root.right = root.right, root.left`. Python evaluates the right-hand side first, so you don't need a temp variable.",
      '**Recurse.** The two subtrees are now on the correct sides, but their insides are not mirrored yet, so call `invertTree` on each one.',
      "**Return** `root` so the caller gets the tree back. This is a **pre-order** traversal: a node does its own work (the swap) before visiting its children. Swapping after the two calls (post-order) also works.",
    ],
    time: 'O(n): each of the n nodes is swapped exactly once.',
    space: 'O(h), where h is the tree height: one waiting call per level on the stack (log n if balanced, n if the tree is a chain).',
    watch: [
      'On the swap line, whole subtrees fly to the other side.',
      'Small dashed circles are empty child slots. `invertTree(None)` calls light them up and return right away.',
    ],
  },
  patterns: ['DFS', 'Pre-order'],
  hints: [
    'Inverting the tree means swapping left and right at every node.',
    'The base case is an empty tree: nothing to swap.',
    'Swap the two children of the node, invert both subtrees recursively, then return the node.',
  ],
  interview: {
    clarify: ['Invert in place, or build a new tree? (In place is fine.)', 'Return the root?'],
    edgeCases: ['Empty tree', 'Single node', 'A node with only one child'],
    bruteForce: 'Build a mirrored copy recursively: the same O(n) time, but O(n) extra memory for the new nodes.',
    optimize: 'Swap in place during one traversal (pre-order, post-order or BFS all work): O(n) time, O(h) stack.',
    followUps: ['Iterative version with a queue or a stack.', 'Symmetric Tree (101): is the tree equal to its own mirror?'],
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: { inputs: { balanced: (n) => ({ root: gen.tree.complete(n) }), path: (n) => ({ root: gen.tree.skewed(n) }) } },
  notes: [
    { match: 'if root is None', text: 'Base case: is this an empty subtree?' },
    { match: 'return None', text: 'An empty subtree is already mirrored. Nothing to do.' },
    { match: 'root.left, root.right', text: 'Swap the two child pointers. The right-hand side is evaluated first, so no temp variable is needed.' },
    { match: 'self.invertTree(root.left)', text: 'Mirror the subtree that is now on the left.' },
    { match: 'self.invertTree(root.right)', text: 'Mirror the subtree that is now on the right.' },
    { match: 'return root', text: 'This subtree is fully mirrored. Hand it back to the caller.' },
  ],
  view: { badges: false },
} satisfies ProblemConfig;
