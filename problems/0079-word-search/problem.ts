import type { ProblemConfig } from '../../src/core/problem.ts';

const BOARD = '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]';
const square = (n: number, fill: string) => JSON.stringify(Array.from({ length: n }, () => Array(n).fill(fill)));

export default {
  id: 79,
  slug: 'word-search',
  title: 'Word Search',
  difficulty: 'Medium',
  category: 'Backtracking',
  driver: 'result = Solution().exist(board, word)',
  inputs: [
    { name: 'board', kind: 'value' },
    { name: 'word', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { board: BOARD, word: '"ABCCED"' }, expected: 'true' },
    { label: 'Example 2', args: { board: BOARD, word: '"SEE"' }, expected: 'true' },
    { label: 'Example 3', args: { board: BOARD, word: '"ABCB"' }, expected: 'false' },
  ],
  explain: {
    summary: 'Return whether `word` can be spelled by a path of horizontally or vertically adjacent cells of `board`, using each cell at most once.',
    steps: [
      '**Try every start.** Any cell holding `word[0]` could be where the word begins, so run a search from each one.',
      '**Match one letter per call.** `dfs(i, j, index, seen)` checks that cell `(i, j)` holds `word[index]`. If not, this path fails. If it is the last letter, the whole word is found.',
      '**Choose, explore, un-choose.** Add `(i, j)` to `seen` so the path cannot step on it again, try the 4 neighbours for `word[index + 1]`, and if none works, remove it again: another path may need that cell.',
      'The first `True` is passed straight up through every waiting call, so the search stops as soon as one path spells the word.',
    ],
    example:
      'For `"ABCCED"`: start at the A in the top-left corner. B is to its right, then C, then the C below it, then the E below that, then D to its left: 6 letters matched, return `True`.',
    time: 'O(m·n·3^L) for an m × n board and a word of length L: up to m·n starts, and after the first step each cell has at most 3 unvisited neighbours to try, for up to L letters.',
    space: 'O(L): the recursion depth and `seen` hold at most one entry per letter of the current path.',
    watch: [
      'The board cells on the current path are the ones in `seen`; they are removed again when a path fails.',
      'Each box in the recursion tree is one `dfs` call: the cell it checks and, after #, the index in `word` of the letter it needs.',
    ],
  },
  patterns: ['Backtracking', 'DFS', 'Grid'],
  hints: [
    'The word can start at any cell holding its first letter. Try each one.',
    'From a cell, the next letter must be in one of the 4 neighbours. That is a recursive search, one letter per call.',
    'A cell cannot be used twice in one path: mark it before exploring and unmark it when you come back.',
    'Return as soon as any path matches the last letter, and pass that `True` all the way up.',
  ],
  interview: {
    clarify: ['Adjacent means up, down, left, right only? (yes, no diagonals)', 'Can a cell be reused in the same word? (no)', 'Is the match case-sensitive? (yes)'],
    edgeCases: ['Word longer than the number of cells: impossible', 'Single-cell board', 'Every cell is the same letter: the worst case, many paths that fail only at the end', 'The word needs to turn back near cells it already used'],
    bruteForce: 'List every path of length L on the board and compare each with the word: far more paths than needed, because most fail at their first letters.',
    optimize: 'Grow the path one letter at a time and stop at the first mismatch, which prunes almost all paths early. Further speed-ups: give up if the board lacks enough of some letter, or search the reversed word when its last letter is rarer.',
    followUps: ['Word Search II (212): many words at once, with a trie to share prefixes.', 'Mark visited cells in the board itself (swap in "#", restore after) instead of a set, for O(1) extra memory.'],
  },
  complexity: { time: 'O(m·n·3^L)', space: 'O(L)' },
  scale: {
    sizes: [3, 4, 6, 8, 10, 12],
    inputs: {
      'no first letter': (n) => ({ board: square(n, 'A'), word: '"B"' }),
      'fails at the end': (n) => ({ board: square(n, 'A'), word: '"AAAB"' }),
    },
    note: 'n is the side of a square board.',
  },
  // `seen` is one shared set (drawn on the board): label each call by its cell and the index of the letter it needs
  view: { callLabel: { dfs: '({i},{j}) #{index}' } },
  notes: [
    { match: 'dirs = [', text: 'The 4 moves: right, left, down, up.' },
    { match: 'n, m = len(board)', text: 'Board size: `n` rows, `m` columns.' },
    { match: 'def dfs', text: 'Define the search: can the word be finished from cell `(i, j)`, needing `word[index]` here?' },
    { match: 'if board[i][j] != word[index]', text: 'Does this cell hold the letter the word needs next?' },
    { match: 'return False', exact: true, text: 'No match this way: report `False`.' },
    { match: 'if index == len(word) - 1', text: 'Was that the last letter of the word?' },
    { match: 'return True', exact: true, text: 'The word is found: pass `True` all the way up.' },
    { match: 'seen.add((i, j))', text: 'Choose: put this cell on the path, so the path cannot use it again.' },
    { match: 'for di, dj in dirs', text: 'Try each of the 4 neighbours for the next letter.' },
    { match: 'ni, nj = i + di', text: 'The neighbour in this direction.' },
    { match: 'if 0 <= ni < n', text: 'Is the neighbour on the board and not already on the path?' },
    { match: 'if dfs(ni, nj, index + 1, seen)', text: 'Explore: can the rest of the word be finished from the neighbour?' },
    { match: 'seen.remove((i, j))', text: 'Un-choose: no neighbour worked, so take this cell off the path for other paths to use.' },
    { match: 'for i in range(n)', text: 'Try every row...' },
    { match: 'for j in range(m)', text: '...and every column as a start.' },
    { match: 'if board[i][j] == word[0]', text: 'Could the word start here?' },
    { match: 'if dfs(i, j, 0, set())', text: 'Search from this cell with an empty path.' },
  ],
} satisfies ProblemConfig;
