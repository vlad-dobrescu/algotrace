import type { ProblemConfig } from '../../src/core/problem.ts';

const stream = (n: number, rand: () => number) => {
  const word = () => Array.from({ length: 5 }, () => 'abc'[Math.floor(rand() * 3)]).join('');
  const ops = ['Trie'];
  const args: string[][] = [[]];
  for (let i = 0; i < n; i++) { ops.push('insert'); args.push([word()]); }
  for (let i = 0; i < n; i++) { ops.push('search'); args.push([word()]); }
  return { ops: JSON.stringify(ops), args: JSON.stringify(args) };
};

export default {
  id: 208,
  slug: 'implement-trie-prefix-tree',
  title: 'Implement Trie (Prefix Tree)',
  difficulty: 'Medium',
  category: 'Tries',
  driver: 'obj = Trie()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [{ name: 'ops', kind: 'value' }, { name: 'args', kind: 'value' }],
  output: 'value',
  examples: [
    {
      label: 'Example 1',
      args: { ops: '["Trie","insert","search","search","startsWith","insert","search"]', args: '[[],["apple"],["apple"],["app"],["app"],["app"],["app"]]' },
      expected: '[null,null,true,false,true,null,true]',
    },
    {
      label: 'Shared prefixes',
      args: { ops: '["Trie","insert","insert","insert","search","startsWith","search"]', args: '[[],["car"],["cat"],["dog"],["ca"],["do"],["cat"]]' },
      expected: '[null,null,null,null,false,true,true]',
    },
  ],
  explain: {
    summary: 'Implement a *trie* (prefix tree) with `insert(word)`, `search(word)` (was this exact word inserted?) and `startsWith(prefix)` (was any word with this prefix inserted?).',
    steps: [
      '**One node per prefix.** Each node has `children`, a dict from a character to the next node. The path of characters from the root to a node spells a prefix, and words with a common prefix share that path.',
      '**Mark where words end.** `endOfWord` is `True` on the node of a complete inserted word. Without it, `search("app")` could not tell "app" from the prefix of "apple".',
      '**insert:** walk the characters from the root, creating missing children on the way, then mark the last node.',
      '**search / startsWith:** walk the characters; a missing child means no such word or prefix. At the end, `search` needs `endOfWord`, while `startsWith` only needs the path to exist.',
    ],
    example: 'insert("apple") builds the path a→p→p→l→e and marks e. search("app") walks a→p→p and finds the node unmarked: `false`. startsWith("app"): the path exists, `true`. After insert("app") marks that node, search("app") is `true`.',
    time: 'O(L) per operation, L = length of the word or prefix: one dict step per character.',
    space: 'O(total characters inserted) in the worst case (no shared prefixes).',
    watch: ['A double ring marks a node where an inserted word ends.'],
  },
  patterns: ['Trie', 'Design'],
  hints: [
    'A set of words answers `search` but not `startsWith` quickly. What structure shares prefixes?',
    'A tree where each edge is a character and each node is a prefix.',
    'Each node: a dict of children and a flag for "a word ends here". Insert and search walk one character at a time.',
  ],
  interview: {
    clarify: ['Lowercase letters only? (yes)', 'Can the same word be inserted twice? (yes, harmless)'],
    edgeCases: ['Searching a prefix of an inserted word (false for search, true for startsWith)', 'A word that is a prefix of another', 'Searching before any insert'],
    bruteForce: 'Keep a list of words and scan it: O(n·L) per query.',
    optimize: 'A trie walks only the query\'s characters: O(L) per operation, independent of how many words are stored.',
    followUps: ['Children as an array of 26 instead of a dict.', 'Delete a word.', 'Add and Search Words (211): `.` wildcards.'],
  },
  complexity: { time: 'O(L)', space: 'O(n·L)' },
  scale: { inputs: { random: (n, r) => stream(n, r) }, note: 'n inserts then n searches of 5-letter words; the time shown is for the whole sequence.' },
  view: { hide: ['ops', 'args'] },
  notes: [
    { match: 'self.children = {}', text: 'Character -> child node.' },
    { match: 'self.endOfWord = False', text: 'True if an inserted word ends at this node.' },
    { match: 'self.root = TrieNode()', text: 'The root stands for the empty prefix.' },
    { match: 'cur = self.root', text: 'Start at the root.' },
    { match: 'for c in word', text: 'Follow the word one character at a time.' },
    { match: 'for c in prefix', text: 'Follow the prefix one character at a time.' },
    { match: 'if c not in cur.children:', text: 'Is there no edge for this character yet?' },
    { match: 'cur.children[c] = TrieNode()', text: 'Create it: a new prefix.' },
    { match: 'cur = cur.children[c]', text: 'Step down to the child for c.' },
    { match: 'cur.endOfWord = True', text: 'Mark that a whole word ends here.' },
    { match: 'return False', text: 'The path breaks off: nothing inserted starts like this.' },
    { match: 'return cur.endOfWord', text: 'The path exists; it is a word only if one ended here.' },
    { match: 'return True', text: 'The whole prefix is in the trie.' },
  ],
} satisfies ProblemConfig;
