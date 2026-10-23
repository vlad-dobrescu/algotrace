import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 102,
  slug: 'binary-tree-level-order-traversal',
  title: 'Binary Tree Level Order Traversal',
  difficulty: 'Medium',
  category: 'Trees',
  driver: 'result = Solution().levelOrder(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { root: '[3,9,20,null,null,15,7]' }, expected: '[[3],[9,20],[15,7]]' },
    { label: 'Fuller', args: { root: '[1,2,3,4,5,6,7]' }, expected: '[[1],[2,3],[4,5,6,7]]' },
    { label: 'Example 2', args: { root: '[1]' }, expected: '[[1]]' },
    { label: 'Example 3', args: { root: '[]' }, expected: '[]' },
  ],
  explain: {
    summary: 'Return the node values level by level, left to right: one list per depth, starting with `[root]`.',
    steps: [
      'This is usually solved with BFS (a queue, one level at a time). This solution uses **DFS** instead and still produces the right levels.',
      '`dfs(node, depth)` carries the depth along: the root is depth 0, its children depth 1, and so on.',
      '`out[d]` holds the values of level d. The first time DFS reaches a new depth (`depth == len(out)`), there is no row for it yet, so it appends an empty one.',
      'The DFS is **pre-order** and goes **left before right**. So inside every level, nodes are reached from left to right, and each row ends up in the correct order even though the rows are filled in an interleaved way.',
    ],
    example:
      'For `[3,9,20,null,null,15,7]`: visit 3 (depth 0, new row) → 9 (depth 1, new row) → 20 (depth 1, appended after 9) → 15 (depth 2, new row) → 7 (depth 2).',
    time: 'O(n): every node is visited once.',
    space: 'O(n) for the output, plus O(h) for the recursion stack.',
    watch: [
      '`out` gets a new row the first time DFS goes deeper than it has been before.',
      'The marked row is `out[depth]`, where the current value goes.',
    ],
  },
  patterns: ['DFS with depth', 'BFS'],
  hints: [
    'The answer is a list of rows: row d holds the values at depth d, from left to right.',
    'Any traversal works if each node knows its depth. Pass `depth` down as a parameter.',
    'The first time you reach a depth (`depth == len(out)`), append a new empty row.',
    'Visit the left child before the right one so each row fills left to right. (The classic alternative: BFS with a queue, one level per loop.)',
  ],
  interview: {
    clarify: ['Values grouped by level, top to bottom and left to right?', 'Empty tree returns []?'],
    edgeCases: ['Empty tree', 'Single node', 'Path-shaped tree: one node per level', 'Missing children in the middle of a level'],
    bruteForce: 'Find the height h, then for each depth d walk the whole tree collecting the nodes at depth d: O(n·h).',
    optimize: 'One pass is enough. BFS handles one level per loop (`for _ in range(len(q))`); DFS with a depth parameter appends to `out[depth]`. Both O(n).',
    followUps: ['Zigzag level order (103).', 'Right side view (199): the last value of each row.', 'Write the BFS version with a deque.'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { inputs: { balanced: (n) => ({ root: gen.tree.complete(n) }), path: (n) => ({ root: gen.tree.skewed(n) }) } },
  notes: [
    { match: 'out = []', text: '`out[d]` will hold the values at depth d.' },
    { match: 'if node is None', text: 'Base case check: empty subtree?' },
    { match: 'return', exact: true, text: 'Nothing here: go back to the caller.' },
    { match: 'if depth == len(out)', text: 'Is this the first node we have seen at this depth?' },
    { match: 'out.append([])', text: 'First visit to this depth: open a new row.' },
    { match: 'out[depth].append', text: 'Add this value to the end of its row. Left-to-right DFS order keeps each row sorted left to right.' },
    { match: 'dfs(node.left', text: 'Children live one level deeper. Go left first.' },
    { match: 'dfs(node.right', text: 'Then the right child, also one level deeper.' },
    { match: 'dfs(root, 0)', text: 'Start at the root, depth 0.' },
    { match: 'return out', text: 'Every level is filled in.' },
  ],
  view: {
    subjectLabel: { dfs: 'depth {depth}' },
    arrays: { out: { pointers: [{ label: 'depth', expr: 'depth' }] } },
  },
} satisfies ProblemConfig;
