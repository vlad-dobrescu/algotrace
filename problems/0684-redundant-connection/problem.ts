import type { ProblemConfig } from '../../src/core/problem.ts';

/** A random tree on 1..n plus one extra edge that closes a cycle. */
const treePlusOne = (n: number, rand: () => number) => {
  const edges: number[][] = [];
  for (let v = 2; v <= n; v++) edges.push([1 + Math.floor(rand() * (v - 1)), v]);
  edges.push([1, n]);
  return JSON.stringify(edges);
};

export default {
  id: 684,
  slug: 'redundant-connection',
  title: 'Redundant Connection',
  difficulty: 'Medium',
  category: 'Graphs',
  driver: 'result = Solution().findRedundantConnection(edges)',
  inputs: [{ name: 'edges', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { edges: '[[1,2],[1,3],[2,3]]' }, expected: '[2,3]' },
    { label: 'Example 2', args: { edges: '[[1,2],[2,3],[3,4],[1,4],[1,5]]' }, expected: '[1,4]' },
  ],
  explain: {
    summary: 'A tree on nodes 1..n had one extra edge added, creating exactly one cycle. Return an edge whose removal leaves a tree; if several work, return the one that appears last in `edges`.',
    steps: [
      '**Add edges one by one and watch for a cycle.** The first edge whose two ends are already connected closes the cycle. Since the edges before it formed no cycle, it is the last of the cycle\'s edges in the input: exactly the answer.',
      '**Union-find answers "already connected?"** It keeps a forest where `par[x]` is x\'s parent; the root names x\'s component. `find(x)` climbs to the root. `union(a, b)` links the two roots, or reports `False` if they are the same root.',
      '**Path compression.** While climbing, `par[p] = par[par[p]]` makes each node skip its parent and point to its grandparent, so trees stay flat and later finds are fast.',
      '**Union by rank.** Hang the smaller tree under the larger one (`rank` here counts the nodes in a tree), which also keeps trees shallow.',
    ],
    example: 'Example 2: union(1,2), (2,3), (3,4) join 1–4 into one component. Edge [1,4]: find(1) and find(4) return the same root, so [1,4] closes the cycle.',
    time: 'O(n·α(n)): α is the inverse Ackermann function, below 5 for any realistic n, so effectively O(n).',
    space: 'O(n) for `par` and `rank`.',
    watch: ['The forest shows `par`: nodes with the same root are connected.'],
  },
  patterns: ['Union-find', 'Cycle detection'],
  hints: [
    'Add the edges in order. When does an edge create a cycle?',
    'When its two ends are already connected by earlier edges. What structure answers "are these connected?" quickly as edges are added?',
    'Union-find: for each edge, if find(a) == find(b) return it; otherwise union them.',
  ],
  interview: {
    clarify: ['Undirected? (yes; the directed version is 685)', 'Nodes labelled 1..n? (yes)'],
    edgeCases: ['The cycle uses the last edge', 'A cycle of length 3', 'The extra edge connects to a leaf'],
    bruteForce: 'For each edge from the end, remove it and check with DFS whether the rest is a tree: O(n²).',
    optimize: 'Union-find detects the first edge inside a component in nearly O(1) per edge: O(n·α(n)).',
    followUps: ['Redundant Connection II (685): directed edges.', 'Number of Connected Components (323).'],
  },
  complexity: { time: 'O(n·α(n))', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ edges: treePlusOne(n, r) }) } },
  notes: [
    { match: 'par = [i for i in range', text: 'Every node starts as its own root (node 0 is unused).' },
    { match: 'rank = [1] *', text: 'Size of each root\'s tree.' },
    { match: 'def find(n)', text: 'find(n) returns the root of n\'s component.' },
    { match: 'p = par[n]', text: 'Start at n\'s parent.' },
    { match: 'while p != par[p]', text: 'Not at a root yet?' },
    { match: 'par[p] = par[par[p]]', text: 'Path compression: point to the grandparent.' },
    { match: 'p = par[p]', text: 'Climb.' },
    { match: 'return p', text: 'The root.' },
    { match: 'def union(n1, n2)', text: 'Join the two components; False if they were already one.' },
    { match: 'p1, p2 = find(n1), find(n2)', text: 'Roots of both ends.' },
    { match: 'if p1 == p2', text: 'Same root: already connected?' },
    { match: 'return False', text: 'This edge would close a cycle.' },
    { match: 'if rank[p1] > rank[p2]', text: 'Is p1\'s tree bigger?' },
    { match: 'par[p2] = p1', text: 'Hang p2\'s tree under p1.' },
    { match: 'rank[p1] += rank[p2]', text: 'p1\'s tree grew.' },
    { match: 'par[p1] = p2', text: 'Hang p1\'s tree under p2.' },
    { match: 'rank[p2] += rank[p1]', text: 'p2\'s tree grew.' },
    { match: 'return True', text: 'Two components merged.' },
    { match: 'for n1, n2 in edges', text: 'Add the edges in order.' },
    { match: 'if not union(n1, n2)', text: 'Were the ends already connected?' },
    { match: 'return [n1, n2]', text: 'This edge is redundant.' },
  ],
} satisfies ProblemConfig;
