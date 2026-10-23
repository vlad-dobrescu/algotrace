import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'trie-basics',
  title: 'Trie: insert words, count by prefix',
  category: 'Tries',
  order: 1,
  blurb: 'A tree with one edge per character: words that share a prefix share a path.',
  usedBy: [208, 211, 212],
  driver: 'obj = Trie()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [
    { name: 'ops', kind: 'value' },
    { name: 'args', kind: 'value' },
  ],
  output: 'value',
  examples: [
    {
      label: 'car, cat, dog',
      args: {
        ops: '["Trie","insert","insert","insert","countPrefix","countPrefix","countPrefix"]',
        args: '[[],["car"],["cat"],["dog"],["ca"],["d"],["cow"]]',
      },
      expected: '[null,null,null,null,2,1,0]',
    },
  ],
  explain: {
    summary: 'Store words so that "how many words start with this prefix?" takes time proportional to the prefix, not to the number of words.',
    time: 'O(L) per insert or query, where L is the length of the word or prefix: one dict lookup per character. 3 steps for "car" whether the trie holds 3 words or 3 million.',
    space: 'O(total characters inserted) in the worst case, when no prefixes are shared; shared prefixes reuse nodes.',
  },
  lesson: {
    why: 'Autocomplete and word games ask "which stored words start with this prefix?". Checking every word costs (number of words) × (prefix length) per question. A **trie** stores words as paths of characters, so words with the same start share a path, and a prefix question only walks the prefix: L steps for a prefix of length L, however many words are stored.',
    idea: 'A dictionary printed as a tree: from the root, one branch per first letter; under each, one branch per second letter, and so on. "car" and "cat" share the path c → a and only split at the last letter. To ask about any prefix you walk its letters from the root; where you end up is the node that stands for every word starting that way. The cost depends only on the length of what you typed, not on how many words are stored.',
    terms: [
      ['Trie (prefix tree)', 'A tree where each edge is one character. A word is the path from the root through its letters; the root stands for the empty prefix.'],
      ['`children`', 'A dict in every node, from a character to the child reached through it. A 26-slot list also works for lowercase letters.'],
      ['`count` / `end`', '`count` is how many inserted words pass through the node; `end` marks that a whole word stops here.'],
      ['L', 'The length of the word or prefix being inserted or looked up.'],
    ],
    steps: [
      {
        title: 'Insert: walk the word, creating missing edges',
        text: 'From the root, for each character `c`: if `c not in cur.children`, create the child; then step down to it. Words that share a prefix reuse the nodes that are already there.',
      },
      {
        title: 'Count words on the way down',
        text: "Every node you step into gets `cur.count += 1`, because this word passes through it. So a node's count is the number of words that start with its prefix.",
      },
      {
        title: 'Mark the end',
        text: 'After the last character, `cur.end = True`. That tells the stored word "car" apart from a mere prefix of "card".',
      },
      {
        title: 'Prefix query: walk, then read the count',
        text: "Follow the prefix's characters from the root. A missing edge means no stored word starts with it: return 0. Otherwise return the count of the node you stop at.",
      },
    ],
    trace: {
      caption: 'Insert "car", "cat", "dog", then three prefix queries. Each node is named by the prefix it stands for.',
      head: ['Operation', 'Walk', 'Counts after / answer'],
      rows: [
        ['`insert("car")`', 'create c, a, r', 'c: 1, ca: 1, car: 1 (end)'],
        ['`insert("cat")`', 'follow c, a; create t', 'c: 2, ca: 2, cat: 1 (end)'],
        ['`insert("dog")`', 'create d, o, g', 'd: 1, do: 1, dog: 1 (end)'],
        ['`countPrefix("ca")`', 'follow c, a', 'return 2'],
        ['`countPrefix("d")`', 'follow d', 'return 1'],
        ['`countPrefix("cow")`', 'follow c; there is no edge o', 'return 0'],
      ],
      note: '"car" and "cat" share the path c → a, which is why the node ca counts 2.',
    },
    template: {
      note: 'The full Implement Trie (208). `search` needs the end flag; `startsWith` does not.',
      code: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        cur = self.root
        for c in word:
            cur = cur.children.setdefault(c, TrieNode())
        cur.end = True

    def _walk(self, s):              # the node for prefix s, or None
        cur = self.root
        for c in s:
            if c not in cur.children:
                return None
            cur = cur.children[c]
        return cur

    def search(self, word):
        node = self._walk(word)
        return node is not None and node.end

    def startsWith(self, prefix):
        return self._walk(prefix) is not None`,
    },
    variants: [
      ['Implement Trie (208)', '`insert`, `search` (path exists *and* `end`), `startsWith` (path exists).'],
      ['Wildcard search (211)', 'A DFS over the trie: on `.` try every child, on a letter follow that child only.'],
      ['Word Search II (212)', 'Put all words in a trie, then DFS the grid once, walking the trie alongside; prune trie branches whose words were all found.'],
      ['Count by prefix / autocomplete', 'Keep `count` per node (this lesson), or the top suggestions per node.'],
      ['Bitwise trie (421 Maximum XOR)', 'Insert numbers as 32-bit paths of 0/1; for each number walk toward the opposite bit to maximize XOR.'],
    ],
    spot: [
      '"Starts with", "prefix", autocomplete, "a dictionary that supports search".',
      'Searching many words in a grid at once (212 Word Search II): one trie of all the words instead of one search per word.',
      'Wildcard search like "b.d" (211): at a dot, try every child.',
    ],
    pitfalls: [
      'Forgetting the `end` flag: "ca" would then look like a stored word just because a node for it exists.',
      'Counting at the root as well: the root is the empty prefix, not a node you step into.',
      'Using a trie when a set would do: for exact lookups only, `word in words` is simpler.',
      'Creating nodes during a search: walking with `setdefault` in `search` inserts the prefix by accident.',
    ],
    edgeCases: [
      'The empty string: it is the root; decide whether it counts as a word.',
      'Inserting the same word twice: `end` stays `True`; `count` goes up twice unless you check.',
      'A word that is a prefix of another ("car", "card"): both paths share nodes; `end` tells them apart.',
      'A prefix longer than every stored word: the walk stops at a missing child and returns 0.',
    ],
    followUps: [
      ['What are the costs?', 'Insert and lookup: O(L). Space: O(total characters inserted) nodes in the worst case, less when prefixes are shared.'],
      ['Dict children or a 26-slot array?', 'Array: faster and predictable for a fixed small alphabet, but 26 slots per node. Dict: only the children that exist, any alphabet.'],
      ['How would you delete a word?', 'Walk down, unset `end` (and decrement counts), then on the way back up remove children that have no words below them.'],
      ['Trie or hash set of all prefixes?', 'A set of every prefix also answers `startsWith` in O(L) but stores each prefix separately: O(total L²) memory. The trie shares them.'],
    ],
    takeaway: 'Store words as paths of characters, so shared prefixes share nodes. Insert and prefix queries take one step per character: O(L), independent of how many words are stored.',
  },
  complexity: { time: 'O(L)', space: 'O(n)' },
  notes: [
    { match: 'self.children = {}', text: 'character → child node.' },
    { match: 'self.count = 0', text: 'How many words pass through this node.' },
    { match: 'self.end = False', text: 'Does a word end here?' },
    { match: 'self.root = TrieNode()', text: 'The root stands for the empty prefix.' },
    { match: 'cur = self.root', text: 'Start at the root.' },
    { match: 'for c in word:', text: 'One character per level.' },
    { match: 'if c not in cur.children', text: 'Is there already an edge for this character?' },
    { match: 'cur.children[c] = TrieNode()', text: 'No: create the child.' },
    { match: 'cur = cur.children[c]', text: 'Follow the edge down.' },
    { match: 'cur.count += 1', text: 'One more word passes through here.' },
    { match: 'cur.end = True', text: 'Mark the end of the word.' },
    { match: 'for c in prefix:', text: 'Walk the prefix.' },
    { match: 'return 0', text: 'Missing edge: no word starts with this prefix.' },
    { match: 'return cur.count', text: 'Words passing through the prefix\'s last node.' },
  ],
  view: { hide: ['ops', 'args'] },
} satisfies AlgorithmConfig;
