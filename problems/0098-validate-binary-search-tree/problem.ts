import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 98,
  slug: 'validate-binary-search-tree',
  title: 'Validate Binary Search Tree',
  difficulty: 'Medium',
  category: 'Trees',
  driver: 'result = Solution().isValidBST(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { root: '[2,1,3]' }, expected: 'true' },
    { label: 'Example 2', args: { root: '[5,1,4,null,null,3,6]' }, expected: 'false' },
    { label: 'The trap', args: { root: '[5,4,6,null,null,3,7]' }, expected: 'false' },
    { label: 'Valid, bigger', args: { root: '[8,3,10,1,6,null,14,null,null,4,7]' }, expected: 'true' },
  ],
  explain: {
    summary:
      'Return True if the tree is a valid binary search tree (BST): for every node, all values in its left subtree are smaller than it, and all values in its right subtree are larger.',
    steps: [
      "**The trap.** Checking only `left child < node < right child` is not enough. In `[5,4,6,null,null,3,7]`, node 3 is fine compared with its parent 6, but it sits in 5's right subtree, where every value must be larger than 5.",
      "So pass down an **allowed range** `(left, right)`, and require the node's value to be strictly inside it. The root can be anything: `(-inf, inf)`.",
      'Going **left**, every value must stay below the current node, so the upper bound becomes `node.val`: the child gets `(left, node.val)`.',
      'Going **right**, every value must stay above the current node, so the lower bound becomes `node.val`: the child gets `(node.val, right)`.',
      'An empty subtree is valid. The first node outside its range makes the answer False, and `and` stops all further checks.',
    ],
    example:
      "'The trap' example: 5 gets (-∞, ∞) ✓. 4 gets (-∞, 5) ✓. 6 gets (5, ∞) ✓. 3 gets (5, 6): 3 > 5 fails → False.",
    time: 'O(n): every node is checked once.',
    space: 'O(h): one waiting call per level.',
    watch: ['The label under the current node is its allowed range `(left, right)`.', "Try 'The trap': node 3 fails although its parent is fine."],
  },
  patterns: ['DFS', 'Pre-order', 'Range bounds'],
  hints: [
    "Checking only `left.val < node.val < right.val` for each parent and child is not enough. Can a grandchild break a rule set by its grandparent?",
    'Every node must fit in an open interval (low, high) that comes from all of its ancestors, not just its parent.',
    "Going left, the node's value becomes the new upper bound. Going right, it becomes the new lower bound.",
    'Recurse with `valid(node, low, high)` starting from (-inf, inf). An empty node is valid; a value outside its range means False right away.',
  ],
  interview: {
    clarify: [
      'Are duplicates allowed? If so, on which side? (LeetCode: no, both sides are strict.)',
      'Can values reach the 32-bit limits? (Then use infinities or None as bounds, not -2**31.)',
      'Is an empty tree valid? (Yes.)',
    ],
    edgeCases: [
      'Empty tree or a single node',
      'A deep node that breaks an ancestor rule: [5,4,6,null,null,3,7]',
      'Equal values: [2,2,2] is not a valid BST',
      'Values at the integer limits',
    ],
    bruteForce: 'For every node, scan its whole left subtree (all smaller?) and right subtree (all larger?): O(n²) on a path-shaped tree.',
    optimize: 'Pass down the range each node has to fit in, so every node is checked once against two numbers: O(n). Equivalent idea: an in-order traversal of a BST is strictly increasing, so compare each value with the previous one.',
    followUps: ['Do it iteratively with an explicit stack (in-order).', 'What changes if duplicates are allowed on the left?'],
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: {
    inputs: { balanced: (n) => ({ root: gen.tree.balancedBst(n) }), path: (n) => ({ root: gen.tree.skewedBst(n) }) },
    note: 'Valid BSTs, so every node gets checked (an invalid tree can stop early).',
  },
  notes: [
    { match: 'def valid', text: 'Define the helper. `(left, right)` is the open range this node must fall in.' },
    { match: 'if not node', text: 'Empty subtree?' },
    { match: 'return True', text: 'An empty subtree breaks no rules.' },
    { match: 'if not (node.val > left', text: 'Is the value strictly inside the allowed range?' },
    { match: 'return False', text: 'Out of range: this is not a valid BST.' },
    { match: 'valid(node.left, left, node.val)', text: 'Left side: values must stay below node.val. Right side: they must stay above it.' },
    { match: 'return (', text: 'Check both subtrees with tightened ranges.' },
    { match: 'return valid(root', text: 'Start with no limits: (-∞, ∞).' },
  ],
  view: { subjectLabel: { valid: '({left}, {right})' } },
} satisfies ProblemConfig;
