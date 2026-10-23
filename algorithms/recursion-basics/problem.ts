import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'recursion-basics',
  title: 'Recursion: base case, recursive case, call tree',
  category: 'Foundations',
  order: 3,
  blurb: 'How a function that calls itself runs, and why naive Fibonacci is exponential.',
  usedBy: [70, 104, 226, 78],
  driver: 'result = Solution().fib(n)',
  inputs: [{ name: 'n', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'fib(4)', args: { n: '4' }, expected: '3' },
    { label: 'fib(2)', args: { n: '2' }, expected: '1' },
    { label: 'fib(5)', args: { n: '5' }, expected: '5' },
  ],
  explain: {
    summary: 'Compute the n-th Fibonacci number (0, 1, 1, 2, 3, 5, ...) straight from its definition: fib(n) = fib(n − 1) + fib(n − 2).',
    time: 'O(2ⁿ): the number of calls follows C(n) = C(n − 1) + C(n − 2) + 1, so C(4) = 9, C(20) = 21,891 and C(40) = 331,160,281. That is about ×1.6 for every +1 in n; `fib(40)` takes tens of seconds in Python.',
    space: 'O(n): the stack only ever holds one chain of calls, and the longest chain is fib(n) → fib(n − 1) → … → fib(1): n frames.',
  },
  lesson: {
    why: 'Many problems are defined through a smaller copy of themselves: a tree is a node plus two smaller trees, and `fib(n)` is `fib(n − 1) + fib(n − 2)`. Recursion lets the code say exactly that. To use it well you have to know how the calls actually run, because that is what decides the cost: this short `fib` makes 331 million calls for n = 40.',
    idea: 'A recursive function is a promise: "give me any input, and I will answer it, as long as someone answers the smaller versions for me". You only write two things: the inputs so small you can answer them on the spot (the base case), and how to build the answer for n out of the answers for smaller inputs. You never trace the whole thing in your head; you trust that the smaller calls keep the promise, exactly like an induction proof trusts the step before.',
    terms: [
      ['Recursive function', 'A function that calls itself on a smaller input.'],
      ['Base case', 'An input small enough to answer directly, with no further call. It is what makes the calls stop.'],
      ['Recursive case', 'The line that calls the function on smaller inputs and combines their answers.'],
      ['Frame', 'One running call: its own copy of the parameters and local variables. Frames pile up on the **call stack**, and only the top one runs.'],
      ['Call stack', 'The pile of frames that are waiting. A call pushes a frame; a `return` pops it and hands its value to the frame below.'],
      ['Recursion depth', 'The height of the call stack at its tallest. Python stops at about 1,000 frames with `RecursionError` (`sys.setrecursionlimit` raises the cap).'],
      ['Call tree', 'Every call drawn as a node, with the calls it made as its children. Its size is the time; its height is the memory.'],
    ],
    steps: [
      {
        title: 'Write the base case first',
        text: 'Ask: which inputs can I answer without recursing? `fib(0) = 0` and `fib(1) = 1`, so `if n <= 1: return n`. Every chain of calls must end here, or the stack grows until Python stops it with `RecursionError` (at about 1,000 frames).',
      },
      {
        title: 'Reduce to smaller inputs, and trust the call',
        text: 'Assume the function already works for anything smaller, and build the answer from those results: `return self.fib(n - 1) + self.fib(n - 2)`. Each call is closer to the base case, so every chain ends.',
      },
      {
        title: 'It runs one path at a time',
        text: '`fib(4)` does not compute both halves at once. It calls `fib(3)` and waits: its frame stays on the stack, paused in the middle of the line. Only when `fib(3)` returns does it call `fib(2)`. So at any moment the stack is one path from the root of the call tree down.',
      },
      {
        title: 'Count the calls to get the time',
        text: 'Every call that is not a base case makes two more, so the call tree roughly doubles per level, and it repeats work: `fib(2)` is computed twice for n = 4, and 514,229 times for n = 30. Remembering answers you already computed removes the repeats (the dynamic programming lesson).',
      },
    ],
    trace: {
      caption: '`fib(4)`: the call stack after each step, bottom to top.',
      head: ['#', 'Call stack', 'What happens'],
      rows: [
        ['1', '`fib(4)`', '4 > 1: call `fib(3)` first, wait'],
        ['2', '`fib(4)` → `fib(3)`', '3 > 1: call `fib(2)`, wait'],
        ['3', '… → `fib(3)` → `fib(2)`', '2 > 1: call `fib(1)`, wait'],
        ['4', '… → `fib(2)` → `fib(1)`', 'base case: return 1'],
        ['5', '… → `fib(2)` → `fib(0)`', 'base case: return 0'],
        ['6', '`fib(4)` → `fib(3)` → `fib(2)`', '1 + 0: return 1'],
        ['7', '`fib(4)` → `fib(3)` → `fib(1)`', 'base case: return 1'],
        ['8', '`fib(4)` → `fib(3)`', '1 + 1: return 2'],
        ['9', '`fib(4)` → `fib(2)`', 'the same work as steps 3–6 again: returns 1'],
        ['10', '`fib(4)`', '2 + 1: return 3'],
      ],
      note: '9 calls in total, but never more than 4 frames at once: that depth, n, is the memory cost.',
    },
    template: {
      note: 'Every recursive function in an interview has this shape. Say the three parts out loud before writing it: what the function returns, the base case, and how the smaller answers combine.',
      code: `def solve(x):
    if is_small(x):              # 1. base case: answer directly
        return direct_answer(x)
    parts = split(x)             # 2. smaller inputs (n - 1, halves, children)
    answers = [solve(p) for p in parts]   # 3. trust the calls
    return combine(answers)      # 4. build the answer for x`,
    },
    variants: [
      ['One call per level (linear)', '`factorial(n) = n · factorial(n - 1)`, reversing a list. n calls, depth n.'],
      ['Two calls per level (tree)', '`fib`, tree depth `1 + max(depth(left), depth(right))`. The call tree branches; on a tree input each node is still visited once.'],
      ['Halving', 'Binary search, merge sort, fast power `x^n = (x^(n/2))²`: depth log n.'],
      ['Helper with extra parameters', 'Pass what the call needs to know about the path so far (`dfs(node, depth)`, `backtrack(i, path)`), and keep the answer in an outer variable or return it.'],
      ['Memoized recursion', 'Cache each answer the first time (`@cache`): the repeated subtrees of the call tree collapse into one call each. That is top-down dynamic programming.'],
      ['Iterative with an explicit stack', 'When the depth could pass 1,000 (a linked list or a path-shaped tree of 10⁵ nodes), push work onto your own list instead of the call stack.'],
    ],
    spot: [
      'The answer for an input is defined through answers for smaller inputs: a subtree, a shorter prefix, n − 1.',
      'The input is itself recursive: trees, nested lists, "every combination of".',
      'You can finish the sentence "if I already had the answer for the smaller part, I would just…".',
    ],
    pitfalls: [
      'A base case the input can skip past: testing `n == 1` when a call can reach `n = 0` recurses forever.',
      'Dropping the result: calling `self.fib(n - 1) + self.fib(n - 2)` without `return` makes the function return `None`.',
      'Recomputing the same subproblem: plain `fib` is exponential. Memoize as soon as calls repeat with the same arguments.',
      'Going deeper than Python allows: about 1,000 frames by default, while LeetCode lists and degenerate trees can have 10⁴–10⁵ nodes.',
      'Mutating a shared list or dict in one call and forgetting that the caller sees the change (useful in backtracking, a bug elsewhere).',
    ],
    edgeCases: [
      'The smallest inputs: `n = 0`, an empty list, a `None` node. They should hit the base case, not crash on `.left` or `[0]`.',
      'The deepest input the constraints allow: does the depth fit under Python\'s limit?',
      'Negative or invalid inputs, if the statement allows them: decide what the base case returns.',
    ],
    followUps: [
      ['What is the time and space of your recursion?', 'Time = number of calls × work per call (count the nodes of the call tree). Space = the deepest chain of frames, plus anything each frame allocates. Plain `fib`: O(2ⁿ) time (more precisely about 1.6ⁿ), O(n) space.'],
      ['Can you make it faster?', 'If calls repeat with the same arguments, cache them (`@cache`): `fib` drops to O(n) calls. Or build the answers bottom-up in a loop with two variables: O(n) time, O(1) space.'],
      ['Can you do it without recursion?', 'Yes: any recursion can become a loop with an explicit stack (DFS), or a loop over increasing sizes (bottom-up DP).'],
      ['Does Python optimize tail calls?', 'No. A call in tail position still adds a frame, so deep tail recursion still overflows; rewrite it as a loop.'],
    ],
    takeaway: 'Base case first, then reduce to smaller inputs and trust the call. Time = number of calls × work per call; memory = the deepest chain of calls.',
  },
  complexity: { time: 'O(2^n)', space: 'O(n)' },
  scale: { sizes: [4, 6, 8, 10, 12, 14], inputs: { n: (n) => ({ n: String(n) }) }, note: 'Here n is the number itself, not an input length.' },
  notes: [
    { match: 'if n <= 1', text: 'Base case: is this small enough to answer directly?' },
    { match: 'return n', exact: true, text: 'fib(0) = 0 and fib(1) = 1.' },
    { match: 'return self.fib(n - 1)', text: 'Recursive case: first compute fib(n - 1), then fib(n - 2), then add.' },
  ],
} satisfies AlgorithmConfig;
