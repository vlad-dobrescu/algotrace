import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 853,
  slug: 'car-fleet',
  title: 'Car Fleet',
  difficulty: 'Medium',
  category: 'Stack',
  driver: 'result = Solution().carFleet(target, position, speed)',
  inputs: [{ name: 'target', kind: 'value' }, { name: 'position', kind: 'value' }, { name: 'speed', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { target: '12', position: '[10,8,0,5,3]', speed: '[2,4,1,1,3]' }, expected: '3' },
    { label: 'Example 2', args: { target: '10', position: '[3]', speed: '[3]' }, expected: '1' },
    { label: 'Example 3', args: { target: '100', position: '[0,2,4]', speed: '[4,2,1]' }, expected: '1' },
  ],
  explain: {
    summary: 'Cars drive toward `target` on a one-lane road. A faster car that catches a slower one ahead must slow down and drive with it as one *fleet*. Return how many fleets arrive at the target.',
    steps: [
      '**Arrival time decides everything.** Alone, a car at `p` with speed `s` needs `(target - p) / s` hours. A car behind can only join the car ahead (it cannot pass).',
      '**Process cars from the one closest to the target.** Sort by position, descending (`sort(reverse=True)` sorts the tuples by position first).',
      '**Compare with the fleet just ahead.** The stack holds the arrival time of each fleet so far, the nearest-behind fleet on top. If the new car would arrive no later than that fleet (`stack[-1] <= stack[-2]`), it catches up before the target and merges: pop it, the fleet keeps the slower (larger) time.',
      '**Otherwise it is a new fleet** and stays on the stack. The answer is the stack size.',
    ],
    example: 'Target 12, cars by position: 10 (1 h), 8 (1 h), 5 (7 h), 3 (3 h), 0 (12 h). 8 arrives no later than 10\'s fleet: merge. 5 is slower: new fleet (7 h). 3 would take 3 h ≤ 7: merges. 0 takes 12 h: new fleet. Three fleets.',
    time: 'O(n log n) for the sort; the pass is O(n) (n = number of cars).',
    space: 'O(n) for the pairs and the stack.',
    watch: ['`stack` holds one arrival time per fleet, increasing from bottom to top.'],
  },
  patterns: ['Stack', 'Sorting'],
  hints: [
    'Simulating time step by step is messy. What single number describes a car on its own?',
    'Its arrival time if nothing blocked it. When does a car end up in the fleet ahead of it?',
    'When it would arrive no later than that fleet. Sort by position from the target backwards and keep the fleets\' times on a stack.',
  ],
  interview: {
    clarify: ['Are positions distinct? (yes)', 'Does catching up exactly at the target count as one fleet? (yes)'],
    edgeCases: ['One car', 'All cars merge into one fleet', 'No car catches up (sorted by increasing time)'],
    bruteForce: 'Simulate the cars moving in small time steps and merge them on collision: slow and imprecise.',
    optimize: 'Only arrival times matter. Sorted by position, each car either merges into the fleet ahead or starts a new one: O(n log n).',
    followUps: ['Car Fleet II (1776): times at which each car collides.'],
  },
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  scale: {
    inputs: {
      random: (n, r) => {
        const pos = Array.from({ length: 4 * n }, (_, i) => i).sort(() => r() - 0.5).slice(0, n);
        return { target: String(4 * n + 1), position: JSON.stringify(pos), speed: JSON.stringify(pos.map(() => 1 + Math.floor(r() * 5))) };
      },
    },
  },
  notes: [
    { match: 'pair = [(p, s) for', text: 'Pair each car\'s position with its speed.' },
    { match: 'pair.sort(reverse=True)', text: 'Closest to the target first.' },
    { match: 'stack = []', text: 'Arrival time of each fleet found so far; the newest (furthest back) on top.' },
    { match: 'for p, s in pair', text: 'Cars from the front of the road to the back.' },
    { match: 'stack.append((target - p) / s)', text: 'This car\'s arrival time if nothing blocked it.' },
    { match: 'if len(stack) >= 2 and stack[-1] <= stack[-2]', text: 'Would it reach the target no later than the fleet ahead?' },
    { match: 'stack.pop()', text: 'It catches up and joins that fleet, which keeps the slower time.' },
    { match: 'return len(stack)', text: 'One entry per fleet.' },
  ],
} satisfies ProblemConfig;
