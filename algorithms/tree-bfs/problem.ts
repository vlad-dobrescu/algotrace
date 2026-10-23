import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'tree-bfs',
  title: 'BFS on a tree: level by level with a queue',
  category: 'Trees',
  order: 2,
  blurb: 'A queue visits nodes in order of depth; `len(q)` at the start of a round is one level.',
  usedBy: [102, 199, 1448],
  driver: 'result = Solution().averageOfLevels(root)',
  inputs: [{ name: 'root', kind: 'tree' }],
  output: 'value',
  examples: [
    { label: 'Example', args: { root: '[3,9,20,null,null,15,7]' }, expected: '[3.0,14.5,11.0]' },
    { label: 'Full', args: { root: '[1,2,3,4,5,6,7]' }, expected: '[1.0,2.5,5.5]' },
  ],
  explain: {
    summary: 'Return the average value of the nodes on each level of a binary tree.',
    time: 'O(n): every node is appended once and popped once, O(1) each.',
    space: "O(w), where w is the widest level. A full tree's last level holds about n/2 nodes, so up to O(n).",
  },
  lesson: {
    why: 'DFS goes deep first, so nodes of the same level are visited far apart in time. When the question is about levels (the average of each level, the rightmost node of each level, the shallowest leaf), you want the nodes in order of depth: all of depth 0, then all of depth 1, and so on. A queue does exactly that, and `len(q)` at the start of a round tells you where one level ends.',
    idea: 'Drop a stone in a pond: the ripples reach everything at distance 1, then everything at distance 2, and so on. BFS explores a tree the same way, using a queue as the waiting line: whatever was discovered first gets processed first, so nodes come out in order of depth. Counting how many nodes are in the line when a round starts tells you exactly how many belong to the current level.',
    terms: [
      ['Breadth-first search (BFS)', 'Visit nodes in order of distance from the start: the root, then its children, then their children.'],
      ['Queue', 'First in, first out: add at the back, take from the front. `collections.deque` does both in O(1) (`append`, `popleft`).'],
      ['Level d', 'All nodes d edges below the root.'],
      ['Width w', 'The largest number of nodes on one level: up to about n/2 (the last level of a full tree). The queue holds at most about one level and a half.'],
      ['`list.pop(0)`', 'Removing from the front of a Python list shifts every other item: O(n). That is why BFS uses `deque.popleft()`.'],
    ],
    steps: [
      {
        title: 'Start with the root in the queue',
        text: '`q = deque([root])`. The queue holds the nodes waiting to be visited, in the order they will be visited.',
      },
      {
        title: 'Children go to the back',
        text: 'When a node is popped from the front, its children are appended at the back. They wait behind every node already queued, all of which are on the current level or the next, so levels never mix.',
      },
      {
        title: 'Freeze the level size',
        text: 'At the start of a round, `size = len(q)`: right now the queue holds exactly the current level. Pop exactly `size` nodes. The children they add are the next level, and this round does not touch them.',
      },
      {
        title: 'Finish the level, then report it',
        text: 'Sum the popped values and append `total / size`. The loop ends when a round adds no children and the queue is empty.',
      },
      {
        title: 'Use a deque, not a list',
        text: '`list.pop(0)` shifts every remaining item: O(n) per pop, O(n²) in total. `deque.popleft()` is O(1).',
      },
    ],
    trace: {
      caption: '`root = [3,9,20,null,null,15,7]`.',
      head: ['Round', 'Queue at start', '`size`', 'Popped (children pushed)', 'Average'],
      rows: [
        ['1', '`[3]`', '1', '3 (push 9, 20)', '3 / 1 = 3.0'],
        ['2', '`[9, 20]`', '2', '9; 20 (push 15, 7)', '29 / 2 = 14.5'],
        ['3', '`[15, 7]`', '2', '15; 7', '22 / 2 = 11.0'],
      ],
      note: 'After round 3 the queue is empty, so the loop ends with `[3.0, 14.5, 11.0]`.',
    },
    template: {
      note: 'Level-order BFS. Everything level-shaped is this loop with different work in the middle.',
      code: `from collections import deque

def levels(root):
    if not root:
        return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):          # exactly the nodes of this level
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)                 # or its average, max, last item...
    return res`,
    },
    variants: [
      ['Level Order Traversal (102)', 'Append each level\'s list.'],
      ['Right Side View (199)', 'Keep the last node of each level (`level[-1]`).'],
      ['Zigzag (103)', 'Reverse every other level before appending, or fill a `deque` from the other side.'],
      ['Minimum depth (111)', 'Return the level number of the first leaf you pop: BFS finds the shallowest one first, without visiting deeper levels.'],
      ['Connect next pointers (116)', 'Within a level, link each popped node to the next one in the queue.'],
      ['BFS on graphs and grids', 'The same loop plus a `visited` set, because graphs can reach a node twice. Unweighted shortest paths.'],
    ],
    spot: [
      '"Level by level", "each level", "zigzag", "right side view", "largest value in each row".',
      '"Minimum depth", "fewest steps": BFS reaches the closest answers first.',
      'On graphs and grids: shortest paths when every edge costs the same.',
    ],
    pitfalls: [
      'Reading `len(q)` while popping instead of once per round: the level mixes with the next one. `range(len(q))` evaluates once, which is why it works.',
      'Appending `None` children: check `if node.left:` first.',
      'An empty tree: `deque([None])` crashes on `node.val`; return `[]` first when `root` is `None`.',
      'Using a list with `pop(0)`: O(n) per pop, O(n²) overall on wide trees.',
      'Integer division by accident: `total / size` is a float in Python 3 (what you want here); `//` would floor it.',
    ],
    edgeCases: [
      'Empty tree: return `[]`.',
      'Only a root: one level.',
      'A path-shaped tree: n levels of one node each; the queue never holds more than one.',
      'A full tree: the last level holds about n/2 nodes, so the queue is O(n) at its peak.',
    ],
    followUps: [
      ['Time and space?', 'O(n) time: each node is pushed and popped once. O(w) space for the queue, where w is the widest level: up to n/2.'],
      ['Could you do it with DFS?', 'Yes: pass the depth as a parameter and append to `res[depth]`. Same O(n) time, O(h) space instead of O(w); BFS is still the natural fit for "first / nearest".'],
      ['BFS or DFS for the minimum depth?', 'BFS: it stops at the first leaf, so on a lopsided tree it can visit far fewer nodes. DFS must explore every branch.'],
    ],
    takeaway: 'A queue visits nodes in order of depth. Freeze `size = len(q)` at the start of each round, pop exactly that many, and you are processing one level.',
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { inputs: { balanced: (n) => ({ root: gen.tree.complete(n) }), random: (n, r) => ({ root: gen.tree.random(n, r) }) } },
  notes: [
    { match: 'res = []', text: 'One average per level.' },
    { match: 'q = deque([root])', text: 'The queue starts with the root.' },
    { match: 'while q:', text: 'Another level to process?' },
    { match: 'total = 0', text: 'Sum of this level.' },
    { match: 'size = len(q)', text: 'Right now the queue holds exactly one level.' },
    { match: 'for _ in range(size)', text: 'Pop exactly the nodes of this level.' },
    { match: 'node = q.popleft()', text: 'Take the node at the front of the queue.' },
    { match: 'total += node.val', text: 'Add it to the level sum.' },
    { match: 'if node.left:', text: 'Has a left child?' },
    { match: 'q.append(node.left)', text: 'It joins the back of the queue (next level).' },
    { match: 'if node.right:', text: 'Has a right child?' },
    { match: 'q.append(node.right)', text: 'It joins the back of the queue (next level).' },
    { match: 'res.append(total / size)', text: 'Level done: store its average.' },
    { match: 'return res', text: 'Every level processed.' },
  ],
} satisfies AlgorithmConfig;
