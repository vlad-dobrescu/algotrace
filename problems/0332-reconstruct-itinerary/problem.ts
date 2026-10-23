import type { ProblemConfig } from '../../src/core/problem.ts';

const tour = (n: number, rand: () => number) => {
  const airports = ['JFK', 'AAA', 'BBB', 'CCC', 'DDD'];
  const tickets: string[][] = [];
  let cur = 'JFK';
  for (let i = 0; i < n; i++) { const next = airports[Math.floor(rand() * airports.length)]; tickets.push([cur, next]); cur = next; }
  return { tickets: JSON.stringify(tickets) };
};

export default {
  id: 332,
  slug: 'reconstruct-itinerary',
  title: 'Reconstruct Itinerary',
  difficulty: 'Hard',
  category: 'Advanced Graphs',
  driver: 'result = Solution().findItinerary(tickets)',
  inputs: [{ name: 'tickets', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { tickets: '[["MUC","LHR"],["JFK","MUC"],["SFO","SJC"],["LHR","SFO"]]' }, expected: '["JFK","MUC","LHR","SFO","SJC"]' },
    { label: 'Example 2', args: { tickets: '[["JFK","SFO"],["JFK","ATL"],["SFO","ATL"],["ATL","JFK"],["ATL","SFO"]]' }, expected: '["JFK","ATL","JFK","SFO","ATL","SFO"]' },
    { label: 'Dead end first', args: { tickets: '[["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]' }, expected: '["JFK","NRT","JFK","KUL"]' },
  ],
  explain: {
    summary: 'Each ticket `[from, to]` is a flight. Use every ticket exactly once, starting at "JFK", and return the itinerary. If several exist, return the one that is smallest in lexical (dictionary) order.',
    steps: [
      '**Using every edge exactly once** is an *Eulerian path*. *Hierholzer\'s algorithm* finds one: walk unused edges until stuck, and add airports to the route as you back out.',
      '**Lexical order.** Visit destinations alphabetically. Sorting the tickets in reverse and appending means each list is in reverse order, so `pop()` (O(1), from the end) returns the smallest destination first.',
      '**Post-order.** `dfs(src)` uses up every remaining ticket out of `src`, then appends `src` to `res`. An airport where the walk gets stuck is added first; it must be the end of whatever remains.',
      '**Why a dead end is fine.** In "Dead end first", the alphabetical choice KUL is a dead end. It is appended first, so it ends up last after reversing, while the detour through NRT is spliced in before it.',
      '`res[::-1]` reverses the list (a slice with step −1).',
    ],
    example: '"Dead end first": from JFK, pop KUL (alphabetically first): KUL has no tickets, append KUL. Back at JFK, pop NRT → NRT pops JFK → JFK has nothing left, append JFK; append NRT; append JFK. res = [KUL, JFK, NRT, JFK], reversed: JFK, NRT, JFK, KUL.',
    time: 'O(E log E) for sorting the E tickets; the DFS uses each ticket once.',
    space: 'O(E) for the adjacency lists, the result and the recursion.',
    watch: ['Airports enter `res` only when they have no unused tickets left.'],
  },
  patterns: ['Eulerian path', 'DFS', 'Hierholzer'],
  hints: [
    'Every ticket is an edge, used exactly once. What is such a path called?',
    'An Eulerian path. Greedily taking the smallest destination can strand you; how can the stranded part still be placed correctly?',
    'Hierholzer: DFS consuming edges in lexical order and add a node to the answer after all its edges are used; reverse at the end.',
  ],
  interview: {
    clarify: ['Is a valid itinerary guaranteed? (yes)', 'Duplicate tickets? (possible)'],
    edgeCases: ['Duplicate tickets', 'The alphabetically first choice is a dead end', 'A single ticket'],
    bruteForce: 'Backtracking: try destinations in order, undo when stuck before all tickets are used. Exponential in the worst case.',
    optimize: 'Hierholzer\'s post-order DFS never backtracks over tickets: each is popped once, O(E log E) with the sort.',
    followUps: ['Valid Arrangement of Pairs (2097).', 'Cracking the Safe (753): Eulerian circuit on a de Bruijn graph.'],
  },
  complexity: { time: 'O(E log E)', space: 'O(E)' },
  scale: { inputs: { random: (n, r) => tour(n, r) }, note: 'A random walk of n tickets over 5 airports.' },
  notes: [
    { match: 'adj = defaultdict(list)', text: 'Airport -> destinations still to fly to.' },
    { match: 'for src, dst in sorted(tickets)[::-1]', text: 'Tickets in reverse lexical order...' },
    { match: 'adj[src].append(dst)', text: '...so each list ends with its smallest destination.' },
    { match: 'res = []', text: 'The itinerary, built backwards.' },
    { match: 'def dfs(src)', text: 'Use every remaining ticket out of src, then record src.' },
    { match: 'while adj[src]', text: 'Tickets left from src?' },
    { match: 'dst = adj[src].pop()', text: 'Take the smallest destination (the last in the list).' },
    { match: 'dfs(dst)', text: 'Fly there and keep going.' },
    { match: 'res.append(src)', text: 'Stuck here: src comes after everything still to be added.' },
    { match: 'dfs("JFK")', text: 'Start at JFK.' },
    { match: 'return res[::-1]', text: 'Reverse to get the itinerary in flying order.' },
  ],
} satisfies ProblemConfig;
