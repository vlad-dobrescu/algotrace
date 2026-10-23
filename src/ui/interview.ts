// The interview structure used on every problem: the same eight phases, in the same order, with a
// time budget for a 45-minute coding round. The Interview page explains it; each problem's
// Interview tab fills the phases with that problem's specifics.

export interface Phase {
  key: string;
  title: string;
  minutes: number;
  goal: string;
  steps: string[];
  say: string[]; // phrases that show the interviewer how you think
  avoid: string[];
}

export const PHASES: Phase[] = [
  {
    key: 'clarify',
    title: 'Understand and clarify',
    minutes: 3,
    goal: 'Make sure you solve the right problem, and show that you think before you type.',
    steps: [
      'Restate the problem in your own words, including what the input and output look like.',
      'Ask about the input size (it tells you the complexity you need), value ranges, negatives, duplicates, empty input, and whether the input is sorted.',
      'Ask what to return in odd cases (no answer, ties, several valid answers).',
    ],
    say: ['"So I get ___ and I need to return ___. Is that right?"', '"How large can n be? That tells me whether O(n²) is fine."', '"Can the array be empty? Can values repeat?"'],
    avoid: ['Starting to code in the first minute.', 'Assuming constraints instead of asking about them.'],
  },
  {
    key: 'examples',
    title: 'Examples and edge cases',
    minutes: 3,
    goal: 'Build intuition on a small example by hand, and list the cases that break naive code.',
    steps: [
      'Work the given example by hand, out loud.',
      'Make one small example of your own, to test your understanding.',
      'List edge cases now (empty, one element, all equal, negatives, already sorted, largest size). You will test them at the end.',
    ],
    say: ['"Let me trace the example: ..."', '"Edge cases I want to handle: empty input, a single element, duplicates."'],
    avoid: ['Only looking at the happy path.'],
  },
  {
    key: 'brute',
    title: 'Brute force first',
    minutes: 3,
    goal: 'Show you can always produce a correct solution, and get a baseline to improve on.',
    steps: [
      'Describe the most direct correct approach in one or two sentences.',
      'State its time and space complexity and say why it is too slow for the given n.',
      'Do not code it unless the interviewer asks; it is a stepping stone.',
    ],
    say: ['"The straightforward way is to try every pair, which is O(n²). With n up to 10⁵ that is too slow, so let me improve it."'],
    avoid: ['Staying silent while looking for the clever trick.', 'Skipping this step entirely: it costs one minute and earns trust.'],
  },
  {
    key: 'optimize',
    title: 'Find the better idea',
    minutes: 7,
    goal: 'Remove the bottleneck of the brute force, using a known pattern.',
    steps: [
      'Name the bottleneck: what work is repeated? (re-scanning, re-computing the same subproblem, searching linearly).',
      'Try the standard tools: hash map/set, sorting, two pointers, sliding window, binary search, stack, heap, BFS/DFS, DP.',
      'Pick the target complexity from the constraints (n ≤ 10⁵ → O(n log n) or better).',
      'Explain the idea and get the interviewer to agree before you write code.',
    ],
    say: ['"The repeated work is ___. If I keep ___ in a hash map, each lookup becomes O(1)."', '"Does this approach sound good before I code it?"'],
    avoid: ['Coding an idea you have not checked on the example.', 'Ignoring hints: when the interviewer nudges, follow it.'],
  },
  {
    key: 'code',
    title: 'Code it cleanly',
    minutes: 15,
    goal: 'Readable, correct code, while explaining what each part does.',
    steps: [
      'Write the skeleton first (function, main loop, return), then fill it in.',
      'Use clear names (`left`, `right`, `seen`), not `a`, `b`, `x`.',
      'Narrate: say what each block does as you write it.',
      'Pull a messy piece into a helper function instead of nesting deeper.',
    ],
    say: ['"This loop moves the right end of the window; the inner loop shrinks it while it is invalid."'],
    avoid: ['Long silences.', 'Clever one-liners that are hard to verify.', 'Rewriting from scratch when a small fix works.'],
  },
  {
    key: 'test',
    title: 'Test by hand',
    minutes: 5,
    goal: 'Find your own bugs before the interviewer does.',
    steps: [
      'Dry-run the code on the small example, line by line, tracking the variables (exactly what this visualizer shows).',
      'Run the edge cases you listed earlier.',
      'When you find a bug, explain it and fix it calmly.',
    ],
    say: ['"Let me trace it: i = 0, the map is empty, ..."', '"For the empty input the loop doesn\'t run and we return 0, which is right."'],
    avoid: ['Saying "I think it works" without tracing.', 'Testing only the example you designed the code around.'],
  },
  {
    key: 'complexity',
    title: 'State the complexity',
    minutes: 2,
    goal: 'Give time and space, with the reason for each.',
    steps: ['Time: count how many times the main operations run in total (not per iteration).', 'Space: extra memory you allocate, plus the recursion stack.'],
    say: ['"Time is O(n): each index enters and leaves the window once. Space is O(k) for the hash map."'],
    avoid: ['Forgetting the recursion stack in the space cost.', 'Calling a nested loop O(n²) when the inner loop is amortised O(n) in total.'],
  },
  {
    key: 'follow',
    title: 'Follow-ups and trade-offs',
    minutes: 2,
    goal: 'Show range: what changes if the constraints change.',
    steps: ['Mention a trade-off (time vs memory, in-place vs copy).', 'Be ready for "what if the input is a stream / doesn\'t fit in memory / is sorted?".'],
    say: ['"If memory were tight, I could sort first and use two pointers: O(n log n) time, O(1) extra space."'],
    avoid: ['Treating the interview as over once the code runs.'],
  },
];

export const TOTAL_MINUTES = PHASES.reduce((s, p) => s + p.minutes, 0);

/** Generic clarifying questions by input shape, when a problem has none of its own. */
export const GENERIC_CLARIFY = [
  'What are the limits on the input size and on the values?',
  'Can the input be empty? What should I return then?',
  'Are there duplicates or negative numbers?',
  'If several answers are valid, can I return any of them?',
];
