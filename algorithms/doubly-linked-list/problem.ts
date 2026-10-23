import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'doubly-linked-list',
  title: 'Doubly linked list with sentinels: O(1) insert, remove, move',
  category: 'Linked List',
  order: 4,
  blurb: 'The structure behind LRU Cache: two dummy ends make every edit four pointer writes.',
  usedBy: [146, 460],
  driver: 'obj = LinkedDeque()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [
    { name: 'ops', kind: 'value' },
    { name: 'args', kind: 'value' },
  ],
  output: 'value',
  examples: [
    {
      label: 'Push, move, pop',
      args: {
        ops: '["LinkedDeque","pushBack","pushBack","pushBack","moveToBack","popFront"]',
        args: '[[],[1],[2],[3],[1],[]]',
      },
      expected: '[null,null,null,null,null,2]',
    },
  ],
  explain: {
    summary: 'A list where any node can be removed or moved to the back in O(1), given the node itself.',
    time: 'O(1) per insert or remove: a fixed number of pointer writes. (`moveToBack` here walks to find the key, O(n); in LRU Cache a dict lookup replaces the walk.)',
    space: 'O(n) for the n nodes, plus the two sentinels.',
  },
  lesson: {
    why: 'LRU Cache (146) needs three things in O(1): find a key, mark it as just used, and throw out the least recently used one. A dict does the finding. For the order you need a list where any node can be taken out and put at the back in O(1). An array cannot (removing from the middle shifts up to n items), and neither can a singly linked list (you would need the node before it). A **doubly linked list** with two **sentinel** ends can: every edit is a few pointer writes.',
    idea: 'To pull a book out of the middle of a shelf you only need to tell its two neighbours to close the gap. A doubly linked list lets each node know both neighbours, so removing it is two pointer writes, whatever its position. Two permanent bookends (sentinels) mean every real book always has two neighbours, so there are no edge cases at the ends of the shelf.',
    terms: [
      ['Doubly linked list', 'Each node points to the next node *and* to the previous one: `next` and `prev`.'],
      ['Sentinels', 'Two dummy nodes, `left` and `right`, that stay at the ends forever. Real nodes live between them, so every real node always has two neighbours.'],
      ['LRU (least recently used)', 'An eviction rule: when the cache is full, drop the key that was used longest ago.'],
      ['Cache', 'A small, fast store with a capacity; here a dict from key to node plus the list that keeps them in order of use.'],
    ],
    steps: [
      {
        title: 'Start with two sentinels pointing at each other',
        text: '`self.left.next, self.right.prev = self.right, self.left` is the empty list. Because these two never go away, no edit ever has to check for `None`.',
      },
      {
        title: 'Insert at the back: four pointer writes',
        text: 'The new node goes between `prev = self.right.prev` (the last real node, or `left`) and `nxt = self.right`. Both neighbours point at it (`prev.next = nxt.prev = node`), and it points back at them (`node.prev, node.next = prev, nxt`).',
      },
      {
        title: 'Remove: connect the neighbours',
        text: 'With `prev, nxt = node.prev, node.next`, do `prev.next, nxt.prev = nxt, prev`. The node is skipped in both directions. You needed only the node itself: that is what `prev` buys you.',
      },
      {
        title: 'Move = remove, then insert',
        text: 'Taking a node out and inserting it at the back marks it as the most recent. The front, `left.next`, is always the oldest.',
      },
      {
        title: 'LRU Cache = this list + a dict',
        text: 'Keep `key → node` in a dict. `get` finds the node in O(1) and moves it to the back; a `put` past capacity removes `left.next`. (Here `moveToBack` walks to find the key, to keep the lesson to one structure.)',
      },
    ],
    trace: {
      caption: 'The example operations. L and R are the sentinels; ⇄ is a `next` / `prev` pair.',
      head: ['Operation', 'List after', 'What changed'],
      rows: [
        ['create', '`L ⇄ R`', 'the sentinels point at each other'],
        ['`pushBack(1)`', '`L ⇄ 1 ⇄ R`', 'insert between L and R: 4 pointer writes'],
        ['`pushBack(2)`', '`L ⇄ 1 ⇄ 2 ⇄ R`', 'insert between 1 and R'],
        ['`pushBack(3)`', '`L ⇄ 1 ⇄ 2 ⇄ 3 ⇄ R`', 'insert between 2 and R'],
        ['`moveToBack(1)`', '`L ⇄ 2 ⇄ 3 ⇄ 1 ⇄ R`', 'remove 1 (`L.next = 2`, `2.prev = L`), insert it before R'],
        ['`popFront()`', '`L ⇄ 3 ⇄ 1 ⇄ R`', 'remove `L.next`, node 2, and return 2'],
      ],
    },
    template: {
      note: 'The full LRU Cache (146): a dict for O(1) lookup and a sentinel list for O(1) reordering. Most recent at the right, oldest at the left.',
      code: `class Node:
    def __init__(self, key=0, val=0):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity):
        self.cap, self.map = capacity, {}
        self.left, self.right = Node(), Node()
        self.left.next, self.right.prev = self.right, self.left

    def remove(self, node):
        node.prev.next, node.next.prev = node.next, node.prev

    def insert(self, node):                       # just before right
        prev, nxt = self.right.prev, self.right
        prev.next = nxt.prev = node
        node.prev, node.next = prev, nxt

    def get(self, key):
        if key not in self.map:
            return -1
        node = self.map[key]
        self.remove(node); self.insert(node)      # now most recent
        return node.val

    def put(self, key, val):
        if key in self.map:
            self.remove(self.map[key])
        self.map[key] = Node(key, val)
        self.insert(self.map[key])
        if len(self.map) > self.cap:
            lru = self.left.next                  # oldest
            self.remove(lru)
            del self.map[lru.key]                 # why the node stores its key`,
    },
    variants: [
      ['LRU Cache (146)', 'Dict key → node; `get` and `put` move the node to the back; evict `left.next` when over capacity.'],
      ['LFU Cache (460)', 'One doubly linked list per use count, plus the current minimum count; a node moves to the next count\'s list on each use.'],
      ['`OrderedDict` shortcut', 'Python\'s `OrderedDict` has `move_to_end(key)` and `popitem(last=False)`: an LRU in a few lines. Interviewers usually want the list built by hand.'],
      ['Browser history, text editor cursor', 'Move back and forth through a sequence with O(1) inserts at the current position.'],
    ],
    spot: [
      '"Least recently used", "most recently used", evict the oldest: LRU and LFU caches.',
      'O(1) removal from the middle of an ordered collection, when you already hold a reference to the item.',
      'A deque or an ordered set that you have to build yourself, with fast moves.',
    ],
    pitfalls: [
      'Updating pointers in the wrong order: overwrite `node.prev` before reading it and the neighbour is lost. Read both neighbours into variables first.',
      'Skipping the sentinels: every edit then needs `if node is head` / `if node is tail` cases.',
      'Forgetting the dict side in LRU: removing a node from the list but leaving its key in the dict, or the other way round.',
      'Not storing the key in the node: at eviction you have the node and need its key to delete it from the dict.',
      'Updating an existing key in `put` without moving it to the back: it stays "old" and gets evicted too early.',
    ],
    edgeCases: [
      'Capacity 1: every new key evicts the previous one.',
      '`put` on a key that exists: update the value and make it most recent; the size does not change.',
      '`get` on a missing key: return -1 and change nothing.',
      'An empty list: `left.next is right`, so check before popping.',
    ],
    followUps: [
      ['Why not a singly linked list?', 'Removing a node needs its predecessor. Without `prev` you would search for it: O(n).'],
      ['What are the costs?', '`get` and `put` are O(1): one dict operation and a few pointer writes. Space O(capacity).'],
      ['How would you make it thread-safe?', 'Guard `get` and `put` with one lock, since both modify the list. Finer-grained locking is possible but much harder.'],
    ],
    takeaway: 'Two sentinel ends plus `prev` and `next` pointers make insert, remove and move O(1) with no special cases. Add a dict from key to node and you have an LRU cache.',
  },
  complexity: { time: 'O(1)', space: 'O(n)' },
  notes: [
    { match: 'self.key, self.val = key, val', text: 'A node stores its key and value...' },
    { match: 'self.prev = self.next = None', text: '...and links in both directions.' },
    { match: 'self.left, self.right = Node(), Node()', text: 'Two sentinel nodes at the ends.' },
    { match: 'self.left.next, self.right.prev', text: 'Empty list: the sentinels point at each other.' },
    { match: 'prev, nxt = self.right.prev, self.right', text: 'Insert between the last real node and the right sentinel.' },
    { match: 'prev.next = nxt.prev = node', text: 'Both neighbours now point at the new node...' },
    { match: 'node.prev, node.next = prev, nxt', text: '...and the node points back at them.' },
    { match: 'prev, nxt = node.prev, node.next', text: 'The two neighbours of the node being removed.' },
    { match: 'prev.next, nxt.prev = nxt, prev', text: 'Connect them to each other: the node is skipped both ways.' },
    { match: 'self.insert(Node(key, key * 10))', text: 'New node at the back.' },
    { match: 'cur = self.left.next', text: 'Search from the first real node.' },
    { match: 'while cur is not self.right', text: 'Until the right sentinel, or the key is found.' },
    { match: 'cur = cur.next', text: 'Next node.' },
    { match: 'if cur is not self.right', text: 'Found it?' },
    { match: 'self.remove(cur)', text: 'Unlink it...' },
    { match: 'self.insert(cur)', text: '...and re-link it at the back.' },
    { match: 'node = self.left.next', text: 'The first real node.' },
    { match: 'self.remove(node)', text: 'Unlink it.' },
    { match: 'return node.key', text: 'Report which key left.' },
  ],
  view: { hide: ['ops', 'args'] },
} satisfies AlgorithmConfig;
