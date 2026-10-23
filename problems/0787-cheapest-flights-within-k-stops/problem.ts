import type { ProblemConfig } from '../../src/core/problem.ts';

const flights = (n: number, rand: () => number) => {
  const f: number[][] = [];
  for (let i = 0; i < 2 * n; i++) { const s = Math.floor(rand() * n); const d = Math.floor(rand() * n); if (s !== d) f.push([s, d, 1 + Math.floor(rand() * 100)]); }
  return { n: String(n), flights: JSON.stringify(f), src: '0', dst: String(n - 1), k: '3' };
};

export default {
  id: 787,
  slug: 'cheapest-flights-within-k-stops',
  title: 'Cheapest Flights Within K Stops',
  difficulty: 'Medium',
  category: 'Advanced Graphs',
  driver: 'result = Solution().findCheapestPrice(n, flights, src, dst, k)',
  inputs: [{ name: 'n', kind: 'value' }, { name: 'flights', kind: 'value' }, { name: 'src', kind: 'value' }, { name: 'dst', kind: 'value' }, { name: 'k', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { n: '4', flights: '[[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]]', src: '0', dst: '3', k: '1' }, expected: '700' },
    { label: 'Example 2', args: { n: '3', flights: '[[0,1,100],[1,2,100],[0,2,500]]', src: '0', dst: '2', k: '1' }, expected: '200' },
    { label: 'Example 3', args: { n: '3', flights: '[[0,1,100],[1,2,100],[0,2,500]]', src: '0', dst: '2', k: '0' }, expected: '500' },
  ],
  explain: {
    summary: 'Find the cheapest price from `src` to `dst` using at most `k` stops (so at most k + 1 flights), or -1 if there is no such route.',
    steps: [
      '**The stop limit breaks Dijkstra**: the cheapest route to a city may use too many flights, while a pricier route with fewer flights is the one that leads on to `dst` in time.',
      '**Bellman-Ford counts flights.** After round i, `prices[c]` is the cheapest cost to reach c using at most i flights. Each round tries every flight once to extend the routes by one more flight. Run k + 1 rounds.',
      '**Use a copy per round.** Updates go into `tmpPrices` while reads come from `prices` (last round\'s values). Otherwise a round could chain two flights and exceed the limit.',
      '**Skip unreachable starts** (`inf`), and keep the cheaper of the old and the new price.',
    ],
    example: 'Example 2, k = 1: round 1 (one flight): 1 costs 100, 2 costs 500. Round 2 (two flights): 2 via 1 costs 200 < 500. Answer 200. With k = 0, only round 1 runs: 500.',
    time: 'O(k·E): k + 1 rounds over all E flights.',
    space: 'O(n) for the two price arrays.',
    watch: ['`tmpPrices` collects this round\'s improvements; reads still use last round\'s `prices`.'],
  },
  patterns: ['Bellman-Ford', 'Shortest path', 'DP'],
  hints: [
    'Why does plain Dijkstra fail here?',
    'The cheapest way to a city may use too many stops. What if you computed "cheapest with at most i flights" for i = 1, 2, ...?',
    'Bellman-Ford limited to k + 1 rounds, relaxing every flight from a copy of the previous round\'s prices.',
  ],
  interview: {
    clarify: ['k counts intermediate stops, not flights? (yes, so k + 1 flights)', 'Positive prices? (yes)'],
    edgeCases: ['src == dst', 'No route (-1)', 'k = 0 (direct flights only)', 'A cheaper route needs too many stops'],
    bruteForce: 'DFS over all routes with at most k + 1 flights: exponential.',
    optimize: 'Bellman-Ford with k + 1 rounds: O(k·E). Dijkstra on (city, stops) states, or BFS by levels, also work.',
    followUps: ['Network Delay Time (743): no stop limit, Dijkstra.', 'Return the route itself.'],
  },
  complexity: { time: 'O(k·E)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => flights(n, r) } },
  view: { graph: { edges: 'flights', nodes: 'n', directed: true } },
  notes: [
    { match: 'prices = [float("inf")] * n', text: 'Cheapest known cost to reach each city (∞ = unreachable so far).' },
    { match: 'prices[src] = 0', text: 'The start costs nothing.' },
    { match: 'for i in range(k + 1)', text: 'Round i allows one more flight (k stops = k + 1 flights).' },
    { match: 'tmpPrices = prices.copy()', text: 'Write this round\'s improvements to a copy.' },
    { match: 'for s, d, p in flights', text: 'Try every flight s → d costing p.' },
    { match: 'if prices[s] == float("inf")', text: 'Is s still unreachable?' },
    { match: 'continue', text: 'No: this flight cannot be used yet.' },
    { match: 'if prices[s] + p < tmpPrices[d]', text: 'Is flying via s cheaper than what d has?' },
    { match: 'tmpPrices[d] = prices[s] + p', text: 'Record the cheaper price.' },
    { match: 'prices = tmpPrices', text: 'The round is complete.' },
    { match: 'return -1 if prices[dst]', text: 'The cheapest price within the limit, or -1.' },
  ],
} satisfies ProblemConfig;
