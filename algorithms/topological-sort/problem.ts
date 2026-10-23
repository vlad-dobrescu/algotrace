import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'topological-sort',
  title: "Topological sort (Kahn's algorithm)",
  category: 'Graphs',
  order: 4,
  blurb: 'Order tasks so every dependency comes first; leftovers mean a cycle.',
  usedBy: [207, 210, 269],
  driver: 'result = Solution().topoSort(n, edges)',
  inputs: [
    { name: 'n', kind: 'value' },
    { name: 'edges', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'DAG', args: { n: '6', edges: '[[0,2],[1,2],[1,3],[2,4],[3,4],[4,5]]' }, expected: '[0,1,2,3,4,5]' },
    { label: 'Cycle', args: { n: '3', edges: '[[0,1],[1,2],[2,1]]' }, expected: '[]' },
  ],
  explain: {
    summary: 'Edge `[u, v]` means "u must come before v". Return an order of all n nodes that respects every edge, or `[]` if a cycle makes that impossible.',
    time: 'O(V + E): each node is queued and popped once, and each edge lowers one indegree once.',
    space: 'O(V + E) for the adjacency list, the indegrees and the queue.',
  },
  lesson: {
    why: 'Course schedules, build systems and recipes have dependencies: "do u before v". You need an order of all the tasks that respects every dependency, or to know that none exists because some tasks wait on each other in a circle. Trying orders is n! work. **Kahn\'s algorithm** builds the order directly: keep taking a task that has nothing left to wait for.',
    idea: 'Getting dressed: socks before shoes, shirt before jacket. At any moment, something you can put on right now is an item with no unmet "before" rules left. Put it on, cross it off every rule it appears in, and some other item may now be free. Repeat. If you get stuck with items left and none of them free, the rules contradict each other in a circle (shoes before socks before shoes), and no valid order exists.',
    terms: [
      ['Directed edge u → v', '"u must come before v".'],
      ['Indegree', 'The number of edges pointing into a node: how many tasks it still waits for.'],
      ['Source', 'A node with indegree 0: nothing has to come before it, so it can go now.'],
      ['Topological order', 'An order of all the nodes in which every edge points forward. There can be several.'],
      ['DAG', 'A directed acyclic graph: directed edges and no cycles. Exactly the graphs that have a topological order.'],
      ['Kahn\'s algorithm', 'Topological sort by repeatedly removing sources (this lesson). The other way is DFS post-order, reversed.'],
    ],
    steps: [
      {
        title: 'Count the dependencies',
        text: 'For each edge u → v: `adj[u].append(v)` and `indegree[v] += 1`.',
      },
      {
        title: 'Start with the free tasks',
        text: 'Every node with indegree 0 waits for nothing and can go now: put them all in a queue.',
      },
      {
        title: 'Take a ready task, release its dependents',
        text: "Pop `node` and append it to `order`. Every edge out of it is now satisfied, so lower each neighbour's indegree by 1. A neighbour that reaches 0 has nothing left to wait for: queue it.",
      },
      {
        title: 'Missing nodes mean a cycle',
        text: 'If `order` ends with all n nodes, it is valid. If not, each leftover node waits on another leftover node, in a circle, and none of them ever reaches indegree 0. That is how Course Schedule (207) answers "impossible".',
      },
    ],
    trace: {
      caption: 'Edges `[[0,2],[1,2],[1,3],[2,4],[3,4],[4,5]]`: indegrees start as 0: 0, 1: 0, 2: 2, 3: 1, 4: 2, 5: 1.',
      head: ['Pop', 'Indegrees lowered', 'Newly ready', 'Queue after'],
      rows: [
        ['start', '', '0 and 1 (indegree 0)', '`[0, 1]`'],
        ['0', '2: 2 → 1', '', '`[1]`'],
        ['1', '2: 1 → 0, 3: 1 → 0', '2, 3', '`[2, 3]`'],
        ['2', '4: 2 → 1', '', '`[3]`'],
        ['3', '4: 1 → 0', '4', '`[4]`'],
        ['4', '5: 1 → 0', '5', '`[5]`'],
        ['5', '', '', '`[]`'],
      ],
      note: 'All 6 nodes reached `order = [0,1,2,3,4,5]`, so there is no cycle. With edges `[[0,1],[1,2],[2,1]]`, nodes 1 and 2 wait for each other, never reach 0, and the answer is `[]`.',
    },
    template: {
      note: 'Kahn\'s algorithm, plus the DFS version with three colors, which also finds cycles.',
      code: `from collections import defaultdict, deque

def topo(n, edges):                     # edges: u -> v means u before v
    adj, indeg = defaultdict(list), [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []     # [] = there is a cycle

def topo_dfs(n, adj):
    state = [0] * n                     # 0 new, 1 on the current path, 2 done
    order = []
    def dfs(u):
        if state[u] == 1:
            return False                # back to the current path: a cycle
        if state[u] == 2:
            return True
        state[u] = 1
        if not all(dfs(v) for v in adj[u]):
            return False
        state[u] = 2
        order.append(u)                 # after everything that depends on u
        return True
    ok = all(dfs(u) for u in range(n))
    return order[::-1] if ok else []`,
    },
    variants: [
      ['Course Schedule (207)', 'Only "is there an order?": run Kahn and check `len(order) == n`.'],
      ['Course Schedule II (210)', 'Return the order itself. Remember that `[a, b]` means b → a.'],
      ['Alien Dictionary (269)', 'Compare each pair of neighbouring words; the first differing letters give one edge. Then topological sort the letters. A word followed by its own prefix is invalid.'],
      ['Lexicographically smallest order', 'Use a min-heap instead of a queue for the sources.'],
      ['Longest path in a DAG / parallel scheduling', 'Process in topological order and relax `dist[v] = max(dist[v], dist[u] + 1)`; the number of Kahn rounds is the minimum number of semesters (1136).'],
    ],
    spot: [
      '"Prerequisites", "dependencies", "must come before", "the order of courses / tasks / builds".',
      '"Can all the courses be finished?": a cycle check on a directed graph.',
      'Recovering an order from pairwise comparisons (269 Alien Dictionary).',
    ],
    pitfalls: [
      'The edge direction backwards: in 207, `[a, b]` means "to take a you need b", so the edge is b → a.',
      'Forgetting nodes that appear in no edge: they have indegree 0 and belong in the order too.',
      'Not checking `len(order) == n`: a cycle silently gives a shorter list.',
      'Using a visited set without the "on the current path" state in DFS: a node reached twice through different branches looks like a cycle when it is not.',
      'Duplicate edges: they add to the indegree twice, which is fine as long as they are also in `adj` twice.',
    ],
    edgeCases: [
      'No edges: any order of the n nodes works.',
      'A self-loop `[a, a]`: a cycle of length 1; no order exists.',
      'Several components: Kahn handles them, because every source starts in the queue.',
      'n = 1.',
    ],
    followUps: [
      ['Complexity?', 'O(V + E): each node is queued once and each edge lowers one indegree once. Space O(V + E) for the adjacency list.'],
      ['Is the order unique?', 'Only if the queue never holds more than one node at a time, which means the order is forced (a Hamiltonian path through the DAG).'],
      ['Kahn or DFS?', 'Kahn: iterative, no recursion limit, gives the cycle check for free. DFS: shorter when you already have a DFS; reverse the post-order.'],
      ['How would you find the nodes on the cycle?', 'The nodes that never reach indegree 0 are on a cycle or after one; a DFS that hits a node "on the current path" can print the path from there.'],
    ],
    takeaway: "Count indegrees and queue every node at 0. Pop, append to the order, lower the neighbours' indegrees and queue those that reach 0. Nodes that never come out sit on a cycle.",
  },
  complexity: { time: 'O(V + E)', space: 'O(V + E)' },
  scale: { inputs: { dag: (n, r) => ({ n: String(n), edges: gen.dag(n, r) }) } },
  notes: [
    { match: 'adj = defaultdict(list)', text: 'node → nodes that depend on it.' },
    { match: 'indegree = [0] * n', text: 'How many dependencies each node still waits for.' },
    { match: 'for u, v in edges', text: 'Read each "u before v" edge.' },
    { match: 'adj[u].append(v)', text: 'v depends on u.' },
    { match: 'indegree[v] += 1', text: 'One more dependency for v.' },
    { match: 'q = deque(i for i', text: 'Start with every node that has no dependencies.' },
    { match: 'order = []', text: 'The topological order being built.' },
    { match: 'while q:', text: 'Any node ready to go?' },
    { match: 'node = q.popleft()', text: 'Take a ready node.' },
    { match: 'order.append(node)', text: 'It goes next in the order.' },
    { match: 'for nei in adj[node]', text: 'Every node that was waiting for it...' },
    { match: 'indegree[nei] -= 1', text: '...has one dependency fewer.' },
    { match: 'if indegree[nei] == 0', text: 'All of its dependencies done?' },
    { match: 'q.append(nei)', text: 'It is ready now.' },
    { match: 'return order if', text: 'Fewer than n nodes means a cycle blocked the rest.' },
  ],
  view: { graph: { adj: 'adj', nodes: 'n', directed: true } },
} satisfies AlgorithmConfig;
