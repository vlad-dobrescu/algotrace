import type { ProblemConfig } from '../../src/core/problem.ts';

const straights = (n: number, rand: () => number) => {
  const hand: number[] = [];
  for (let g = 0; g < Math.max(1, n >> 2); g++) { const s = Math.floor(rand() * 20); hand.push(s, s + 1, s + 2, s + 3); }
  return JSON.stringify(hand.sort(() => rand() - 0.5));
};

export default {
  id: 846,
  slug: 'hand-of-straights',
  title: 'Hand of Straights',
  difficulty: 'Medium',
  category: 'Greedy',
  driver: 'result = Solution().isNStraightHand(hand, groupSize)',
  inputs: [{ name: 'hand', kind: 'value' }, { name: 'groupSize', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { hand: '[1,2,3,6,2,3,4,7,8]', groupSize: '3' }, expected: 'true' },
    { label: 'Example 2', args: { hand: '[1,2,3,4,5]', groupSize: '4' }, expected: 'false' },
    { label: 'Gap', args: { hand: '[1,2,4,5,6,7]', groupSize: '3' }, expected: 'false' },
  ],
  explain: {
    summary: 'Can the cards in `hand` be split into groups of `groupSize` cards with consecutive values (like 3, 4, 5)? Every card must be used.',
    steps: [
      '**The smallest card must start a group.** Nothing smaller exists to come before it, so its group is exactly smallest, smallest + 1, ..., smallest + groupSize − 1. This greedy step is forced, not a guess.',
      '**Counts and a min-heap of values.** `count` says how many copies of each value are left; the min-heap `minH` gives the smallest value still present.',
      '**Build a group from the smallest.** For each value in the run, a missing value means failure; otherwise use one copy.',
      '**Used up a value: it must be the smallest.** When a count drops to 0, that value leaves the heap. If it is not the heap\'s minimum, a smaller value still has copies that can never be grouped (every future group starts at that smaller value but would need the value just used up), so return false.',
      'A quick check first: the number of cards must be divisible by `groupSize`.',
    ],
    example: '`[1,2,3,6,2,3,4,7,8]`, size 3: smallest 1 → group 1,2,3. Smallest now 2 → 2,3,4. Then 6 → 6,7,8. All used: `true`.',
    time: 'O(n log n): building the heap, and each group step costs O(log n) at most for a pop (n = number of cards).',
    space: 'O(n) for the counts and the heap.',
    watch: ['Each group starts at the heap\'s root, the smallest value left.'],
  },
  patterns: ['Greedy', 'Heap', 'Hash map'],
  hints: [
    'Which card\'s group can you determine for certain?',
    'The smallest card: it has to be the lowest card of some group.',
    'Count the cards; repeatedly take the smallest remaining value v and use one each of v, v + 1, ..., v + groupSize − 1. Fail if one is missing.',
  ],
  interview: {
    clarify: ['Must every card be used? (yes)', 'Can values repeat? (yes)'],
    edgeCases: ['Length not divisible by groupSize', 'groupSize = 1 (always true)', 'Duplicates that need several overlapping groups'],
    bruteForce: 'Try all ways to form groups: exponential.',
    optimize: 'The smallest card\'s group is forced, so a greedy pass with counts works. Sorting the distinct values instead of a heap gives the same O(n log n).',
    followUps: ['Divide Array in Sets of K Consecutive Numbers (1296): the same problem.'],
  },
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ hand: straights(n, r), groupSize: '4' }) } },
  notes: [
    { match: 'if len(hand) % groupSize', text: 'Does the number of cards divide evenly into groups?' },
    { match: 'return False', text: 'No: the hand cannot be split.' },
    { match: 'count = {}', text: 'Value -> copies left.' },
    { match: 'for n in hand', text: 'Count each card.' },
    { match: 'count[n] = 1 +', text: 'One more copy of n.' },
    { match: 'minH = list(count.keys())', text: 'The distinct values...' },
    { match: 'heapq.heapify(minH)', text: '...in a min-heap: the smallest remaining value is at index 0.' },
    { match: 'while minH', text: 'While cards are left, build a group.' },
    { match: 'first = minH[0]', text: 'The smallest card must start a group.' },
    { match: 'for i in range(first, first + groupSize)', text: 'The group is first, first + 1, ..., first + groupSize − 1.' },
    { match: 'if i not in count', text: 'Is this value missing from the hand?' },
    { match: 'count[i] -= 1', text: 'Use one copy of it.' },
    { match: 'if count[i] == 0', text: 'Was that the last copy?' },
    { match: 'if i != minH[0]', text: 'Is a smaller value still left over?' },
    { match: 'heapq.heappop(minH)', text: 'This value is used up: remove it from the heap.' },
    { match: 'return True', text: 'Every card is in a group.' },
  ],
} satisfies ProblemConfig;
