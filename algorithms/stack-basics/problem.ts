import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'stack-basics',
  title: 'Stack: match the newest unfinished item',
  category: 'Stack',
  order: 1,
  blurb: 'Last in, first out: whatever opened most recently is the first thing that can close.',
  usedBy: [20, 155, 150, 22],
  driver: 'result = Solution().removeDuplicates(s)',
  inputs: [{ name: 's', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'abbaca', args: { s: '"abbaca"' }, expected: '"ca"' },
    { label: 'Chain', args: { s: '"azxxzy"' }, expected: '"ay"' },
    { label: 'Nothing to remove', args: { s: '"abc"' }, expected: '"abc"' },
  ],
  explain: {
    summary: 'Repeatedly delete two equal letters that sit next to each other until no such pair is left, and return what remains (1047. Remove All Adjacent Duplicates In String).',
    time: 'O(n): each of the n characters is pushed once and popped at most once, and `join` is one more pass.',
    space: 'O(n): the stack can hold every character (when nothing cancels).',
  },
  lesson: {
    why: 'Removing a pair can make two new letters touch: in `"abba"`, deleting `bb` leaves `aa`, which must go too. Scanning the string again after every deletion costs up to n passes of n characters: O(n²), 10¹⁰ for n = 10⁵. A **stack** handles each letter once: it holds the letters that survived so far, and the only letter a newcomer can cancel with is the one on top.',
    idea: 'Think of a pile of plates: you can only put a plate on top or take the top one off. Read the string left to right and put each letter on the pile, unless it matches the letter on top, in which case both disappear. Whatever was under that top letter is now exposed, ready to meet the next letter: exactly the "new neighbours touch" effect, with no rescanning. Brackets work the same way: the most recently opened bracket is the only one the next closing bracket may close.',
    terms: [
      ['Stack', 'A collection where you add and remove only at one end, the **top**. Last in, first out (LIFO).'],
      ['Push / pop / peek', 'Push: put on top (`stack.append(x)`). Pop: remove the top (`stack.pop()`). Peek: look at the top without removing it (`stack[-1]`). All O(1) on a Python list.'],
      ['Empty check', '`if stack:` is true when the stack has items. `stack[-1]` on an empty list raises `IndexError`, so check first.'],
      ['Matching', 'A newcomer that cancels or completes the top item: equal letters here, `(` with `)` in brackets, two numbers with an operator in RPN.'],
    ],
    steps: [
      {
        title: 'The stack holds what survived so far',
        text: 'After reading a prefix of `s`, the stack is exactly the result for that prefix, bottom to top. So it is enough to decide what one new letter does to it.',
      },
      {
        title: 'Peek at the top',
        text: '`if stack and stack[-1] == c`: the only letter `c` can touch is the last survivor, the top. Letters below it are not its neighbours.',
      },
      {
        title: 'Match: pop',
        text: 'Equal letters cancel: `stack.pop()` removes the top and `c` is never pushed. The letter that was under the top is now the last survivor, so the next letter is compared with it: the chain reaction comes for free.',
      },
      {
        title: 'No match: push',
        text: '`stack.append(c)`: `c` survives for now and becomes the top.',
      },
      {
        title: 'Read the answer bottom to top',
        text: '`"".join(stack)` turns the list of letters into the string. Each letter was pushed once and popped at most once: O(n).',
      },
    ],
    trace: {
      caption: '`s = "abbaca"`. The stack is written bottom to top.',
      head: ['`c`', 'Top', 'Action', 'Stack after'],
      rows: [
        ['a', '(empty)', 'push', '`[a]`'],
        ['b', 'a', 'push', '`[a, b]`'],
        ['b', 'b', 'match: pop', '`[a]`'],
        ['a', 'a', 'match: pop (the chain reaction)', '`[]`'],
        ['c', '(empty)', 'push', '`[c]`'],
        ['a', 'c', 'push', '`[c, a]`'],
      ],
      note: '6 letters, 4 pushes, 2 pops. The result is `"ca"`.',
    },
    template: {
      note: 'The bracket matcher (20 Valid Parentheses) is the same loop with a lookup table for the pairs.',
      code: `def is_valid(s):
    pair = {')': '(', ']': '[', '}': '{'}
    stack = []
    for c in s:
        if c in pair:                          # a closer: must match the newest opener
            if not stack or stack[-1] != pair[c]:
                return False
            stack.pop()
        else:
            stack.append(c)                    # an opener waits on the stack
    return not stack                           # every opener was closed

def eval_rpn(tokens):                          # 150: operands wait, operators consume two
    stack = []
    for t in tokens:
        if t in '+-*/':
            b, a = stack.pop(), stack.pop()    # b was pushed last
            stack.append(int(a / b) if t == '/' else eval(f'{a}{t}{b}'))
        else:
            stack.append(int(t))
    return stack[0]`,
    },
    variants: [
      ['Valid Parentheses (20)', 'Push openers; a closer must match the top opener, else invalid. Valid if the stack ends empty.'],
      ['Evaluate Reverse Polish Notation (150)', 'Push numbers; an operator pops two (the second popped is the left operand), pushes the result.'],
      ['Min Stack (155)', 'Push `(x, min(x, current_min))` pairs, so the minimum is always stored on the top.'],
      ['Decode String (394), Basic Calculator (224)', 'Push the current state when a bracket opens, pop and combine when it closes.'],
      ['Undo / backspace (844)', '`#` pops the last character: build each string with a stack and compare.'],
      ['Monotonic stack', 'Pop everything the newcomer beats, not just one match (next lesson).'],
    ],
    spot: [
      '"Valid parentheses", "balanced", "nested", "matching".',
      'A new item interacts with the *most recent* unfinished one: cancel, close, combine, undo.',
      'Removing something makes two older things meet (adjacent duplicates, asteroid collisions 735).',
      'Expressions: postfix (RPN), or infix with brackets and precedence.',
    ],
    pitfalls: [
      'Peeking without checking: `stack[-1]` on an empty stack raises `IndexError`. Write `stack and stack[-1] == c`.',
      'Forgetting the final check in bracket problems: `"(("` never fails a match, but the stack is not empty at the end.',
      'Using a list as a queue by mistake: `pop(0)` takes the *oldest* item and costs O(n). A stack pops from the end.',
      'Building the answer with `s += c` and slicing to undo: strings are immutable, so each edit copies the string (O(n²)).',
      'RPN: popping the operands in the wrong order for `-` and `/`; and Python\'s `//` floors (`-7 // 2 == -4`), while the problem wants truncation toward 0: `int(a / b)`.',
    ],
    edgeCases: [
      'Empty string: return `""` (or valid, for brackets).',
      'Everything cancels (`"abba"`): the stack ends empty.',
      'A closer first (`")("`): the empty-stack check catches it.',
      'Three equal letters (`"aaa"`): the first two cancel, the third survives.',
    ],
    followUps: [
      ['Complexity?', 'O(n) time: each item is pushed once and popped at most once. O(n) space for the stack in the worst case.'],
      ['Can you check brackets with O(1) space?', 'With only one bracket type, a counter (+1 for `(`, −1 for `)`, never below 0) is enough. With several types you need the stack to remember the order.'],
      ['What if k equal letters in a row must be removed (1209)?', 'Push `[letter, run_length]` pairs; increase the count on a match and pop when it reaches k.'],
      ['Why not recursion?', 'Recursion *is* a stack (the call stack). An explicit stack is the same idea with no depth limit.'],
    ],
    takeaway: 'When a new item can only interact with the most recent unfinished one, keep the unfinished ones on a stack: peek at the top, pop on a match, push otherwise. Each item is pushed and popped once: O(n).',
  },
  view: { arrays: { s: { expr: 's' } } },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ s: gen.string(n, r, 'ab') }) }, note: 'Random strings over two letters, so many pairs cancel.' },
  notes: [
    { match: 'stack = []', text: 'The letters that survived so far, bottom to top.' },
    { match: 'for c in s', text: 'Read the next letter.' },
    { match: 'if stack and stack[-1] == c', text: 'Does it match the top, the last survivor (and is there a top at all)?' },
    { match: 'stack.pop()', text: 'Equal neighbours cancel: remove the top and drop `c`.' },
    { match: 'stack.append(c)', text: 'No match: `c` survives and becomes the new top.' },
    { match: 'return "".join(stack)', text: 'The survivors, bottom to top, as a string.' },
  ],
} satisfies AlgorithmConfig;
