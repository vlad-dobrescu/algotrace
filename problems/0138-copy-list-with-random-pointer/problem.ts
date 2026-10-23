import type { ProblemConfig } from '../../src/core/problem.ts';

const list = (n: number, rand: () => number) =>
  JSON.stringify(Array.from({ length: n }, (_, i) => [i, rand() < 0.2 ? null : Math.floor(rand() * n)]));

export default {
  id: 138,
  slug: 'copy-list-with-random-pointer',
  title: 'Copy List with Random Pointer',
  difficulty: 'Medium',
  category: 'Linked List',
  driver: 'result = Solution().copyRandomList(head)',
  inputs: [{ name: 'head', kind: 'randomList' }],
  output: 'randomList',
  examples: [
    { label: 'Example 1', args: { head: '[[7,null],[13,0],[11,4],[10,2],[1,0]]' }, expected: '[[7,null],[13,0],[11,4],[10,2],[1,0]]' },
    { label: 'Example 2', args: { head: '[[1,1],[2,1]]' }, expected: '[[1,1],[2,1]]' },
    { label: 'Example 3', args: { head: '[[3,null],[3,0],[3,null]]' }, expected: '[[3,null],[3,0],[3,null]]' },
  ],
  explain: {
    summary: 'Each node has a `next` pointer and a `random` pointer to any node (or `None`). Return a *deep copy*: brand-new nodes whose `next` and `random` point among the new nodes in the same pattern. (Input pairs are `[val, index of random]`.)',
    steps: [
      '**The difficulty:** a `random` pointer may point to a node whose copy does not exist yet.',
      '**Pass 1: create every copy.** Walk the list and map each old node to a new node with the same value: `oldToCopy[old] = copy`. Nodes can be dict keys (they hash by identity).',
      '**Pass 2: wire the pointers.** Now every copy exists, so `copy.next = oldToCopy[cur.next]` and `copy.random = oldToCopy[cur.random]`.',
      '**`None` maps to `None`.** Seeding the dict with `{None: None}` makes the last node\'s `next` and empty `random` pointers work with no special case.',
    ],
    example: 'For `[[1,1],[2,1]]`: pass 1 makes copies 1\' and 2\'. Pass 2: 1\'.next = 2\', 1\'.random = 2\' (old random was node 2), 2\'.next = None, 2\'.random = 2\'.',
    time: 'O(n): two passes (n = number of nodes).',
    space: 'O(n) for the map (an interleaving trick gets O(1) extra).',
    watch: ['The map pairs each old node with its copy; pass 2 only reads it.'],
  },
  patterns: ['Hash map', 'Linked list', 'Deep copy'],
  hints: [
    'Copying `next` pointers is easy. Why are `random` pointers harder?',
    'The target\'s copy may not exist yet. What if you created all copies first?',
    'Pass 1: map each old node to a new node. Pass 2: set each copy\'s next and random through the map.',
  ],
  interview: {
    clarify: ['Can random point to the node itself? (yes)', 'Can values repeat? (yes, so map nodes, not values)'],
    edgeCases: ['Empty list', 'All random pointers None', 'Random pointing to itself'],
    bruteForce: 'For each copy, find its random target by walking the old list to get the index, then walking the new list: O(n²).',
    optimize: 'A hash map from old node to copy makes each lookup O(1): O(n) time and space.',
    followUps: ['O(1) extra space: interleave copies (A→A\'→B→B\'), set randoms via `old.random.next`, then unweave.', 'Clone Graph (133): the same old→copy map on a graph.'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ head: list(n, r) }) } },
  notes: [
    { match: 'oldToCopy = {None: None}', text: 'Old node -> its copy; None maps to None.' },
    { match: 'cur = head', text: 'Start a pass at the head.' },
    { match: 'while cur:', text: 'Visit each old node.' },
    { match: 'copy = Node(cur.val)', text: 'Pass 1: a new node with the same value, pointers not set yet.' },
    { match: 'oldToCopy[cur] = copy', text: 'Remember which copy belongs to this node.' },
    { match: 'cur = cur.next', text: 'Next old node.' },
    { match: 'copy = oldToCopy[cur]', text: 'Pass 2: this node\'s copy.' },
    { match: 'copy.next = oldToCopy[cur.next]', text: 'Its next is the copy of the old next.' },
    { match: 'copy.random = oldToCopy[cur.random]', text: 'Its random is the copy of the old random.' },
    { match: 'return oldToCopy[head]', text: 'The copy of the head.' },
  ],
} satisfies ProblemConfig;
