import type { ProblemConfig } from '../../src/core/problem.ts';

const chain = (n: number) => {
  const words = Array.from({ length: n }, (_, i) => i.toString(2).padStart(Math.max(1, Math.ceil(Math.log2(n + 1))), '0').replace(/0/g, 'a').replace(/1/g, 'b'));
  return { beginWord: JSON.stringify(words[0]), endWord: JSON.stringify(words[n - 1]), wordList: JSON.stringify(words.slice(1)) };
};

export default {
  id: 127,
  slug: 'word-ladder',
  title: 'Word Ladder',
  difficulty: 'Hard',
  category: 'Graphs',
  driver: 'result = Solution().ladderLength(beginWord, endWord, wordList)',
  inputs: [{ name: 'beginWord', kind: 'value' }, { name: 'endWord', kind: 'value' }, { name: 'wordList', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Short', args: { beginWord: '"cat"', endWord: '"dog"', wordList: '["cot","cog","dog","bat"]' }, expected: '4' },
    { label: 'Example 1', args: { beginWord: '"hit"', endWord: '"cog"', wordList: '["hot","dot","dog","lot","log","cog"]' }, expected: '5' },
    { label: 'Example 2', args: { beginWord: '"hit"', endWord: '"cog"', wordList: '["hot","dot","dog","lot","log"]' }, expected: '0' },
  ],
  explain: {
    summary: 'Transform `beginWord` into `endWord` by changing one letter at a time, where every intermediate word must be in `wordList`. Return the number of words in the shortest such sequence (including both ends), or 0 if none exists.',
    steps: [
      '**A graph of words.** Connect two words when they differ in exactly one letter. The question becomes: the shortest path from `beginWord` to `endWord`. In an unweighted graph, *BFS* finds shortest paths, because it explores in order of distance.',
      '**Find neighbours through patterns.** Comparing every pair of words is slow. Replace one letter by `*`: `"hot"` gives `"*ot"`, `"h*t"` and `"ho*"`. Two words are neighbours exactly when they share a pattern, so `nei[pattern]` lists all words matching it.',
      '**BFS level by level.** `res` counts the words in the sequence so far. Each round pops every word at the current distance and queues its unvisited neighbours (all words in its patterns\' lists).',
      '**Reaching `endWord`** returns the current length; an empty queue means it is unreachable.',
    ],
    example: '"Short": cat → cot (pattern "c*t") → cog ("co*") → dog ("*og"). Four words. "bat" is also a neighbour of cat but leads nowhere.',
    time: 'O(m²·n): n words of length m, each with m patterns, and building a pattern costs O(m).',
    space: 'O(m²·n) for the pattern lists (each word stored under m patterns of length m).',
    watch: ['`res` is the length of the ladder for the words currently in the queue.'],
  },
  patterns: ['BFS', 'Shortest path', 'Implicit graph'],
  hints: [
    'Think of words as nodes. When are two words connected?',
    'When they differ in one letter. Which search finds the shortest path in an unweighted graph?',
    'BFS. To find neighbours fast, group words by patterns with one letter replaced by `*`.',
  ],
  interview: {
    clarify: ['Do all words have the same length? (yes)', 'Is beginWord in the list? (not necessarily)', 'Lowercase letters only? (yes)'],
    edgeCases: ['endWord not in the list (0)', 'beginWord one step from endWord (2)', 'No path'],
    bruteForce: 'Compare every pair of words to build the graph: O(n²·m), then BFS.',
    optimize: 'Wildcard patterns find all neighbours of a word in O(m²) without pairwise comparison. Bidirectional BFS (from both ends) shrinks the search further.',
    followUps: ['Word Ladder II (126): return all shortest sequences.', 'Minimum Genetic Mutation (433).'],
  },
  complexity: { time: 'O(m²·n)', space: 'O(m²·n)' },
  scale: { inputs: { chain: (n) => chain(n) }, note: 'n words of length about log₂ n made of a/b.' },
  notes: [
    { match: 'if endWord not in wordList', text: 'Is the target word allowed at all?' },
    { match: 'return 0', text: 'No ladder exists.', exact: false },
    { match: 'nei = defaultdict(list)', text: 'Pattern like "h*t" -> words matching it.' },
    { match: 'wordList.append(beginWord)', text: 'The start word needs patterns too.' },
    { match: 'for word in wordList', text: 'Index every word...' },
    { match: 'for j in range(len(word))', text: '...under each position replaced by "*".' },
    { match: 'pattern = word[:j] + "*" + word[j + 1 :]', text: 'The word with letter j hidden.' },
    { match: 'nei[pattern].append(word)', text: 'Words sharing a pattern differ only at that position.' },
    { match: 'visit = set([beginWord])', text: 'Words already reached.' },
    { match: 'q = deque([beginWord])', text: 'BFS queue, starting from the first word.' },
    { match: 'res = 1', text: 'Number of words in the ladder so far.' },
    { match: 'while q', text: 'One round per ladder length.' },
    { match: 'for i in range(len(q))', text: 'Every word at the current distance.' },
    { match: 'word = q.popleft()', text: 'Take the next one.' },
    { match: 'if word == endWord', text: 'Reached the target?' },
    { match: 'return res', text: 'The shortest ladder\'s length.' },
    { match: 'for neiWord in nei[pattern]', text: 'Every word one letter away (at position j).' },
    { match: 'if neiWord not in visit', text: 'Not reached yet?' },
    { match: 'visit.add(neiWord)', text: 'Mark it.' },
    { match: 'q.append(neiWord)', text: 'It is one step further.' },
    { match: 'res += 1', text: 'The next level is one word longer.' },
  ],
} satisfies ProblemConfig;
