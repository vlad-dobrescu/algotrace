import type { ProblemConfig } from '../../src/core/problem.ts';

const stream = (n: number, rand: () => number) => {
  const word = () => Array.from({ length: 4 }, () => 'ab'[Math.floor(rand() * 2)]).join('');
  const ops = ['WordDictionary'];
  const args: string[][] = [[]];
  for (let i = 0; i < n; i++) { ops.push('addWord'); args.push([word()]); }
  for (let i = 0; i < n; i++) { ops.push('search'); args.push(['..' + word().slice(2)]); }
  return { ops: JSON.stringify(ops), args: JSON.stringify(args) };
};

export default {
  id: 211,
  slug: 'design-add-and-search-words-data-structure',
  title: 'Design Add and Search Words Data Structure',
  difficulty: 'Medium',
  category: 'Tries',
  driver: 'obj = WordDictionary()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [{ name: 'ops', kind: 'value' }, { name: 'args', kind: 'value' }],
  output: 'value',
  examples: [
    {
      label: 'Example 1',
      args: { ops: '["WordDictionary","addWord","addWord","addWord","search","search","search","search"]', args: '[[],["bad"],["dad"],["mad"],["pad"],["bad"],[".ad"],["b.."]]' },
      expected: '[null,null,null,null,false,true,true,true]',
    },
  ],
  explain: {
    summary: 'Design `addWord(word)` and `search(word)`, where the search pattern may contain `.`, which matches any single letter.',
    steps: [
      '**Store words in a trie** (see Implement Trie): one node per prefix, with `word = True` where a word ends.',
      '**Normal letters walk one path.** For a letter, follow the matching child, or fail if it is missing.',
      '**A dot branches.** `.` can be any letter, so try every child: search the rest of the pattern (from index `i + 1`) below each one. If any branch succeeds, the whole search does. This is a depth-first search with backtracking.',
      '**`dfs(j, root)`** means "does `word[j:]` match some word below `root`?". The loop handles letters iteratively and only recurses at dots.',
    ],
    example: 'Words bad, dad, mad. search(".ad"): the dot tries b, d and m; under b, "a" and "d" exist and d ends a word: `true` on the first branch. search("pad"): no child p at the root: `false`.',
    time: 'O(L) to add. Search is O(L) without dots and up to O(26^d · L) with d dots, since each dot may branch into every child.',
    space: 'O(total characters) for the trie, plus O(L) recursion depth.',
    watch: ['Recursive `dfs` calls only start at dots.'],
  },
  patterns: ['Trie', 'DFS', 'Backtracking'],
  hints: [
    'Start from Implement Trie. What changes when a character can be anything?',
    'At a `.` you do not know which child to follow, so follow all of them.',
    'Write search recursively over (position in the pattern, trie node); at a dot, recurse into each child and return true if any succeeds.',
  ],
  interview: {
    clarify: ['How many dots per query? (at most 2 on LeetCode)', 'Only lowercase letters and dots? (yes)'],
    edgeCases: ['A pattern of only dots', 'A pattern longer than every word', 'A match only through the last child tried'],
    bruteForce: 'Keep all words in a list and compare each one character by character: O(n·L) per search.',
    optimize: 'A trie shares prefixes, so letters cost one step each and only dots fan out.',
    followUps: ['Bucket words by length first to prune.', 'Word Search II (212): a trie guiding a grid DFS.'],
  },
  complexity: { time: 'O(L)', space: 'O(n·L)' },
  scale: { inputs: { random: (n, r) => stream(n, r) }, note: 'n words of length 4, then n searches with two leading dots.' },
  view: { hide: ['ops', 'args'] },
  notes: [
    { match: 'self.children = {}', text: 'Character -> child node.' },
    { match: 'self.word = False', text: 'True if an added word ends here.' },
    { match: 'self.root = TrieNode()', text: 'The empty prefix.' },
    { match: 'cur = self.root', text: 'Start at the root.' },
    { match: 'for c in word', text: 'Add the word one character at a time.' },
    { match: 'if c not in cur.children:', text: 'No edge for this character yet?' },
    { match: 'cur.children[c] = TrieNode()', text: 'Create it.' },
    { match: 'cur = cur.children[c]', text: 'Step down to the child for c.' },
    { match: 'cur.word = True', text: 'A word ends here.' },
    { match: 'def dfs(j, root)', text: 'Does word[j:] match some word below `root`?' },
    { match: 'cur = root', text: 'Start the walk at this node.' },
    { match: 'for i in range(j, len(word))', text: 'Match the pattern from position j on.' },
    { match: 'c = word[i]', text: 'The next pattern character.' },
    { match: 'if c == "."', text: 'A wildcard?' },
    { match: 'for child in cur.children.values()', text: 'It could be any letter: try every child.' },
    { match: 'if dfs(i + 1, child)', text: 'Does the rest of the pattern match below this child?' },
    { match: 'return True', text: 'One branch matched.' },
    { match: 'if c not in cur.children', text: 'A plain letter with no matching edge?' },
    { match: 'return False', text: 'No match on this path.' },
    { match: 'return cur.word', text: 'Pattern used up: it matches only if a word ends here.' },
    { match: 'return dfs(0, self.root)', text: 'Match the whole pattern from the root.' },
  ],
} satisfies ProblemConfig;
