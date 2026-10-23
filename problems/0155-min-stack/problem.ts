import type { ProblemConfig } from '../../src/core/problem.ts';

const stream = (n: number, rand: () => number) => {
  const ops = ['MinStack'];
  const args: number[][] = [[]];
  for (let i = 0; i < n; i++) {
    ops.push('push', 'getMin');
    args.push([Math.floor(rand() * 1000)], []);
  }
  return { ops: JSON.stringify(ops), args: JSON.stringify(args) };
};

export default {
  id: 155,
  slug: 'min-stack',
  title: 'Min Stack',
  difficulty: 'Medium',
  category: 'Stack',
  driver: 'obj = MinStack()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [{ name: 'ops', kind: 'value' }, { name: 'args', kind: 'value' }],
  output: 'value',
  examples: [
    {
      label: 'Example 1',
      args: { ops: '["MinStack","push","push","push","getMin","pop","top","getMin"]', args: '[[],[-2],[0],[-3],[],[],[],[]]' },
      expected: '[null,null,null,null,-3,null,0,-2]',
    },
    {
      label: 'Min comes back',
      args: { ops: '["MinStack","push","push","push","getMin","pop","getMin","pop","getMin"]', args: '[[],[5],[2],[7],[],[],[],[],[]]' },
      expected: '[null,null,null,null,2,null,2,null,5]',
    },
  ],
  explain: {
    summary: 'Design a stack with `push`, `pop`, `top` and `getMin` (the smallest value currently in the stack), every operation in O(1) time.',
    steps: [
      '**The difficulty is `pop`.** A single "current minimum" variable breaks when the minimum is popped: what was the minimum before it? Searching again would be O(n).',
      '**Remember the minimum at every height.** `minStack[i]` is the minimum of `stack[0..i]`. The two stacks always have the same length.',
      '**Push:** the new minimum is `min(val, previous minimum)`; push it onto `minStack`. (`x if cond else y` is Python\'s conditional expression, needed because the first push has no previous minimum.)',
      '**Pop:** pop both stacks. The new top of `minStack` is automatically the minimum of what remains.',
      '**getMin** is the top of `minStack`; **top** is the top of `stack`.',
    ],
    example: 'Push -2, 0, -3: `stack = [-2,0,-3]`, `minStack = [-2,-2,-3]`. getMin → -3. Pop: `minStack = [-2,-2]`, so getMin → -2 without any search.',
    time: 'O(1) for every operation.',
    space: 'O(n): the second stack doubles the storage (n = values pushed).',
    watch: ['`minStack` mirrors `stack`: each level stores the minimum up to that level.'],
  },
  patterns: ['Stack', 'Design'],
  hints: [
    'A variable holding the current minimum works for push. What goes wrong on pop?',
    'After popping the minimum you need the previous minimum. Could you store it?',
    'Keep a second stack: at each level, the minimum of everything at or below that level.',
  ],
  interview: {
    clarify: ['Are pop/top/getMin called on an empty stack? (no)', 'Duplicates? (yes, the minimum can repeat)'],
    edgeCases: ['The same minimum pushed twice, then popped once', 'Pushing values in decreasing order', 'Negative values'],
    bruteForce: 'Scan the whole stack in `getMin`: O(n) per call.',
    optimize: 'Store the running minimum alongside every element (a second stack, or pairs in one stack), so pop restores the previous minimum for free.',
    followUps: ['Only push to `minStack` when `val <= minimum` to save space.', 'Max Stack (716) adds popMax.', 'O(1) extra space: store `val - min` differences.'],
  },
  complexity: { time: 'O(1)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => stream(n, r) }, note: 'n pushes, each followed by getMin; the time shown is for the whole sequence, O(n).' },
  view: { hide: ['ops', 'args'] },
  notes: [
    { match: 'self.stack = []', text: 'The values, last pushed on top.' },
    { match: 'self.minStack = []', text: 'minStack[i] = the minimum of stack[0..i].' },
    { match: 'self.stack.append(val)', text: 'Push the value.' },
    { match: 'val = min(val, self.minStack[-1]', text: 'The minimum including this value (the value itself if the stack was empty).' },
    { match: 'self.minStack.append(val)', text: 'Record it for this level.' },
    { match: 'self.stack.pop()', text: 'Remove the top value...' },
    { match: 'self.minStack.pop()', text: '...and its level\'s minimum: the one below is the minimum of what remains.' },
    { match: 'return self.stack[-1]', text: 'The top value.' },
    { match: 'return self.minStack[-1]', text: 'The minimum of the whole stack, in O(1).' },
  ],
} satisfies ProblemConfig;
