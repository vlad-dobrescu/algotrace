// Input generators for the complexity chart (problem.ts `scale`). Each returns the literal text of an
// input, exactly like an example's args. `rand` is a seeded generator (same chart every time).

export type Rand = () => number;

/** Small deterministic PRNG (mulberry32). */
export function seeded(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const int = (rand: Rand, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const json = (x: unknown) => JSON.stringify(x);

function shuffle<T>(xs: T[], rand: Rand): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface TNode { val: number; left: TNode | null; right: TNode | null }

/** Level-order list with nulls, trailing nulls trimmed (LeetCode's tree format). */
function serialize(root: TNode | null): string {
  const out: (number | null)[] = [];
  const q: (TNode | null)[] = [root];
  while (q.length) {
    const n = q.shift()!;
    if (!n) {
      out.push(null);
      continue;
    }
    out.push(n.val);
    q.push(n.left, n.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return json(out);
}

function insertBst(root: TNode | null, val: number): TNode {
  const node: TNode = { val, left: null, right: null };
  if (!root) return node;
  let cur = root;
  for (;;) {
    if (val < cur.val) {
      if (!cur.left) return (cur.left = node), root;
      cur = cur.left;
    } else {
      if (!cur.right) return (cur.right = node), root;
      cur = cur.right;
    }
  }
}

function randomTree(n: number, rand: Rand): TNode | null {
  if (n <= 0) return null;
  const root: TNode = { val: 1, left: null, right: null };
  const free: [TNode, 'left' | 'right'][] = [[root, 'left'], [root, 'right']];
  for (let v = 2; v <= n; v++) {
    const k = Math.floor(rand() * free.length);
    const [parent, side] = free[k];
    free.splice(k, 1);
    const node: TNode = { val: v, left: null, right: null };
    parent[side] = node;
    free.push([node, 'left'], [node, 'right']);
  }
  return root;
}

function balanced(lo: number, hi: number): TNode | null {
  if (lo > hi) return null;
  const mid = (lo + hi) >> 1;
  return { val: mid, left: balanced(lo, mid - 1), right: balanced(mid + 1, hi) };
}

export const gen = {
  /** n random integers in [lo, hi]. */
  ints: (n: number, rand: Rand, lo = -50, hi = 50) => json(Array.from({ length: n }, () => int(rand, lo, hi))),
  /** n sorted integers; distinct ones step by 1..3. */
  sorted: (n: number, rand: Rand, distinct = true) => {
    let x = int(rand, -20, 0);
    return json(Array.from({ length: n }, () => (x += distinct ? int(rand, 1, 3) : int(rand, 0, 2))));
  },
  /** A permutation of 1..n. */
  permutation: (n: number, rand: Rand) => json(shuffle(Array.from({ length: n }, (_, i) => i + 1), rand)),
  /** n characters from the alphabet, as a JSON string. */
  string: (n: number, rand: Rand, alphabet = 'abcde') => json(Array.from({ length: n }, () => alphabet[int(rand, 0, alphabet.length - 1)]).join('')),
  /** n words of the given length. */
  words: (n: number, rand: Rand, len = 4, alphabet = 'abcd') =>
    json(Array.from({ length: n }, () => Array.from({ length: len }, () => alphabet[int(rand, 0, alphabet.length - 1)]).join(''))),
  tree: {
    /** Complete tree with values 1..n in level order: height log n. */
    complete: (n: number) => json(Array.from({ length: n }, (_, i) => i + 1)),
    /** A path going left: height n (the worst case for recursion depth). */
    skewed: (n: number) => {
      const out: (number | null)[] = n > 0 ? [1] : [];
      for (let v = 2; v <= n; v++) out.push(v, null);
      if (n > 1) out.pop();
      return json(out);
    },
    /** Random shape: each new node hangs off a random free child slot. */
    random: (n: number, rand: Rand) => serialize(randomTree(n, rand)),
    /**
     * Pre-order and in-order lists of one tree with distinct values 1..n, as two inputs (Construct
     * Binary Tree from Preorder and Inorder). Shape: 'balanced', 'skewed' (a left path) or 'random'.
     */
    orders: (n: number, shape: 'balanced' | 'skewed' | 'random', rand?: Rand) => {
      let root: TNode | null = null;
      if (shape === 'balanced') root = balanced(1, n);
      else if (shape === 'random') root = randomTree(n, rand ?? seeded(n));
      else for (let v = n; v >= 1; v--) root = { val: v, left: root, right: null };
      const pre: number[] = [];
      const ino: number[] = [];
      const walk = (t: TNode | null) => {
        if (!t) return;
        pre.push(t.val);
        walk(t.left);
        ino.push(t.val);
        walk(t.right);
      };
      walk(root);
      return { preorder: json(pre), inorder: json(ino) };
    },
    /** BST from inserting a random permutation of 1..n (expected height O(log n)). */
    bst: (n: number, rand: Rand) => {
      let root: TNode | null = null;
      for (const v of shuffle(Array.from({ length: n }, (_, i) => i + 1), rand)) root = insertBst(root, v);
      return serialize(root);
    },
    /** Perfectly balanced BST of 1..n. */
    balancedBst: (n: number) => serialize(balanced(1, n)),
    /** BST that is a single path: 1, 2, 3, ... inserted in order (goes right), or n..1 (goes left). */
    skewedBst: (n: number, side: 'right' | 'left' = 'right') => {
      let root: TNode | null = null;
      for (let i = 1; i <= n; i++) root = insertBst(root, side === 'right' ? i : n + 1 - i);
      return serialize(root);
    },
  },
  /** rows x cols grid of `a` (probability p) and `b` cells, as JSON strings. */
  grid: (rows: number, cols: number, rand: Rand, p = 0.5, a: string | number = '1', b: string | number = '0') =>
    json(Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rand() < p ? a : b)))),
  /** n intervals [start, end] with small lengths. */
  intervals: (n: number, rand: Rand, span = 4 * n) =>
    json(
      Array.from({ length: n }, () => {
        const s = int(rand, 0, span);
        return [s, s + int(rand, 1, 6)];
      }),
    ),
  /** m random edges on nodes 0..n-1 (no self loops). */
  edges: (n: number, m: number, rand: Rand) => {
    const out: [number, number][] = [];
    for (let k = 0; k < m && n > 1; k++) {
      const u = int(rand, 0, n - 1);
      let v = int(rand, 0, n - 2);
      if (v >= u) v++;
      out.push([u, v]);
    }
    return json(out);
  },
  /** Edges of a random DAG on 0..n-1 (u < v), about `per` edges per node. */
  dag: (n: number, rand: Rand, per = 1.5) => {
    const out: [number, number][] = [];
    for (let v = 1; v < n; v++) {
      const k = Math.max(1, Math.round(per * rand() * 2));
      for (let j = 0; j < k; j++) out.push([int(rand, 0, v - 1), v]);
    }
    return json(out);
  },
  json,
  int,
};
