// The shape of problems/<folder>/problem.ts and algorithms/<folder>/problem.ts.
// See AGENTS.md for how to add one.

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

/**
 * How an input's text is turned into a Python value before the driver runs.
 *  tree         LeetCode level-order list '[3,9,20,null,null,15,7]' -> TreeNode root
 *  treeNode     a value '5' -> the node with that value inside the input named by `tree`
 *  linkedList   '[1,2,3]' -> ListNode head (`cycle: 'pos'` links the tail to node #pos)
 *  linkedLists  '[[1,4,5],[1,3,4]]' -> list of ListNode heads (Merge k Sorted Lists)
 *  graph        adjacency list '[[2,4],[1,3],[2,4],[1,3]]' (1-indexed) -> Node 1 (Clone Graph)
 *  randomList   '[[7,null],[13,0]]' -> Node head with .random (Copy List with Random Pointer)
 *  value        any JSON / Python literal (list, int, str, bool, null) as-is
 */
export type InputKind = 'tree' | 'treeNode' | 'linkedList' | 'linkedLists' | 'graph' | 'randomList' | 'value';

export interface InputSpec {
  name: string; // Python variable name the driver uses
  kind: InputKind;
  tree?: string; // kind 'treeNode': which tree input the node lives in
  cycle?: string; // kind 'linkedList': the input holding `pos` (-1 = no cycle)
}

/** How `result` is shown and compared. Same names as InputKind. */
export type OutputKind = 'tree' | 'treeNode' | 'linkedList' | 'linkedLists' | 'graph' | 'randomList' | 'value';

export interface Example {
  label?: string;
  args: Record<string, string>; // input name -> literal text
  expected?: string; // JSON text, compared after normalising
}

/** Shown in the narration when the current line contains `match` (or equals it, trimmed, if `exact`). */
export interface LineNote { match: string; text: string; exact?: boolean }

export interface Explanation {
  summary: string; // what the problem asks
  steps: string[]; // the idea as numbered steps; `code`, **bold** and *italic* are rendered
  example?: string; // a small hand-traced example
  time: string;
  space: string;
  watch?: string[]; // what to look at in the animation
}

/** A lesson's short facts: the task its code solves, and its cost with the counting shown. */
export interface LessonExplain {
  summary: string;
  time: string;
  space: string;
}

/**
 * The text of a lesson page. Write it like a teacher at a whiteboard: define every word the first
 * time, give each step its reason, show the arithmetic, trace a real input by hand. Keep it short.
 * `code`, **bold** and *italic* are rendered everywhere.
 */
export interface LessonText {
  /** The problem this solves, and what the obvious way costs (with numbers). 2-4 sentences. */
  why: string;
  /** The intuition in plain words, before any code: the one observation the method rests on. */
  idea?: string;
  /** Words used below, each defined once in plain terms. */
  terms?: [term: string, meaning: string][];
  /** The method: one item per step, a short title and what to do and why it is right. */
  steps: { title: string; text: string }[];
  /** A hand trace of examples[0]: one row per moment worth seeing. */
  trace: { caption: string; head: string[]; rows: string[][]; note?: string };
  /** The general shape to adapt in an interview, as Python (`...` marks the problem-specific parts). */
  template?: { code: string; note?: string };
  /** Common variants of the pattern: a name and what changes. */
  variants?: [name: string, change: string][];
  /** Clues in a problem statement that point to this technique. */
  spot: string[];
  /** Mistakes that cost time in an interview. */
  pitfalls: string[];
  /** Inputs that break careless code, each with what the code must do. */
  edgeCases?: string[];
  /** What interviewers ask next, each with a short answer. */
  followUps?: [question: string, answer: string][];
  /** The one sentence to remember. */
  takeaway: string;
}

/** How a container is drawn. Inferred from usage when not given (see AGENTS.md). */
export type PanelKind = 'list' | 'stack' | 'queue' | 'heap' | 'intervals' | 'grid' | 'rows' | 'map' | 'set' | 'bits';

/** Overrides for one panel, keyed by variable name (or `self.x` for an attribute). */
export interface PanelView {
  label?: string;
  hidden?: boolean;
  /** Show this dotted path instead of a variable with the panel's name, e.g. 'obj.stack'. */
  expr?: string;
  as?: PanelKind;
  /** Extra index markers. expr: integer literal or dotted path ('i', 'self.i'). Inferred ones are kept. */
  pointers?: { label: string; expr: string }[];
  /** Turn off pointers inferred from `nums[i]`-style subscripts. */
  noAutoPointers?: boolean;
  /** Shade the cells between two pointers. Inferred for l/r, lo/hi, left/right, start/end. */
  window?: [string, string] | false;
}

