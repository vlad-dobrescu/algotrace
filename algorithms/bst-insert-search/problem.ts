import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'bst-insert-search',
  title: 'Binary search tree: insert and search',
  category: 'Trees',
  order: 3,
  blurb: 'Smaller left, larger right: each comparison throws away a whole subtree.',
  usedBy: [98, 230, 235, 701],
  driver: 'result = Solution().buildAndSearch(values, target)',
  inputs: [
    { name: 'values', kind: 'value' },
    { name: 'target', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Found', args: { values: '[5,3,8,1,4,9]', target: '4' }, expected: 'true' },
    { label: 'Missing', args: { values: '[5,3,8,1,4,9]', target: '7' }, expected: 'false' },
  ],
  explain: {
    summary: 'Build a binary search tree by inserting values one by one, then search it for `target`.',
    time: 'O(h) per insert or search, so building from n values costs O(n · h): about n · log₂ n for random input (1.7·10⁶ for 10⁵ values), but n²/2 for sorted input (5·10⁹).',
    space: 'O(n) for the nodes, plus O(h) recursion stack while inserting.',
  },
  lesson: {
    why: 'A sorted array finds a value in O(log n) with binary search, but inserting into it shifts up to n items. A **binary search tree** keeps the same order as a tree: every comparison with a node discards a whole subtree, so search *and* insert cost only the height of the tree, about log₂ n when it is balanced.',
    idea: 'A BST is binary search frozen into a tree. Standing at any node, you know the value you want is either here, somewhere on the left (everything smaller) or somewhere on the right (everything larger). One comparison throws away a whole subtree, so a search follows a single path from the root down. Insertion is the same search: walk down until you fall off the tree, and hang the new value exactly there.',
    terms: [
      ['BST rule', 'At every node, everything in the left subtree is smaller and everything in the right subtree is larger (here equal values go right).'],
      ['Height h', 'The number of nodes on the longest root-to-leaf path. A search or insert follows one path, so it costs O(h).'],
      ['Balanced', 'The height stays around log₂ n (17 for 10⁵ nodes). Built from sorted values, the tree is a path and h = n.'],
      ['Self-balancing tree', 'A BST that rotates nodes after inserts to keep h = O(log n): AVL and red-black trees. Python has none built in; `sortedcontainers.SortedList` plays the role.'],
      ['Successor', 'The next larger value: the leftmost node of the right subtree, or the nearest ancestor you went left from.'],
    ],
    steps: [
      {
        title: 'Search: go left or right',
        text: 'Compare `target` with `node.val`. Equal: found. Smaller: anything that could match is in the left subtree, so `node = node.left`. Larger: go right. Falling off the tree (`None`) means it is not there.',
      },
      {
        title: 'Insert: search, then attach where you fall off',
        text: 'Walk down exactly as in a search. The `None` you reach is the one spot where the BST rule allows the new value, so a new leaf goes there: `return TreeNode(val)`.',
      },
      {
        title: 'Re-attach on the way back up',
        text: '`insert(node, val)` returns the root of the subtree it was given: the new leaf for an empty spot, the same node otherwise. So `node.left = self.insert(node.left, val)` links the new leaf to its parent and changes nothing else.',
      },
      {
        title: 'The cost is the height, not n',
        text: 'Each step goes one level down, so a search or insert takes at most h comparisons. Balanced: about log₂ n. Sorted input: every value goes right of the previous one and h = n.',
      },
    ],
    trace: {
      caption: 'Insert `[5,3,8,1,4,9]` one by one, then search for 4.',
      head: ['Step', 'Path (comparisons)', 'Result'],
      rows: [
        ['insert 5', 'empty tree', '5 becomes the root'],
        ['insert 3', '3 < 5: left', 'left child of 5'],
        ['insert 8', '8 ≥ 5: right', 'right child of 5'],
        ['insert 1', '1 < 5: left, 1 < 3: left', 'left child of 3'],
        ['insert 4', '4 < 5: left, 4 ≥ 3: right', 'right child of 3'],
        ['insert 9', '9 ≥ 5: right, 9 ≥ 8: right', 'right child of 8'],
        ['search 4', '4 < 5: left, 4 > 3: right, 4 = 4', 'found after 3 comparisons'],
      ],
      note: 'The tree has height 3, so no search here takes more than 3 comparisons. The same values inserted sorted (1, 3, 4, 5, 8, 9) would build a path of height 6.',
    },
    template: {
      note: 'Search iteratively (no recursion needed), insert recursively by returning the subtree root, and validate with a range.',
      code: `def search(node, x):
    while node and node.val != x:
        node = node.left if x < node.val else node.right
    return node                               # None if absent

def insert(node, x):
    if not node:
        return TreeNode(x)
    if x < node.val:
        node.left = insert(node.left, x)
    else:
        node.right = insert(node.right, x)
    return node

def valid(node, lo=float('-inf'), hi=float('inf')):
    if not node:
        return True
    if not lo < node.val < hi:
        return False
    return valid(node.left, lo, node.val) and valid(node.right, node.val, hi)`,
    },
    variants: [
      ['Validate BST (98)', 'Pass the allowed `(lo, hi)` range down; the left child tightens `hi`, the right child tightens `lo`.'],
      ['k-th smallest (230)', 'In-order visits values in sorted order: stop after k nodes. With an explicit stack it stops early without walking the rest.'],
      ['LCA of a BST (235)', 'Walk down from the root: if both values are smaller go left, both larger go right, otherwise this node splits them and is the answer. O(h).'],
      ['Insert (701), Delete (450)', 'Delete: a node with two children takes its successor\'s value, then the successor is deleted from the right subtree.'],
      ['Floor / ceiling', 'Search for x and remember the last node where you went right (floor) or left (ceiling).'],
    ],
    spot: [
      'The problem says "binary search tree": use the rule to skip subtrees (235 LCA of a BST, 701 Insert).',
      '"Validate the BST": every node must lie in a range set by its ancestors.',
      '"k-th smallest", "in sorted order": an in-order walk of a BST visits the values sorted.',
    ],
    pitfalls: [
      'Validating by checking each node only against its own children: a value deep in 5\'s left subtree can still be larger than 5. Pass a (low, high) range down instead.',
      'Ignoring the returned subtree root: `self.insert(node.left, val)` without `node.left =` never attaches the new leaf.',
      'Assuming O(log n): without balancing, sorted input makes every operation O(n).',
      'Forgetting how duplicates are handled: decide (and say) whether equal values go left, right, or are rejected; 98 requires strict order.',
    ],
    edgeCases: [
      'Empty tree: search returns `None`, insert returns the new root.',
      'Inserting sorted values: the tree becomes a path of height n.',
      'Values at the integer limits in 98: use `-inf` / `inf` (or `None`) as the starting bounds, not the min/max int.',
      'Target equal to the root.',
    ],
    followUps: [
      ['What is the complexity?', 'O(h) per search or insert. Balanced: O(log n). Worst case (sorted input): O(n). Building from n inserts: O(n log n) to O(n²).'],
      ['How do you keep it balanced?', 'A self-balancing tree (AVL, red-black) rotates after inserts so h stays O(log n). In an interview, say so and use `SortedList` or a sorted array plus `bisect` when allowed.'],
      ['BST or hash map?', 'Hash map: O(1) lookups but no order. BST: O(log n) but it answers ordered questions: min, max, floor, ceiling, the k-th smallest, ranges.'],
      ['How do you build a balanced BST from a sorted array (108)?', 'Take the middle as the root and recurse on both halves: height log n, O(n) time.'],
    ],
    takeaway: 'Smaller goes left, larger goes right: each comparison discards a subtree. Search and insert walk one path, so they cost the height: log n if balanced, n if not.',
  },
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  scale: {
    inputs: {
      random: (n, r) => ({ values: gen.permutation(n, r), target: '0' }),
      sorted: (n) => ({ values: JSON.stringify(Array.from({ length: n }, (_, i) => i + 1)), target: '0' }),
    },
    note: 'Sorted values build a path: every insert walks the whole tree.',
  },
  notes: [
    { match: 'root = None', text: 'Start with an empty tree.' },
    { match: 'for v in values:', text: 'Insert the values one by one.' },
    { match: 'root = self.insert(root, v)', text: 'Insert returns the root (new on the first insert).' },
    { match: 'node = root', text: 'Now search from the root.' },
    { match: 'while node:', text: 'Until we fall off the tree.' },
    { match: 'if target == node.val', text: 'Is this the value?' },
    { match: 'return True', text: 'Found it.' },
    { match: 'node = node.left if', text: 'Smaller goes left, larger goes right: the other subtree cannot contain it.' },
    { match: 'return False', text: 'Fell off the tree: not present.' },
    { match: 'if not node:', text: 'Reached an empty spot?' },
    { match: 'return TreeNode(val)', text: 'This is where the value belongs: a new leaf.' },
    { match: 'if val < node.val', text: 'Smaller than this node?' },
    { match: 'node.left = self.insert', text: 'Insert into the left subtree and re-attach it.' },
    { match: 'node.right = self.insert', text: 'Insert into the right subtree and re-attach it.' },
    { match: 'return node', text: 'This subtree\'s root is unchanged.' },
  ],
  view: { badges: false },
} satisfies AlgorithmConfig;
