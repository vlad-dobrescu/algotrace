import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 11,
  slug: 'container-with-most-water',
  title: 'Container With Most Water',
  difficulty: 'Medium',
  category: 'Two Pointers',
  driver: 'result = Solution().maxArea(height)',
  inputs: [{ name: 'height', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { height: '[1,8,6,2,5,4,8,3,7]' }, expected: '49' },
    { label: 'Example 2', args: { height: '[1,1]' }, expected: '1' },
  ],
  explain: {
    summary: '`height[i]` is a vertical line at x = i. Pick two lines that, with the x-axis, hold the most water, and return that amount: the distance between them times the shorter line.',
    steps: [
      '**Start with the widest container**: the first and last lines.',
      '**The shorter line limits the water.** Area = `(r - l) * min(height[l], height[r])`.',
      '**Move the shorter line inwards.** Every other container that uses the shorter line is narrower and still capped by that same short line (or something shorter), so none can beat the one just measured. The shorter line can be discarded for good.',
      'If both lines are equal, moving either is safe, for the same reason.',
      'Keep the best area seen; each step discards one line, so the loop ends after n − 1 steps.',
    ],
    example: 'For `[1,8,6,2,5,4,8,3,7]`: l = 0 (1), r = 8 (7): area 8·1 = 8, move l. l = 1 (8), r = 8 (7): area 7·7 = 49, move r. The remaining containers are narrower and never exceed 49.',
    time: 'O(n): one pointer moves each step (n = len(height)).',
    space: 'O(1).',
    watch: ['The window `l..r` is the current container; it only shrinks from the shorter side.'],
  },
  patterns: ['Two pointers', 'Greedy'],
  hints: [
    'Which container is widest? Start there.',
    'The water level is set by the shorter of the two lines.',
    'If you keep the shorter line and move the other one inwards, can the area ever grow?',
    'No: so move the shorter line inwards, and track the maximum.',
  ],
  interview: {
    clarify: ['Do lines between the two chosen ones matter? (no, they do not block water)', 'At least two lines? (yes)'],
    edgeCases: ['Two lines', 'All equal heights', 'Strictly increasing heights'],
    bruteForce: 'Try every pair: O(n²).',
    optimize: 'From the widest pair, the shorter line can never be part of a better container, so discarding it each step finds the maximum in O(n).',
    followUps: ['Trapping Rain Water (42): water above every bar, not one container.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ height: gen.ints(n, r, 0, 100) }) } },
  notes: [
    { match: 'l, r = 0, len(height) - 1', text: 'Start with the widest container.' },
    { match: 'res = 0', text: 'The most water found so far.' },
    { match: 'while l < r', text: 'While the container has two different lines.' },
    { match: 'area = (r - l) * min(', text: 'Width times the shorter line.' },
    { match: 'res = max(res, area)', text: 'Keep the best.' },
    { match: 'if height[l] < height[r]', text: 'Is the left line the shorter one?' },
    { match: 'l += 1', text: 'Discard it: every narrower container with it holds less.' },
    { match: 'r -= 1', text: 'Discard the right line, for the same reason.' },
    { match: 'return res', text: 'Return the largest area.' },
  ],
} satisfies ProblemConfig;
