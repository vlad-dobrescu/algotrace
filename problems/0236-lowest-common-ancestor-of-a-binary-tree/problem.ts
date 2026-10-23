import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 236,
  slug: 'lowest-common-ancestor-of-a-binary-tree',
  title: 'Lowest Common Ancestor of a Binary Tree',
  difficulty: 'Medium',
  category: 'Trees',
  also: [235],
  driver: 'result = Solution().lowestCommonAncestor(root, p, q)',
  inputs: [
    { name: 'root', kind: 'tree' },
    { name: 'p', kind: 'treeNode', tree: 'root' },
    { name: 'q', kind: 'treeNode', tree: 'root' },
  ],
  output: 'treeNode',
  examples: [
    { label: 'Example 1', args: { root: '[3,5,1,6,2,0,8,null,null,7,4]', p: '5', q: '1' }, expected: '3' },
    { label: 'Example 2', args: { root: '[3,5,1,6,2,0,8,null,null,7,4]', p: '5', q: '4' }, expected: '5' },
    { label: 'Deep split', args: { root: '[3,5,1,6,2,0,8,null,null,7,4]', p: '7', q: '6' }, expected: '5' },
    { label: 'Example 3', args: { root: '[1,2]', p: '1', q: '2' }, expected: '1' },
  ],
  explain: {
    summary:
      'Given a binary tree and two of its nodes `p` and `q`, return their lowest common ancestor: the deepest node that has both `p` and `q` in its subtree. A node counts as an ancestor of itself.',
    steps: [
      "**Decide what one call returns.** `lowestCommonAncestor(root, p, q)` looks only at the subtree under `root` and returns: the LCA if both targets are in it; otherwise `p` or `q` if exactly one of them is in it; otherwise `None`.",
      "**Base cases.** An empty subtree has neither target → `None`. If `root` *is* `p` or `q`, return it right away without looking below. If the other target is below it, `root` is the answer anyway. If the other target is somewhere else, a higher node will be the answer.",
      '**Ask both sides first** (post-order): `left` = what the left subtree found, `right` = what the right subtree found.',
      '**Combine.** If both sides found something, `p` is on one side and `q` on the other, so this node is the **split point**: the lowest node with both targets below it. Return `root`.',
      'Otherwise pass up whatever was found (`left or right`), or `None` if neither side found anything.',
      'The same code also solves 235 (LCA of a BST). There you could use the BST ordering to walk down a single path instead.',
    ],
    example:
      'Example 1, p = 5 and q = 1: the left call returns 5 immediately (root is p). The right call returns 1 (root is q). Both are non-empty at node 3 → the answer is 3.',
    time: 'O(n): every node is visited at most once.',
    space: 'O(h): one waiting call per level.',
    watch: [
      'Badges show what each call returned: None, p, q, or the answer.',
      'The answer is the first node where both `left` and `right` come back non-empty.',
    ],
  },
  patterns: ['DFS', 'Post-order'],
  hints: [
    'If the current node is p or q, it is the answer for its own subtree: return it.',
    'Otherwise ask both subtrees. Each one returns p, q, their LCA, or None.',
    'If both sides return something, p and q are on different sides, so the current node is the LCA.',
    'If only one side returns something, pass it up unchanged.',
  ],
  interview: {
    clarify: [
      'Are p and q guaranteed to be in the tree? (LeetCode: yes. Otherwise you need extra checks.)',
      'Can a node be its own ancestor? (Yes: if p is above q, the answer is p.)',
      "Is it a BST? (Then 235's walk down by value is simpler.)",
    ],
    edgeCases: ['p is an ancestor of q', 'p and q in different subtrees of the root', 'p and q are siblings', 'Two-node tree'],
    bruteForce: 'Find the root-to-p and root-to-q paths with two searches, then walk both paths until they split: O(n) time, but O(n) extra memory and two passes.',
    optimize: 'One post-order pass: each call reports whether it found p or q, and the first node where both sides report something is the LCA. O(n) time, O(h) stack.',
    followUps: ['LCA of a BST (235): walk down from the root using the values.', 'What if p or q might be missing from the tree?', 'LCA with parent pointers (1650): like the intersection of two linked lists.'],
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: {
    inputs: {
      balanced: (n) => ({ root: gen.tree.complete(n), p: String(n), q: String(n - 1) }),
      path: (n) => ({ root: gen.tree.skewed(n), p: String(n), q: String(n - 1) }),
    },
    note: 'p and q are the two deepest nodes.',
  },
  notes: [
    { match: 'if root is None or root is p', text: 'Empty subtree, or did we land on one of the targets?' },
    { match: 'return root', text: 'Hand this node up: it is a target, the split point, or None (empty subtree).' },
    { match: 'left = self.lowestCommonAncestor', text: 'Search the left subtree for p or q.' },
    { match: 'right = self.lowestCommonAncestor', text: 'Search the right subtree for p or q.' },
    { match: 'if left and right', text: 'Did both sides find a target? Then p and q split here.' },
    { match: 'return left or right', text: 'Pass up whichever side found something (or None).' },
  ],
} satisfies ProblemConfig;
