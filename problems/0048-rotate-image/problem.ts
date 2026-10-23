import type { ProblemConfig } from '../../src/core/problem.ts';

const square = (n: number) => JSON.stringify(Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => r * n + c + 1)));

export default {
  id: 48,
  slug: 'rotate-image',
  title: 'Rotate Image',
  difficulty: 'Medium',
  category: 'Math & Geometry',
  driver: 'Solution().rotate(matrix)\nresult = matrix',
  inputs: [{ name: 'matrix', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { matrix: '[[1,2,3],[4,5,6],[7,8,9]]' }, expected: '[[7,4,1],[8,5,2],[9,6,3]]' },
    { label: 'Example 2', args: { matrix: '[[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]' }, expected: '[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]' },
  ],
  explain: {
    summary: 'Rotate an n × n matrix 90° clockwise, in place (no second matrix).',
    steps: [
      '**Rotate ring by ring.** The outer ring (*layer*) maps onto itself, and so does each inner ring. `l` and `r` are the first and last column (and row) of the current ring; after a ring, both move inwards.',
      '**Four cells move together.** A clockwise rotation sends top-left → top-right → bottom-right → bottom-left → top-left. For offset `i` along the ring, those four positions are `[top][l + i]`, `[top + i][r]`, `[bottom][r - i]` and `[bottom - i][l]`.',
      '**Rotate them with one temporary.** Save the top-left value, then fill each position from the one before it in the cycle, going backwards (bottom-left into top-left, bottom-right into bottom-left, ...), and finally put the saved value into the top-right.',
      'A ring of side length `r - l + 1` has `r - l` such groups of four.',
    ],
    example: '3 × 3: the outer ring has 2 groups. Group 0: corners 1, 3, 9, 7 move to 3, 9, 7, 1 positions: top-left gets 7, top-right gets 1, and so on. Group 1: edges 2, 6, 8, 4. The centre 5 stays.',
    time: 'O(n²): every cell moves once.',
    space: 'O(1): one saved value.',
    watch: ['Each inner loop step moves four cells around the ring.'],
  },
  patterns: ['Matrix', 'In-place'],
  hints: [
    'Where does the cell at (r, c) go after a 90° clockwise rotation?',
    'To (c, n − 1 − r). Following that, four cells form a cycle. Can you rotate each cycle with one temporary variable?',
    'Process the matrix ring by ring; within a ring, rotate groups of four. (Alternative: transpose, then reverse each row.)',
  ],
  interview: {
    clarify: ['In place? (yes)', 'Always square? (yes)'],
    edgeCases: ['1 × 1', '2 × 2', 'Odd n (a fixed centre)'],
    bruteForce: 'Copy into a new matrix with `new[c][n - 1 - r] = old[r][c]`: O(n²) extra space.',
    optimize: 'Rotating four-cycles ring by ring, or transpose + reverse rows, does it in place with O(1) extra space.',
    followUps: ['Counter-clockwise: transpose and reverse columns.', 'Spiral Matrix (54).'],
  },
  complexity: { time: 'O(n²)', space: 'O(1)' },
  scale: { sizes: [2, 4, 8, 16, 32], inputs: { square: (n) => ({ matrix: square(n) }) }, note: 'An n × n matrix: n² cells.' },
  notes: [
    { match: 'l, r = 0, len(matrix) - 1', text: 'Bounds of the outermost ring.' },
    { match: 'while l < r', text: 'Until the rings meet in the middle.' },
    { match: 'for i in range(r - l)', text: 'Each group of four cells in this ring.' },
    { match: 'top, bottom = l, r', text: 'The ring is square, so top/bottom equal left/right.' },
    { match: 'topLeft = matrix[top][l + i]', text: 'Save the top-left value.' },
    { match: 'matrix[top][l + i] = matrix[bottom - i][l]', text: 'Bottom-left moves to top-left.' },
    { match: 'matrix[bottom - i][l] = matrix[bottom][r - i]', text: 'Bottom-right moves to bottom-left.' },
    { match: 'matrix[bottom][r - i] = matrix[top + i][r]', text: 'Top-right moves to bottom-right.' },
    { match: 'matrix[top + i][r] = topLeft', text: 'The saved top-left goes to top-right.' },
    { match: 'r -= 1', text: 'Move to the next ring inwards...' },
    { match: 'l += 1', text: '...on both sides.' },
  ],
} satisfies ProblemConfig;
