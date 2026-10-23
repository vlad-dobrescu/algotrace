import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'backtracking',
  title: 'Backtracking template: choose, explore, un-choose',
  category: 'Backtracking',
  order: 1,
  blurb: 'Generate every combination by walking a tree of decisions with one shared path.',
  usedBy: [78, 39, 40, 46, 90, 79, 131, 17, 51, 22],
  driver: 'result = Solution().combine(n, k)',
  inputs: [
    { name: 'n', kind: 'value' },
    { name: 'k', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'n=4, k=2', args: { n: '4', k: '2' }, expected: '[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]' },
    { label: 'n=3, k=3', args: { n: '3', k: '3' }, expected: '[[1,2,3]]' },
  ],
  explain: {
    summary: 'Return every way to choose k numbers out of 1..n (order does not matter).',
    time: 'O(k · C(n, k)): there are C(n, k) answers and copying each costs k, plus the partial paths explored on the way. C(20, 10) is already 184,756 answers, so this only works for small n.',
    space: 'O(k) for `path` and the recursion depth, besides the output.',
  },
  lesson: {
    why: '"List every subset", "every permutation", "every way to place 8 queens": there is no shortcut, you have to generate them all. Backtracking does it systematically: build an answer one decision at a time, and after exploring everything that follows a decision, undo it and try the next option. One shared list holds the partial answer, so memory stays at the depth of the decisions, not the number of answers.',
    idea: 'Picture yourself in a maze of decisions. At each fork you pick a branch, walk it to the end, then walk *back* to the fork and try the next branch. The one rule is that when you walk back, you leave everything exactly as you found it. Then a single notebook (`path`) is enough for the whole search: you write a choice when you go forward and erase it when you come back.',
    terms: [
      ['Decision tree', 'Each node is a partial answer (`path`); each child adds one more choice. Every complete answer is a leaf.'],
      ['Choose / explore / un-choose', 'Add a choice to `path`, recurse to make the remaining choices, then remove it so the next option starts from the same state.'],
      ['State', 'Everything the next choices depend on: `path`, a `start` index, a set of used items, the remaining target.'],
      ['Pruning', 'Stopping a branch early because it cannot lead to a valid answer (the sum is already too big, a queen is attacked). It does not change the answers, only how many nodes you visit.'],
      ['Combination vs permutation', 'A combination ignores order (`[1,2]` = `[2,1]`); a permutation does not. Combinations use `start`; permutations use a `used` set.'],
      ['C(n, k)', 'The number of ways to choose k items out of n: n! / (k! · (n − k)!). C(4, 2) = 6.'],
    ],
    steps: [
      {
        title: 'Base case: the answer is complete',
        text: 'When `len(path) == k`, record `path.copy()` and return. A copy, because `path` is the one shared list that keeps changing; storing it directly would store the same list 6 times, empty at the end.',
      },
      {
        title: 'Choose',
        text: 'For each candidate `x`, `path.append(x)`.',
      },
      {
        title: 'Explore',
        text: '`backtrack(x + 1)` makes all the remaining decisions. Passing `x + 1` means later picks are bigger than `x`, so every combination is built in increasing order exactly once: `[1,2]`, never `[2,1]`.',
      },
      {
        title: 'Un-choose',
        text: '`path.pop()` puts `path` back to what it was before this choice, so the next `x` of the loop starts from the same partial answer.',
      },
      {
        title: 'Change the pieces, keep the template',
        text: 'Subsets: record at every node, not only at depth k. Permutations: loop over the unused items instead of `start..n`. Combination Sum: pass `x` instead of `x + 1` to allow reuse. N-Queens: skip a choice that conflicts before recursing.',
      },
    ],
    trace: {
      caption: '`n = 4`, `k = 2`. `path` is the one shared list.',
      head: ['Call', '`path` at entry', 'What happens'],
      rows: [
        ['`backtrack(1)`', '`[]`', 'choose 1, explore'],
        ['`backtrack(2)`', '`[1]`', 'choose 2, explore'],
        ['`backtrack(3)`', '`[1,2]`', 'complete: record `[1,2]`, return'],
        ['back in `backtrack(2)`', '`[1]`', 'pop 2; choose 3 → record `[1,3]`; pop; choose 4 → record `[1,4]`; pop'],
        ['back in `backtrack(1)`', '`[]`', 'pop 1; choose 2, explore'],
        ['`backtrack(3)`', '`[2]`', 'record `[2,3]`, then `[2,4]`'],
        ['back in `backtrack(1)`', '`[]`', 'pop 2; choose 3 → record `[3,4]`; choose 4 → nothing is left after 4'],
      ],
      note: '11 calls for 6 combinations. `path` grew and shrank in place and never held more than k = 2 numbers.',
    },
    template: {
      note: 'The skeleton never changes. Decide three things: when `path` is a complete answer, which choices come next, and how to prune.',
      code: `def solve(nums):
    res, path = [], []

    def backtrack(start):
        if is_complete(path):
            res.append(path.copy())          # a snapshot, not the shared list
            return
        for i in range(start, len(nums)):
            if not allowed(i):               # pruning / skipping duplicates
                continue
            path.append(nums[i])             # choose
            backtrack(i + 1)                 # explore (i to reuse nums[i])
            path.pop()                       # un-choose

    backtrack(0)
    return res`,
    },
    variants: [
      ['Subsets (78)', 'Record *every* node, not just leaves: `res.append(path.copy())` at the top of each call. 2ⁿ answers.'],
      ['Combination Sum (39)', 'Recurse with `i` (not `i + 1`) so a number can be reused; prune when the remaining target goes below 0.'],
      ['Skip duplicates (40, 90)', 'Sort first, then `if i > start and nums[i] == nums[i - 1]: continue`: the same value is tried only once per level.'],
      ['Permutations (46)', 'Loop over all items each time, skipping those in a `used` set; complete when `len(path) == n`. n! answers.'],
      ['Grid search (79 Word Search)', 'The choices are the 4 neighbours; "choose" marks the cell, "un-choose" restores it.'],
      ['Constraint placement (51 N-Queens)', 'Place one queen per row; keep sets of used columns and diagonals (`r - c`, `r + c`) to prune in O(1).'],
      ['Partition (131 Palindrome Partitioning)', 'The choice is where the next piece ends; only recurse when the piece is a palindrome.'],
    ],
    spot: [
      '"All", "every", "generate", "list all possible" combinations, subsets, permutations, partitions.',
      'Small inputs (n up to about 15) where the number of answers is exponential anyway.',
      'Constraint puzzles (N-Queens, Sudoku, word search): try a choice, undo it if it leads nowhere.',
    ],
    pitfalls: [
      'Storing `path` instead of `path.copy()`: every stored answer is the same list.',
      'Forgetting the un-choose: the next option starts with a leftover item in `path`.',
      'Duplicates from order: without `start`, both `[1,2]` and `[2,1]` are generated.',
      'Skipping duplicates with `i > 0` instead of `i > start`: that also forbids `[1,1]` when the input has two 1s.',
      'Returning after the first answer when the problem wants all of them (or the reverse in "does any exist").',
    ],
    edgeCases: [
      'k = 0 or an empty input: the answer is `[[]]` (one empty combination), not `[]`.',
      'k > n: no combination exists; the loop runs out and returns `[]`.',
      'Duplicates in the input: sort and skip, or the output repeats.',
      'Targets that cannot be reached: make sure pruning ends every branch.',
    ],
    followUps: [
      ['What is the complexity?', 'Number of nodes in the decision tree × work per node. Combinations: C(n, k) leaves, each copied in O(k): O(k · C(n, k)). Subsets: O(n · 2ⁿ). Permutations: O(n · n!). Space: O(depth) for the recursion, plus the output.'],
      ['How do you make it faster?', 'Prune earlier (sort so you can `break` once a number is too big), and order choices so dead ends show up quickly. The worst case stays exponential.'],
      ['Can you do subsets without recursion?', 'Yes: for each mask from 0 to 2ⁿ − 1, bit i says whether item i is in. Or start from `[[]]` and for each item add it to every existing subset.'],
      ['Backtracking or DP?', 'If the question asks for *all* answers, backtracking. If it asks *how many* or *the best*, and subproblems repeat, DP is usually polynomial.'],
    ],
    takeaway: 'Choose, explore, un-choose with one shared `path`; record a copy when it is complete. Limit the next choices (`start`) so the same answer is never built twice.',
  },
  complexity: { time: 'O(k · C(n, k))', space: 'O(k)' },
  notes: [
    { match: 'res = []', text: 'All finished combinations.' },
    { match: 'path = []', text: 'The partial combination being built (shared by every call).' },
    { match: 'def backtrack(start)', text: 'Extend `path` with numbers from `start` to n.' },
    { match: 'if len(path) == k', text: 'Is the combination complete?' },
    { match: 'res.append(path.copy())', text: 'Record a copy (the path itself will keep changing).' },
    { match: 'return', exact: true, text: 'Back to the previous decision.' },
    { match: 'for x in range(start, n + 1)', text: 'Try each possible next number.' },
    { match: 'path.append(x)', text: 'Choose x.' },
    { match: 'backtrack(x + 1)', text: 'Explore: the remaining numbers must be bigger than x.' },
    { match: 'path.pop()', text: 'Un-choose x, to try the next option.' },
    { match: 'backtrack(1)', text: 'Start with an empty path, choosing from 1.' },
    { match: 'return res', text: 'Every combination.' },
  ],
  view: { callLabel: { backtrack: '{path}' } },
} satisfies AlgorithmConfig;
