import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'greedy-basics',
  title: 'Greedy: take the best local step, then prove it is safe',
  category: 'Greedy',
  order: 1,
  blurb: 'Sort, then make the choice that leaves the most room for later. The exchange argument says when that works.',
  usedBy: [55, 45, 134, 846, 763, 678],
  driver: 'result = Solution().findContentChildren(g, s)',
  inputs: [
    { name: 'g', kind: 'value' },
    { name: 's', kind: 'value' },
  ],
  output: 'value',
  examples: [
    { label: 'Example', args: { g: '[1,4,2,3]', s: '[3,1,1,5]' }, expected: '3' },
    { label: 'Too small', args: { g: '[5,6]', s: '[1,2,3]' }, expected: '0' },
    { label: 'Enough', args: { g: '[1,2]', s: '[1,2,3]' }, expected: '2' },
  ],
  explain: {
    summary: 'Child i is happy with a cookie of size at least `g[i]`; each child gets at most one cookie. Return the largest number of happy children (455. Assign Cookies).',
    time: 'O(n log n + m log m): sorting the n greeds and m cookies. The sweep after it is O(n + m), one look per cookie.',
    space: 'O(1) besides the sort (Python\'s sort uses up to O(n) temporary memory).',
  },
  lesson: {
    why: 'Trying every way to hand out cookies is a matching problem with an exponential number of assignments. A **greedy** algorithm builds the answer one choice at a time and never undoes a choice: here, give each cookie, smallest first, to the least greedy child it can satisfy. It is O(n log n) for the sort and a few lines long. The hard part of greedy is not the code but knowing the choice is safe; this lesson shows how to argue that.',
    idea: 'A small cookie is the least useful thing you own, so spend it where it is still enough: on the least greedy child left. If it does not satisfy that child, it satisfies nobody, and you throw it away. If it does, giving it to a greedier child instead would waste room that a later, bigger cookie might need. Each choice keeps the most options open for the rest, so making it right away can never hurt.',
    terms: [
      ['Greedy algorithm', 'Make the choice that looks best right now, never revisit it, and move on to the smaller problem that is left.'],
      ['Greedy choice property', 'Some optimal answer starts with the greedy choice. If this holds at every step, greedy is optimal.'],
      ['Exchange argument', 'The usual proof: take any optimal answer that differs from greedy, swap one of its choices for the greedy one, and show it is still at least as good. So greedy loses nothing.'],
      ['Sort first', 'Most greedy algorithms process items in a chosen order (smallest, earliest end, largest ratio). Choosing the order *is* the algorithm.'],
      ['Counterexample', 'A small input where the greedy answer is not the best. Look for one before trusting a greedy idea.'],
    ],
    steps: [
      {
        title: 'Sort both lists',
        text: '`g.sort()` and `s.sort()`. Now the least greedy child is `g[child]` with `child = 0`, and cookies come smallest first.',
      },
      {
        title: 'Offer each cookie to the least greedy child left',
        text: 'For each `cookie` in increasing size: if `cookie >= g[child]`, that child is happy, so `child += 1`. Otherwise the cookie is too small for every remaining child (they are all at least as greedy) and is skipped.',
      },
      {
        title: 'Why this choice is safe (the exchange argument)',
        text: 'Take any best assignment. If it gives the smallest useful cookie to some child other than the least greedy one, swap: give that cookie to the least greedy child and that child\'s cookie to the other. Both are still happy (the least greedy child needs the least). So some best assignment agrees with greedy, and the rest of the problem is the same shape.',
      },
      {
        title: 'Stop counting at the end',
        text: '`child` is the number of happy children: each increase matched one cookie to one child.',
      },
      {
        title: 'Hunt for a counterexample',
        text: 'Before trusting a greedy idea, try to break it on 2–3 items. "Biggest coin first" fails for coins `[1,3,4]` and amount 6 (greedy 4+1+1, best 3+3): that problem needs DP.',
      },
    ],
    trace: {
      caption: '`g = [1,4,2,3]`, `s = [3,1,1,5]`. After sorting: `g = [1,2,3,4]`, `s = [1,1,3,5]`.',
      head: ['`cookie`', '`g[child]`', 'Enough?', '`child` after'],
      rows: [
        ['1', '1', 'yes: child 0 is happy', '1'],
        ['1', '2', 'no: too small for everyone left', '1'],
        ['3', '2', 'yes: child 1 is happy', '2'],
        ['5', '3', 'yes: child 2 is happy', '3'],
      ],
      note: 'Three children are happy. The child with greed 4 gets nothing; any assignment that fed it would have to starve someone else.',
    },
    template: {
      note: 'Greedy code is short and varied; the shared part is the order you process things in and the one rule applied to each. Three classic shapes:',
      code: `# 1. Sort, then match (455): smallest useful resource to the smallest need
g.sort(); s.sort()
child = 0
for cookie in s:
    if child < len(g) and cookie >= g[child]:
        child += 1

# 2. Farthest reach (55 Jump Game): keep the best frontier
reach = 0
for i, step in enumerate(nums):
    if i > reach:
        return False                  # stuck before i
    reach = max(reach, i + step)
return True

# 3. Earliest end first (435): keep the interval that frees up the timeline soonest
intervals.sort(key=lambda x: x[1])
end, kept = float('-inf'), 0
for s, e in intervals:
    if s >= end:
        kept, end = kept + 1, e`,
    },
    variants: [
      ['Jump Game (55), Jump Game II (45)', 'Track the farthest index reachable so far; for II, count how many times you must extend the current range (BFS by levels in disguise).'],
      ['Gas Station (134)', 'If the total gas ≥ total cost a solution exists; start after the last point where the running tank went negative.'],
      ['Partition Labels (763)', 'Record each letter\'s last index; extend the current part to the farthest last index seen, cut when `i` reaches it.'],
      ['Hand of Straights (846)', 'Always start a group at the smallest card left (a sorted `Counter`): it has to be the start of some group.'],
      ['Valid Parenthesis String (678)', 'Track the range `[lo, hi]` of possible open counts; `*` widens it.'],
      ['Interval scheduling (435, 452)', 'Sort by end and keep whatever ends first.'],
    ],
    spot: [
      '"Maximum number of…", "minimum number of…" with one simple resource or choice per step.',
      'Sorting the input makes a natural order appear (smallest first, earliest end first).',
      'The constraints are large (n up to 10⁵) but a DP state would be huge: a greedy rule is probably expected.',
      'You can say *why* the local choice never hurts. If you cannot, look for a counterexample, then think DP.',
    ],
    pitfalls: [
      'Trusting greedy without a proof or a counterexample search: many "obvious" greedy rules are wrong (coin change with arbitrary coins).',
      'Sorting by the wrong key: interval scheduling must sort by *end*, not start.',
      'Forgetting the bounds check `child < len(g)`: once every child is happy, `g[child]` is out of range.',
      'Giving each child the *biggest* cookie: it wastes large cookies that a greedier child needed.',
    ],
    edgeCases: [
      'No cookies or no children: the answer is 0.',
      'Every cookie too small: 0.',
      'More cookies than children: stop counting once every child is happy.',
      'Equal sizes: `>=` lets a cookie of exactly the greed work.',
    ],
    followUps: [
      ['Prove it is optimal.', 'Exchange argument: any optimal assignment can be changed, one swap at a time, into the greedy one without making fewer children happy.'],
      ['Complexity?', 'O(n log n + m log m) for the sorts; O(n + m) for the sweep. O(1) extra besides sorting.'],
      ['Greedy or DP?', 'Greedy when a local rule is provably safe; DP when choices interact (the best now can block a better combination later). Try to break the greedy rule on tiny inputs first.'],
      ['What if each child could take several cookies?', 'Then it is a different problem (bin packing–like), and simple greedy rules stop being optimal.'],
    ],
    takeaway: 'Pick an order (usually by sorting), apply one local rule to each item, never undo it. Then convince yourself with an exchange argument, or break it with a three-item counterexample.',
  },
  complexity: { time: 'O(n log n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ g: gen.ints(n, r, 1, 50), s: gen.ints(n, r, 1, 50) }) } },
  notes: [
    { match: 'g.sort()', text: 'Least greedy child first.' },
    { match: 's.sort()', text: 'Smallest cookie first.' },
    { match: 'child = 0', text: 'The least greedy child not yet happy; also the count of happy children.' },
    { match: 'for cookie in s', text: 'Offer the next smallest cookie.' },
    { match: 'if child < len(g) and cookie >= g[child]', text: 'Is anyone left, and is this cookie enough for the least greedy one?' },
    { match: 'child += 1', text: 'That child is happy; move to the next one.' },
    { match: 'return child', text: 'How many children got a cookie that was big enough.' },
  ],
} satisfies AlgorithmConfig;
