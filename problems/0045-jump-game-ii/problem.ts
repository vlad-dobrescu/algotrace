import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 45,
  slug: 'jump-game-ii',
  title: 'Jump Game II',
  difficulty: 'Medium',
  category: 'Greedy',
  driver: 'result = Solution().jump(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[2,3,1,1,4]' }, expected: '2' },
    { label: 'Example 2', args: { nums: '[2,3,0,1,4]' }, expected: '2' },
    { label: 'Longer', args: { nums: '[1,2,1,1,3,1,1,1]' }, expected: '4' },
  ],
  explain: {
    summary: 'From index i you can jump forward up to `nums[i]` steps. Return the minimum number of jumps to reach the last index (it is always reachable).',
    steps: [
      '**Think in levels, like BFS.** Level 0 is index 0. Level k is the window `l..r` of indices first reachable with exactly k jumps. Since reach only grows, each level is a contiguous window.',
      '**Next window.** From any index in `l..r`, the farthest landing point is `max(i + nums[i])`. The next level is everything after `r` up to that `farthest` index.',
      '**Count levels until the window covers the last index.** Each new window costs one jump.',
      '**Each index is scanned once**, because the windows do not overlap.',
    ],
    example: '`[2,3,1,1,4]`: window [0..0] reaches 2, so the next window is [1..2]; from there 1 + 3 = 4 is the farthest: window [3..4] contains the end. Two jumps.',
    time: 'O(n): the windows partition the array, each index is scanned once.',
    space: 'O(1).',
    watch: ['The shaded window `l..r` is all indices reachable with `res` jumps.'],
  },
  patterns: ['Greedy', 'BFS levels'],
  hints: [
    'A DP over "minimum jumps to reach i" is O(n²). Which indices can you reach with one jump? With two?',
    'Each set is a contiguous range right after the previous one.',
    'Keep the current range [l, r], compute the farthest index reachable from it, and make (r + 1, farthest) the next range; count the ranges.',
  ],
  interview: {
    clarify: ['Is the last index always reachable? (yes)', 'Already at the end with one element? (0 jumps)'],
    edgeCases: ['One element', 'Every value is 1', 'A big first jump straight to the end'],
    bruteForce: 'DP: jumps[i] = min over j < i that can reach i of jumps[j] + 1: O(n²).',
    optimize: 'Indices reachable in k jumps form a contiguous window, so a BFS over windows (no queue needed) is O(n).',
    followUps: ['Return the actual jumps.', 'Jump Game (55).', 'Video Stitching (1024), Minimum Number of Taps (1326): the same window idea.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, 1, 3) }) } },
  notes: [
    { match: 'res = 0', text: 'Jumps taken so far.' },
    { match: 'l = r = 0', text: 'Window of indices reachable with `res` jumps: just index 0.' },
    { match: 'while r < len(nums) - 1', text: 'Until the window contains the last index.' },
    { match: 'farthest = 0', text: 'Farthest index reachable with one more jump.' },
    { match: 'for i in range(l, r + 1)', text: 'From every index in the current window...' },
    { match: 'farthest = max(farthest, i + nums[i])', text: '...see how far one jump goes.' },
    { match: 'l = r + 1', text: 'The next window starts right after this one...' },
    { match: 'r = farthest', text: '...and ends at the farthest landing point.' },
    { match: 'res += 1', text: 'Reaching it costs one more jump.' },
    { match: 'return res', text: 'Minimum number of jumps.' },
  ],
} satisfies ProblemConfig;
