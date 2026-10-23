import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 105,
  slug: 'construct-binary-tree-from-preorder-and-inorder-traversal',
  title: 'Construct Binary Tree from Preorder and Inorder Traversal',
  difficulty: 'Medium',
  category: 'Trees',
  driver: 'result = Solution().buildTree(preorder, inorder)',
  inputs: [
    { name: 'preorder', kind: 'value' },
    { name: 'inorder', kind: 'value' },
  ],
  output: 'tree',
  examples: [
    { label: 'Example 1', args: { preorder: '[3,9,20,15,7]', inorder: '[9,3,15,20,7]' }, expected: '[3,9,20,null,null,15,7]' },
    { label: 'Bigger', args: { preorder: '[1,2,4,5,3,6,7]', inorder: '[4,2,5,1,6,3,7]' }, expected: '[1,2,3,4,5,6,7]' },
    { label: 'Example 2', args: { preorder: '[-1]', inorder: '[-1]' }, expected: '[-1]' },
  ],
  explain: {
    summary: 'Rebuild a binary tree from two traversals of it: `preorder` and `inorder`. All values are unique.',
    steps: [
      '**Preorder** lists node, then left subtree, then right subtree. So `preorder[0]` is always the root of the current (sub)tree.',
      '**Inorder** lists left subtree, then node, then right subtree. Find the root in `inorder` at index `mid`: everything before it belongs to the left subtree, everything after it to the right subtree. So the left subtree has exactly `mid` nodes.',
      'In preorder, the root is followed by the `mid` left-subtree values, then the right-subtree values. So left = `preorder[1:mid+1]` and right = `preorder[mid+1:]`.',
      'Recurse on each half with the matching slices. An empty list means an empty subtree (`None`).',
      "Note on this version: the left call gets `inorder[:mid + 1]`, which also includes the root itself at the end. It still works, because that extra value is never looked up (it is not in the left preorder slice). `inorder[:mid]` is the exact left part.",
    ],
    example:
      'preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]: the root is 3, at mid = 1 in inorder. So the left part is [9] (1 node) and the right part is [15,20,7]. Recursing on the right: its root is 20 (next in preorder), with 15 on its left and 7 on its right.',
    time: 'O(n²): every call slices the lists and runs `inorder.index`, both O(n). With a value → index dictionary and index bounds instead of slices it becomes O(n).',
    space: 'O(n²) in the worst case for all the slices alive on a deep stack. The tree itself is O(n).',
    watch: [
      'The arrays show the slices of the current call. They shrink as the recursion goes deeper.',
      'A new node appears on its own first, then jumps into place when its parent assigns `root.left` / `root.right`.',
    ],
  },
  patterns: ['Divide and conquer', 'Recursion'],
  hints: [
    'The first value of preorder is always the root.',
    'Find that root in inorder: everything to its left is the left subtree, everything to its right is the right subtree.',
    'If the root is at index mid of inorder, the left subtree has mid nodes. So its preorder is preorder[1:mid + 1], and the right subtree gets preorder[mid + 1:].',
    'Recurse on the matching slices. For O(n): store value → index of inorder in a dict and pass index bounds instead of slices.',
  ],
  interview: {
    clarify: ['Are all values distinct? (Needed: with duplicates the root position in inorder is ambiguous.)', 'Are both lists guaranteed to describe the same tree?'],
    edgeCases: ['Single node', 'Left path: each preorder value is the left child of the one before', 'Right path', 'Empty lists'],
    bruteForce: 'Slice the lists and call `inorder.index` in every call (this solution): O(n²) on a path-shaped tree.',
    optimize: 'Precompute `pos = {v: i for i, v in enumerate(inorder)}` and recurse on index ranges, reading preorder left to right with one shared pointer: O(n).',
    followUps: ['Construct from inorder and postorder (106).', 'Why do preorder + postorder not always determine the tree?'],
  },
  complexity: { time: 'O(n²)', space: 'O(n²)' },
  scale: {
    inputs: { balanced: (n) => gen.tree.orders(n, 'balanced'), path: (n) => gen.tree.orders(n, 'skewed') },
    note: 'The traversals of a balanced tree and of a left path, with values 1..n.',
  },
  notes: [
    { match: 'if not preorder or not inorder', text: 'Nothing left to build?' },
    { match: 'return None', text: 'Empty slice → empty subtree.' },
    { match: 'root = TreeNode(preorder[0])', text: 'Preorder starts with the root of this subtree.' },
    { match: 'mid = inorder.index', text: 'Find the root in inorder: left of it is the left subtree, right of it is the right subtree.' },
    { match: 'root.left = self.buildTree', text: 'Build the left subtree from the next `mid` preorder values. When it returns, attach it.' },
    { match: 'root.right = self.buildTree', text: 'Build the right subtree from the remaining values, then attach it.' },
    { match: 'return root', text: 'This subtree is complete.' },
  ],
  view: {
    badges: false,
    arrays: {
      preorder: { pointers: [{ label: 'root', expr: '0' }] },
      inorder: { pointers: [{ label: 'mid', expr: 'mid' }] },
    },
  },
} satisfies ProblemConfig;
