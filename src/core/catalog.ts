// The roadmap: NeetCode 150 categories, how they build on each other, and every problem in them.
// A problem is "visualized" when problems/<NNNN-slug>/ exists; lessons (algorithms/<slug>/)
// attach to a category through their `category` field.

import type { Difficulty } from './problem.ts';

export interface CatalogProblem { id: number; title: string; slug: string; difficulty: Difficulty; premium?: boolean }

export interface Category {
  name: string;
  blurb: string;
  /** Categories that should come first (the roadmap's arrows point from these). */
  after: string[];
  /** Centre of its cluster of tiles on the home map (a 1440 × 820 world, left to right by prerequisite depth). */
  tile: [number, number];
  /** The name under the cluster, when the full one is too long for the map. */
  short?: string;
  problems: CatalogProblem[];
}

const p = (id: number, title: string, slug: string, difficulty: Difficulty, premium = false): CatalogProblem => ({ id, title, slug, difficulty, premium });

export const CATEGORIES: Category[] = [
  {
    name: 'Foundations',
    blurb: 'Recursion and sorting: the two ideas almost every pattern below reuses.',
    after: [],
    tile: [100, 340],
    problems: [],
  },
  {
    name: 'Arrays & Hashing',
    blurb: 'Hash maps and sets turn "have I seen this?" into an O(1) question.',
    after: ['Foundations'],
    tile: [255, 340],
    problems: [
      p(217, 'Contains Duplicate', 'contains-duplicate', 'Easy'),
      p(242, 'Valid Anagram', 'valid-anagram', 'Easy'),
      p(1, 'Two Sum', 'two-sum', 'Easy'),
      p(49, 'Group Anagrams', 'group-anagrams', 'Medium'),
      p(347, 'Top K Frequent Elements', 'top-k-frequent-elements', 'Medium'),
      p(271, 'Encode and Decode Strings', 'encode-and-decode-strings', 'Medium', true),
      p(238, 'Product of Array Except Self', 'product-of-array-except-self', 'Medium'),
      p(36, 'Valid Sudoku', 'valid-sudoku', 'Medium'),
      p(128, 'Longest Consecutive Sequence', 'longest-consecutive-sequence', 'Medium'),
    ],
  },
  {
    name: 'Two Pointers',
    blurb: 'Two indexes moving toward each other (or together) replace a nested loop.',
    after: ['Arrays & Hashing'],
    tile: [410, 250],
    problems: [
      p(125, 'Valid Palindrome', 'valid-palindrome', 'Easy'),
      p(167, 'Two Sum II - Input Array Is Sorted', 'two-sum-ii-input-array-is-sorted', 'Medium'),
      p(15, '3Sum', '3sum', 'Medium'),
      p(11, 'Container With Most Water', 'container-with-most-water', 'Medium'),
      p(42, 'Trapping Rain Water', 'trapping-rain-water', 'Hard'),
    ],
  },
  {
    name: 'Stack',
    blurb: 'Last in, first out: matching brackets, and monotonic stacks for "next greater".',
    after: ['Arrays & Hashing'],
    tile: [410, 460],
    problems: [
      p(20, 'Valid Parentheses', 'valid-parentheses', 'Easy'),
      p(155, 'Min Stack', 'min-stack', 'Medium'),
      p(150, 'Evaluate Reverse Polish Notation', 'evaluate-reverse-polish-notation', 'Medium'),
      p(22, 'Generate Parentheses', 'generate-parentheses', 'Medium'),
      p(739, 'Daily Temperatures', 'daily-temperatures', 'Medium'),
      p(853, 'Car Fleet', 'car-fleet', 'Medium'),
      p(84, 'Largest Rectangle in Histogram', 'largest-rectangle-in-histogram', 'Hard'),
    ],
  },
  {
    name: 'Binary Search',
    blurb: 'Halve the search space each step: on sorted arrays, and on the answer itself.',
    after: ['Two Pointers'],
    tile: [565, 130],
    problems: [
      p(704, 'Binary Search', 'binary-search', 'Easy'),
      p(74, 'Search a 2D Matrix', 'search-a-2d-matrix', 'Medium'),
      p(875, 'Koko Eating Bananas', 'koko-eating-bananas', 'Medium'),
      p(153, 'Find Minimum in Rotated Sorted Array', 'find-minimum-in-rotated-sorted-array', 'Medium'),
      p(33, 'Search in Rotated Sorted Array', 'search-in-rotated-sorted-array', 'Medium'),
      p(981, 'Time Based Key-Value Store', 'time-based-key-value-store', 'Medium'),
      p(4, 'Median of Two Sorted Arrays', 'median-of-two-sorted-arrays', 'Hard'),
    ],
  },
  {
    name: 'Sliding Window',
    blurb: 'Grow the right end, shrink the left end: every subarray question in one pass.',
    after: ['Two Pointers'],
    tile: [565, 580],
    problems: [
      p(121, 'Best Time to Buy and Sell Stock', 'best-time-to-buy-and-sell-stock', 'Easy'),
      p(3, 'Longest Substring Without Repeating Characters', 'longest-substring-without-repeating-characters', 'Medium'),
      p(424, 'Longest Repeating Character Replacement', 'longest-repeating-character-replacement', 'Medium'),
      p(567, 'Permutation in String', 'permutation-in-string', 'Medium'),
      p(76, 'Minimum Window Substring', 'minimum-window-substring', 'Hard'),
      p(239, 'Sliding Window Maximum', 'sliding-window-maximum', 'Hard'),
    ],
  },
  {
    name: 'Linked List',
    blurb: 'Pointer surgery: dummy heads, reversal, fast and slow pointers.',
    after: ['Two Pointers'],
    tile: [565, 360],
    problems: [
      p(206, 'Reverse Linked List', 'reverse-linked-list', 'Easy'),
      p(21, 'Merge Two Sorted Lists', 'merge-two-sorted-lists', 'Easy'),
      p(141, 'Linked List Cycle', 'linked-list-cycle', 'Easy'),
      p(143, 'Reorder List', 'reorder-list', 'Medium'),
      p(19, 'Remove Nth Node From End of List', 'remove-nth-node-from-end-of-list', 'Medium'),
      p(138, 'Copy List with Random Pointer', 'copy-list-with-random-pointer', 'Medium'),
      p(2, 'Add Two Numbers', 'add-two-numbers', 'Medium'),
      p(287, 'Find the Duplicate Number', 'find-the-duplicate-number', 'Medium'),
      p(146, 'LRU Cache', 'lru-cache', 'Medium'),
      p(23, 'Merge k Sorted Lists', 'merge-k-sorted-lists', 'Hard'),
      p(25, 'Reverse Nodes in k-Group', 'reverse-nodes-in-k-group', 'Hard'),
    ],
  },
  {
    name: 'Trees',
    blurb: 'Recursion on structure: each call solves a subtree and returns an answer upward.',
    after: ['Binary Search', 'Linked List'],
    tile: [720, 260],
    problems: [
      p(226, 'Invert Binary Tree', 'invert-binary-tree', 'Easy'),
      p(104, 'Maximum Depth of Binary Tree', 'maximum-depth-of-binary-tree', 'Easy'),
      p(543, 'Diameter of Binary Tree', 'diameter-of-binary-tree', 'Easy'),
      p(110, 'Balanced Binary Tree', 'balanced-binary-tree', 'Easy'),
      p(100, 'Same Tree', 'same-tree', 'Easy'),
      p(572, 'Subtree of Another Tree', 'subtree-of-another-tree', 'Easy'),
      p(235, 'Lowest Common Ancestor of a Binary Search Tree', 'lowest-common-ancestor-of-a-binary-search-tree', 'Medium'),
      p(102, 'Binary Tree Level Order Traversal', 'binary-tree-level-order-traversal', 'Medium'),
      p(199, 'Binary Tree Right Side View', 'binary-tree-right-side-view', 'Medium'),
      p(1448, 'Count Good Nodes in Binary Tree', 'count-good-nodes-in-binary-tree', 'Medium'),
      p(98, 'Validate Binary Search Tree', 'validate-binary-search-tree', 'Medium'),
      p(230, 'Kth Smallest Element in a BST', 'kth-smallest-element-in-a-bst', 'Medium'),
      p(105, 'Construct Binary Tree from Preorder and Inorder Traversal', 'construct-binary-tree-from-preorder-and-inorder-traversal', 'Medium'),
      p(124, 'Binary Tree Maximum Path Sum', 'binary-tree-maximum-path-sum', 'Hard'),
      p(297, 'Serialize and Deserialize Binary Tree', 'serialize-and-deserialize-binary-tree', 'Hard'),
    ],
  },
  {
    name: 'Tries',
    blurb: 'A tree keyed by characters: prefix questions in O(word length).',
    after: ['Trees'],
    tile: [875, 80],
    problems: [
      p(208, 'Implement Trie (Prefix Tree)', 'implement-trie-prefix-tree', 'Medium'),
      p(211, 'Design Add and Search Words Data Structure', 'design-add-and-search-words-data-structure', 'Medium'),
      p(212, 'Word Search II', 'word-search-ii', 'Hard'),
    ],
  },
  {
    name: 'Heap / Priority Queue',
    blurb: 'Always know the smallest (or largest) item, in O(log n) per update.',
    after: ['Trees'],
    tile: [875, 260],
    short: 'Heap',
    problems: [
      p(703, 'Kth Largest Element in a Stream', 'kth-largest-element-in-a-stream', 'Easy'),
      p(1046, 'Last Stone Weight', 'last-stone-weight', 'Easy'),
      p(973, 'K Closest Points to Origin', 'k-closest-points-to-origin', 'Medium'),
      p(215, 'Kth Largest Element in an Array', 'kth-largest-element-in-an-array', 'Medium'),
      p(621, 'Task Scheduler', 'task-scheduler', 'Medium'),
      p(355, 'Design Twitter', 'design-twitter', 'Medium'),
      p(295, 'Find Median from Data Stream', 'find-median-from-data-stream', 'Hard'),
    ],
  },
  {
    name: 'Backtracking',
    blurb: 'Choose, explore, un-choose: walk the tree of every possible decision.',
    after: ['Trees'],
    tile: [875, 460],
    problems: [
      p(78, 'Subsets', 'subsets', 'Medium'),
      p(39, 'Combination Sum', 'combination-sum', 'Medium'),
      p(40, 'Combination Sum II', 'combination-sum-ii', 'Medium'),
      p(46, 'Permutations', 'permutations', 'Medium'),
      p(90, 'Subsets II', 'subsets-ii', 'Medium'),
      p(79, 'Word Search', 'word-search', 'Medium'),
      p(131, 'Palindrome Partitioning', 'palindrome-partitioning', 'Medium'),
      p(17, 'Letter Combinations of a Phone Number', 'letter-combinations-of-a-phone-number', 'Medium'),
      p(51, 'N-Queens', 'n-queens', 'Hard'),
    ],
  },
  {
    name: 'Intervals',
    blurb: 'Sort by start, then sweep: merging, inserting and counting overlaps.',
    after: ['Heap / Priority Queue'],
    tile: [1030, 70],
    problems: [
      p(57, 'Insert Interval', 'insert-interval', 'Medium'),
      p(56, 'Merge Intervals', 'merge-intervals', 'Medium'),
      p(435, 'Non-overlapping Intervals', 'non-overlapping-intervals', 'Medium'),
      p(252, 'Meeting Rooms', 'meeting-rooms', 'Easy', true),
      p(253, 'Meeting Rooms II', 'meeting-rooms-ii', 'Medium', true),
      p(1851, 'Minimum Interval to Include Each Query', 'minimum-interval-to-include-each-query', 'Hard'),
    ],
  },
  {
    name: 'Greedy',
    blurb: 'Take the locally best step, and prove it never hurts.',
    after: ['Heap / Priority Queue'],
    tile: [1030, 240],
    problems: [
      p(53, 'Maximum Subarray', 'maximum-subarray', 'Medium'),
      p(55, 'Jump Game', 'jump-game', 'Medium'),
      p(45, 'Jump Game II', 'jump-game-ii', 'Medium'),
      p(134, 'Gas Station', 'gas-station', 'Medium'),
      p(846, 'Hand of Straights', 'hand-of-straights', 'Medium'),
      p(1899, 'Merge Triplets to Form Target Triplet', 'merge-triplets-to-form-target-triplet', 'Medium'),
      p(763, 'Partition Labels', 'partition-labels', 'Medium'),
      p(678, 'Valid Parenthesis String', 'valid-parenthesis-string', 'Medium'),
    ],
  },
  {
    name: 'Graphs',
    blurb: 'BFS and DFS over grids and adjacency lists; topological order; union-find.',
    after: ['Backtracking'],
    tile: [1030, 430],
    problems: [
      p(200, 'Number of Islands', 'number-of-islands', 'Medium'),
      p(695, 'Max Area of Island', 'max-area-of-island', 'Medium'),
      p(133, 'Clone Graph', 'clone-graph', 'Medium'),
      p(286, 'Walls and Gates', 'walls-and-gates', 'Medium', true),
      p(994, 'Rotting Oranges', 'rotting-oranges', 'Medium'),
      p(417, 'Pacific Atlantic Water Flow', 'pacific-atlantic-water-flow', 'Medium'),
      p(130, 'Surrounded Regions', 'surrounded-regions', 'Medium'),
      p(207, 'Course Schedule', 'course-schedule', 'Medium'),
      p(210, 'Course Schedule II', 'course-schedule-ii', 'Medium'),
      p(684, 'Redundant Connection', 'redundant-connection', 'Medium'),
      p(323, 'Number of Connected Components in an Undirected Graph', 'number-of-connected-components-in-an-undirected-graph', 'Medium', true),
      p(261, 'Graph Valid Tree', 'graph-valid-tree', 'Medium', true),
      p(127, 'Word Ladder', 'word-ladder', 'Hard'),
    ],
  },
  {
    name: '1-D Dynamic Programming',
    blurb: 'Answers built from smaller answers, stored so nothing is solved twice.',
    after: ['Backtracking'],
    tile: [1030, 620],
    short: '1-D DP',
    problems: [
      p(70, 'Climbing Stairs', 'climbing-stairs', 'Easy'),
      p(746, 'Min Cost Climbing Stairs', 'min-cost-climbing-stairs', 'Easy'),
      p(198, 'House Robber', 'house-robber', 'Medium'),
      p(213, 'House Robber II', 'house-robber-ii', 'Medium'),
      p(5, 'Longest Palindromic Substring', 'longest-palindromic-substring', 'Medium'),
      p(647, 'Palindromic Substrings', 'palindromic-substrings', 'Medium'),
      p(91, 'Decode Ways', 'decode-ways', 'Medium'),
      p(322, 'Coin Change', 'coin-change', 'Medium'),
      p(152, 'Maximum Product Subarray', 'maximum-product-subarray', 'Medium'),
      p(139, 'Word Break', 'word-break', 'Medium'),
      p(300, 'Longest Increasing Subsequence', 'longest-increasing-subsequence', 'Medium'),
      p(416, 'Partition Equal Subset Sum', 'partition-equal-subset-sum', 'Medium'),
    ],
  },
  {
    name: 'Advanced Graphs',
    blurb: 'Weighted shortest paths (Dijkstra), minimum spanning trees, harder orderings.',
    after: ['Heap / Priority Queue', 'Graphs'],
    tile: [1185, 340],
    short: 'Adv. Graphs',
    problems: [
      p(743, 'Network Delay Time', 'network-delay-time', 'Medium'),
      p(332, 'Reconstruct Itinerary', 'reconstruct-itinerary', 'Hard'),
      p(1584, 'Min Cost to Connect All Points', 'min-cost-to-connect-all-points', 'Medium'),
      p(778, 'Swim in Rising Water', 'swim-in-rising-water', 'Hard'),
      p(269, 'Alien Dictionary', 'alien-dictionary', 'Hard', true),
      p(787, 'Cheapest Flights Within K Stops', 'cheapest-flights-within-k-stops', 'Medium'),
    ],
  },
  {
    name: '2-D Dynamic Programming',
    blurb: 'A table indexed by two things (two strings, a grid, an index and a budget).',
    after: ['Graphs', '1-D Dynamic Programming'],
    tile: [1185, 530],
    short: '2-D DP',
    problems: [
      p(62, 'Unique Paths', 'unique-paths', 'Medium'),
      p(1143, 'Longest Common Subsequence', 'longest-common-subsequence', 'Medium'),
      p(309, 'Best Time to Buy and Sell Stock with Cooldown', 'best-time-to-buy-and-sell-stock-with-cooldown', 'Medium'),
      p(518, 'Coin Change II', 'coin-change-ii', 'Medium'),
      p(494, 'Target Sum', 'target-sum', 'Medium'),
      p(97, 'Interleaving String', 'interleaving-string', 'Medium'),
      p(329, 'Longest Increasing Path in a Matrix', 'longest-increasing-path-in-a-matrix', 'Hard'),
      p(115, 'Distinct Subsequences', 'distinct-subsequences', 'Hard'),
      p(72, 'Edit Distance', 'edit-distance', 'Medium'),
      p(312, 'Burst Balloons', 'burst-balloons', 'Hard'),
      p(10, 'Regular Expression Matching', 'regular-expression-matching', 'Hard'),
    ],
  },
  {
    name: 'Bit Manipulation',
    blurb: 'Integers as rows of bits: XOR tricks, masks and shifts.',
    after: ['1-D Dynamic Programming'],
    tile: [1185, 720],
    short: 'Bits',
    problems: [
      p(136, 'Single Number', 'single-number', 'Easy'),
      p(191, 'Number of 1 Bits', 'number-of-1-bits', 'Easy'),
      p(338, 'Counting Bits', 'counting-bits', 'Easy'),
      p(190, 'Reverse Bits', 'reverse-bits', 'Easy'),
      p(268, 'Missing Number', 'missing-number', 'Easy'),
      p(371, 'Sum of Two Integers', 'sum-of-two-integers', 'Medium'),
      p(7, 'Reverse Integer', 'reverse-integer', 'Medium'),
    ],
  },
  {
    name: 'Math & Geometry',
    blurb: 'Matrix walks, fast exponentiation and digit arithmetic.',
    after: ['Graphs', 'Bit Manipulation'],
    tile: [1340, 580],
    short: 'Math',
    problems: [
      p(48, 'Rotate Image', 'rotate-image', 'Medium'),
      p(54, 'Spiral Matrix', 'spiral-matrix', 'Medium'),
      p(73, 'Set Matrix Zeroes', 'set-matrix-zeroes', 'Medium'),
      p(202, 'Happy Number', 'happy-number', 'Easy'),
      p(66, 'Plus One', 'plus-one', 'Easy'),
      p(50, 'Pow(x, n)', 'powx-n', 'Medium'),
      p(43, 'Multiply Strings', 'multiply-strings', 'Medium'),
      p(2013, 'Detect Squares', 'detect-squares', 'Medium'),
    ],
  },
];

export const categoryByName = new Map(CATEGORIES.map((c) => [c.name, c]));

/** Which roadmap category a LeetCode problem belongs to, if it is in the NeetCode 150. */
export function catalogEntry(id: number): { category: Category; problem: CatalogProblem } | null {
  for (const category of CATEGORIES) {
    const problem = category.problems.find((x) => x.id === id);
    if (problem) return { category, problem };
  }
  return null;
}
