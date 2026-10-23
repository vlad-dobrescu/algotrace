import type { ProblemConfig } from '../../src/core/problem.ts';

const lists = (k: number, rand: () => number) =>
  JSON.stringify(Array.from({ length: k }, () => {
    let v = 0;
    return Array.from({ length: 4 }, () => (v += Math.floor(rand() * 5)));
  }));

export default {
  id: 23,
  slug: 'merge-k-sorted-lists',
  title: 'Merge k Sorted Lists',
  difficulty: 'Hard',
  category: 'Linked List',
  driver: 'result = Solution().mergeKLists(lists)',
  inputs: [{ name: 'lists', kind: 'linkedLists' }],
  output: 'linkedList',
  examples: [
    { label: 'Example 1', args: { lists: '[[1,4,5],[1,3,4],[2,6]]' }, expected: '[1,1,2,3,4,4,5,6]' },
    { label: 'Example 2', args: { lists: '[]' }, expected: '[]' },
    { label: 'Example 3', args: { lists: '[[]]' }, expected: '[]' },
  ],
  explain: {
    summary: 'Merge `k` sorted linked lists into one sorted list and return its head.',
    steps: [
      '**Reuse Merge Two Sorted Lists.** `mergeList` merges two sorted lists in linear time with a dummy head.',
      '**Merging one list at a time is slow.** Folding the lists into a growing result re-walks the result every time: O(k·N) for N nodes in total.',
      '**Merge in pairs, in rounds.** Pair list 0 with 1, 2 with 3, and so on (an odd one out is merged with `None`, which returns it unchanged). Each round halves the number of lists, like the levels of merge sort.',
      '**Each round touches every node once**, and there are log₂ k rounds.',
    ],
    example: '`[1,4,5]`, `[1,3,4]`, `[2,6]`: round 1 merges the first two into `[1,1,3,4,4,5]` and passes `[2,6]` through. Round 2 merges those two: `[1,1,2,3,4,4,5,6]`.',
    time: 'O(N log k): log k rounds, each O(N) (N = total number of nodes).',
    space: 'O(k) for the list of heads per round (the nodes are reused).',
    watch: ['`lists` halves every round of the while loop.'],
  },
  patterns: ['Divide and conquer', 'Merge', 'Linked list'],
  hints: [
    'You already know how to merge two sorted lists. What is the cost of merging the k lists one after another?',
    'O(k·N): the early nodes are re-walked in every merge. How does merge sort avoid that?',
    'Merge in pairs, round after round, so each node takes part in only log k merges. (A min-heap of the k front nodes also gives O(N log k).)',
  ],
  interview: {
    clarify: ['Can lists be empty, or contain empty lists? (yes, both)', 'Splice nodes rather than copy? (yes)'],
    edgeCases: ['No lists', 'Only empty lists', 'One list', 'k very large with short lists'],
    bruteForce: 'Collect all values, sort, build a new list: O(N log N). Or merge one by one: O(k·N).',
    optimize: 'Pairwise merging in rounds (or a heap of k front nodes) makes each node take part in O(log k) comparisons: O(N log k).',
    followUps: ['Heap version: push (val, i, node) tuples; the index breaks ties because nodes are not comparable.', 'Kth Smallest Element in a Sorted Matrix (378).'],
  },
  complexity: { time: 'O(N log k)', space: 'O(k)' },
  scale: { inputs: { 'k lists of 4': (n, r) => ({ lists: lists(n, r) }) }, note: 'n lists of 4 nodes each: N = 4n.' },
  notes: [
    { match: 'if not lists or len(lists) == 0', text: 'No lists at all?' },
    { match: 'return None', text: 'Then the merged list is empty.' },
    { match: 'while len(lists) > 1', text: 'One round of pairwise merges, until one list is left.' },
    { match: 'mergedLists = []', text: 'The results of this round.' },
    { match: 'for i in range(0, len(lists), 2)', text: 'Take the lists two at a time.' },
    { match: 'l1 = lists[i]', text: 'The first of the pair.' },
    { match: 'l2 = lists[i + 1] if', text: 'Its partner, or None if it is the odd one out.' },
    { match: 'mergedLists.append(self.mergeList(l1, l2))', text: 'Merge the pair into one sorted list.' },
    { match: 'lists = mergedLists', text: 'Half as many lists for the next round.' },
    { match: 'return lists[0]', text: 'The single merged list.' },
    { match: 'dummy = ListNode()', text: 'A placeholder before the merged head.' },
    { match: 'tail = dummy', text: 'Last node of the merged list.' },
    { match: 'while l1 and l2', text: 'While both lists have nodes.' },
    { match: 'if l1.val < l2.val', text: 'Which front node is smaller?' },
    { match: 'tail.next = l1', text: 'Link l1 next (its front node, or everything left).' },
    { match: 'l1 = l1.next', text: 'Advance l1.' },
    { match: 'tail.next = l2', text: 'Link l2 next (its front node, or everything left).' },
    { match: 'l2 = l2.next', text: 'Advance l2.' },
    { match: 'tail = tail.next', text: 'Move the tail.' },
    { match: 'if l1:', text: 'Nodes left in l1?' },
    { match: 'if l2:', text: 'Nodes left in l2?' },
    { match: 'return dummy.next', text: 'The merged pair.' },
  ],
} satisfies ProblemConfig;
