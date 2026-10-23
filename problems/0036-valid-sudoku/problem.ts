import type { ProblemConfig } from '../../src/core/problem.ts';

const valid = '[["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]';

export default {
  id: 36,
  slug: 'valid-sudoku',
  title: 'Valid Sudoku',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  driver: 'result = Solution().isValidSudoku(board)',
  inputs: [{ name: 'board', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 2', args: { board: valid.replace('"5"', '"8"') }, expected: 'false' },
    { label: 'Example 1', args: { board: valid }, expected: 'true' },
  ],
  explain: {
    summary: 'Decide whether the filled cells of a 9×9 Sudoku board break a rule: no digit may repeat in a row, in a column, or in one of the nine 3×3 boxes. Empty cells are `"."`, and the board does not have to be solvable.',
    steps: [
      '**One set per row, per column and per box.** `rows[r]` holds the digits already seen in row r, and likewise `cols[c]`. A `defaultdict(set)` creates an empty set the first time an index is used.',
      '**Name the box.** Integer division maps rows 0–2 to 0, 3–5 to 1 and 6–8 to 2, so `(r // 3, c // 3)` is the same pair for all nine cells of one box.',
      '**Scan every filled cell.** If its digit is already in its row, column or box set, two equal digits share a unit: return `false`.',
      '**Otherwise record it** in all three sets. If the scan finishes, every unit is duplicate-free.',
    ],
    example: 'In Example 2 the top-left cell is `"8"`. The scan records it in `rows[0]`, `cols[0]` and box `(0,0)`. When it reaches row 3, column 0, another `"8"` is already in `cols[0]`: `false`.',
    time: 'O(1): the board is always 81 cells (O(n²) for an n×n board).',
    space: 'O(1): at most 81 digits across the sets.',
    watch: ['`squares` is keyed by box, so the key `(1, 0)` covers rows 3–5 and columns 0–2.'],
  },
  patterns: ['Hash set', 'Matrix'],
  hints: [
    'Check the three rules separately first: how would you check one row?',
    'A set of the digits seen so far in that row finds a repeat. Do the same for columns and boxes.',
    'You can check everything in one pass with 9 row sets, 9 column sets and 9 box sets.',
    'The box of cell (r, c) is identified by `(r // 3, c // 3)`.',
  ],
  interview: {
    clarify: ['Do I need to check that the board is solvable? (no, only the filled cells)', 'Is the board always 9×9 with digits 1–9 and "."? (yes)'],
    edgeCases: ['An empty board (valid)', 'A repeat only inside a box, not in any row or column', 'A repeat in the last cell scanned'],
    bruteForce: 'Check each row, each column and each box in three separate passes: 3 × 81 checks, still O(1), just more code.',
    optimize: 'One pass with 27 sets checks all three rules at once; the box index `(r // 3, c // 3)` is the only trick.',
    followUps: ['Sudoku Solver (37): backtracking using the same three sets.', 'Use 9-bit masks instead of sets.'],
  },
  complexity: { time: 'O(1)', space: 'O(1)' },
  // box keys like (1, 0) are box coordinates, not board cells
  view: { arrays: { squares: { as: 'map' } } },
  notes: [
    { match: 'cols = defaultdict(set)', text: 'Column index -> digits already in that column.' },
    { match: 'rows = defaultdict(set)', text: 'Row index -> digits already in that row.' },
    { match: 'squares = defaultdict(set)', text: 'Box (r // 3, c // 3) -> digits already in that 3×3 box.' },
    { match: 'for r in range(9)', text: 'Every row...' },
    { match: 'for c in range(9)', text: '...and every column: each cell once.' },
    { match: 'if board[r][c] == "."', text: 'Is the cell empty?' },
    { match: 'continue', text: 'Empty cells break no rule.' },
    { match: 'if (board[r][c] in rows[r]', text: 'Has this digit already appeared in the same row, column or box?' },
    { match: 'return False', text: 'A repeat: the board is invalid.' },
    { match: 'cols[c].add', text: 'Record the digit in its column...' },
    { match: 'rows[r].add', text: '...its row...' },
    { match: 'squares[(r // 3, c // 3)].add', text: '...and its box.' },
    { match: 'return True', text: 'No unit has a repeated digit.' },
  ],
} satisfies ProblemConfig;
