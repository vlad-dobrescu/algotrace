import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 20,
  slug: 'valid-parentheses',
  title: 'Valid Parentheses',
  difficulty: 'Easy',
  category: 'Stack',
  driver: 'result = Solution().isValid(s)',
  inputs: [{ name: 's', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Nested', args: { s: '"{[()]}()"' }, expected: 'true' },
    { label: 'Example 1', args: { s: '"()"' }, expected: 'true' },
    { label: 'Example 2', args: { s: '"()[]{}"' }, expected: 'true' },
    { label: 'Example 3', args: { s: '"(]"' }, expected: 'false' },
    { label: 'Left open', args: { s: '"(["' }, expected: 'false' },
  ],
  explain: {
    summary: 'Given a string of the brackets `()[]{}`, decide whether every opening bracket is closed by the same type of bracket, in the right order.',
    steps: [
      '**The most recent open bracket must close first.** In `{[()]}` the `(` opened last and closes first. "Last in, first out" is exactly what a *stack* gives: push on top, pop from the top. A Python list works as one (`append`, `pop()`, `stack[-1]` for the top).',
      '**Opening bracket: push it.** It waits for its partner.',
      '**Closing bracket: it must match the top.** `closeToOpen` maps each closer to its opener. If the stack is empty or the top is a different opener, the string is invalid; otherwise pop the matched pair.',
      '**At the end the stack must be empty**, or some bracket was never closed.',
    ],
    example: 'For `"{[()]}()"`: push `{`, `[`, `(`; `)` matches `(`, pop; `]` matches `[`, pop; `}` matches `{`, pop; push `(`, `)` pops it. Empty stack: `true`.',
    time: 'O(n): each character is pushed or popped once (n = len(s)).',
    space: 'O(n): the stack can hold every character (`"(((("`).',
    watch: ['The top of `stack` is always the bracket that must be closed next.'],
  },
  patterns: ['Stack'],
  hints: [
    'When you see a closing bracket, which opening bracket must it match?',
    'The most recent unmatched opening bracket. Which data structure gives you "most recent" quickly?',
    'Push openers onto a stack; on a closer, check and pop the top. A map from closer to opener keeps it short.',
  ],
  interview: {
    clarify: ['Only the six bracket characters? (yes)', 'Is the empty string valid? (yes)'],
    edgeCases: ['Starts with a closer (`")("`)', 'Unclosed openers at the end (`"(["`)', 'Interleaved types (`"([)]"` is false)'],
    bruteForce: 'Repeatedly delete `()`, `[]` and `{}` pairs until nothing changes: O(n²).',
    optimize: 'A stack resolves each bracket the moment it arrives: O(n).',
    followUps: ['Minimum Add to Make Parentheses Valid (921).', 'Longest Valid Parentheses (32).', 'With a single bracket type, a counter replaces the stack.'],
  },
  complexity: { time: 'O(n)', space: 'O(n)' },
  scale: {
    inputs: {
      nested: (n) => ({ s: JSON.stringify('('.repeat(n >> 1) + ')'.repeat(n >> 1)) }),
      flat: (n) => ({ s: JSON.stringify('()'.repeat(n >> 1)) }),
    },
    note: 'Deep nesting fills the stack (O(n) space); flat pairs keep it at one bracket.',
  },
  notes: [
    { match: 'stack = []', text: 'Opening brackets still waiting for their partner; the last one is on top.' },
    { match: 'closeToOpen = {', text: 'Each closing bracket -> the opening bracket it must match.' },
    { match: 'for c in s', text: 'Read the brackets left to right.' },
    { match: 'if c in closeToOpen', text: 'Is it a closing bracket?' },
    { match: 'if stack and stack[-1] == closeToOpen[c]', text: 'Is the most recent open bracket its partner?' },
    { match: 'stack.pop()', text: 'Matched: that pair is done.' },
    { match: 'return False', text: 'Nothing to close, or the wrong type: invalid.' },
    { match: 'stack.append(c)', text: 'An opening bracket: it waits on the stack.' },
    { match: 'return True if not stack else False', text: 'Valid only if no bracket is left open.' },
  ],
} satisfies ProblemConfig;
