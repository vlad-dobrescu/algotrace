import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 1448,
  slug: 'count-good-nodes-in-binary-tree',
  title: 'Count Good Nodes in Binary Tree',
  difficulty: 'Medium',
  category: 'Trees',
  driver: 'result = Solution().goodNodes(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { root: '[3,1,4,3,null,1,5]' }, expected: '4' },
    { label: 'Example 2', args: { root: '[3,3,null,4,2]' }, expected: '3' },
    { label: 'Example 3', args: { root: '[1]' }, expected: '1' },
  ],
  explain: {
    summary: 'A node is *good* if no node on the path from the root down to it has a larger value. Count the good nodes.',
    steps: [
      '**Carry the path maximum down.** Whether a node is good depends only on the largest value above it, so pass `maxVal` (the maximum on the path so far) into each call. This is *pre-order* information: it flows from parent to child.',
      '**Good test:** `node.val >= maxVal` (equal counts as good).',
      '**Update and recurse.** The children see `max(maxVal, node.val)`.',
      '**Add up.** Each call returns the number of good nodes in its subtree: itself (0 or 1) plus both children\'s counts.',
    ],
    example: 'In `[3,1,4,3,null,1,5]`: 3 (root) good; 1 < 3 no; the 3 under it ≥ 3 good; 4 good; 1 under 4 no; 5 good. Total 4.',
    time: 'O(n): every node is visited once (n = number of nodes).',
    space: 'O(h): recursion depth (h = tree height).',
    watch: ['Badges are the good-node counts of each subtree.'],
  },
  patterns: ['DFS', 'Pre-order'],
  hints: [
    'What does a node need to know to decide whether it is good?',
    'The largest value on the path from the root to it.',
    'Pass that maximum down in the recursion and return the count of good nodes in each subtree.',
  ],
  interview: {
    clarify: ['Does "equal" count as good? (yes)', 'Is the root always good? (yes)'],
    edgeCases: ['One node', 'All values equal (all good)', 'Strictly decreasing path (only the root)'],
    bruteForce: 'For each node, walk up (with parent pointers) or re-search its path: O(n·h).',
    optimize: 'Pass the path maximum down so each node is checked in O(1): O(n).',
    followUps: ['BFS with (node, maxSoFar) pairs in the queue.', 'Path Sum (112): another value passed down the path.'],
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: { inputs: { random: (n, r) => ({ root: gen.tree.random(n, r) }), path: (n) => ({ root: gen.tree.skewed(n) }) } },
  notes: [
    { match: 'def dfs', text: 'dfs(node, maxVal) counts good nodes below, given the path maximum above.' },
    { match: 'if not node', text: 'Empty subtree?' },
    { match: 'return 0', text: 'No nodes, no good nodes.' },
    { match: 'res = 1 if node.val >= maxVal else 0', text: 'Good if nothing above it is larger.' },
    { match: 'maxVal = max(maxVal, node.val)', text: 'The path maximum for the children.' },
    { match: 'res += dfs(node.left, maxVal)', text: 'Add the good nodes in the left subtree.' },
    { match: 'res += dfs(node.right, maxVal)', text: 'Add the good nodes in the right subtree.' },
    { match: 'return res', text: 'Good nodes in this subtree.' },
    { match: 'return dfs(root, root.val)', text: 'Start at the root; it is always good.' },
  ],
} satisfies ProblemConfig;
