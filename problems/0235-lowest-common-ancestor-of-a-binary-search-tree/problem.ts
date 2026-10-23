import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 235,
  slug: 'lowest-common-ancestor-of-a-binary-search-tree',
  title: 'Lowest Common Ancestor of a Binary Search Tree',
  difficulty: 'Medium',
  category: 'Trees',
  driver: 'result = Solution().lowestCommonAncestor(root, p, q)',
  inputs: [
    { name: 'root', kind: 'tree' },
    { name: 'p', kind: 'treeNode', tree: 'root' },
    { name: 'q', kind: 'treeNode', tree: 'root' },
  ],
  output: 'treeNode',
  examples: [
    { label: 'Example 1', args: { root: '[6,2,8,0,4,7,9,null,null,3,5]', p: '2', q: '8' }, expected: '6' },
    { label: 'Example 2', args: { root: '[6,2,8,0,4,7,9,null,null,3,5]', p: '2', q: '4' }, expected: '2' },
    { label: 'Deep split', args: { root: '[6,2,8,0,4,7,9,null,null,3,5]', p: '3', q: '5' }, expected: '4' },
  ],
  explain: {
    summary: 'In a binary search tree, find the *lowest common ancestor* (LCA) of nodes `p` and `q`: the deepest node that has both of them in its subtree (a node counts as its own ancestor).',
    steps: [
      '**BST property:** everything in a node\'s left subtree is smaller than it, everything in the right subtree is larger. So comparing values tells you which side a node is on.',
      '**Both larger than `cur`:** both are in the right subtree, and so is their LCA. Go right.',
      '**Both smaller:** go left.',
      '**Otherwise they split here** (one on each side), or one of them *is* `cur`. Either way no deeper node contains both, so `cur` is the LCA.',
    ],
    example: 'p = 3, q = 5 in Example 1\'s tree: at 6 both are smaller, go left; at 2 both are larger, go right; at 4, 3 is smaller and 5 larger: the LCA is 4.',
    time: 'O(h): one step down per level (h = tree height, O(log n) when balanced).',
    space: 'O(1): an iterative walk, no recursion.',
    watch: ['`cur` walks down one path from the root until p and q fall on different sides.'],
  },
  patterns: ['BST', 'Binary search'],
  hints: [
    'What does the BST ordering tell you about where p and q are, relative to the root?',
    'If both are smaller than the root, both are in the left subtree.',
    'Walk down from the root: go left if both are smaller, right if both are larger; the first node where they split is the answer.',
  ],
  interview: {
    clarify: ['Are p and q guaranteed to be in the tree? (yes)', 'Distinct values? (yes)', 'Can p be an ancestor of q? (yes, then p is the answer)'],
    edgeCases: ['p is an ancestor of q', 'p or q is the root', 'p == q'],
    bruteForce: 'The general binary-tree LCA (236) ignores the ordering and visits every node: O(n).',
    optimize: 'The BST ordering says which way to go, so only one root-to-node path is walked: O(h) time and O(1) space iteratively.',
    followUps: ['LCA of a binary tree (236): no ordering, so post-order search.', 'LCA with parent pointers (1650).'],
  },
  complexity: { time: 'O(h)', space: 'O(1)' },
  scale: {
    inputs: {
      balanced: (n) => ({ root: gen.tree.balancedBst(n), p: String(n - 1), q: String(n) }),
      path: (n) => ({ root: gen.tree.skewedBst(n), p: String(n - 1), q: String(n) }),
    },
  },
  notes: [
    { match: 'cur = root', text: 'Start at the root.' },
    { match: 'while cur', text: 'Walk down until the paths to p and q split.' },
    { match: 'if p.val > cur.val and q.val > cur.val', text: 'Are both p and q larger than this node?' },
    { match: 'cur = cur.right', text: 'Then both are in the right subtree.' },
    { match: 'elif p.val < cur.val and q.val < cur.val', text: 'Are both smaller?' },
    { match: 'cur = cur.left', text: 'Then both are in the left subtree.' },
    { match: 'return cur', text: 'They split here (or one of them is this node): this is the LCA.' },
  ],
} satisfies ProblemConfig;
