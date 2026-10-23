// What the solution's source says about each name (from tracer.py's static analysis):
// `nums[l]` makes `l` a pointer into `nums`, `grid[r][c]` makes (r, c) a cell of `grid`,
// `heappush(h, x)` makes `h` a heap, `x in seen` is a membership check, and so on.

import type { Access, StaticInfo } from './trace.ts';
import { baseName } from './values.ts';

export interface Facts {
  info: StaticInfo;
  /** target -> variables used as an index into it */
  pointers: Map<string, Set<string>>;
  /** grid target -> (row variable, column variable) pairs from `grid[r][c]` */
  cells: Map<string, { r: string; c: string }[]>;
  /** grid target -> variables used as a row index alone (`grid[r]`) / iterating its columns */
  rowVars: Map<string, Set<string>>;
  colVars: Map<string, Set<string>>;
  /** targets subscripted with two indexes somewhere */
  twoD: Set<string>;
  /** target -> variables used as keys (`seen[x]`, `x in seen`, `adj[node]`) */
  keyVars: Map<string, Set<string>>;
  /** target -> loop variables of `for v in target[...]` (graph neighbors) */
  loopVars: Map<string, Set<string>>;
  byLine: Map<number, Access[]>;
  methods: Map<string, Set<string>>;
  heaps: Set<string>;
  bits: Set<string>;
  recursive: Set<string>;
  params: Map<string, string[]>;
  /** pop(0) somewhere on this target: used as a queue */
  popFront: Set<string>;
  /** (r, c) name pairs used as tuple keys (`(r, c) in visit`, `dist[(r, c)]`): grid cells too. */
  coordPairs: { r: string; c: string }[];
}

const EMPTY: StaticInfo = { access: [], iters: [], loops: [], methods: {}, heaps: [], bits: [], recursive: [], defs: {} };

function add<K, V>(m: Map<K, Set<V>>, k: K, v: V) {
  let s = m.get(k);
  if (!s) m.set(k, (s = new Set()));
  s.add(v);
}

export function deriveFacts(info: StaticInfo | null | undefined): Facts {
  const s = info ?? EMPTY;
  const f: Facts = {
    info: s,
    pointers: new Map(),
    cells: new Map(),
    rowVars: new Map(),
    colVars: new Map(),
    twoD: new Set(),
    keyVars: new Map(),
    loopVars: new Map(),
    byLine: new Map(),
    methods: new Map(Object.entries(s.methods).map(([k, v]) => [k, new Set(v)])),
    heaps: new Set(s.heaps),
    bits: new Set(s.bits),
    recursive: new Set(s.recursive),
    params: new Map(Object.entries(s.defs)),
    popFront: new Set(),
    coordPairs: [],
  };
  for (const a of s.access) {
    const list = f.byLine.get(a.line) ?? [];
    list.push(a);
    f.byLine.set(a.line, list);
    if (a.slice) {
      for (const e of a.slice) {
        const b = baseName(e);
        if (b) add(f.pointers, a.target, b);
      }
      continue;
    }
    const keys = a.keys ?? [];
    if (keys.length === 1) {
      const b = baseName(keys[0]);
      if (b && a.mode !== 'in') add(f.pointers, a.target, b);
      if (b) add(f.rowVars, a.target, b);
      for (const k of keys) {
        if ('n' in k) add(f.keyVars, a.target, k.n);
        if ('tup' in k) for (const x of k.tup) if ('n' in x) add(f.keyVars, a.target, x.n);
        if ('tup' in k && k.tup.length === 2) {
          const r = baseName(k.tup[0]);
          const c = baseName(k.tup[1]);
          if (r && c && !f.coordPairs.some((p) => p.r === r && p.c === c)) f.coordPairs.push({ r, c });
        }
      }
      if (a.mode === 'del' && 'c' in keys[0] && keys[0].c === 0) f.popFront.add(a.target);
    } else if (keys.length >= 2) {
      f.twoD.add(a.target);
      const r = baseName(keys[0]);
      const c = baseName(keys[1]);
      if (r && c) {
        const list = f.cells.get(a.target) ?? [];
        if (!list.some((p) => p.r === r && p.c === c)) list.push({ r, c });
        f.cells.set(a.target, list);
      }
    }
  }
  for (const it of s.iters) {
    if (it.dim === 0) add(f.pointers, it.target, it.index);
    else add(f.colVars, it.target, it.index);
  }
  for (const l of s.loops) {
    if ('sub' in l.over && 'n' in l.over.sub) add(f.loopVars, l.over.sub.n, l.var);
  }
  return f;
}
