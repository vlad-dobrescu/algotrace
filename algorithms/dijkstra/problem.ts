import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'dijkstra',
  title: "Dijkstra's shortest paths with a heap",
  category: 'Advanced Graphs',
  order: 1,
  blurb: 'Always settle the closest unsettled node next; a min-heap finds it in O(log n).',
  usedBy: [743, 787, 778, 1631],
  driver: 'result = Solution().shortestPaths(n, edges, src)',
  inputs: [
    { name: 'n', kind: 'value' },
    { name: 'edges', kind: 'value' },
    { name: 'src', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: '5 nodes', args: { n: '5', edges: '[[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,5],[3,4,3]]', src: '0' }, expected: '[0,3,1,4,7]' },
    { label: 'Unreachable', args: { n: '3', edges: '[[0,1,2]]', src: '0' }, expected: '[0,2,-1]' },
  ],
  explain: {
    summary: 'Edges `[u, v, w]` are one-way roads of length w ≥ 0. Return the shortest distance from `src` to every node (-1 if unreachable).',
    time: 'O(E log E): every edge pushes at most one candidate, and each push or pop costs O(log E). About 1.7·10⁶ steps for E = 10⁵.',
    space: 'O(V + E) for the adjacency list, the heap (up to E candidates) and `dist`.',
  },
  lesson: {
    why: "BFS finds shortest paths when every edge costs the same. With lengths (travel times, prices), the node reached in the fewest edges is not always the closest: 0 → 1 directly may cost 4 while 0 → 2 → 1 costs 3. **Dijkstra's algorithm** always settles the closest unsettled node next, and a min-heap finds that node in O(log E) instead of a scan over all of them.",
    idea: 'Imagine fire spreading from the start node along every road at the same speed. The node it reaches first is the closest one; the next one it reaches is the next closest, and so on. When the fire reaches a node, the time it took is that node\'s shortest distance, and from there it races along that node\'s roads. A min-heap of "the fire could reach node v at time t" events tells you which one happens next.',
    terms: [
      ['Weighted edge `[u, v, w]`', 'A one-way road from u to v of length w ≥ 0.'],
      ['Candidate', 'A pair `(distance, node)` in the heap: "node can be reached at this distance". A node can have several, from different paths.'],
      ['Settled', 'A node whose shortest distance is known for sure and stored in `dist`.'],
      ['Relaxation', 'Trying to improve a neighbour: if `d + w` beats what v has so far, v gets a new candidate.'],
      ['Lazy deletion', '`heapq` cannot lower an existing entry, so a node may sit in the heap several times; stale entries are skipped when popped.'],
    ],
    steps: [
      {
        title: 'Build the adjacency list with weights',
        text: '`adj[u].append((v, w))` for each edge.',
      },
      {
        title: 'Start with the source at distance 0',
        text: '`heap = [(0, src)]`. Tuples compare by their first item, so the heap orders candidates by distance.',
      },
      {
        title: 'Pop the closest candidate and settle it',
        text: '`d, node = heappop(heap)`. If `node` is unsettled, `d` is its shortest distance: any other path would have to leave the settled nodes through some candidate already at least `d` away, and lengths are never negative, so it cannot end up shorter.',
      },
      {
        title: 'Skip outdated candidates',
        text: 'A node can sit in the heap several times. Once it is settled, its later, longer candidates are useless: `if node in dist: continue`. Leaving them in the heap is simpler than updating them.',
      },
      {
        title: 'Offer the neighbours',
        text: 'For each road `(nei, w)` to an unsettled node, push `(d + w, nei)`. Nodes that are never settled are unreachable: -1.',
      },
    ],
    trace: {
      caption: 'Edges `[[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,5],[3,4,3]]`, from node 0. Candidates are `(distance, node)`.',
      head: ['Pop', 'Action', 'Pushed', 'Heap after'],
      rows: [
        ['(0, 0)', 'settle 0 at 0', '(4, 1), (1, 2)', '`(1,2) (4,1)`'],
        ['(1, 2)', 'settle 2 at 1', '(3, 1), (6, 3)', '`(3,1) (4,1) (6,3)`'],
        ['(3, 1)', 'settle 1 at 3: via 2 beats the direct road of 4', '(4, 3)', '`(4,1) (4,3) (6,3)`'],
        ['(4, 1)', '1 is settled: skip', '', '`(4,3) (6,3)`'],
        ['(4, 3)', 'settle 3 at 4', '(7, 4)', '`(6,3) (7,4)`'],
        ['(6, 3)', '3 is settled: skip', '', '`(7,4)`'],
        ['(7, 4)', 'settle 4 at 7', '', 'empty'],
      ],
      note: 'The answer is `[0,3,1,4,7]`. Node 1 was first seen at distance 4, but popping in distance order reached the shorter 0 → 2 → 1 first.',
    },
    template: {
      note: 'The interview version. `dist` doubles as the settled set; a popped node that is already settled is a stale entry.',
      code: `import heapq
from collections import defaultdict

def dijkstra(n, edges, src):
    adj = defaultdict(list)
    for u, v, w in edges:
        adj[u].append((v, w))             # add (u, w) to adj[v] too if undirected
    dist = {}
    heap = [(0, src)]                      # (distance, node): distance first
    while heap:
        d, u = heapq.heappop(heap)
        if u in dist:
            continue                       # stale: u was settled more cheaply
        dist[u] = d
        for v, w in adj[u]:
            if v not in dist:
                heapq.heappush(heap, (d + w, v))
    return dist                            # unreachable nodes are missing`,
    },
    variants: [
      ['Network Delay Time (743)', 'Run from k; the answer is the largest distance, or −1 if some node is missing.'],
      ['Path With Minimum Effort (1631)', 'The cost of a path is its largest step, not the sum: the candidate is `max(d, step)`. Dijkstra still works because the cost never decreases along a path.'],
      ['Swim in Rising Water (778)', 'Same: the cost is the highest cell on the path.'],
      ['Cheapest Flights Within K Stops (787)', 'A stop limit breaks plain Dijkstra (a cheaper path with more stops can block a valid one). Use Bellman-Ford for k + 1 rounds, or Dijkstra over `(node, stops)` states.'],
      ['Grid Dijkstra', 'Nodes are cells; neighbours are the 4 directions; the weight is the cell value or the height difference.'],
      ['Prim\'s MST (1584)', 'Almost the same loop, but the heap key is the edge weight `w`, not `d + w`.'],
    ],
    spot: [
      '"Shortest / cheapest / fastest path" where edges cost different amounts (743 Network Delay Time).',
      'A grid or graph where each move has a cost and you want the minimum total (1631 uses the max along the path instead of the sum).',
      'Non-negative weights. With negative weights, use Bellman-Ford instead.',
    ],
    pitfalls: [
      'Negative edges: a settled distance can later be beaten, and the answers come out wrong.',
      'Forgetting the "already settled" skip: much more work, and wrong answers if `dist` is overwritten on every pop.',
      'Pushing `(node, distance)`: the heap then orders by node number instead of distance.',
      'Using BFS because "it is a shortest path": BFS ignores weights.',
      'Stopping early at the target is fine, but only when the target is *popped*, not when it is first pushed.',
    ],
    edgeCases: [
      'Unreachable nodes: they never enter `dist`; report −1 or infinity.',
      'Several edges between the same pair: all are pushed; the cheapest wins.',
      'Zero-weight edges: allowed.',
      'Source equals target: distance 0.',
    ],
    followUps: [
      ['What is the complexity?', 'O(E log E): every edge can push one candidate, and each push or pop is O(log E). Since E ≤ V², log E ≤ 2 log V, so it is also written O(E log V). Space O(V + E).'],
      ['Why does it fail with negative weights?', 'It assumes a popped distance can never improve, since any other path continues from a farther node and edges only add. A negative edge breaks that. Use Bellman-Ford: V − 1 rounds of relaxing every edge, O(V · E), and it detects negative cycles.'],
      ['How do you get the path itself?', 'Record `parent[v] = u` when v is settled through u (push `(d + w, v, u)`), then walk back from the target.'],
      ['What if all weights are 1 (or 0 and 1)?', 'Plain BFS (or 0-1 BFS with a deque) is O(V + E), faster than Dijkstra.'],
    ],
    takeaway: 'Pop the closest candidate from a min-heap; if its node is new, that distance is final and each neighbour gets a candidate `d + w`. Skip nodes already settled. O(E log E).',
  },
  complexity: { time: 'O(E log E)', space: 'O(V + E)' },
  notes: [
    { match: 'adj = defaultdict(list)', text: 'node → list of (neighbour, weight).' },
    { match: 'for u, v, w in edges', text: 'Read each weighted edge.' },
    { match: 'adj[u].append((v, w))', text: 'A road from u to v of length w.' },
    { match: 'dist = {}', text: 'Final distances of settled nodes.' },
    { match: 'heap = [(0, src)]', text: 'Candidates (distance, node): start at the source.' },
    { match: 'while heap:', text: 'Candidates left?' },
    { match: 'd, node = heappop(heap)', text: 'The closest candidate.' },
    { match: 'if node in dist', text: 'Already settled with a shorter distance?' },
    { match: 'continue', exact: true, text: 'Outdated candidate: skip it.' },
    { match: 'dist[node] = d', text: 'Settle it: this is its shortest distance.' },
    { match: 'for nei, w in adj[node]', text: 'Roads out of this node.' },
    { match: 'if nei not in dist', text: 'Neighbour not settled yet?' },
    { match: 'heappush(heap, (d + w, nei))', text: 'New candidate: through this node, d + w.' },
    { match: 'return [dist.get', text: 'Distances in node order (-1 = unreachable).' },
  ],
  view: { graph: { adj: 'adj', nodes: 'n', directed: true } },
} satisfies AlgorithmConfig;
