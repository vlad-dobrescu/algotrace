import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'graph-traversal',
  title: 'Graphs: adjacency list, BFS and DFS',
  category: 'Graphs',
  order: 3,
  blurb: 'Build the adjacency list from edges, then visit every reachable node once.',
  usedBy: [133, 323, 261, 684, 127],
  driver: 'result = Solution().traverse(n, edges)',
  inputs: [
    { name: 'n', kind: 'value' },
    { name: 'edges', kind: 'value' },
  ],
  output: 'value',
  examples: [{ label: '6 nodes', args: { n: '6', edges: '[[0,1],[0,2],[1,3],[2,3],[3,4],[2,5]]' }, expected: '[[0,1,2,3,5,4],[0,1,3,2,5,4]]' }],
  explain: {
    summary: 'Turn an edge list into an adjacency list, then list the nodes reachable from 0 in BFS order and in DFS order.',
    time: 'O(V + E): each node is visited once and each edge is looked at twice, once from each end.',
    space: 'O(V + E) for the adjacency list; O(V) for the visited sets, the queue and the recursion.',
  },
  lesson: {
    why: 'Graph problems hand you an **edge list** `[[u, v], …]`, which can only answer "who are the neighbours of this node?" by scanning all E edges. Exploring asks that question at every step, so the first thing to do is build an **adjacency list** that answers it in one lookup. Then BFS or DFS visits everything reachable, and a visited set makes sure each node is handled once, even though graphs have cycles.',
    idea: 'A graph is a map of cities and roads. Exploring it is like spreading a rumour: everyone who hears it tells their neighbours. Without a rule, people would keep re-telling each other forever around every loop of roads; so each person remembers "I already heard it" and stays quiet the second time. BFS spreads the rumour in waves (everyone 1 road away, then 2…); DFS follows one road as far as it goes before trying the next.',
    terms: [
      ['Graph', 'Nodes (V of them) connected by edges (E of them). Undirected: an edge works both ways. Directed: only from u to v.'],
      ['Edge list', 'The input as pairs `[[u, v], …]`. Finding one node\'s neighbours means scanning all E pairs.'],
      ['Adjacency list', 'A map from each node to the list of its neighbours. Built in one pass over the edges; total size 2E for an undirected graph.'],
      ['Cycle', 'A path that comes back to where it started. It is why graph traversals need a visited set and tree traversals do not.'],
      ['Connected component', 'A group of nodes that can all reach each other; there are no edges between different components.'],
      ['`defaultdict(list)`', 'A dict that creates an empty list for a new key, so `adj[u].append(v)` works without setting up every node first.'],
    ],
    steps: [
      {
        title: 'Build the adjacency list',
        text: '`adj = {i: [] for i in range(n)}`, then for each edge `adj[u].append(v)` and `adj[v].append(u)`: both directions, because the graph is undirected.',
      },
      {
        title: 'BFS: a queue, marked when queued',
        text: 'Start with `seen = {0}` and `q = deque([0])`. Pop a node, record it, and queue each neighbour not in `seen`, adding it to `seen` at that moment so it is never queued twice. Nodes come out in order of distance from 0.',
      },
      {
        title: 'DFS: recursion, marked on entry',
        text: '`dfs(node)` adds `node` to `visit`, records it, then calls `dfs` on each unvisited neighbour. It follows one path as deep as it goes before backing up; the call stack is the current path.',
      },
      {
        title: 'Pick by the question',
        text: 'Shortest path with equal edge costs, or anything by levels: BFS. Reachability, components, cycle detection: either one, often DFS because it is shorter to write.',
      },
    ],
    trace: {
      caption: 'Edges `[[0,1],[0,2],[1,3],[2,3],[3,4],[2,5]]`, so `adj = {0: [1,2], 1: [0,3], 2: [0,3,5], 3: [1,2,4], 4: [3], 5: [2]}`.',
      head: ['Walk', 'Visit', 'Then'],
      rows: [
        ['BFS', '0', 'queue 1, 2'],
        ['BFS', '1', 'queue 2, 3'],
        ['BFS', '2', 'queue 3, 5 (3 is already seen)'],
        ['BFS', '3', 'queue 5, 4'],
        ['BFS', '5, then 4', 'queue empty'],
        ['DFS', '0', 'first unvisited neighbour: 1'],
        ['DFS', '1', 'stack 0 → 1; next: 3'],
        ['DFS', '3', 'stack 0 → 1 → 3; next: 2'],
        ['DFS', '2', 'stack 0 → 1 → 3 → 2; next: 5 (0 and 3 are visited)'],
        ['DFS', '5', 'dead end: back up to 3'],
        ['DFS', '4', 'stack 0 → 1 → 3 → 4; then every call returns'],
      ],
      note: 'BFS gives `[0,1,2,3,5,4]`, in order of distance from 0. DFS gives `[0,1,3,2,5,4]`: one long path first.',
    },
    template: {
      note: 'Build, then traverse every component. The DFS is iterative here so deep graphs do not hit the recursion limit.',
      code: `from collections import defaultdict, deque

adj = defaultdict(list)
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)                  # drop this line for a directed graph

def bfs(src):                         # nodes in order of distance from src
    dist = {src: 0}
    q = deque([src])
    while q:
        node = q.popleft()
        for nei in adj[node]:
            if nei not in dist:       # mark when queued
                dist[nei] = dist[node] + 1
                q.append(nei)
    return dist

def dfs(src, seen):                   # iterative DFS with an explicit stack
    stack = [src]
    seen.add(src)
    while stack:
        node = stack.pop()
        for nei in adj[node]:
            if nei not in seen:
                seen.add(nei)
                stack.append(nei)

seen, components = set(), 0
for node in range(n):                 # every component, not just node 0's
    if node not in seen:
        dfs(node, seen)
        components += 1`,
    },
    variants: [
      ['Count components (323)', 'Start a traversal from every unvisited node; each start is a new component. Or union-find.'],
      ['Graph Valid Tree (261)', 'A tree has exactly n − 1 edges and is connected: check `len(edges) == n - 1`, then that one traversal reaches all n nodes.'],
      ['Clone Graph (133)', 'DFS or BFS with a dict `old → copy`; the dict is also the visited set.'],
      ['Shortest path, unweighted (127 Word Ladder)', 'BFS from the source; the first time you reach the target is the shortest. Nodes can be implicit (words, states) with neighbours generated on the fly.'],
      ['Cycle in an undirected graph (684)', 'DFS remembering the parent: a visited neighbour that is not the parent closes a cycle. Or union-find.'],
      ['Cycle in a directed graph (207)', 'Three colors: unvisited, on the current path, done. A neighbour on the current path is a cycle. Or topological sort.'],
    ],
    spot: [
      'Input given as edges, prerequisites, or "a is connected to b".',
      '"Number of connected components", "is it a valid tree", "clone the graph".',
      '"Fewest steps" between states (127 Word Ladder): BFS over the states.',
    ],
    pitfalls: [
      'Adding an undirected edge only one way: half of the neighbours go missing.',
      'No visited set: a cycle sends the traversal around forever.',
      'Starting only from node 0 when the graph can be disconnected: loop over all nodes and start a traversal from each unvisited one.',
      'In BFS, marking when popped instead of when queued: a node can be queued many times.',
      'Building the adjacency list with `adj = {i: [] for i in range(n)}` and then meeting node labels that are not 0..n−1 (strings, 1-indexed): `KeyError`. Use `defaultdict(list)`.',
    ],
    edgeCases: [
      'No edges: every node is its own component.',
      'Isolated nodes that never appear in `edges`: they still count (loop over `range(n)`).',
      'Self-loops `[u, u]` and duplicate edges: harmless with a visited set.',
      'A disconnected graph: a single traversal from 0 misses parts.',
    ],
    followUps: [
      ['What is the complexity?', 'O(V + E): every node is visited once and every adjacency list is scanned once (each undirected edge twice). Space O(V + E) for the list, O(V) for visited and the queue or stack.'],
      ['Adjacency list or matrix?', 'List: O(V + E) memory, fast to scan neighbours; right for sparse graphs (E ≪ V²). Matrix: O(V²) memory, O(1) "is there an edge u–v?"; fine for dense or tiny graphs.'],
      ['BFS or DFS?', 'Shortest path with equal costs, or levels: BFS. Everything else (reachability, components, cycles, topological order): either; DFS is often shorter.'],
      ['What if edges have weights?', 'BFS no longer gives shortest paths. Use Dijkstra (non-negative weights) or 0-1 BFS (weights 0 and 1).'],
    ],
    takeaway: 'Edges → adjacency list first. Then BFS (a queue, mark when queued) or DFS (recursion, mark on entry), with a visited set because graphs have cycles. O(V + E).',
  },
  complexity: { time: 'O(V + E)', space: 'O(V + E)' },
  scale: { inputs: { random: (n, r) => ({ n: String(n), edges: gen.edges(n, 2 * n, r) }) }, note: 'n nodes, 2n random edges.' },
  notes: [
    { match: 'adj = {i: []', text: 'Adjacency list: node → neighbours.' },
    { match: 'for u, v in edges', text: 'Read the edges.' },
    { match: 'adj[u].append(v)', text: 'Undirected: v is a neighbour of u...' },
    { match: 'adj[v].append(u)', text: '...and u is a neighbour of v.' },
    { match: 'bfs_order = []', text: 'BFS first.' },
    { match: 'seen = {0}', text: 'Nodes already queued (start: node 0).' },
    { match: 'q = deque([0])', text: 'The BFS queue.' },
    { match: 'while q:', text: 'Nodes waiting to be visited?' },
    { match: 'node = q.popleft()', text: 'Visit the oldest queued node.' },
    { match: 'bfs_order.append(node)', text: 'Record it.' },
    { match: 'for nei in adj[node]', text: 'Look at each neighbour.' },
    { match: 'if nei not in seen', text: 'Not queued yet?' },
    { match: 'seen.add(nei)', text: 'Mark it now, so it is queued only once.' },
    { match: 'q.append(nei)', text: 'Visit it later.' },
    { match: 'dfs_order = []', text: 'Now DFS.' },
    { match: 'visit = set()', text: 'Nodes already visited by DFS.' },
    { match: 'visit.add(node)', text: 'Mark this node visited.' },
    { match: 'dfs_order.append(node)', text: 'Record it.' },
    { match: 'if nei not in visit', text: 'Not visited yet?' },
    { match: 'dfs(nei)', text: 'Go deeper through this neighbour first.' },
    { match: 'dfs(0)', text: 'Start the DFS at node 0.' },
    { match: 'return [bfs_order, dfs_order]', text: 'Both orders.' },
  ],
  view: { recursion: false },
} satisfies AlgorithmConfig;
