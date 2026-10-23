import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 543,
  slug: 'diameter-of-binary-tree',
  title: 'Diameter of Binary Tree',
  difficulty: 'Easy',
  category: 'Trees',
  driver: 'result = Solution().diameterOfBinaryTree(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { root: '[1,2,3,4,5]' }, expected: '3' },
    { label: 'Example 2', args: { root: '[1,2]' }, expected: '1' },
    { label: 'Not through the root', args: { root: '[1,2,null,3,4,5,null,null,6,7,null,null,8]' }, expected: '6' },
  ],
  explain: {
    summary: 'The *diameter* of a binary tree is the number of edges on the longest path between any two nodes. The path does not have to pass through the root.',
    steps: [
      '**Every path has a highest node.** It goes down into the left subtree on one side and the right subtree on the other. So the longest path that bends at node X has length (height of X\'s left subtree) + (height of X\'s right subtree), where *height* counts nodes on the longest downward path.',
      '**One post-order pass computes all heights.** *Post-order* means a node is handled after both its children, so `dfs` first gets `left` and `right` heights, then uses them.',
      '**Two results per node.** `dfs` returns the node\'s height `1 + max(left, right)` to its parent, and on the side updates the best diameter `res` with `left + right`.',
      '`nonlocal res` lets the inner function assign to the outer variable (without it, `res = ...` would create a new local).',
    ],
    example: 'In `[1,2,3,4,5]`: node 2 has heights 1 (node 4) and 1 (node 5): path 4–2–5, length 2. Node 1 has left height 2 and right height 1: path 4–2–1–3, length 3, the diameter.',
    time: 'O(n): each node is visited once (n = number of nodes).',
    space: 'O(h): the recursion goes as deep as the tree height h (O(log n) balanced, O(n) for a path).',
    watch: ['Each green badge is the height returned to the parent; `res` takes the best left + right.'],
  },
  patterns: ['DFS', 'Post-order', 'Tree height'],
  hints: [
    'Consider the longest path. Which node on it is the highest?',
    'At that node the path goes down both sides. How long is it, in terms of the subtrees?',
    'Left height + right height. Compute heights bottom-up and update a global maximum at every node.',
  ],
  interview: {
    clarify: ['Edges or nodes? (edges)', 'Can the tree be a single node? (diameter 0)'],
    edgeCases: ['One node', 'A path-shaped tree', 'The longest path avoids the root'],
    bruteForce: 'For every node, compute both subtree heights from scratch: O(n²) on a path-shaped tree.',
    optimize: 'Heights come from children\'s heights, so one post-order traversal gives every node\'s heights in O(n), updating the diameter along the way.',
    followUps: ['Binary Tree Maximum Path Sum (124): the same shape with values.', 'Diameter of an N-ary tree or a general tree (two BFS passes).'],
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: { inputs: { balanced: (n) => ({ root: gen.tree.complete(n) }), path: (n) => ({ root: gen.tree.skewed(n) }) } },
  notes: [
    { match: 'res = 0', text: 'Longest path found so far, in edges.' },
    { match: 'def dfs', text: 'dfs(node) returns the height of node\'s subtree (in nodes).' },
    { match: 'nonlocal res', text: 'Assignments to res update the outer variable.' },
    { match: 'if not root', text: 'Empty subtree?' },
    { match: 'return 0', text: 'It has height 0.' },
    { match: 'left = dfs(root.left)', text: 'Height of the left subtree.' },
    { match: 'right = dfs(root.right)', text: 'Height of the right subtree.' },
    { match: 'res = max(res, left + right)', text: 'The longest path bending at this node has left + right edges.' },
    { match: 'return 1 + max(left, right)', text: 'This node\'s height: one more than its taller child.' },
    { match: 'dfs(root)', text: 'Run the traversal from the root.' },
    { match: 'return res', text: 'The diameter.' },
  ],
} satisfies ProblemConfig;
