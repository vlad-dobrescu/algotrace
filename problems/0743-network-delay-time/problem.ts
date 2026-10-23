import type { ProblemConfig } from '../../src/core/problem.ts';

const network = (n: number, rand: () => number) => {
  const times: number[][] = [];
  for (let v = 2; v <= n; v++) times.push([1 + Math.floor(rand() * (v - 1)), v, 1 + Math.floor(rand() * 9)]);
  for (let i = 0; i < n; i++) { const u = 1 + Math.floor(rand() * n); const v = 1 + Math.floor(rand() * n); if (u !== v) times.push([u, v, 1 + Math.floor(rand() * 9)]); }
  return { times: JSON.stringify(times), n: String(n), k: '1' };
};

export default {
  id: 743,
  slug: 'network-delay-time',
  title: 'Network Delay Time',
  difficulty: 'Medium',
  category: 'Advanced Graphs',
  driver: 'result = Solution().networkDelayTime(times, n, k)',
  inputs: [{ name: 'times', kind: 'value' }, { name: 'n', kind: 'value' }, { name: 'k', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { times: '[[2,1,1],[2,3,1],[3,4,1]]', n: '4', k: '2' }, expected: '2' },
    { label: 'Shortcut', args: { times: '[[1,2,4],[1,3,1],[3,2,1],[2,4,1],[3,4,5]]', n: '4', k: '1' }, expected: '3' },
    { label: 'Example 3', args: { times: '[[1,2,1]]', n: '2', k: '2' }, expected: '-1' },
  ],
  explain: {
    summary: 'A signal starts at node `k` of a network of n nodes; `times[i] = [u, v, w]` means it takes w time to travel from u to v (one way). Return how long until every node has received it, or -1 if some never do.',
    steps: [
      '**Each node receives the signal along its shortest path from k**, so the answer is the largest shortest-path distance. Edge weights are positive, so *Dijkstra\'s algorithm* computes all of them.',
      '**Dijkstra: always settle the closest unsettled node.** A min-heap holds `(distance, node)` candidates. The smallest distance popped for a node is final: any other route would go through a node that is at least as far already, and weights are positive.',
      '**Skip stale entries.** A node can be pushed several times with different distances; the first pop wins, later ones are skipped (`if n1 in visit`).',
      '**Relax the neighbours.** For each outgoing edge, push `(w1 + w2, n2)`, the distance through this node.',
      'Nodes are settled in increasing distance, so `t` ends as the largest one. If fewer than n nodes were settled, some are unreachable.',
    ],
    example: '"Shortcut" from 1: pop 1 (0) and push 2 at 4 and 3 at 1. Pop 3 (1): push 2 at 2, 4 at 6. Pop 2 (2): push 4 at 3. Pop 2 (4): stale, skip. Pop 4 (3). All four settled: 3.',
    time: 'O(E log E): every edge pushes at most one heap entry (E = len(times)).',
    space: 'O(V + E) for the adjacency lists and the heap.',
    watch: ['`visit` grows in order of distance; `t` is the distance of the last node settled.'],
  },
  patterns: ['Dijkstra', 'Shortest path', 'Heap'],
  hints: [
    'When does node v receive the signal?',
    'After the length of the shortest path from k to v. The answer is the maximum of those.',
    'Dijkstra with a min-heap of (distance, node): pop the closest, skip it if already settled, push its neighbours with the extra edge weight.',
  ],
  interview: {
    clarify: ['Directed edges? (yes)', 'Positive weights? (yes, which Dijkstra needs)', 'Nodes 1..n? (yes)'],
    edgeCases: ['Unreachable node (-1)', 'n = 1 (0)', 'Several edges between the same pair'],
    bruteForce: 'Bellman-Ford: relax every edge n − 1 times, O(V·E).',
    optimize: 'With non-negative weights, Dijkstra settles each node once: O(E log E) with a heap.',
    followUps: ['Negative weights: Bellman-Ford.', 'Cheapest Flights Within K Stops (787).', 'Path With Minimum Effort (1631).'],
  },
  complexity: { time: 'O(E log E)', space: 'O(V + E)' },
  scale: { inputs: { random: (n, r) => network(n, r) } },
  notes: [
    { match: 'edges = defaultdict(list)', text: 'Node -> list of (neighbour, travel time).' },
    { match: 'for u, v, w in times', text: 'Each directed edge u → v taking w.' },
    { match: 'edges[u].append((v, w))', text: 'Record it.' },
    { match: 'minHeap = [(0, k)]', text: 'Candidates (distance, node); the source is at distance 0.' },
    { match: 'visit = set()', text: 'Nodes whose shortest distance is final.' },
    { match: 't = 0', text: 'Distance of the last node settled.' },
    { match: 'while minHeap', text: 'While candidates remain.' },
    { match: 'w1, n1 = heapq.heappop(minHeap)', text: 'The closest candidate.' },
    { match: 'if n1 in visit', text: 'Already settled with a shorter distance?' },
    { match: 'continue', text: 'A stale entry: skip it.' },
    { match: 'visit.add(n1)', text: 'Its distance w1 is now final.' },
    { match: 't = w1', text: 'The signal reaches n1 at time w1.' },
    { match: 'for n2, w2 in edges[n1]', text: 'Edges out of n1.' },
    { match: 'if n2 not in visit', text: 'Neighbour not settled yet?' },
    { match: 'heapq.heappush(minHeap, (w1 + w2, n2))', text: 'Offer it the distance through n1.' },
    { match: 'return t if len(visit) == n else -1', text: 'The last arrival time, if every node was reached.' },
  ],
} satisfies ProblemConfig;
