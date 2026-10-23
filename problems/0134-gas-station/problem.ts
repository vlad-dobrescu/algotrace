import type { ProblemConfig } from '../../src/core/problem.ts';

const stations = (n: number, rand: () => number) => {
  const gas = Array.from({ length: n }, () => Math.floor(rand() * 10));
  const cost = Array.from({ length: n }, () => Math.floor(rand() * 10));
  return { gas: JSON.stringify(gas), cost: JSON.stringify(cost) };
};

export default {
  id: 134,
  slug: 'gas-station',
  title: 'Gas Station',
  difficulty: 'Medium',
  category: 'Greedy',
  driver: 'result = Solution().canCompleteCircuit(gas, cost)',
  inputs: [{ name: 'gas', kind: 'value' }, { name: 'cost', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { gas: '[1,2,3,4,5]', cost: '[3,4,5,1,2]' }, expected: '3' },
    { label: 'Example 2', args: { gas: '[2,3,4]', cost: '[3,4,3]' }, expected: '-1' },
  ],
  explain: {
    summary: 'Stations stand on a circular route. At station i you can fill up `gas[i]`, and driving to station i + 1 costs `cost[i]`. Starting with an empty tank, return the station from which you can drive all the way round, or -1. The answer is unique if it exists.',
    steps: [
      '**Enough gas overall is necessary and sufficient.** If total gas < total cost, no start works. If it is ≥, some start works (the problem guarantees uniqueness).',
      '**Scan once with a running tank.** `total` is the gas left after driving from the candidate start `res` up to station i.',
      '**Tank below zero: no station from `res` to i can be the start.** Starting later than `res` but before i means starting with less gas at that point (the stretch from `res` contributed ≥ 0 until now), so it would fail by i as well. Jump the candidate to `i + 1` and reset the tank.',
      'The last candidate standing is the answer, because the total check guarantees it can complete the loop.',
    ],
    example: 'gas `[1,2,3,4,5]`, cost `[3,4,5,1,2]`: differences −2, −2, −2, 3, 3. The tank goes negative at 0, 1 and 2, moving the start to 3; then +3, +6. Answer 3.',
    time: 'O(n): one pass plus the two sums (n = number of stations).',
    space: 'O(1).',
    watch: ['`res` jumps past every station where the tank would run dry.'],
  },
  patterns: ['Greedy'],
  hints: [
    'When is the trip impossible from every station?',
    'When total gas is less than total cost. Assume it is not. If you start at s and run dry at i, what about starting between s and i?',
    'Those starts fail too, so the next candidate is i + 1. One pass with a running tank finds the start.',
  ],
  interview: {
    clarify: ['Is the answer unique if it exists? (yes)', 'Clockwise only? (yes)'],
    edgeCases: ['One station', 'Total gas exactly equals total cost', 'The start is the last station'],
    bruteForce: 'Simulate the loop from every station: O(n²).',
    optimize: 'A failed stretch rules out every start inside it, so one pass with a running tank is enough: O(n).',
    followUps: ['Prove why total gas ≥ total cost guarantees a solution (prefix sums: start after the minimum prefix).'],
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => stations(n, r) } },
  notes: [
    { match: 'if sum(gas) < sum(cost)', text: 'Is there less gas than the whole loop costs?' },
    { match: 'return -1', text: 'Then no start can work.' },
    { match: 'total = 0', text: 'Gas in the tank since the candidate start.' },
    { match: 'res = 0', text: 'Candidate start station.' },
    { match: 'for i in range(len(gas))', text: 'Drive from station to station.' },
    { match: 'total += (gas[i] - cost[i])', text: 'Fill up at i, then pay for the drive to i + 1.' },
    { match: 'if total < 0', text: 'Did the tank run dry?' },
    { match: 'total = 0', text: 'Start over with an empty tank...', exact: false },
    { match: 'res = i + 1', text: '...from the next station: nothing from res to i can work.' },
    { match: 'return res', text: 'The station from which the full loop is possible.' },
  ],
} satisfies ProblemConfig;
