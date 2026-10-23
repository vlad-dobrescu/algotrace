import { gen } from '../../src/core/gen.ts';
import type { AlgorithmConfig } from '../../src/core/problem.ts';

export default {
  kind: 'algorithm',
  slug: 'hash-map-counting',
  title: 'Hash map counting: first unique character',
  category: 'Arrays & Hashing',
  order: 1,
  blurb: 'Count with a dict in one pass, answer in a second pass: O(1) per lookup.',
  usedBy: [217, 242, 1, 49, 347, 128],
  driver: 'result = Solution().firstUniqChar(s)',
  inputs: [{ name: 's', kind: 'value' }],
  output: 'value',
  examples: [
    { label: 'leetcode', args: { s: '"leetcode"' }, expected: '0' },
    { label: 'loveleetcode', args: { s: '"loveleetcode"' }, expected: '2' },
    { label: 'None unique', args: { s: '"aabb"' }, expected: '-1' },
  ],
  explain: {
    summary: 'Return the index of the first character that appears exactly once in `s`, or -1.',
    time: 'O(n): two passes over the n characters, one O(1) dict operation per character, so 2n steps. Checking every character against the whole string instead is n² = 10¹⁰ for n = 10⁵.',
    space: 'O(k) for the dict, where k is the number of distinct characters. For lowercase letters k ≤ 26, so it is O(1).',
  },
  lesson: {
    why: 'Many questions come down to "how many times does each thing appear?" or "have I seen this before?". Answering by scanning the input again for every item costs n² steps: 10¹⁰ for n = 10⁵. A **hash map** answers each of those questions in O(1) on average, so one pass to count and one pass to decide is enough.',
    idea: 'A hash map is a notebook with instant lookup. Instead of re-reading the whole input every time you need to know "how many b\'s were there?" or "did I already see 7?", you write the answer down the first time you pass by, and later just look it up. Almost every Arrays & Hashing problem is the same move: one pass to fill the notebook, then questions that each cost O(1).',
    terms: [
      ['Hash map', 'A table from keys to values (Python `dict`). Looking up, adding or updating a key takes O(1) on average, because the key\'s hash says where to look.'],
      ['Hash set', 'The same table with keys only (Python `set`): answers "is x in here?" in O(1). Use it when you only need "seen or not".'],
      ['Hash', 'A number computed from a key (`hash("a")`); the table uses it to pick a slot. Equal keys always have equal hashes.'],
      ['Hashable', 'A value that cannot change, so its hash stays valid: numbers, strings, tuples. Lists, sets and dicts are not, so they cannot be keys.'],
      ['Collision', 'Two keys landing in the same slot. The table handles it, but many collisions make one lookup slower: that is why O(1) is *average*, with an O(n) worst case.'],
      ['`Counter`, `defaultdict`', '`collections.Counter(s)` counts in one call; `defaultdict(int)` or `defaultdict(list)` creates a missing key with 0 or `[]` on first use.'],
    ],
    steps: [
      {
        title: 'Decide what the key and the value are',
        text: 'Here the key is a character and the value is how often it appears. Asking this first is most of the work: for anagrams the key is the sorted word, for Two Sum the key is a number and the value its index.',
      },
      {
        title: 'Pass 1: count',
        text: '`count[c] = count.get(c, 0) + 1`. `get(c, 0)` gives 0 for a character not seen yet, so new and old keys need no separate case.',
      },
      {
        title: 'Pass 2: decide, in the original order',
        text: 'Walk `s` again with `enumerate`; the first `c` with `count[c] == 1` is the answer. You need the second pass because only after the first one do you know which counts end at 1.',
      },
      {
        title: 'Every lookup is O(1)',
        text: 'Each pass does n dict operations of O(1) each: 2n in total instead of n². That is the trade: memory for the map, so you never have to scan again.',
      },
    ],
    trace: {
      caption: '`s = "leetcode"`: pass 1 counts, pass 2 looks for the first count of 1.',
      head: ['Pass', 'i', '`c`', '`count` after / decision'],
      rows: [
        ['1', '0', 'l', '`{l: 1}`'],
        ['1', '1', 'e', '`{l: 1, e: 1}`'],
        ['1', '2', 'e', '`{l: 1, e: 2}`'],
        ['1', '3', 't', '`{l: 1, e: 2, t: 1}`'],
        ['1', '4–6', 'c, o, d', '`{l: 1, e: 2, t: 1, c: 1, o: 1, d: 1}`'],
        ['1', '7', 'e', '`{l: 1, e: 3, t: 1, c: 1, o: 1, d: 1}`'],
        ['2', '0', 'l', '`count["l"]` is 1: return 0'],
      ],
      note: 'On `"loveleetcode"` pass 2 skips l and o (2 each) and returns 2, at v.',
    },
    template: {
      note: 'Three shapes cover most of the category. Pick the key first: what do two items need to share for you to care?',
      code: `from collections import Counter, defaultdict

# 1. Count: frequencies, then decide
count = Counter(items)                   # or count[x] = count.get(x, 0) + 1
answer = [x for x in items if count[x] == 1]

# 2. Seen before: one pass, look back with a set or dict
seen = {}                                # value -> index
for i, x in enumerate(nums):
    if target - x in seen:               # the partner came earlier
        return [seen[target - x], i]
    seen[x] = i

# 3. Group by a shared key
groups = defaultdict(list)
for w in words:
    groups[tuple(sorted(w))].append(w)   # anagrams share their sorted letters
return list(groups.values())`,
    },
    variants: [
      ['Existence (217 Contains Duplicate)', 'A `set`: if `x in seen` you found a repeat; otherwise `seen.add(x)`.'],
      ['Compare counts (242 Valid Anagram)', '`Counter(s) == Counter(t)`. For 26 lowercase letters a list of 26 counts works too.'],
      ['Complement lookup (1 Two Sum)', 'For each x, look for `target - x` among the values seen *before* it, then store x. One pass.'],
      ['Group by key (49 Group Anagrams)', 'Key = sorted letters, or a tuple of 26 letter counts (O(k) instead of O(k log k) per word).'],
      ['Frequency buckets (347 Top K Frequent)', 'Count, then put each value in `buckets[count]`, and read buckets from high to low: O(n) instead of sorting.'],
      ['Set as an index (128 Longest Consecutive Sequence)', 'Put all numbers in a set; start counting only at x with `x - 1` not in the set, so each run is walked once.'],
    ],
    spot: [
      '"How many times", "exactly once", "most frequent", "anagram".',
      '"Have I seen this before?" or "a pair that sums to x": keep what you have seen in a set or dict.',
      'Grouping items that share something: the shared thing is the key (sorted word → its anagrams).',
    ],
    pitfalls: [
      '`count[c] += 1` on a plain dict raises `KeyError` for a new key: use `get(c, 0)`, `defaultdict(int)` or `Counter`.',
      'Deciding during the counting pass: a character that looks unique at index 0 may appear again later.',
      'Using a list as a key: keys must be hashable, so use a tuple (`tuple(sorted(word))`) or a string.',
      'Two Sum: storing x *before* checking for its complement lets x pair with itself (`target = 6`, `x = 3`).',
      'Reading `defaultdict[x]` just to check creates the key; use `x in d` for membership tests.',
    ],
    edgeCases: [
      'Empty input: the loops do nothing; return the "not found" value (-1, `[]`, `False`).',
      'Everything the same (`"aaaa"`) or everything different: both should still work in one pass.',
      'Duplicates in Two Sum (`[3,3]`, target 6): the check-then-store order handles it.',
      'Upper and lower case or Unicode: ask whether `"A"` and `"a"` count as the same key.',
    ],
    followUps: [
      ['Is a dict lookup really O(1)?', 'On average, yes. In the worst case many keys collide and a lookup is O(n); with Python\'s built-in hashing that does not happen on normal inputs.'],
      ['Can you do it with O(1) extra space?', 'If the alphabet is fixed (26 letters), a 26-slot array is O(1). Otherwise sort first (O(n log n) time) and compare neighbours instead of using a map.'],
      ['Dict, set, or array?', 'Array: keys are small integers in a known range (fastest). Set: you only need membership. Dict: you need a value per key (count, index, list).'],
      ['What if the input does not fit in memory?', 'Count in chunks and merge the counts, or hash each item to one of k files so equal items land in the same file, then process files one by one.'],
    ],
    takeaway: 'When you would scan again to ask "how many?" or "seen before?", keep the answer in a dict instead: O(1) per question, O(n) overall.',
  },
  complexity: { time: 'O(n)', space: 'O(1)' },
  scale: { inputs: { random: (n, r) => ({ s: gen.string(n, r, 'abcdefghij') }) } },
  notes: [
    { match: 'count = {}', text: 'character → how many times it appears.' },
    { match: 'for c in s:', text: 'Pass 1: count every character.' },
    { match: 'count[c] = count.get(c, 0) + 1', text: 'Current count (0 if new) plus one.' },
    { match: 'for i, c in enumerate(s)', text: 'Pass 2: walk the string in order.' },
    { match: 'if count[c] == 1', text: 'Does this character appear exactly once?' },
    { match: 'return i', text: 'First unique character found.' },
    { match: 'return -1', text: 'Every character repeats.' },
  ],
} satisfies AlgorithmConfig;
