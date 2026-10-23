import type { ProblemConfig } from '../../src/core/problem.ts';

const stream = (n: number) => {
  const ops = ['TimeMap'];
  const args: (string | number)[][] = [[]];
  for (let i = 1; i <= n; i++) { ops.push('set'); args.push(['k', `v${i}`, 2 * i]); }
  for (let i = 1; i <= n; i++) { ops.push('get'); args.push(['k', 2 * i + 1]); }
  return { ops: JSON.stringify(ops), args: JSON.stringify(args) };
};

export default {
  id: 981,
  slug: 'time-based-key-value-store',
  title: 'Time Based Key-Value Store',
  difficulty: 'Medium',
  category: 'Binary Search',
  driver: 'obj = TimeMap()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [{ name: 'ops', kind: 'value' }, { name: 'args', kind: 'value' }],
  output: 'value',
  examples: [
    {
      label: 'Example 1',
      args: { ops: '["TimeMap","set","get","get","set","get","get"]', args: '[[],["foo","bar",1],["foo",1],["foo",3],["foo","bar2",4],["foo",4],["foo",5]]' },
      expected: '[null,null,"bar","bar",null,"bar2","bar2"]',
    },
    {
      label: 'Several versions',
      args: { ops: '["TimeMap","set","set","set","set","get","get","get"]', args: '[[],["a","v1",2],["a","v2",5],["a","v3",9],["a","v4",12],["a",10],["a",1],["b",3]]' },
      expected: '[null,null,null,null,null,"v3","",""]',
    },
  ],
  explain: {
    summary: 'Design a key-value store that keeps every version of a value. `set(key, value, timestamp)` stores a version; `get(key, timestamp)` returns the value set at the largest timestamp ≤ `timestamp`, or `""` if none.',
    steps: [
      '**One list of versions per key.** `keyStore[key]` holds `[value, timestamp]` pairs. The problem guarantees timestamps of `set` calls only increase, so each list is already sorted by timestamp: appending keeps it sorted for free.',
      '**`get` is a binary search for the last timestamp ≤ the query.** At the middle version: if its timestamp is ≤ the query, it is a candidate; record it and look right for a later one (`l = m + 1`). Otherwise it is too late: look left.',
      '**`res` starts as `""`**, which is the answer when every version is later than the query, or the key does not exist (`.get(key, [])` returns an empty list).',
    ],
    example: 'Versions of `a`: (v1,2), (v2,5), (v3,9), (v4,12). get(a, 10): m = 1 (5 ≤ 10) → res = v2, l = 2; m = 2 (9 ≤ 10) → res = v3, l = 3; m = 3 (12 > 10) → r = 2. Answer v3.',
    time: 'O(1) per `set`; O(log n) per `get`, n = versions of that key.',
    space: 'O(total number of `set` calls).',
    watch: ['`res` only changes when the middle timestamp is not after the query.'],
  },
  patterns: ['Binary search', 'Hash map', 'Design'],
  hints: [
    'Store every version of a key, not only the latest. In what order do they arrive?',
    'By increasing timestamp, so each key\'s list is sorted.',
    'Binary search the list for the last timestamp ≤ the query.',
  ],
  interview: {
    clarify: ['Are set timestamps strictly increasing? (yes)', 'What should get return when nothing qualifies? ("")'],
    edgeCases: ['Unknown key', 'Query before the first version', 'Query exactly equal to a timestamp'],
    bruteForce: 'Scan the key\'s versions linearly in get: O(n) per call.',
    optimize: 'The versions are sorted by timestamp because they arrive in order, so get can binary search: O(log n).',
    followUps: ['Out-of-order timestamps: keep a sorted structure (bisect.insort, or a balanced tree).', '`bisect.bisect_right` on the timestamps does the search in one call.'],
  },
  complexity: { time: 'O(log n)', space: 'O(n)' },
  scale: { inputs: { versions: (n) => stream(n) }, note: 'n versions of one key, then n gets; the time shown is for the whole sequence, O(n log n).' },
  // values[m][1] reads like a grid index; it is a list of [value, timestamp] versions
  view: { hide: ['ops', 'args'], arrays: { values: { as: 'list', pointers: [{ label: 'l', expr: 'l' }, { label: 'm', expr: 'm' }, { label: 'r', expr: 'r' }], window: ['l', 'r'] } } },
  notes: [
    { match: 'self.keyStore = {}', text: 'Key -> its versions as [value, timestamp], oldest first.' },
    { match: 'if key not in self.keyStore', text: 'First version of this key?' },
    { match: 'self.keyStore[key] = []', text: 'Start its list of versions.' },
    { match: 'self.keyStore[key].append(', text: 'Timestamps only grow, so appending keeps the list sorted.' },
    { match: 'res, values = ""', text: 'The answer so far ("" if no version qualifies) and this key\'s versions.' },
    { match: 'l, r = 0, len(values) - 1', text: 'Binary search over the versions.' },
    { match: 'while l <= r', text: 'While some versions are left.' },
    { match: 'm = (l + r) // 2', text: 'The middle version.' },
    { match: 'if values[m][1] <= timestamp', text: 'Was it set at or before the query time?' },
    { match: 'res = values[m][0]', text: 'A candidate answer.' },
    { match: 'l = m + 1', text: 'A later version might also qualify: look right.' },
    { match: 'r = m - 1', text: 'Too late: look at earlier versions.' },
    { match: 'return res', text: 'The value at the latest timestamp ≤ the query.' },
  ],
} satisfies ProblemConfig;
