import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'monotonic-stack',
  title: 'Monotonic stack: next greater element',
  category: 'Stack',
  order: 2,
  blurb: 'For every item, find the next bigger one to its right in O(n) total.',
  usedBy: [739, 853, 84],
  driver: 'result = Solution().nextGreater(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Mixed', args: { nums: '[2,1,2,4,3]' }, expected: '[4,2,4,-1,-1]' },
    { label: 'Decreasing', args: { nums: '[5,4,3,2,1]' }, expected: '[-1,-1,-1,-1,-1]' },
    { label: 'Increasing', args: { nums: '[1,2,3]' }, expected: '[2,3,-1]' },
  ],
  explain: {
    summary: 'For each index i, return the first value to the right of `nums[i]` that is bigger than it, or -1 if there is none.',
    time: 'O(n): n pushes and at most n pops, so at most 2n stack operations however the values are arranged. 2·10⁵ for n = 10⁵, against up to 5·10⁹ for the brute force.',
    space: 'O(n): a decreasing array keeps every index waiting on the stack.',
  },
  lesson: {
    why: 'For every item you want the first bigger item to its right. Scanning right from every index costs up to n²/2 steps (5·10⁹ for n = 10⁵), and most of it rescans the same items. A stack of the indexes still waiting for an answer handles each item twice: once when it arrives, once when it is answered.',
    idea: 'Picture people standing in a line, each looking right for the first person taller than them. Walk the line left to right with a waiting room. When a tall person arrives, everyone in the waiting room who is shorter has found their answer and leaves. The people left waiting are always ordered tallest at the bottom to shortest at the top (anyone shorter behind a taller one would already have left), so the newcomer only ever has to check the top.',
    terms: [
      ['Stack', 'A list where you only add and remove at the end, the **top** (`append`, `pop`, peek with `stack[-1]`). Last in, first out.'],
      ['Monotonic stack', 'A stack whose values are always sorted from bottom to top, here decreasing. Each push first pops whatever would break the order.'],
      ['Next greater element', 'For index i, the first index j > i with `nums[j] > nums[i]`.'],
      ['Amortized O(1)', 'One step can cost a lot (many pops), but the total over the run is O(n), so each step costs O(1) on average.'],
    ],
    steps: [
      {
        title: 'Keep the indexes that are still waiting',
        text: 'The `stack` holds the indexes whose next greater value has not appeared yet. Store indexes, not values, so you know which `res` slot to fill.',
      },
      {
        title: 'A new value answers everything smaller on top',
        text: 'While the top index has a smaller value than the new `n`, `n` is its answer: `j = stack.pop()`, `res[j] = n`. It is the *first* bigger value to the right of j, because everything in between was smaller than `nums[j]`, or it would have answered j already.',
      },
      {
        title: 'Push the new index',
        text: 'After the pops, everything left on the stack is at least `n`, so pushing `i` keeps the stack decreasing. `i` now waits for its own answer.',
      },
      {
        title: 'Leftovers have no answer',
        text: 'Indexes still on the stack at the end never met a bigger value; they keep the default `-1`.',
      },
      {
        title: 'Count pushes and pops, not loops',
        text: 'A `while` inside a `for` looks like n². But each index is pushed once and popped at most once, so all the pops together are at most n: 2n operations in total.',
      },
    ],
    trace: {
      caption: '`nums = [2,1,2,4,3]`. The stack is written as `index:value`, bottom to top.',
      head: ['i', '`n`', 'Pops (answers)', 'Stack after', '`res`'],
      rows: [
        ['0', '2', 'none: the stack is empty', '`0:2`', '`[-1,-1,-1,-1,-1]`'],
        ['1', '1', 'none: 2 is not < 1', '`0:2, 1:1`', '`[-1,-1,-1,-1,-1]`'],
        ['2', '2', '1:1 gets 2; 0:2 stays (2 is not < 2)', '`0:2, 2:2`', '`[-1,2,-1,-1,-1]`'],
        ['3', '4', '2:2 gets 4, then 0:2 gets 4', '`3:4`', '`[4,2,4,-1,-1]`'],
        ['4', '3', 'none: 4 is not < 3', '`3:4, 4:3`', '`[4,2,4,-1,-1]`'],
      ],
      note: '5 pushes and 3 pops. Indexes 3 and 4 are still waiting at the end, so they keep −1.',
    },
    template: {
      note: 'Four versions from one loop: flip the comparison for *smaller*, and walk right to left for *previous*.',
      code: `res = [-1] * len(nums)
stack = []                          # indexes still waiting, values decreasing
for i, x in enumerate(nums):
    while stack and nums[stack[-1]] < x:   # x answers everyone smaller on top
        j = stack.pop()
        res[j] = x                   # or i - j for "how many days until"
    stack.append(i)
return res                           # whatever is left keeps -1`,
    },
    variants: [
      ['Next greater / smaller', '`<` pops smaller items (next greater); `>` pops larger ones (next smaller).'],
      ['Distance instead of value (739 Daily Temperatures)', 'Store `i - j` instead of `nums[i]` when index j is answered.'],
      ['Previous greater / smaller', 'The answer for i is whatever is on top *after* popping, before pushing i.'],
      ['Circular array (503)', 'Loop over `2n` indexes using `i % n`; push only during the first n.'],
      ['Largest Rectangle in Histogram (84)', 'An increasing stack: when a bar is popped, the current index is its right limit and the new top its left limit, so its widest rectangle is known.'],
      ['Monotonic deque (239 Sliding Window Maximum)', 'Same idea with a `deque`, also dropping indexes that leave the window from the front.'],
    ],
    spot: [
      '"Next / previous greater (or smaller) element", "how many days until a warmer day".',
      'How far each bar reaches left or right before something smaller (largest rectangle in a histogram).',
      'A brute force that, for every i, scans right until some condition first holds.',
    ],
    pitfalls: [
      'Pushing values instead of indexes: you then cannot tell which `res` slot to fill.',
      'The wrong comparison for duplicates: `<` treats an equal value as not greater; use `<=` only if equal should count.',
      'Calling it O(n²) because of the nested loop: count the pushes and pops instead.',
      'Forgetting the items left on the stack: in 84 they still need processing (push a 0-height bar at the end to flush them).',
      'Checking `stack[-1]` without `stack and …` first: `IndexError` on an empty stack.',
    ],
    edgeCases: [
      'Strictly decreasing input: nothing is ever popped; every answer is -1 and the stack holds all n indexes.',
      'Strictly increasing input: every new item pops exactly the one before it.',
      'Equal values (`[2,2]`): with `<`, the second 2 does not answer the first.',
      'One item: answer `[-1]`.',
    ],
    followUps: [
      ['Why O(n) with a nested loop?', 'Each index is pushed once and popped at most once, so the `while` body runs at most n times over the whole run: 2n stack operations.'],
      ['Can you do it with O(1) extra space?', 'Not in general; the stack can hold n indexes (decreasing input). Some problems (Trapping Rain Water) have a two-pointer O(1) alternative.'],
      ['How would you get the previous greater element instead?', 'Same loop: after popping everything smaller than `x`, the top of the stack (if any) is the previous greater for i.'],
      ['What about a circular array?', 'Walk the array twice (indexes `i % n`), only filling answers; every element sees all others to its right, wrapping around.'],
    ],
    takeaway: 'Keep the unanswered items on a stack; each new item answers and pops everything it beats. Every item is pushed and popped once: O(n).',
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: {
    inputs: {
      random: (n, r) => ({ nums: gen.ints(n, r, 0, 99) }),
      decreasing: (n) => ({ nums: JSON.stringify(Array.from({ length: n }, (_, i) => n - i)) }),
    },
  },
  notes: [
    { match: 'res = [-1]', text: 'Default answer: no bigger value to the right.' },
    { match: 'stack = []', text: 'Indexes still waiting for a bigger value. Their values decrease from bottom to top.' },
    { match: 'for i, n in enumerate', text: 'Take the next value `n` at index `i`.' },
    { match: 'while stack and', text: 'Is the value on top of the stack smaller than `n`? Then `n` is its answer.' },
    { match: 'j = stack.pop()', text: 'Pop the waiting index: it just found its next greater value.' },
    { match: 'res[j] = n', text: 'Record the answer for index `j`.' },
    { match: 'stack.append(i)', text: '`i` now waits for its own bigger value.' },
    { match: 'return res', text: 'Indexes still on the stack keep -1.' },
  ],
} satisfies AlgorithmConfig;
