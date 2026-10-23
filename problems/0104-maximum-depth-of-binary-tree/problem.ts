import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 104,
  slug: 'maximum-depth-of-binary-tree',
  title: 'Maximum Depth of Binary Tree',
  difficulty: 'Easy',
  category: 'Trees',
  driver: 'result = Solution().maxDepth(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { root: '[3,9,20,null,null,15,7]' }, expected: '3' },
    { label: 'Example 2', args: { root: '[1,null,2]' }, expected: '2' },
    { label: 'Lopsided', args: { root: '[1,2,3,4,null,null,null,5]' }, expected: '4' },
  ],
  explain: {
    summary: 'Return the maximum depth of the tree: the number of nodes on the longest path from the root down to a leaf.',
    steps: [
      '**Define the answer in terms of smaller answers.** depth(empty tree) = 0. depth(node) = 1 for the node itself + the larger of its two subtree depths.',
      '**Base case.** `node is None` returns 0. This is what stops the recursion at every missing child.',
      '**Recursive case.** Ask both children for their depth, keep the larger one with `max`, add 1 for the current node.',
      "This is **post-order**: a node can only answer after both of its children have answered, so the answers flow upward from the leaves.",
    ],
    example:
      'For `[3,9,20,null,null,15,7]`: leaf 9 → 1 + max(0, 0) = 1. Leaves 15 and 7 → 1 each. Node 20 → 1 + max(1, 1) = 2. Root 3 → 1 + max(1, 2) = 3.',
    time: 'O(n): every node is visited once (plus one quick call per empty child).',
    space: 'O(h): the stack holds one waiting call per level of the current path.',
    watch: [
      'The badge next to a finished node is the depth its call returned.',
      'Blue ring = a call waiting on the stack. Amber = the call running now.',
    ],
  },
  patterns: ['DFS', 'Post-order'],
  hints: [
    'Can you write depth(node) using depth(node.left) and depth(node.right)?',
    'An empty tree has depth 0. That is the base case.',
    'depth(node) = 1 + max(depth(node.left), depth(node.right)).',
  ],
  interview: {
    clarify: ['Depth counts nodes (not edges) on the longest root-to-leaf path?', 'Empty tree returns 0?'],
    edgeCases: ['Empty tree', 'Single node', 'Path-shaped tree: depth n, the deepest recursion'],
    bruteForce: 'List every root-to-leaf path and take the longest one: still one visit per node, but it stores whole paths.',
    optimize: 'Post-order recursion returns depths upward: O(n) time, O(h) stack. BFS that counts levels avoids recursion limits on very deep trees.',
    followUps: ['Iterative: BFS counting levels, or a stack of (node, depth) pairs.', 'Minimum depth (111): careful with nodes that have only one child.', 'Diameter of a binary tree (543) uses the same helper.'],
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: { inputs: { balanced: (n) => ({ root: gen.tree.complete(n) }), path: (n) => ({ root: gen.tree.skewed(n) }) } },
  notes: [
    { match: 'def helper', text: 'Define the recursive helper (it is only called on the last line).' },
    { match: 'if node is None', text: 'Base case check: is this an empty subtree?' },
    { match: 'return 0', text: 'An empty subtree has depth 0.' },
    { match: 'return 1 + max', text: 'Ask both children for their depth, keep the deeper one, add 1 for this node.' },
    { match: 'return helper(root)', text: 'Start the recursion at the root.' },
  ],
} satisfies ProblemConfig;
