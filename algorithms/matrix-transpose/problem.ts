import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'matrix-transpose',
  title: 'Matrix moves: transpose, then reverse rows',
  category: 'Math & Geometry',
  order: 1,
  blurb: 'Index arithmetic on a grid: swap (r, c) with (c, r), and a rotation falls out.',
  usedBy: [48, 54, 73],
  driver: 'Solution().rotate(matrix)\nresult = matrix',
  inputs: [{ name: 'matrix', kind: 'value' }],
  output: 'value',
  examples: [
    { label: '3×3', args: { matrix: '[[1,2,3],[4,5,6],[7,8,9]]' }, expected: '[[7,4,1],[8,5,2],[9,6,3]]' },
  ],
  explain: {
    summary: 'Rotate a square matrix 90° clockwise, in place, using two simple moves.',
    time: 'O(n²): n(n − 1)/2 swaps for the transpose plus n row reversals of n/2 swaps each, so every cell moves a constant number of times.',
    space: 'O(1): everything happens inside `matrix`.',
  },
  lesson: {
    why: 'Rotating an image 90° in place (48) looks like it needs careful four-way swaps around each ring of cells. It is easier as two moves you can each write in two lines: a **transpose** (flip over the main diagonal) followed by reversing every row. Grid problems are mostly index arithmetic like this, and building them from simple moves is how you avoid off-by-one mistakes.',
    idea: 'Turning a photo 90° to the right is the same as two flips you can do in your head: flip it over its diagonal (rows become columns), then mirror it left to right. Each flip is a simple swap of pairs, so neither needs extra space. Writing a hard move as two easy ones is the general strategy for matrix problems.',
    terms: [
      ['Main diagonal', 'The cells where the row equals the column: (0,0), (1,1), (2,2).'],
      ['Transpose', 'Swap `matrix[r][c]` with `matrix[c][r]` for every pair: rows become columns.'],
      ['In place', 'Changing `matrix` itself, with O(1) extra memory.'],
      ['Where a cell goes', 'Rotating 90° clockwise sends (r, c) to (c, n − 1 − r). Transpose sends (r, c) to (c, r); reversing a row sends (c, r) to (c, n − 1 − r).'],
      ['Layer (ring)', 'The cells at the same distance from the border. Spiral and ring-rotation methods walk one layer at a time.'],
    ],
    steps: [
      {
        title: 'Work out where a cell must go',
        text: 'A 90° clockwise turn moves the cell at (r, c) to (c, n − 1 − r). Check it on a 2 × 2 before trusting it: the top-left (0,0) goes to (0,1), the top-right.',
      },
      {
        title: 'Transpose, only above the diagonal',
        text: 'Swap `matrix[r][c]` with `matrix[c][r]` for `c > r`. Looping over every c would swap each pair twice and put everything back.',
      },
      {
        title: 'Reverse each row',
        text: 'After the transpose the cell from (r, c) sits at (c, r). Reversing row c moves column r to column n − 1 − r, which is (c, n − 1 − r): exactly the rotation.',
      },
      {
        title: 'Other turns from the same moves',
        text: 'Counter-clockwise: transpose, then reverse the order of the rows. 180°: reverse the order of the rows and reverse each row.',
      },
    ],
    trace: {
      caption: '`matrix = [[1,2,3],[4,5,6],[7,8,9]]`.',
      head: ['Step', 'Swap / move', 'Matrix after'],
      rows: [
        ['start', '', '`[[1,2,3],[4,5,6],[7,8,9]]`'],
        ['r = 0, c = 1', '2 ↔ 4', '`[[1,4,3],[2,5,6],[7,8,9]]`'],
        ['r = 0, c = 2', '3 ↔ 7', '`[[1,4,7],[2,5,6],[3,8,9]]`'],
        ['r = 1, c = 2', '6 ↔ 8', '`[[1,4,7],[2,5,8],[3,6,9]]`'],
        ['reverse rows', 'each row backwards', '`[[7,4,1],[8,5,2],[9,6,3]]`'],
      ],
      note: '3 swaps for the transpose: the n(n − 1)/2 pairs above the diagonal, each swapped once.',
    },
    template: {
      note: 'Rotation, spiral order and the four-boundary pattern.',
      code: `# Rotate 90° clockwise in place (48)
n = len(matrix)
for r in range(n):
    for c in range(r + 1, n):                  # only above the diagonal
        matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
for row in matrix:
    row.reverse()
# counter-clockwise: transpose, then reverse the order of the rows (matrix.reverse())

# Spiral order (54): four boundaries moving inward
top, bottom, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
out = []
while top <= bottom and left <= right:
    out += [m[top][c] for c in range(left, right + 1)]; top += 1
    out += [m[r][right] for r in range(top, bottom + 1)]; right -= 1
    if top <= bottom:
        out += [m[bottom][c] for c in range(right, left - 1, -1)]; bottom -= 1
    if left <= right:
        out += [m[r][left] for r in range(bottom, top - 1, -1)]; left += 1

# Python one-liners (new matrices, not in place)
transposed = [list(col) for col in zip(*matrix)]
rotated = [list(row) for row in zip(*matrix[::-1])]`,
    },
    variants: [
      ['Rotate Image (48)', 'Transpose + reverse each row (clockwise). Or rotate four cells at a time around each layer.'],
      ['Spiral Matrix (54)', 'Four boundaries; after each side, move that boundary inward and check the others have not crossed.'],
      ['Set Matrix Zeroes (73)', 'Record which rows and columns hold a 0 (sets, or in O(1) space by using the first row and column as the markers), then zero them.'],
      ['Transpose a non-square matrix', 'Not in place: the shape changes from R × C to C × R. Use `zip(*matrix)`.'],
      ['Diagonals', 'Cells on one diagonal share `r - c`; on one anti-diagonal they share `r + c` (also N-Queens).'],
    ],
    spot: [
      '"Rotate the image / matrix", "in place", "transpose".',
      'Spiral order or layer-by-layer walks (54): keep four boundaries and move them inward.',
      'Any grid task where you can write where each cell must go as a formula of (r, c).',
    ],
    pitfalls: [
      'Transposing over the whole matrix (`for c in range(n)`): every pair is swapped twice and nothing changes.',
      'Building a new matrix when the problem says in place: `matrix = ...` rebinds the name, and the caller sees no change. `matrix[:] = ...` would work.',
      'Mixing up clockwise and counter-clockwise: check one corner by hand.',
      'Spiral order without the `top <= bottom` / `left <= right` checks: a single middle row or column is read twice.',
    ],
    edgeCases: [
      'A 1 × 1 matrix: nothing changes.',
      'Even and odd n: the transpose handles both; the four-cell rotation must handle the middle cell of odd n (it stays).',
      'Spiral of a single row or column, or a non-square matrix.',
    ],
    followUps: [
      ['Complexity?', 'O(n²) time: every cell is moved a constant number of times. O(1) extra space.'],
      ['Can you rotate with one pass of swaps?', 'Yes: for each layer, move four cells at once, `top → right → bottom → left → top`. Same O(n²), fewer writes, easier to get wrong.'],
      ['How would you rotate by 180°?', 'Reverse the order of the rows, then reverse each row (or transpose twice composed with reversals).'],
    ],
    takeaway: 'Rotate 90° clockwise = transpose (swap above the diagonal) + reverse each row. Write the target position as a formula and check it on a 2 × 2 first.',
  },
  complexity: { time: 'O(n²)', space: 'O(1)' },
  notes: [
    { match: 'n = len(matrix)', text: 'The matrix is n×n.' },
    { match: 'for r in range(n)', text: 'Transpose: each row...' },
    { match: 'for c in range(r + 1, n)', text: '...only above the diagonal, so each pair swaps once.' },
    { match: 'matrix[r][c], matrix[c][r]', text: 'Swap the cell with its mirror across the diagonal.' },
    { match: 'for row in matrix', text: 'Then mirror left-right:' },
    { match: 'row.reverse()', text: 'reverse each row in place.' },
  ],
} satisfies AlgorithmConfig;
