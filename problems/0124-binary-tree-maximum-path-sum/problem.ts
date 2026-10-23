import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 124,
  slug: 'binary-tree-maximum-path-sum',
  title: 'Binary Tree Maximum Path Sum',
  difficulty: 'Hard',
  category: 'Trees',
  driver: 'result = Solution().maxPathSum(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { root: '[1,2,3]' }, expected: '6' },
    { label: 'Example 2', args: { root: '[-10,9,20,null,null,15,7]' }, expected: '42' },
    { label: 'All negative', args: { root: '[-3,-1,-2]' }, expected: '-1' },
  ],
  explain: {
    summary:
      'A path is a chain of connected nodes where each node is used at most once. It does not have to pass through the root. Return the largest possible sum of the values on a path.',
    steps: [
      'Every path has exactly one **highest node** (the top of its arch). At that node, the path is: a downward chain into the left subtree + the node + a downward chain into the right subtree.',
      "`dfs(node)` returns the node's best **gain**: the largest sum of a chain that starts at `node` and goes down into **one** side only. A parent can attach exactly this to itself.",
      "A negative gain would only make a path worse, so clamp it: `max(leftMax, 0)` means 'take the left chain, or nothing at all'.",
      '**Split.** The best path whose highest node is `node` is `leftMax + node.val + rightMax`. Compare it with the best seen so far in `res`, which is shared by all calls through `nonlocal`.',
      '**Return** `node.val + max(leftMax, rightMax)`: a parent can continue the path down only **one** side, because a path cannot fork.',
    ],
    example:
      'For `[-10,9,20,null,null,15,7]`: 15 and 7 return gains 15 and 7. At 20 the split is 15 + 20 + 7 = 42 → `res` = 42, and 20 returns 20 + 15 = 35. At -10 the split is 9 + (-10) + 35 = 34 < 42. Answer: 42.',
    time: 'O(n): every node is visited once.',
    space: 'O(h): one waiting call per level.',
    watch: [
      'Badges are the gains each `dfs` call returned (empty children return 0).',
      '`res` in the outer frame changes whenever a better split is found.',
    ],
  },
  patterns: ['DFS', 'Post-order', 'Global best'],
  hints: [
    'A path bends at most once, at its highest node. Try every node as that top.',
    'With a fixed top, the best path takes the best branch going down on the left, the node itself, and the best branch on the right.',
    'A branch with a negative sum only hurts: use max(branch, 0).',
    'Let dfs(node) return the best downward branch starting at node (node.val + the larger child branch). On the side, update a global answer with leftMax + node.val + rightMax.',
  ],
  interview: {
    clarify: [
      'Can values be negative? (Yes, which is why a branch can be dropped.)',
      'Must the path contain at least one node? (Yes: an all-negative tree returns its largest value.)',
      'Does the path have to pass through the root? (No.)',
    ],
    edgeCases: ['Single node', 'All values negative: the answer is the largest single value', 'Best path entirely inside one subtree', 'A path that bends at a node'],
    bruteForce: 'Try every pair of nodes as the two ends of a path and add up the path between them: O(n²) pairs, up to O(n) each.',
    optimize: 'Every path has one highest node. A post-order DFS returns the best one-sided branch and, at the same time, scores the two-sided path bending here: O(n).',
    followUps: ['Return the path itself, not only the sum.', 'Diameter of a binary tree (543): the same idea with counts instead of sums.'],
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: { inputs: { balanced: (n) => ({ root: gen.tree.complete(n) }), path: (n) => ({ root: gen.tree.skewed(n) }) } },
  notes: [
    { match: "res = float('-inf')", text: 'Best path sum found so far. Start below any real sum.' },
    { match: 'nonlocal res', text: '`res` lives in the outer function. `nonlocal` lets this call update it.' },
    { match: 'if not node', text: 'Empty subtree?' },
    { match: 'return 0', text: 'An empty subtree adds nothing to a path.' },
    { match: 'leftMax = dfs(node.left)', text: 'Best downward chain starting at the left child.' },
    { match: 'rightMax = dfs(node.right)', text: 'Best downward chain starting at the right child.' },
    { match: 'leftMax = max(leftMax, 0)', text: 'A negative chain only hurts. Drop it (use 0 instead).' },
    { match: 'rightMax = max(rightMax, 0)', text: 'Same for the right chain.' },
    { match: 'split = ', text: 'Best path that has this node as its highest point: left chain + node + right chain.' },
    { match: 'res = max(res, split)', text: 'Is this the best path so far?' },
    { match: 'return node.val + max', text: 'A parent can extend only one side: return this node + its better chain.' },
    { match: 'dfs(root)', text: 'Visit every node. The answer is collected in `res`.' },
    { match: 'return res', text: 'The best split seen anywhere in the tree.' },
  ],
  view: { subjectLabel: { dfs: 'L={leftMax} R={rightMax}' } },
} satisfies ProblemConfig;
