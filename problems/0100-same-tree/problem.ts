import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 100,
  slug: 'same-tree',
  title: 'Same Tree',
  difficulty: 'Easy',
  category: 'Trees',
  driver: 'result = Solution().isSameTree(p, q)',
  inputs: [
    { name: 'p', kind: 'tree' },
    { name: 'q', kind: 'tree' },
  ],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { p: '[1,2,3]', q: '[1,2,3]' }, expected: 'true' },
    { label: 'Example 2', args: { p: '[1,2]', q: '[1,null,2]' }, expected: 'false' },
    { label: 'Example 3', args: { p: '[1,2,1]', q: '[1,1,2]' }, expected: 'false' },
  ],
  explain: {
    summary: 'Given the roots `p` and `q` of two trees, return True if they have exactly the same shape and the same value at every position.',
    steps: [
      'Walk both trees **in lockstep**. Each call compares one position: `p` in the first tree, `q` at the same spot in the second.',
      '**Both empty** → this position matches: return True.',
      "**Exactly one empty** → the shapes differ: return False. The first check already ruled out 'both empty', so `not q or not p` here means 'exactly one is missing'.",
      '**Different values** → return False.',
      'Otherwise this position matches, so the trees are equal only if the left subtrees match **and** the right subtrees match. `and` **short-circuits**: if the left comparison returns False, the right one is never called.',
    ],
    time: 'O(n): at most one call per position, and it stops at the first mismatch.',
    space: 'O(h): one waiting call per level.',
    watch: [
      'The two amber nodes are the pair being compared right now.',
      'In Example 2 the mismatch is a position where one tree has a node and the other has an empty slot.',
    ],
  },
  patterns: ['DFS', 'Two trees in lockstep'],
  hints: [
    'Two trees are the same when the roots match, the left subtrees are the same and the right subtrees are the same.',
    'Handle the empty cases first: both empty is True, exactly one empty is False.',
    'Then compare the two values, and recurse on (p.left, q.left) and (p.right, q.right).',
  ],
  interview: {
    clarify: ['"Same" means same shape and same value at every position?', 'Can either tree be empty?'],
    edgeCases: ['Both empty', 'Exactly one empty', 'Same values, different shape: [1,2] vs [1,null,2]', 'Same shape, one value differs deep down'],
    bruteForce: 'Serialize both trees (with markers for empty children) and compare the two strings: O(n) time, but O(n) extra memory.',
    optimize: 'Walk both trees together and stop at the first difference: O(n) time, O(h) for the stack, no strings.',
    followUps: ['Iterative version with a queue of (p, q) pairs.', 'Subtree of Another Tree (572) reuses this check at every node.'],
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: {
    inputs: {
      balanced: (n) => ({ p: gen.tree.complete(n), q: gen.tree.complete(n) }),
      path: (n) => ({ p: gen.tree.skewed(n), q: gen.tree.skewed(n) }),
    },
    note: 'Two identical trees: the worst case, every pair gets compared.',
  },
  notes: [
    { match: 'if not q and not p', text: 'Both positions empty?' },
    { match: 'return True', text: 'Both empty: this position matches.' },
    { match: 'if not q or not p', text: "Exactly one empty? (Both-empty was ruled out by the line above.)" },
    { match: 'if q.val != p.val', text: 'Both nodes exist: do their values differ?' },
    { match: 'return False', text: 'Mismatch found. False travels all the way up.' },
    { match: 'return self.isSameTree(p.left', text: 'Compare the left pair, and only if that matched, the right pair (`and` short-circuits).' },
  ],
} satisfies ProblemConfig;
