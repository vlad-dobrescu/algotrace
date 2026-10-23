import type { ProblemConfig } from '../../src/core/problem.ts';

const INF = 2147483647;
const rooms = (n: number, rand: () => number) =>
  JSON.stringify(Array.from({ length: n }, () => Array.from({ length: n }, () => { const x = rand(); return x < 0.1 ? 0 : x < 0.3 ? -1 : INF; })));

export default {
  id: 286,
  slug: 'walls-and-gates',
  title: 'Walls and Gates',
  difficulty: 'Medium',
  category: 'Graphs',
  driver: 'Solution().wallsAndGates(rooms)\nresult = rooms',
  inputs: [{ name: 'rooms', kind: 'value' }],
  output: 'value',
  examples: [
    {
      label: 'Example 1',
      args: { rooms: `[[${INF},-1,0,${INF}],[${INF},${INF},${INF},-1],[${INF},-1,${INF},-1],[0,-1,${INF},${INF}]]` },
      expected: '[[3,-1,0,1],[2,2,1,-1],[1,-1,2,-1],[0,-1,3,4]]',
    },
    { label: 'Example 2', args: { rooms: '[[-1]]' }, expected: '[[-1]]' },
  ],
  explain: {
    summary: 'In the grid, -1 is a wall, 0 a gate and 2147483647 (INF) an empty room. Fill every empty room, in place, with the number of steps to its nearest gate; rooms that cannot reach a gate stay INF.',
    steps: [
      '**Search from the gates, not from the rooms.** One BFS per room would repeat work. Instead start a single BFS from *all* gates at once (a *multi-source BFS*).',
      '**BFS explores in rings of equal distance.** The queue first holds every gate (distance 0), then all cells one step away, then two steps, and so on. The first time a room is reached, it is by the nearest gate.',
      '**Process one distance level per round.** `for i in range(len(q))` takes exactly the cells at distance `dist`, writes `dist` into them, and queues their unvisited, non-wall neighbours for distance `dist + 1`.',
      '`addRoom` skips cells off the grid, walls and visited cells; `min(r, c) < 0` checks both coordinates for -1 at once.',
    ],
    example: 'The gate at (3,0) gives (2,0) distance 1 and (1,0) distance 2. The gate at (0,2) gives (0,3) and (1,2) distance 1. The room at (0,0) is 3 steps from (3,0) and further from (0,2) by any open path, so it gets 3.',
    time: 'O(m·n): each cell is queued at most once.',
    space: 'O(m·n) for the queue and `visit`.',
    watch: ['Each round of the outer loop fills in one distance.'],
  },
  patterns: ['Multi-source BFS', 'Grid graph'],
  hints: [
    'BFS from each empty room to the nearest gate costs O((m·n)²). Can you search in the other direction?',
    'Start from the gates. What if you start from all gates at the same time?',
    'Put every gate in the queue first, then BFS level by level; the level number is the distance for every room reached in that level.',
  ],
  interview: {
    clarify: ['Modify in place? (yes)', 'Can rooms be unreachable? (yes, leave them INF)'],
    edgeCases: ['No gates (nothing changes)', 'No empty rooms', 'Rooms walled off from every gate'],
    bruteForce: 'BFS from every empty room: O((m·n)²).',
    optimize: 'A multi-source BFS from all gates reaches every room once, at its shortest distance: O(m·n).',
    followUps: ['Rotting Oranges (994): the same multi-source BFS counting rounds.', '01 Matrix (542).'],
  },
  complexity: { time: 'O(m·n)', space: 'O(m·n)' },
  scale: { sizes: [2, 4, 6, 8, 12, 16], inputs: { random: (n, r) => ({ rooms: rooms(n, r) }) } },
  notes: [
    { match: 'ROWS, COLS = len(rooms)', text: 'Grid size.' },
    { match: 'visit = set()', text: 'Cells already queued.' },
    { match: 'q = deque()', text: 'BFS queue, one distance level at a time.' },
    { match: 'def addRoom(r, c)', text: 'Queue (r, c) for the next distance if it is an unvisited room.' },
    { match: 'if (min(r, c) < 0', text: 'Off the grid, already queued, or a wall?' },
    { match: 'return', text: 'Skip it.', exact: true },
    { match: 'visit.add((r, c))', text: 'Mark it so it is queued only once.' },
    { match: 'q.append([r, c])', text: 'Queue it.' },
    { match: 'for r in range(ROWS)', text: 'Find every gate...' },
    { match: 'for c in range(COLS)', text: '...in every column.' },
    { match: 'if rooms[r][c] == 0', text: 'A gate?' },
    { match: 'dist = 0', text: 'Distance of the cells in the current level.' },
    { match: 'while q', text: 'One round per distance.' },
    { match: 'for i in range(len(q))', text: 'Exactly the cells at this distance.' },
    { match: 'r, c = q.popleft()', text: 'Take the next one.' },
    { match: 'rooms[r][c] = dist', text: 'Its distance to the nearest gate.' },
    { match: 'addRoom(r + 1, c)', text: 'Neighbour below: one step further.' },
    { match: 'addRoom(r - 1, c)', text: 'Neighbour above.' },
    { match: 'addRoom(r, c + 1)', text: 'Neighbour to the right.' },
    { match: 'addRoom(r, c - 1)', text: 'Neighbour to the left.' },
    { match: 'dist += 1', text: 'The next level is one step further away.' },
  ],
} satisfies ProblemConfig;
