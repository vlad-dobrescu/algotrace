import type { ProblemConfig } from '../../src/core/problem.ts';

const tasks = (n: number, rand: () => number) => JSON.stringify(Array.from({ length: n }, () => 'ABCDEF'[Math.floor(rand() * rand() * 6)]));

export default {
  id: 621,
  slug: 'task-scheduler',
  title: 'Task Scheduler',
  difficulty: 'Medium',
  category: 'Heap / Priority Queue',
  driver: 'result = Solution().leastInterval(tasks, n)',
  inputs: [{ name: 'tasks', kind: 'value' }, { name: 'n', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { tasks: '["A","A","A","B","B","B"]', n: '2' }, expected: '8' },
    { label: 'Example 2', args: { tasks: '["A","C","A","B","D","B"]', n: '1' }, expected: '6' },
    { label: 'Example 3', args: { tasks: '["A","A","A","B","B","B"]', n: '3' }, expected: '10' },
  ],
  explain: {
    summary: 'A CPU runs one task per time unit, or stays idle. Two runs of the same task letter must be at least `n` units apart. Return the fewest time units needed to run all `tasks`.',
    steps: [
      '**Only counts matter**, not letters: `Counter(tasks)` counts each letter.',
      '**Greedy: always run the task with the most copies left.** The most frequent task is the one most likely to force idle time, so it should start as early as possible. A max-heap (negated counts in `heapq`) gives it in O(log 26).',
      '**Cooling tasks wait in a queue.** After running a task, if copies remain, it cannot run again until `time + n`. Put `[count, readyTime]` at the back of a queue; ready times are increasing, so the front is always the next to become ready.',
      '**Each time unit:** run the top of the heap (if any), then move the front of the queue back into the heap when its ready time arrives. A unit where the heap is empty is idle time.',
    ],
    example: 'AAABBB, n = 2: t1 A, t2 B, t3 idle, t4 A (ready again at 1 + 2 + 1), t5 B, t6 idle, t7 A, t8 B. Total 8.',
    time: 'O(T): T = the answer (total time units), each with O(log 26) heap work; T is at most about tasks × (n + 1).',
    space: 'O(1): at most 26 counts in the heap and the queue.',
    watch: ['Counts in the heap are negated; `q` holds tasks cooling down with the time they are ready.'],
  },
  patterns: ['Heap', 'Greedy', 'Queue'],
  hints: [
    'Which task should run first, intuitively?',
    'The one with the most copies left: it is the hardest to space out.',
    'Simulate: a max-heap of remaining counts, and a queue of (count, ready time) for tasks cooling down.',
    'There is also a formula: (maxCount − 1) × (n + 1) + (number of tasks with maxCount), or len(tasks) if that is larger.',
  ],
  interview: {
    clarify: ['Can tasks run in any order? (yes)', 'Is n = 0 allowed? (yes, then the answer is len(tasks))'],
    edgeCases: ['n = 0', 'Only one kind of task', 'Many kinds, so no idle time is needed'],
    bruteForce: 'Try all orders: factorial time.',
    optimize: 'Greedy by highest remaining count, simulated with a heap and a cooldown queue: O(T). The counting formula gives O(len(tasks)) directly.',
    followUps: ['Return the actual schedule.', 'Rearrange String k Distance Apart (358).', 'Reorganize String (767).'],
  },
  complexity: { time: 'O(T)', space: 'O(1)' },
  scale: { inputs: { skewed: (n, r) => ({ tasks: tasks(n, r), n: '2' }) } },
  // q[0][1] reads like a grid index; it is the cooldown queue
  view: { arrays: { q: { as: 'queue' } } },
  notes: [
    { match: 'count = Counter(tasks)', text: 'How many copies of each task.' },
    { match: 'maxHeap = [-cnt for', text: 'Negated counts: the min-heap\'s root is the largest count.' },
    { match: 'heapq.heapify(maxHeap)', text: 'Build the heap.' },
    { match: 'time = 0', text: 'Time units used so far.' },
    { match: 'q = deque()', text: 'Tasks cooling down, as [negated count left, time it is ready again].' },
    { match: 'while maxHeap or q', text: 'While some task is still to run.' },
    { match: 'time += 1', text: 'A new time unit.' },
    { match: 'if maxHeap:', text: 'Is any task ready to run?' },
    { match: 'cnt = 1 + heapq.heappop(maxHeap)', text: 'Run the task with the most copies left (one fewer remains).' },
    { match: 'if cnt:', text: 'Copies left?' },
    { match: 'q.append([cnt, time + n])', text: 'It cools down until time + n.' },
    { match: 'if q and q[0][1] == time', text: 'Is the task at the front of the queue ready now?' },
    { match: 'heapq.heappush(maxHeap, q.popleft()[0])', text: 'It can run again: back into the heap.' },
    { match: 'return time', text: 'Total time, idle units included.' },
  ],
} satisfies ProblemConfig;
