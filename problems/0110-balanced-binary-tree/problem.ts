import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 110,
  slug: 'balanced-binary-tree',
  title: 'Balanced Binary Tree',
  difficulty: 'Easy',
  category: 'Trees',
  driver: 'result = Solution().isBalanced(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { root: '[3,9,20,null,null,15,7]' }, expected: 'true' },
    { label: 'Example 2', args: { root: '[1,2,2,3,3,null,null,4,4]' }, expected: 'false' },
    { label: 'Example 3', args: { root: '[]' }, expected: 'true' },
  ],
  explain: {
    summary: 'A binary tree is *height-balanced* if, at every node, the heights of the left and right subtrees differ by at most 1. Decide whether the tree is.',
    steps: [
      '**Checking only the root is not enough**: every node must satisfy the rule.',
      '**Return two facts per subtree:** is it balanced, and how tall is it. `dfs` returns `[balanced, height]`.',
      '**Post-order.** A node needs both children\'s answers first. It is balanced when both children are balanced and their heights differ by at most 1; its height is `1 + max(...)`.',
      '**Empty subtree:** balanced, height 0.',
    ],
    example: 'In Example 2, node 2 (left) has subtrees of heights 2 and 1: fine. But the root has a left subtree of height 3 and a right subtree of height 1: difference 2, so `false`.',
    time: 'O(n): each node is visited once (n = number of nodes).',
    space: 'O(h): recursion depth equals the tree height h.',
    watch: ['Badges show `[balanced, height]`; one `False` propagates up to the root.'],
  },
  patterns: ['DFS', 'Post-order', 'Tree height'],
  hints: [
    'Write the definition as code: at each node compare the heights of the two subtrees. What does that cost if heights are computed separately?',
    'O(n²) on a skewed tree, because heights are recomputed. Can one traversal compute heights and the balanced check together?',
    'Have the recursion return both "balanced?" and "height", bottom-up.',
  ],
  interview: {
    clarify: ['Height difference of at most 1 at every node? (yes)', 'Is the empty tree balanced? (yes)'],
    edgeCases: ['Empty tree', 'A path of 3 nodes (unbalanced)', 'Unbalanced deep inside, balanced at the root'],
    bruteForce: 'At every node, compute both heights with a separate function: O(n log n) balanced, O(n²) worst case.',
    optimize: 'Return the height together with the balanced flag so each node is processed once: O(n). (A common variant returns -1 for "unbalanced".)',
    followUps: ['Stop early once an unbalanced subtree is found.', 'Balance a BST (1382).'],
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: { inputs: { balanced: (n) => ({ root: gen.tree.complete(n) }), path: (n) => ({ root: gen.tree.skewed(n) }) } },
  notes: [
    { match: 'def dfs', text: 'dfs(node) returns [is this subtree balanced, its height].' },
    { match: 'if not root', text: 'Empty subtree?' },
    { match: 'return [True, 0]', text: 'Balanced, with height 0.' },
    { match: 'left, right = dfs(root.left), dfs(root.right)', text: 'Get both children\'s answers first (post-order).' },
    { match: 'balanced = left[0] and right[0]', text: 'Balanced if both children are, and their heights differ by at most 1.' },
    { match: 'return [balanced, 1 + max(', text: 'Report this subtree\'s answer and height.' },
    { match: 'return dfs(root)[0]', text: 'Is the whole tree balanced?' },
  ],
} satisfies ProblemConfig;
