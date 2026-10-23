import { gen } from '../../src/core/gen.ts';
import type { ProblemConfig } from '../../src/core/problem.ts';

export default {
  id: 1046,
  slug: 'last-stone-weight',
  title: 'Last Stone Weight',
  difficulty: 'Easy',
  category: 'Heap / Priority Queue',
  driver: 'result = Solution().lastStoneWeight(stones)',
  inputs: [{ name: 'stones', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'Example 1', args: { stones: '[2,7,4,1,8,1]' }, expected: '1' },
    { label: 'Example 2', args: { stones: '[1]' }, expected: '1' },
    { label: 'Nothing left', args: { stones: '[3,3,5,5]' }, expected: '0' },
  ],
  explain: {
    summary: 'Repeatedly smash the two heaviest stones: equal weights destroy both, otherwise the lighter is destroyed and the heavier loses that much weight. Return the weight of the last stone, or 0 if none is left.',
    steps: [
      '**You need the two largest, over and over.** A *max-heap* gives the largest in O(log n) after every change.',
      '**`heapq` only has a min-heap**, so store every weight negated: the smallest negated value is the largest weight. `[-s for s in stones]` is a list comprehension that builds the negated list.',
      '**Smash.** Pop `first` (the heaviest, most negative) and `second`. If they differ (`second > first` in negated terms), push back the difference `first - second`, which is the negated leftover weight.',
      '**At the end** at most one stone remains. Appending 0 makes `stones[0]` valid even when the heap is empty; `abs` undoes the negation.',
    ],
    example: '`[2,7,4,1,8,1]`: 8 vs 7 → 1 left; stones 2,4,1,1,1. 4 vs 2 → 2; stones 2,1,1,1. 2 vs 1 → 1; stones 1,1,1. 1 vs 1 → gone; stones 1. Answer 1.',
    time: 'O(n log n): at most n − 1 smashes, each a few O(log n) heap operations.',
    space: 'O(n) for the heap (here built from a new list).',
    watch: ['The heap root (index 0) is minus the heaviest stone.'],
  },
  patterns: ['Heap', 'Simulation'],
  hints: [
    'Each round needs the two heaviest stones. Sorting every round is O(n² log n). What structure gives the maximum quickly after updates?',
    'A max-heap. Python\'s `heapq` is a min-heap: how can you make it behave like a max-heap?',
    'Push negated weights. Pop twice, push the negated difference if it is not zero, until at most one stone is left.',
  ],
  interview: {
    clarify: ['Return 0 when no stone is left? (yes)', 'Weights positive? (yes)'],
    edgeCases: ['One stone', 'All stones cancel out', 'Two equal heaviest stones'],
    bruteForce: 'Sort the list every round and take the last two: O(n² log n).',
    optimize: 'A max-heap updates in O(log n) per smash: O(n log n).',
    followUps: ['Last Stone Weight II (1049): choose the pairs freely, a subset-sum DP.'],
  },
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => ({ stones: gen.ints(n, r, 1, 1000) }) } },
  notes: [
    { match: 'stones = [-s for s in stones]', text: 'Negate the weights so the min-heap acts as a max-heap.' },
    { match: 'heapq.heapify(stones)', text: 'Turn the list into a heap: the heaviest stone is at index 0.' },
    { match: 'while len(stones) > 1', text: 'While at least two stones are left.' },
    { match: 'first = heapq.heappop(stones)', text: 'The heaviest stone (negated).' },
    { match: 'second = heapq.heappop(stones)', text: 'The second heaviest (negated).' },
    { match: 'if second > first', text: 'Are their weights different?' },
    { match: 'heapq.heappush(stones, first - second)', text: 'The heavier one survives with the difference (negated).' },
    { match: 'stones.append(0)', text: 'So that an empty heap reads as weight 0.' },
    { match: 'return abs(stones[0])', text: 'The last stone\'s weight, or 0.' },
  ],
} satisfies ProblemConfig;
