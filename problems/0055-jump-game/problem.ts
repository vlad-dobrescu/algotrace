import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 55,
  slug: 'jump-game',
  title: 'Jump Game',
  difficulty: 'Medium',
  category: 'Greedy',
  driver: 'result = Solution().canJump(nums)',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { nums: '[2,3,1,1,4]' }, expected: 'true' },
    { label: 'Example 2', args: { nums: '[3,2,1,0,4]' }, expected: 'false' },
  ],
  explain: {
    summary: 'You start at index 0; from index i you may jump forward up to `nums[i]` steps. Decide whether you can reach the last index.',
    steps: [
      '**Work backwards from the end.** `goal` is the leftmost index known to reach the last index. At first that is the last index itself.',
      '**Can i reach the goal?** If `i + nums[i] >= goal`, a jump from i can land exactly on the goal (jumps may be shorter than `nums[i]`). Then i reaches the end too, so i becomes the new goal.',
      '**Why only the leftmost goal matters.** Any index that can reach some good index further right can also reach `goal` if it is closer, so tracking the nearest good index is enough.',
      '**At the end**, the start is good exactly when `goal == 0`.',
    ],
    example: '`[3,2,1,0,4]`: goal 4. i = 3: 3 + 0 < 4. i = 2: 2 + 1 < 4. i = 1: 1 + 2 < 4. i = 0: 0 + 3 < 4. The goal never moves past the 0 at index 3: `false`.',
    time: 'O(n): one backward pass (n = len(nums)).',
    space: 'O(1).',
    watch: ['`goal` slides left every time an index can jump to it.'],
  },
  patterns: ['Greedy'],
  hints: [
    'Trying every jump recursively is exponential. Which index is easiest to reason about?',
    'The last one. Which indices can reach it directly?',
    'Walk from the end to the start with a moving "goal": whenever i can jump to the goal, i becomes the goal.',
  ],
  interview: {
    clarify: ['Is nums[i] the maximum jump, so shorter jumps are allowed? (yes)', 'Non-negative values? (yes)'],
    edgeCases: ['One element (already there)', 'A zero you cannot jump over', 'A zero at the last index (harmless)'],
    bruteForce: 'DFS over all jump choices: exponential; with memoization O(n²).',
    optimize: 'Only the nearest reachable "good" index matters, so one greedy pass suffices: O(n). (Equivalently, track the farthest index reachable going forward.)',
    followUps: ['Jump Game II (45): minimum number of jumps.', 'Jump Game III (1306): jumps both ways, BFS.'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ nums: gen.ints(n, r, 1, 3) }) } },
  view: { arrays: { nums: { pointers: [{ label: 'goal', expr: 'goal' }] } } },
  notes: [
    { match: 'goal = len(nums) - 1', text: 'The leftmost index known to reach the end (the end itself, at first).' },
    { match: 'for i in range(len(nums) - 1, -1, -1)', text: 'Walk from the end back to the start.' },
    { match: 'if i + nums[i] >= goal', text: 'Can a jump from i reach the goal?' },
    { match: 'goal = i', text: 'Then i reaches the end too: it is the new goal.' },
    { match: 'return goal == 0', text: 'Can the start reach the end?' },
  ],
} satisfies ProblemConfig;
