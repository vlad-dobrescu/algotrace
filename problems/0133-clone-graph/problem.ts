import type { ProblemConfig } from '../../src/core/problem.ts';

const ring = (n: number) => JSON.stringify(Array.from({ length: n }, (_, i) => [((i + n - 1) % n) + 1, ((i + 1) % n) + 1]));

export default {
  id: 133,
  slug: 'clone-graph',
  title: 'Clone Graph',
  difficulty: 'Medium',
  category: 'Graphs',
  driver: 'result = Solution().cloneGraph(node)',
  inputs: [{ name: 'node', kind: 'graph' }],
  output: 'graph',
  examples: [
    { label: 'Example 1', args: { node: '[[2,4],[1,3],[2,4],[1,3]]' }, expected: '[[2,4],[1,3],[2,4],[1,3]]' },
    { label: 'Example 2', args: { node: '[[]]' }, expected: '[[]]' },
    { label: 'Example 3', args: { node: '[]' }, expected: '[]' },
  ],
  explain: {
    summary: 'Return a *deep copy* of a connected undirected graph: new nodes with the same values and the same neighbour structure. You get a reference to node 1.',
    steps: [
      '**The danger is cycles.** In an undirected graph, 1 → 2 → 1 → ... loops forever unless you remember which nodes are already copied.',
      '**`oldToNew` maps each original node to its copy.** It doubles as the visited set.',
      '**`dfs(node)` returns the copy of `node`.** If it exists, return it. Otherwise create it, register it *before* visiting neighbours (so a neighbour that leads back finds it), then append the copy of each neighbour.',
      'The answer is the copy of the given node; an empty graph gives `None`.',
    ],
    example: 'Square 1–2–3–4–1: dfs(1) copies 1, then dfs(2) copies 2, whose neighbour 1 is already copied (reuse), then dfs(3), then dfs(4), whose neighbours 1 and 3 are both copied. Every edge is recreated between copies.',
    time: 'O(V + E): each node is copied once and each adjacency entry is followed once.',
    space: 'O(V) for the map and the recursion depth.',
    watch: ['A node is copied once; later visits return the stored copy.'],
  },
  patterns: ['DFS', 'Hash map', 'Graph copy'],
  hints: [
    'A plain recursive copy loops forever on a cycle. What do you need to remember?',
    'Which nodes have already been copied, and their copies.',
    'Keep a map old → copy. In the DFS, create and store the copy before recursing into the neighbours.',
  ],
  interview: {
    clarify: ['Is the graph connected? (yes)', 'Are values unique (1..n)? (yes)', 'Empty input? (return None)'],
    edgeCases: ['Empty graph', 'One node with no neighbours', 'A node connected to itself (not in this problem, but the map handles it)'],
    bruteForce: 'There is no shortcut: every node and edge must be copied, so O(V + E) is required.',
    optimize: 'The old → copy map both prevents infinite loops and wires edges to existing copies. BFS works the same way.',
    followUps: ['Copy List with Random Pointer (138).', 'Clone a directed graph or a binary tree with random pointers (1485).'],
  },
  complexity: { time: 'O(V + E)', space: 'O(V)' },
  scale: { inputs: { ring: (n) => ({ node: ring(n) }) }, note: 'A ring of n nodes.' },
  notes: [
    { match: 'oldToNew = {}', text: 'Original node -> its copy; also says which nodes are done.' },
    { match: 'def dfs(node)', text: 'dfs(node) returns the copy of node, creating it if needed.' },
    { match: 'if node in oldToNew', text: 'Already copied?' },
    { match: 'return oldToNew[node]', text: 'Reuse the existing copy (this stops cycles).' },
    { match: 'copy = Node(node.val)', text: 'A new node with the same value, no neighbours yet.' },
    { match: 'oldToNew[node] = copy', text: 'Register it before recursing, so cycles find it.' },
    { match: 'for nei in node.neighbors', text: 'For each original neighbour...' },
    { match: 'copy.neighbors.append(dfs(nei))', text: '...link the copy to that neighbour\'s copy.' },
    { match: 'return copy', text: 'The finished copy.' },
    { match: 'return dfs(node) if node else None', text: 'Copy from the given node (or nothing for an empty graph).' },
  ],
} satisfies ProblemConfig;
