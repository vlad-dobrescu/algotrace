import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'tree-traversals',
  title: 'DFS orders: pre-order, in-order, post-order',
  category: 'Trees',
  order: 1,
  blurb: 'One recursive walk, three moments to "visit" a node, and when to use each.',
  usedBy: [226, 104, 100, 98, 230, 105, 124, 297],
  driver: 'result = Solution().traversals(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'value',
  examples: [
    { label: 'Small', args: { root: '[1,2,3,4,5]' }, expected: '[[1,2,4,5,3],[4,2,5,1,3],[4,5,2,3,1]]' },
    { label: 'BST', args: { root: '[4,2,6,1,3,5,7]' }, expected: '[[4,2,1,3,6,5,7],[1,2,3,4,5,6,7],[1,3,2,5,7,6,4]]' },
  ],
  explain: {
    summary: 'Walk a binary tree depth-first and record the node values in pre-order, in-order and post-order at the same time.',
    time: 'O(n): every node is entered once, with O(1) work at each of its three moments; the n + 1 empty children cost one quick call each.',
    space: 'O(h) for the recursion stack: about log₂ n frames if balanced (17 for 10⁵ nodes), n if the tree is a path. Plus O(n) for the three output lists.',
  },
  lesson: {
    why: "Almost every tree problem is a walk over the nodes with some work at each one. Depth-first search does the walk in three lines of recursion; the real decision is *when* during a node's call you do the work. That moment decides whether information flows down the tree (pre-order), comes out sorted for a BST (in-order), or flows back up from the children (post-order).",
    idea: 'Walk around a tree like tracing its outline with a pencil, starting at the root and keeping the tree on your left. You pass every node three times: when you arrive from above, between its left and right subtrees, and when you leave back upward. Pre-order, in-order and post-order are just "write the value at the first, second or third pass". Choosing the moment is choosing which way information flows: down to the children, in sorted order, or up from them.',
    terms: [
      ['Binary tree', 'Each node has a value and at most two children, `left` and `right` (`None` when missing).'],
      ['Root, leaf', 'The root is the top node (no parent); a leaf has no children.'],
      ['Subtree', 'A node together with everything below it.'],
      ['Depth-first search (DFS)', 'Go all the way down one branch before backing up to the next. The call stack remembers where to come back to.'],
      ['Pre-order', 'Node, then left subtree, then right subtree. The node is handled before its children: information flows *down*.'],
      ['In-order', 'Left subtree, node, right subtree. On a binary search tree this visits the values in sorted order.'],
      ['Post-order', 'Left, right, then node. The node is handled after both children: their answers flow *up* (height, sums, "is it balanced").'],
      ['Height h', 'The number of nodes on the longest path from the root down: log₂ n for a balanced tree, n for a path.'],
    ],
    steps: [
      {
        title: 'Stop at empty subtrees',
        text: '`if not node: return`. A leaf has two `None` children, so this is where every branch ends.',
      },
      {
        title: 'A call passes its node three times',
        text: '`dfs(node)` is at the node before going left, again between the two children, and again after the right subtree. Doing the work at one of those three moments gives the three orders.',
      },
      {
        title: 'Pre-order: on arrival (node, left, right)',
        text: '`pre.append(node.val)` before the children. A parent is handled before anything below it, so use it to pass information *down* (the depth, an allowed range) or to copy or serialize a tree (297).',
      },
      {
        title: 'In-order: between the children (left, node, right)',
        text: 'The left subtree is recorded before the node and the right one after. On a binary search tree that gives the values in sorted order (98 Validate BST, 230 Kth Smallest).',
      },
      {
        title: 'Post-order: on leaving (left, right, node)',
        text: 'Both subtrees are finished first, so the node can use its children\'s answers: height, diameter, max path sum (104, 543, 124). Most "return a value up the tree" problems are post-order.',
      },
    ],
    trace: {
      caption: 'Tree `[1,2,3,4,5]`: 1 has children 2 and 3, and 2 has children 4 and 5. The three lists after each moment.',
      head: ['Moment', 'pre', 'in', 'post'],
      rows: [
        ['arrive at 1', '1', '', ''],
        ['arrive at 2', '1 2', '', ''],
        ['leaf 4: arrive, between, leave', '1 2 4', '4', '4'],
        ['back in 2, between its children', '1 2 4', '4 2', '4'],
        ['leaf 5', '1 2 4 5', '4 2 5', '4 5'],
        ['leave 2', '1 2 4 5', '4 2 5', '4 5 2'],
        ['back in 1, between its children', '1 2 4 5', '4 2 5 1', '4 5 2'],
        ['leaf 3', '1 2 4 5 3', '4 2 5 1 3', '4 5 2 3'],
        ['leave 1', '1 2 4 5 3', '4 2 5 1 3', '4 5 2 3 1'],
      ],
      note: 'Same walk, same order of calls; only the moment of recording differs.',
    },
    template: {
      note: 'Most tree problems are one of these two shapes. Bottom-up returns a value from each call; top-down passes the state down as parameters. The iterative in-order is worth knowing for very deep trees and for 230 / 173.',
      code: `# Bottom-up (post-order): the answer for a node from its children's answers
def height(node):
    if not node:
        return 0
    return 1 + max(height(node.left), height(node.right))

# Top-down (pre-order): pass what the node needs from its ancestors
def dfs(node, depth):
    if not node:
        return
    visit(node, depth)
    dfs(node.left, depth + 1)
    dfs(node.right, depth + 1)

# In-order without recursion: an explicit stack
def inorder(root):
    out, stack, cur = [], [], root
    while cur or stack:
        while cur:                 # go left as far as possible
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        out.append(cur.val)        # the in-order moment
        cur = cur.right
    return out`,
    },
    variants: [
      ['Bottom-up value (104 Max Depth, 110 Balanced, 543 Diameter)', 'Return a value per subtree; combine at the parent. For "best path through a node" (124, 543) return one thing (the best downward path) and update a global answer with another (left + right).'],
      ['Top-down state (1448 Good Nodes, 112 Path Sum)', 'Pass the max so far, the remaining sum, or the allowed range as parameters.'],
      ['Validate a BST (98)', 'Pre-order with a range: `dfs(node, lo, hi)`, each child narrows it. Or in-order and check the values increase.'],
      ['Two trees at once (100 Same Tree, 572 Subtree)', 'Recurse on pairs `(a, b)`: both `None` is equal; one `None` is not; otherwise compare values and recurse on both sides.'],
      ['Build from traversals (105)', 'Pre-order\'s first value is the root; its position in the in-order list splits left and right subtrees.'],
      ['Serialize (297)', 'Pre-order with a marker for `None` writes enough to rebuild the exact tree.'],
    ],
    spot: [
      "An answer for the whole tree built from the children's answers: post-order.",
      'Each node needs something from its ancestors (depth, the path so far, a valid range): pre-order, passing it as a parameter.',
      'A binary search tree and anything about sorted order or the k-th value: in-order.',
    ],
    pitfalls: [
      'Forgetting the `None` base case: `node.left` on `None` raises `AttributeError`.',
      'Working at the wrong moment: computing a height in pre-order means the children have not been measured yet.',
      'Very deep trees: a path of 10⁴ nodes passes Python\'s default recursion limit; use an explicit stack or `sys.setrecursionlimit`.',
      'Returning the wrong thing from a "global answer" recursion (124): the value returned to the parent can only use *one* child, because a path cannot fork.',
      'Using a mutable default argument (`def dfs(node, path=[])`): the same list is shared by every call.',
    ],
    edgeCases: [
      'Empty tree (`root = None`): every traversal returns `[]`; height is 0.',
      'A single node: it is both root and leaf.',
      'A path-shaped tree (every node has one child): height = n, so recursion is n deep.',
      'Negative values (124): a child\'s path may be worth less than 0; take `max(0, child)`.',
    ],
    followUps: [
      ['Time and space of a DFS?', 'O(n) time: each node is entered once and does O(1) work. O(h) space for the call stack: O(log n) balanced, O(n) for a path.'],
      ['Can you do it with O(1) extra space?', 'Morris traversal: temporarily point each in-order predecessor\'s `right` to the current node, then undo it. O(n) time, O(1) space; rarely required, good to mention.'],
      ['Recursive or iterative?', 'Recursive is shorter and expected unless the depth can exceed about 1,000 in Python; then use an explicit stack.'],
      ['Which order for which problem?', 'Need the children first → post-order. Need the ancestors first → pre-order. Need sorted order of a BST → in-order. Need levels → BFS.'],
    ],
    takeaway: 'One recursive walk: a base case for `None`, then left and right. Record on arrival (pre), in between (in) or on leaving (post), depending on which way the information has to flow.',
  },
  complexity: { time: 'O(n)', space: 'O(h)' },
  scale: { inputs: { balanced: (n) => ({ root: gen.tree.complete(n) }), skewed: (n) => ({ root: gen.tree.skewed(n) }) } },
  notes: [
    { match: 'pre, ino, post = [], [], []', text: 'Three output lists, one per order.' },
    { match: 'if not node:', text: 'Empty subtree?' },
    { match: 'return', exact: true, text: 'Nothing here: go back.' },
    { match: 'pre.append', text: 'Pre-order: record on the way down, before the children.' },
    { match: 'dfs(node.left)', text: 'Visit the whole left subtree.' },
    { match: 'ino.append', text: 'In-order: record between the left and right subtrees.' },
    { match: 'dfs(node.right)', text: 'Visit the whole right subtree.' },
    { match: 'post.append', text: 'Post-order: record on the way up, after both children.' },
    { match: 'dfs(root)', text: 'Start at the root.' },
    { match: 'return [pre, ino, post]', text: 'All three orders.' },
  ],
  view: { badges: false },
} satisfies AlgorithmConfig;
