import type { ProblemConfig } from '../../src/core/problem.ts';

const stream = (n: number, rand: () => number) => {
  const ops = ['LRUCache'];
  const args: number[][] = [[4]];
  for (let i = 0; i < n; i++) {
    const key = Math.floor(rand() * 8);
    if (rand() < 0.5) { ops.push('put'); args.push([key, i]); } else { ops.push('get'); args.push([key]); }
  }
  return { ops: JSON.stringify(ops), args: JSON.stringify(args) };
};

export default {
  id: 146,
  slug: 'lru-cache',
  title: 'LRU Cache',
  difficulty: 'Medium',
  category: 'Linked List',
  driver: 'obj = LRUCache(*args[0])\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [{ name: 'ops', kind: 'value' }, { name: 'args', kind: 'value' }],
  output: 'value',
  examples: [
    {
      label: 'Example 1',
      args: { ops: '["LRUCache","put","put","get","put","get","put","get","get","get"]', args: '[[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]' },
      expected: '[null,null,null,1,null,-1,null,-1,3,4]',
    },
    {
      label: 'Update a key',
      args: { ops: '["LRUCache","put","put","put","get","put"]', args: '[[2],[1,1],[2,2],[1,10],[1],[3,3]]' },
      expected: '[null,null,null,null,10,null]',
    },
  ],
  explain: {
    summary: 'Design a *Least Recently Used* cache of fixed capacity. `get(key)` returns the value or -1; `put(key, value)` inserts or updates, and when the cache is over capacity it evicts the key used least recently. Both must run in O(1).',
    steps: [
      '**Two jobs, two structures.** A hash map finds a key\'s entry in O(1). A *doubly linked list* (each node knows `prev` and `next`) keeps entries in order of use and can unlink any node in O(1), given the node.',
      '**Order:** least recently used next to `left`, most recently used next to `right`. `left` and `right` are dummy nodes (sentinels), so inserting and removing never deal with an empty list or missing neighbours.',
      '**Using a key moves it to the right end:** `remove` unlinks the node by joining its neighbours; `insert` links it just before `right`.',
      '**`get`:** if present, move its node to the right end and return the value.',
      '**`put`:** remove any old node for the key, insert a fresh one at the right end, and if the map now holds more than `cap` keys, evict `left.next` (the least recently used) from both the list and the map. Each node stores its `key` so eviction can delete it from the map.',
    ],
    example: 'Capacity 2: put 1, put 2 → list [1, 2]. get(1) → 1, list [2, 1]. put 3: over capacity, evict the left end, 2 → [1, 3]. get(2) → -1.',
    time: 'O(1) per `get` and `put`: a dict lookup plus a constant number of pointer changes.',
    space: 'O(capacity): one map entry and one node per key.',
    watch: ['The node next to `left` is always the one evicted next.'],
  },
  patterns: ['Hash map', 'Doubly linked list', 'Design'],
  hints: [
    'A dict gives O(1) lookup. What else must you track to know which key to evict?',
    'The order in which keys were used. Which structure lets you move any element to the end in O(1)?',
    'A doubly linked list, if you can jump straight to the node. Store the nodes in the dict.',
    'Use dummy left/right nodes; most recent goes next to right, evict the one next to left.',
  ],
  interview: {
    clarify: ['Does `put` on an existing key count as a use? (yes)', 'Does `get` on a missing key change anything? (no)', 'Capacity ≥ 1? (yes)'],
    edgeCases: ['Capacity 1', 'Updating an existing key (must not evict)', 'get of an evicted key'],
    bruteForce: 'Keep a list of keys ordered by use and move a key by searching for it: O(capacity) per operation.',
    optimize: 'A hash map from key to node of a doubly linked list makes both lookup and reordering O(1). (Python\'s `OrderedDict` with `move_to_end` and `popitem(last=False)` is exactly this.)',
    followUps: ['LFU Cache (460): evict the least frequently used.', 'Thread safety.'],
  },
  complexity: { time: 'O(1)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => stream(n, r) }, note: 'n random gets and puts on a cache of 4; the time shown is for the whole sequence, O(n).' },
  view: { hide: ['ops', 'args'] },
  notes: [
    { match: 'self.key, self.val = key, val', text: 'A list node remembers its key (needed when evicting) and value.' },
    { match: 'self.prev = self.next = None', text: 'Links to both neighbours.' },
    { match: 'self.cap = capacity', text: 'Maximum number of keys.' },
    { match: 'self.cache = {}', text: 'Key -> its node in the list.' },
    { match: 'self.left, self.right = Node(0, 0)', text: 'Dummy ends: least recent next to left, most recent next to right.' },
    { match: 'self.left.next, self.right.prev', text: 'An empty list: the two dummies point at each other.' },
    { match: 'prev, nxt = node.prev, node.next', text: 'The node\'s two neighbours.' },
    { match: 'prev.next, nxt.prev = nxt, prev', text: 'Join them, which unlinks the node.' },
    { match: 'prev, nxt = self.right.prev, self.right', text: 'Insert between the last real node and the right dummy.' },
    { match: 'prev.next = nxt.prev = node', text: 'Both neighbours now point to the node...' },
    { match: 'node.next, node.prev = nxt, prev', text: '...and the node points back at them.' },
    { match: 'if key in self.cache:', text: 'Is the key cached?' },
    { match: 'self.remove(self.cache[key])', text: 'Take its node out of its current place.' },
    { match: 'self.insert(self.cache[key])', text: 'Put it at the most-recent end.' },
    { match: 'return self.cache[key].val', text: 'Return its value.' },
    { match: 'return -1', text: 'Not cached.' },
    { match: 'self.cache[key] = Node(key, value)', text: 'A fresh node for the key.' },
    { match: 'if len(self.cache) > self.cap', text: 'Over capacity?' },
    { match: 'lru = self.left.next', text: 'The least recently used node.' },
    { match: 'self.remove(lru)', text: 'Unlink it...' },
    { match: 'del self.cache[lru.key]', text: '...and forget its key.' },
  ],
} satisfies ProblemConfig;
