import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 572,
  slug: 'subtree-of-another-tree',
  title: 'Subtree of Another Tree',
  difficulty: 'Easy',
  category: 'Trees',
  driver: 'result = Solution().isSubtree(root, subRoot)',
  inputs: [
    { name: 'root', kind: 'tree' },
    { name: 'subRoot', kind: 'tree' },
  ],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { root: '[3,4,5,1,2]', subRoot: '[4,1,2]' }, expected: 'true' },
    { label: 'Example 2', args: { root: '[3,4,5,1,2,null,null,null,null,0]', subRoot: '[4,1,2]' }, expected: 'false' },
  ],
  explain: {
    summary: 'Return True if `subRoot` appears inside `root`: some node of `root` whose entire subtree (all of its descendants) is identical to `subRoot`.',
    steps: [
      '`same(a, b)` is exactly LeetCode 100 (Same Tree): it checks that two trees match position by position.',
      '`isSubtree(root, subRoot)` tries **every node** of `root` as a possible starting point and asks: does the subtree starting here equal `subRoot`?',
      'If yes, return True. If not, try the left subtree, then the right subtree. `or` **short-circuits**: as soon as one part returns True, the rest are skipped.',
      "**Base case.** An empty `root` contains nothing, so return False. (`subRoot` always has at least one node.)",
    ],
    example:
      'In Example 2, the node 4 looks like `subRoot` at first: same value, same children 1 and 2. But its child 2 has an extra child 0, so `same` fails one level deeper.',
    time: 'O(m·n): up to m starting nodes in `root`, and each `same` check can walk up to n nodes of `subRoot`.',
    space: 'O(h): the height of `root` (for `isSubtree`) plus the depth of one `same` comparison.',
    watch: [
      '`root` / `a` walk the big tree, `b` walks `subRoot`. The amber pair is being compared.',
      'Each failed `same` check stops at the first mismatch.',
    ],
  },
  patterns: ['DFS', 'Tree comparison'],
  hints: [
    'subRoot is a subtree of root when it is the same tree as the subtree starting at some node of root.',
    'You already know how to check two trees for equality (Same Tree, 100).',
    'Try every node of root as the starting point: same(root, subRoot) or isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot).',
  ],
  interview: {
    clarify: ['A subtree means a node and all of its descendants, not just a matching top part?', 'Can subRoot be empty?'],
    edgeCases: [
      'subRoot equals root',
      'Matching top part but extra nodes below: [3,4,5,1,2,null,null,null,null,0] vs [4,1,2]',
      'Repeated values in root',
      'subRoot is a single leaf',
    ],
    bruteForce: 'Run `same` from every node of root: O(m·n). That is this solution, and it is accepted.',
    optimize: 'Serialize both trees with null markers and search one string inside the other (KMP), or compare subtree hashes: O(m + n).',
    followUps: ['Get O(m + n) with serialization + KMP, or with hashing.'],
  },
  complexity: { time: 'O(m·n)', space: 'O(h)' },
  scale: {
    inputs: {
      'all ones': (n) => ({ root: JSON.stringify(Array(n).fill(1)), subRoot: '[1,1,1,1,1,1,1,1,1,1,1,1,1,1,2]' }),
    },
    note: 'root is n ones; subRoot (m = 15) never matches, so `same` runs from every node and walks up to m nodes each time.',
  },
  notes: [
    { match: 'def same', text: 'Define the Same Tree helper.' },
    { match: 'if not a and not b', text: 'Both positions empty?' },
    { match: 'if not a or not b', text: 'Exactly one empty: the shapes differ.' },
    { match: 'if a.val != b.val', text: 'Both nodes exist: do their values differ?' },
    { match: 'return same(a.left', text: 'Left pair must match, then the right pair (`and` short-circuits).' },
    { match: 'if not root:', text: 'Ran out of tree: no starting point left here.' },
    { match: 'return (same(root, subRoot)', text: 'Does the subtree starting here match? If not, look in the left subtree, then the right (`or` short-circuits).' },
  ],
} satisfies ProblemConfig;
