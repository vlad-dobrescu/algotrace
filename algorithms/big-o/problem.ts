import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'big-o',
  title: 'Big-O: count the steps as the input grows',
  category: 'Foundations',
  order: 1,
  blurb: 'Two correct answers, 10 steps against 5: how to tell, before you code, whether a solution is fast enough.',
  usedBy: [217, 1, 242, 704, 3],
  driver: 's = Solution()\nresult = [s.allPairs(nums), s.withSet(nums)]',
  inputs: [{ name: 'nums', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'No duplicate', args: { nums: '[3,1,4,2,5]' }, expected: '[false,false]' },
    { label: 'Duplicate', args: { nums: '[3,1,4,1,5]' }, expected: '[true,true]' },
  ],
  explain: {
    summary: 'Does `nums` contain a value twice? Answer it twice: once by comparing every pair, once with a set, and compare how much work each does.',
    time: '`allPairs` makes n(n − 1)/2 comparisons: 10 for n = 5, 5·10⁹ for n = 10⁵. `withSet` makes one O(1) set lookup per item: n.',
    space: '`allPairs` keeps two indexes. `withSet` keeps a set that can hold every item.',
  },
  lesson: {
    why: 'In an interview you have to know whether a solution is fast enough *before* you write it. LeetCode tells you the input size (say n ≤ 10⁵), and a judge runs roughly 10⁷–10⁸ simple Python steps per second. So you need a quick way to estimate how many steps a solution takes for that n. That estimate is its **Big-O**, and it is the first thing an interviewer asks about.',
    idea: 'Do not count steps exactly; count how the work *grows*. If doubling the input doubles the work, the solution is linear, O(n). If doubling the input quadruples it, it is quadratic, O(n²). Constants and small terms stop mattering once n is large: 3n + 7 and n grow the same way, while n² overtakes both. So find the part of the code that runs the most times, count how often it runs as a function of n, and keep only the biggest term.',
    terms: [
      ['n', 'The size of the input: items in the array, characters in the string, nodes in the tree. Sometimes two sizes (m · n for a grid, V and E for a graph).'],
      ['Step', 'Any operation that takes a fixed amount of time: a comparison, an addition, a dict lookup, an index `nums[i]`.'],
      ['Big-O, O(f(n))', 'An upper bound on how the number of steps grows: "at most about c · f(n) steps for large n", for some constant c. Drop constants and lower terms: 3n² + 5n + 2 is O(n²).'],
      ['Time complexity', 'How the number of steps grows with n.'],
      ['Space complexity', 'How much *extra* memory grows with n, besides the input (and usually besides the output). The call stack counts.'],
      ['Worst / average case', 'Worst: the input that makes the code do the most work (no duplicate at all). Average: the expected work over typical inputs. Interviews mean worst case unless you say otherwise.'],
      ['Amortized', 'Averaged over a sequence of operations: `list.append` is sometimes O(n) (when the list grows its buffer) but O(1) amortized, because that happens rarely.'],
    ],
    steps: [
      {
        title: 'Find what runs the most',
        text: 'In `allPairs` the innermost line is `if nums[i] == nums[j]:`. Everything else runs at most n times. Count how often that line runs in the worst case: when there is no duplicate, so nothing returns early.',
      },
      {
        title: 'Count it as a function of n',
        text: 'For `i = 0` the inner loop runs n − 1 times, for `i = 1` n − 2 times, … down to 0. The sum is (n − 1) + (n − 2) + … + 1 = n(n − 1)/2. For n = 5 that is 10 comparisons.',
      },
      {
        title: 'Keep the biggest term, drop the constant',
        text: 'n(n − 1)/2 = n²/2 − n/2. For large n the n² term dominates, and the 1/2 is a constant: `allPairs` is **O(n²)**. A loop inside a loop over the same input is the classic O(n²) shape.',
      },
      {
        title: 'Count the other solution the same way',
        text: '`withSet` visits each item once, and `x in seen` and `seen.add(x)` are O(1) on average for a hash set. n items × O(1) = **O(n)**. It pays for that with memory: the set can hold all n items, O(n) space, where `allPairs` needs O(1).',
      },
      {
        title: 'Plug in the limits',
        text: 'For n = 10⁵: n²/2 = 5·10⁹ steps, about a minute in Python: Time Limit Exceeded. n = 10⁵ steps: a few milliseconds. That check, done before coding, tells you which solution to write.',
      },
    ],
    trace: {
      caption: '`nums = [3,1,4,2,5]` (no duplicate, so both run to the end). Count the comparisons.',
      head: ['Solution', 'Loop', 'Checks', 'Running total'],
      rows: [
        ['`allPairs`', '`i = 0`: j = 1..4', '3 vs 1, 4, 2, 5', '4'],
        ['`allPairs`', '`i = 1`: j = 2..4', '1 vs 4, 2, 5', '7'],
        ['`allPairs`', '`i = 2`: j = 3..4', '4 vs 2, 5', '9'],
        ['`allPairs`', '`i = 3`: j = 4', '2 vs 5', '10'],
        ['`allPairs`', '`i = 4`: no j left', '', '10 = 5·4/2'],
        ['`withSet`', 'x = 3, 1, 4, 2, 5', 'one `x in seen` each', '5'],
      ],
      note: '10 against 5 looks small. At n = 10⁵ it is 5·10⁹ against 10⁵: fifty thousand times more work.',
    },
    template: {
      note: 'Not code to memorize but the table to check against. Compare the constraint with the steps your idea needs; anything above about 10⁸ will not pass in Python.',
      code: `# n (constraint)     what usually fits           steps
# n <= 10             O(n!)  permutations          ~4·10⁶
# n <= 20-25          O(2ⁿ)  subsets, bitmasks     ~10⁶–3·10⁷
# n <= 300-500        O(n³)  triple loops, DP      ~10⁷–10⁸ (tight)
# n <= 5000           O(n²)  all pairs, 2-D DP     ~2.5·10⁷
# n <= 10⁵–10⁶        O(n log n) sort, heap        ~2·10⁶–2·10⁷
# n <= 10⁷            O(n)   one pass              ~10⁷
# n up to 10⁹, 10¹⁸   O(log n), O(1)  binary search, math

# Cost of common Python operations
# O(1):      x in set / dict, d[k] = v, list.append, list.pop(), nums[i], len(x)
# O(n):      x in list, list.insert(0, x), list.pop(0), nums[a:b] (a copy),
#            s + t (builds a new string), list(x), set(x), max(x), sum(x)
# O(n log n): sorted(nums), nums.sort()
# O(log n):  heappush, heappop, bisect_left`,
    },
    variants: [
      ['O(1), constant', 'Work does not depend on n: an index, a dict lookup, swapping two items.'],
      ['O(log n), logarithmic', 'The problem halves each step: binary search, a balanced tree, `while n: n //= 2`. log₂ 10⁹ ≈ 30.'],
      ['O(n), linear', 'One pass, or a fixed number of passes: two passes are 2n, still O(n).'],
      ['O(n log n)', 'Sorting, or n operations of O(log n) each (n heap pushes). Merge sort: log n levels × n work per level.'],
      ['O(n²), quadratic', 'Every pair: a loop inside a loop over the same input.'],
      ['O(2ⁿ), O(n!), exponential', 'Every subset or every order: backtracking. Only for tiny n.'],
      ['Several inputs', 'Keep both sizes: O(m + n) for two arrays walked once each, O(m · n) for a grid or a DP table over two strings, O(V + E) for a graph.'],
      ['Recursion', 'Time = number of calls × work per call; space = deepest chain of calls. Halving recursion with O(n) work per level (merge sort) is O(n log n).'],
    ],
    spot: [
      'Read the constraints first: `n <= 10^5` rules out O(n²); `n <= 20` invites O(2ⁿ); `n <= 10^9` with no array means O(log n) or math.',
      'A loop inside a loop over the same data: O(n²) unless the inner pointer only moves forward in total (sliding window, two pointers: O(n)).',
      'A hidden loop inside one line: `x in some_list`, `nums.index(x)`, a slice, `list.pop(0)`, `s += ch` in a loop.',
      'The interviewer asks "can you do better?": name the current Big-O and which part is the bottleneck.',
    ],
    pitfalls: [
      'Counting lines instead of loops: one line like `if x in nums:` inside a loop is O(n) by itself, so the loop is O(n²).',
      'Calling a nested loop O(n²) automatically: if the inner index never moves back (sliding window), the total is O(n). Count how often the innermost line runs overall.',
      'Forgetting the space of recursion: a recursive DFS on a path-shaped tree uses O(n) stack.',
      'Mixing up the sizes: O(n · k) is not O(n) when k can be as large as n.',
      'Saying O(1) for a hash map without "on average": the worst case is O(n) per operation.',
    ],
    edgeCases: [
      'Early exits do not change the worst case: `allPairs` on `[1,1,…]` stops at once, but Big-O describes the input where it does not.',
      'Small n: for n ≤ 100 an O(n²) solution is perfectly fine; say so instead of over-engineering.',
      'Output size: generating all subsets is at least O(2ⁿ) because the answer itself is that big.',
    ],
    followUps: [
      ['What is the time and space complexity of your solution?', 'State both, say what n is, and give the reason in one sentence: "O(n) time, one pass with O(1) set lookups; O(n) space for the set".'],
      ['Can you do better?', 'Name the bottleneck (the inner loop that searches for a partner), then the tool that removes it (a hash set makes the search O(1)).'],
      ['Can you do it with O(1) extra space?', 'Often by sorting first: O(n log n) time, then duplicates are neighbours and one pass finds them. A time/space trade-off to say out loud.'],
      ['What is the difference between O, Θ and Ω?', 'O is an upper bound, Ω a lower bound, Θ both. In interviews "O" is used loosely to mean the tight bound.'],
    ],
    takeaway: 'Count how often the innermost step runs in the worst case, keep the biggest term, drop constants. Then plug in the constraint: about 10⁸ simple steps is the most Python can do in a second.',
  },
  complexity: { time: 'O(n²) vs O(n)', space: 'O(1) vs O(n)' },
  scale: {
    inputs: { distinct: (n, r) => ({ nums: gen.permutation(n, r) }) },
    note: 'Distinct numbers, so neither method stops early. The pair loop dominates.',
  },
  notes: [
    { match: 'return [self.allPairs', text: 'Run both solutions on the same input.' },
    { match: 'n = len(nums)', text: 'n, the input size: what every cost is measured against.' },
    { match: 'for i in range(n)', text: 'Outer loop: n rounds.' },
    { match: 'for j in range(i + 1, n)', text: 'Inner loop: every partner after i, so n − 1, n − 2, …, 0 rounds.' },
    { match: 'if nums[i] == nums[j]', text: 'The step that runs the most: n(n − 1)/2 times in the worst case.' },
    { match: 'return True', text: 'Found a repeated value: stop early.' },
    { match: 'return False', text: 'No pair matched: every check ran.' },
    { match: 'seen = set()', text: 'Values met so far. A set answers "is x in here?" in O(1) on average.' },
    { match: 'for x in nums', text: 'One pass: n rounds in total.' },
    { match: 'if x in seen', text: 'O(1) lookup instead of a scan over earlier items.' },
    { match: 'seen.add(x)', text: 'Remember x for the items still to come.' },
  ],
} satisfies AlgorithmConfig;
