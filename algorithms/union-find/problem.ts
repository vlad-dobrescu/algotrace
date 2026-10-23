import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'union-find',
  title: 'Union-find (disjoint sets): count components',
  category: 'Graphs',
  order: 5,
  blurb: 'Every set is a tree; its root names the set. Merging is linking two roots.',
  usedBy: [323, 684, 261, 1584, 128],
  driver: 'result = Solution().countComponents(n, edges)',
  inputs: [
    { name: 'n', kind: 'value' },
    { name: 'edges', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Two groups', args: { n: '6', edges: '[[0,1],[1,2],[3,4],[2,0]]' }, expected: '3' },
    { label: 'Chain', args: { n: '5', edges: '[[0,1],[1,2],[2,3],[3,4]]' }, expected: '1' },
  ],
  explain: {
    summary: 'Given n nodes and undirected edges, count the connected components.',
    time: 'O((V + E) · α(V)), effectively O(V + E): one pair of `find` calls per edge, each nearly constant.',
    space: 'O(V) for `par` and `rank`.',
  },
  lesson: {
    why: 'You get edges one by one and must keep answering "are a and b connected?" or "how many separate groups are there?". A BFS after every edge costs O(V + E) each time. **Union-find** keeps the groups as small trees in one array: merging two groups and finding a node\'s group are both nearly O(1), so the whole edge list takes about O(V + E).',
    idea: 'Every group elects a leader, and every member knows someone closer to the leader (maybe the leader). To find your group, follow "who do you report to?" until you reach someone who reports to themselves. To merge two groups, the leader of one simply starts reporting to the leader of the other. Two tricks keep the chains short: hang the smaller group under the bigger one, and whenever you climb a chain, make the people you pass report to someone higher up.',
    terms: [
      ['Disjoint sets', 'Groups that never share a node: every node is in exactly one.'],
      ['`par` (parent) array', '`par[x]` points toward the root of x\'s group. A root points to itself, and the root names the group.'],
      ['`find(x)`', 'Follow parents up to the root.'],
      ['`union(a, b)`', 'Merge the groups of a and b by hanging one root under the other.'],
      ['Union by size (or rank)', 'Always hang the smaller tree under the larger, so trees stay shallow: height at most log₂ n.'],
      ['Path compression', 'While climbing in `find`, point nodes closer to the root (here: to their grandparent), so later finds are shorter.'],
      ['α(n)', 'The inverse Ackermann function: with both tricks, each operation costs O(α(n)), and α(n) ≤ 4 for any n you will ever see.'],
    ],
    steps: [
      {
        title: 'Start with n groups of one',
        text: '`par = list(range(n))`: every node is its own root, and `components = n`.',
      },
      {
        title: 'find: climb to the root',
        text: 'While `x != par[x]`, move up. Two nodes are in the same group exactly when `find` gives the same root for both.',
      },
      {
        title: 'union: link two roots',
        text: 'Find both roots. If they are equal, the nodes are already connected: no merge (in 684 Redundant Connection, that edge closes a cycle). Otherwise hang one root under the other and do `components -= 1`.',
      },
      {
        title: 'Keep the trees flat',
        text: '*Union by size*: hang the smaller tree under the bigger one, so a tree only gets taller when its size at least doubles, and heights stay below log₂ n. *Path compression*: during `find`, `par[x] = par[par[x]]` makes each node on the way skip a level.',
      },
      {
        title: 'Together: practically O(1)',
        text: 'With both tricks a `find` costs O(α(n)), where α, the inverse Ackermann function, is below 5 for any n you will ever meet.',
      },
    ],
    trace: {
      caption: '`n = 6`, edges `[[0,1],[1,2],[3,4],[2,0]]`.',
      head: ['Edge', 'Roots', 'Action', '`par` after', 'Components'],
      rows: [
        ['start', '', 'every node is its own root', '`[0,1,2,3,4,5]`', '6'],
        ['0–1', '0, 1', 'hang 1 under 0', '`[0,0,2,3,4,5]`', '5'],
        ['1–2', '0, 2', 'hang 2 under 0, the bigger tree', '`[0,0,0,3,4,5]`', '4'],
        ['3–4', '3, 4', 'hang 4 under 3', '`[0,0,0,3,3,5]`', '3'],
        ['2–0', '0, 0', 'same root: no merge (this edge closes a cycle)', '`[0,0,0,3,3,5]`', '3'],
      ],
      note: 'The groups are {0,1,2}, {3,4} and {5}: 3 components.',
    },
    template: {
      note: 'A reusable class. `union` returns whether it merged, which is exactly what cycle detection and component counting need.',
      code: `class DSU:
    def __init__(self, n):
        self.par = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while x != self.par[x]:
            self.par[x] = self.par[self.par[x]]   # path halving
            x = self.par[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                           # already connected
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.par[rb] = ra                          # smaller under larger
        self.size[ra] += self.size[rb]
        return True`,
    },
    variants: [
      ['Number of Connected Components (323)', 'Start with n components; every successful union removes one.'],
      ['Redundant Connection (684)', 'The first edge whose `union` returns `False` joins two nodes that were already connected: it closes a cycle.'],
      ['Graph Valid Tree (261)', 'Exactly n − 1 edges and no failed union.'],
      ['Kruskal\'s MST (1584)', 'Sort edges by weight; add each edge whose union succeeds. Stop after n − 1 edges.'],
      ['Longest Consecutive Sequence (128)', 'Union x with x + 1 when both are present; the largest size is the answer (a set-based scan is simpler).'],
      ['Accounts Merge (721), islands over time (305)', 'Union items that share something (an email, an adjacent land cell) as they appear.'],
    ],
    spot: [
      '"Number of connected components", "are these two connected?", "redundant connection".',
      'Edges arrive one at a time and you must answer after each.',
      "Kruskal's minimum spanning tree (1584): add the cheapest edge whose ends are in different groups.",
    ],
    pitfalls: [
      'Hanging node a under node b instead of root under root: the groups end up only partly merged.',
      'Comparing `par[a] == par[b]` instead of `find(a) == find(b)`: a parent is not always a root.',
      'Skipping both optimizations: a chain of unions can build a path n long, and `find` becomes O(n).',
      'Updating the size of the wrong root (the one that was hung below).',
      'Nodes labelled 1..n (684): size the arrays `n + 1`, or subtract 1.',
    ],
    edgeCases: [
      'No edges: n components.',
      'An edge from a node to itself: `find(a) == find(a)`, so union fails; in 684 that would be the redundant edge.',
      'Duplicate edges: the second one fails to union (a cycle of length 2 in an undirected multigraph).',
      'Node labels that are not integers (emails, strings): map each to an index first, or keep `par` as a dict.',
    ],
    followUps: [
      ['What is the complexity?', 'O(α(n)) amortized per operation with both tricks, practically O(1). With only one of them, O(log n). With neither, O(n) in the worst case. Space O(n).'],
      ['Union-find or BFS/DFS?', 'For a fixed graph and one question, BFS/DFS is just as good. Union-find wins when edges arrive over time and you answer after each one, or when you only ever need "same group?".'],
      ['Can it remove edges?', 'Not efficiently. If all removals are known in advance, process the edges in reverse as additions (offline trick).'],
      ['How do you list the members of each group?', 'After all unions, bucket every node by `find(x)`.'],
    ],
    takeaway: 'Each group is a tree in one `par` array, named by its root. `find` climbs to the root; `union` links two roots. Union by size plus path compression makes both practically O(1).',
  },
  complexity: { time: 'O(V + E)', space: 'O(V)' },
  scale: { inputs: { random: (n, r) => ({ n: String(n), edges: gen.edges(n, n, r) }) } },
  notes: [
    { match: 'par = list(range(n))', text: 'Every node starts as the root of its own set.' },
    { match: 'rank = [1] * n', text: 'Size of each root\'s tree.' },
    { match: 'def find(x)', text: 'Root of x\'s set.' },
    { match: 'while x != par[x]', text: 'Not at a root yet?' },
    { match: 'par[x] = par[par[x]]', text: 'Path compression: point x at its grandparent.' },
    { match: 'x = par[x]', text: 'Move up.' },
    { match: 'return x', text: 'x is a root.' },
    { match: 'ra, rb = find(a), find(b)', text: 'The two roots.' },
    { match: 'if ra == rb', text: 'Already in the same set?' },
    { match: 'return 0', text: 'No merge: this edge closes a cycle.' },
    { match: 'if rank[ra] < rank[rb]', text: 'Make `ra` the bigger tree.' },
    { match: 'ra, rb = rb, ra', text: 'Swap so the smaller tree goes under the bigger one.' },
    { match: 'par[rb] = ra', text: 'Merge: hang root rb under root ra.' },
    { match: 'rank[ra] += rank[rb]', text: 'The merged tree is bigger now.' },
    { match: 'return 1', text: 'One merge happened.' },
    { match: 'components = n', text: 'Start with n separate components.' },
    { match: 'for a, b in edges', text: 'Each edge may merge two components.' },
    { match: 'components -= union(a, b)', text: 'One fewer component per real merge.' },
    { match: 'return components', text: 'Sets left.' },
  ],
  view: { recursion: false },
} satisfies AlgorithmConfig;