/** Mark a node as visited when a line runs (for iterative traversals that have no per-node frames). */
export interface NodeMark {
  at: string; // a 'line' step whose source line contains this text...
  node: string; // ...marks the node this dotted path points to
  badge?: string; // 'order' -> 1, 2, 3... ; otherwise a dotted path whose value is shown
}

/** A graph drawn from plain containers. Inferred for dicts like {0: [1, 2], 1: [2]}; configure the rest. */
export interface GraphSpec {
  adj?: string; // adjacency: dict or list of lists (neighbors, or [neighbor, weight] pairs)
  edges?: string; // edge list [[u, v], ...] or [[u, v, w], ...]
  parent?: string; // union-find parent array: drawn as a forest
  directed?: boolean;
  nodes?: string; // int variable n: nodes 0..n-1 always drawn
  label?: string;
}

export interface ViewConfig {
  /** Draw empty child slots so calls on None have a place to light up. Default true. */
  showNulls?: boolean;
  /** Show each call's return value next to its node. Default true (skipped for functions that only return None). */
  badges?: boolean;
  /** funcName -> params that identify which node(s) a call is about. Default: inferred. */
  subjects?: Record<string, string[]>;
  /** funcName -> template shown under the current call's node, e.g. '({left}, {right})'. */
  subjectLabel?: Record<string, string>;
  /** Panels by variable name. Every container variable gets one unless hidden. */
  arrays?: Record<string, PanelView>;
  /** Variable names never drawn on the canvas (still listed in the variables panel). */
  hide?: string[];
  marks?: NodeMark[];
  /** Recursion tree of the recursive function's calls. Default: shown when it adds information. */
  recursion?: boolean;
  /** funcName -> label template for its recursion-tree nodes, e.g. '{path}' (default: the argument values). */
  callLabel?: Record<string, string>;
  /** Linked lists: 'fixed' keeps every node where it first appeared (reversal reads well), 'chain' re-lays the chain each step (LRU). */
  linked?: 'fixed' | 'chain';
  graph?: GraphSpec | GraphSpec[] | false;
}

export interface Interview {
  clarify: string[]; // questions worth asking before coding
  edgeCases: string[];
  bruteForce: string; // the obvious solution and its cost
  optimize: string; // the bottleneck, and the insight that removes it
  followUps?: string[];
}

/** Machine-readable complexity, for the quiz and the growth chart. Use O(...) strings: 'O(n)', 'O(h)', 'O(n log n)'. */
export interface Complexity { time: string; space: string }

export type Generator = (n: number, rand: () => number) => Record<string, string>;

/** Inputs of growing size for the measured complexity chart. Use the helpers in src/core/gen.ts. */
export interface ScaleConfig {
  sizes?: number[];
  inputs: Record<string, Generator>; // variant name ('random', 'balanced', 'skewed') -> args for size n
  note?: string;
}

interface BaseConfig {
  title: string;
  category: string; // a category name from src/core/catalog.ts
  /** Python statements run (untraced) in the solution's namespace. Must assign `result`. */
  driver: string;
  inputs: InputSpec[];
  output: OutputKind;
  examples: Example[];
  notes?: LineNote[];
  view?: ViewConfig;
  patterns?: string[]; // 'DFS', 'Two pointers', ...
  hints?: string[]; // progressive: a nudge first, near-solution last
  interview?: Interview;
  complexity?: Complexity;
  scale?: ScaleConfig;
  /** Python run before the solution, for helper classes LeetCode defines (e.g. Interval). */
  prelude?: string;
}

/** A LeetCode problem with its reference solution (most are adapted from NeetCode's, MIT). */
export interface ProblemConfig extends BaseConfig {
  kind?: 'problem';
  explain: Explanation;
  id: number; // LeetCode number
  slug: string; // leetcode.com/problems/<slug>/
  difficulty: Difficulty;
  /** Other LeetCode problems this exact solution also solves (236's solution also solves 235). */
  also?: number[];
}

/** A prerequisite algorithm lesson (algorithms/<slug>/): reference code, not a LeetCode problem. */
export interface AlgorithmConfig extends BaseConfig {
  kind: 'algorithm';
  slug: string;
  explain: LessonExplain;
  /** The lesson page. */
  lesson: LessonText;
  id?: undefined;
  difficulty?: undefined;
  also?: undefined;
  /** One line for the roadmap card. */
  blurb: string;
  /** Position among the category's lessons (lower first). */
  order?: number;
  /** LeetCode problems (NeetCode 150) that build on it. */
  usedBy?: number[];
}

export type LessonConfig = ProblemConfig | AlgorithmConfig;

/** A loaded problem or lesson: config + its folder name + solution source. */
export type Problem = LessonConfig & { key: string; code: string };

export const isAlgorithm = (p: LessonConfig): p is AlgorithmConfig => p.kind === 'algorithm';
