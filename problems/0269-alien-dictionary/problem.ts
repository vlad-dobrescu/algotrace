import type { ProblemConfig } from '../../src/core/problem.ts';

/** Words sorted by a fixed alien order: every adjacent pair differs at one position. */
const dictionary = (n: number, rand: () => number) => {
  const order = 'zyxwvutsrq';
  const words = Array.from({ length: n }, () => Array.from({ length: 3 }, () => order[Math.floor(rand() * order.length)]).join(''));
  words.sort((a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return order.indexOf(a[i]) - order.indexOf(b[i]); return 0; });
  return { words: JSON.stringify(words) };
};

export default {
  id: 269,
  slug: 'alien-dictionary',
  title: 'Alien Dictionary',
  difficulty: 'Hard',
  category: 'Advanced Graphs',
  driver: 'result = Solution().alienOrder(words)',
  inputs: [{ name: 'words', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { words: '["wrt","wrf","er","ett","rftt"]' }, expected: '"wertf"' },
    { label: 'Example 2', args: { words: '["z","x"]' }, expected: '"zx"' },
    { label: 'Example 3', args: { words: '["z","x","z"]' }, expected: '""' },
    { label: 'Prefix after word', args: { words: '["abc","ab"]' }, expected: '""' },
  ],
  explain: {
    summary: 'An alien language uses lowercase letters in an unknown order. `words` is sorted in that order. Return a string of all its letters in an order consistent with the list, or `""` if the list is contradictory.',
    steps: [
      '**Each adjacent pair gives one fact.** Compare two neighbouring words letter by letter; at the first difference, the letter in the first word comes before the one in the second. Later letters say nothing. Store it as an edge `w1[j] → w2[j]`.',
      '**An invalid case.** If the second word is a proper prefix of the first (`"abc"` before `"ab"`), no order can sort them: return `""`.',
      '**Now it is a topological sort.** A valid order exists exactly when the letter graph has no cycle.',
      '**DFS post-order with three states.** `visited[c]` is `True` while c is on the current path (seeing it again means a cycle) and `False` once finished. A letter is appended after all letters that must come after it, so `res` is the order backwards; reverse it at the end.',
    ],
    example: '`["wrt","wrf","er","ett","rftt"]` gives t→f (wrt/wrf), w→e (wrf/er), r→t (er/ett), e→r (ett/rftt). Following the arrows: w, e, r, t, f.',
    time: 'O(C): C is the total number of characters in all words (building the graph); the DFS is O(letters + edges), at most 26 + 26².',
    space: 'O(1) for the graph (at most 26 letters), besides the input.',
    watch: ['`visited` is True on the current path and False when a letter is finished.'],
  },
  patterns: ['Topological sort', 'DFS', 'Cycle detection'],
  hints: [
    'What does one pair of adjacent words tell you about letter order?',
    'Only the first position where they differ: that letter of the first word comes before that of the second. Collect these as directed edges.',
    'Topologically sort the letters (DFS post-order or Kahn), returning "" on a cycle. Watch for a word followed by its own prefix.',
  ],
  interview: {
    clarify: ['Can several orders be valid? (yes, return any)', 'Must letters that appear in no rule be included? (yes, every letter that appears)'],
    edgeCases: ['A word followed by its prefix (invalid)', 'One word (any order of its letters)', 'A cycle (z < x < z)'],
    bruteForce: 'Try all permutations of the letters and check the list: factorial.',
    optimize: 'Adjacent pairs give at most n − 1 edges; a topological sort orders the letters in linear time.',
    followUps: ['Kahn\'s BFS version (in-degrees).', 'Verifying an Alien Dictionary (953): the order is given.'],
  },
  complexity: { time: 'O(C)', space: 'O(1)' },
  scale: { inputs: { sorted: (n, r) => dictionary(n, r) }, note: 'n three-letter words sorted by a fixed alien order.' },
  notes: [
    { match: 'adj = {c: set() for w in words for c in w}', text: 'Every letter that appears -> letters that must come after it.' },
    { match: 'for i in range(len(words) - 1)', text: 'Compare each pair of neighbouring words.' },
    { match: 'w1, w2 = words[i], words[i + 1]', text: 'The earlier and the later word.' },
    { match: 'minLen = min(len(w1), len(w2))', text: 'Only the common length can be compared.' },
    { match: 'if len(w1) > len(w2) and', text: 'Is the later word a proper prefix of the earlier one?' },
    { match: 'return ""', text: 'No order of the letters can produce this list.' },
    { match: 'for j in range(minLen)', text: 'Find the first differing position.' },
    { match: 'if w1[j] != w2[j]', text: 'Different letters here?' },
    { match: 'adj[w1[j]].add(w2[j])', text: 'w1[j] comes before w2[j].' },
    { match: 'break', text: 'Later positions tell us nothing.' },
    { match: 'visited = {}', text: 'True: on the current path. False: finished.' },
    { match: 'res = []', text: 'Letters in reverse order.' },
    { match: 'def dfs(char)', text: 'Place char after every letter that must follow it; True means a cycle.' },
    { match: 'if char in visited', text: 'Seen before?' },
    { match: 'return visited[char]', text: 'True (on the path) is a cycle; False (finished) is fine.' },
    { match: 'visited[char] = True', text: 'Put char on the current path.' },
    { match: 'for neighChar in adj[char]', text: 'Letters that must come after char.' },
    { match: 'if dfs(neighChar)', text: 'Did that lead to a cycle?' },
    { match: 'return True', text: 'Pass the cycle up.' },
    { match: 'visited[char] = False', text: 'char is finished.' },
    { match: 'res.append(char)', text: 'Everything after it is already in res.' },
    { match: 'for char in adj', text: 'Start a DFS from every letter.' },
    { match: 'if dfs(char)', text: 'A cycle anywhere?' },
    { match: 'res.reverse()', text: 'Post-order is backwards: reverse it.' },
    { match: 'return "".join(res)', text: 'The alien alphabet order.' },
  ],
} satisfies ProblemConfig;
