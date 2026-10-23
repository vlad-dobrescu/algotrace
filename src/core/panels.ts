// Container panels: arrays and strings (with pointers and windows), stacks, queues, heaps,
// intervals, grids (lists of lists), hash maps, sets, and integers in binary.
//
// discoverPanels() looks at every step once and decides, per name, what to draw and how much room
// to reserve (so the canvas never jumps). buildPanels() turns them into plain data for one step.

import type { Cursor } from './cursors.ts';
import type { Facts } from './facts.ts';
import type { PanelKind, PanelView, ViewConfig } from './problem.ts';
import type { Frame, HeapObject, Step, Value } from './trace.ts';
import {
  asNumber,
  evalExpr,
  formatValue,
  getObj,
  isCallable,
  isNodeObj,
  isRef,
  nodeValText,
  plainKey,
  refOf,
  resolvePath,
  toPlain,
  type Heap,
  type Plain,
} from './values.ts';

export type PanelType = PanelKind | 'string';

export interface PanelInfo {
  name: string; // variable name, or 'self.x' for an attribute
  label: string;
  type: PanelType;
  cfg: PanelView;
  first: number;
  size: { len: number; rows: number; cols: number; maxText: number; keyText: number; bits: number };
  pointers: string[];
  windows: [string, string][];
  cellPointers: { r: string; c: string }[];
  rowPointers: string[];
  colPointers: string[];
  /** Holds (r, c) pairs: drawn as an overlay on grids. */
  coords: boolean;
  /** Grid cell values -> color index, when a grid has a few distinct values ('1'/'0', 'X'/'O'). */
  categories: Map<string, number> | null;
  /** Hidden because another view draws it (an adjacency dict becomes a graph). */
  drawnElsewhere: boolean;
  /** Local names bound to the same object (`heap = self.heap`): their accesses count for this panel. */
  aliases: string[];
}

export type CellMark = 'read' | 'write' | 'check' | 'del';

export interface CellScene {
  key: string;
  text: string;
  index: number;
  node?: number;
  mark?: CellMark;
  changed?: boolean;
  fresh?: boolean;
  inWindow?: boolean;
}

interface PanelSceneBase {
  key: string;
  name: string;
  label: string;
  present: boolean;
  typeName: string;
  len: number;
  scope: string | null;
  /** The heap object drawn, so other places (the call stack) can tell they show the same one. */
  ref: number | null;
}

export interface SeqPanelScene extends PanelSceneBase {
  type: 'list' | 'stack' | 'queue' | 'heap' | 'string';
  cells: CellScene[];
  pointers: { label: string; index: number }[];
  window: { from: number; to: number; label: string } | null;
  more: boolean;
  minCells: number;
  cellW: number;
}

export interface RowsPanelScene extends PanelSceneBase {
  type: 'rows';
  rows: { key: string; index: number; cells: CellScene[]; text?: string; marks: string[]; mark?: CellMark }[];
  ghostRow: string[]; // pointer labels past the last row ("new row")
  minRows: number;
  minCells: number;
  cellW: number;
}

export interface IntervalsPanelScene extends PanelSceneBase {
  type: 'intervals';
  items: { key: string; index: number; a: number; b: number; text: string; mark?: CellMark; changed?: boolean; fresh?: boolean }[];
  pointers: { label: string; index: number }[];
  axis: { min: number; max: number };
  minRows: number;
}

export interface GridCellScene { text: string; cat: number; mark?: CellMark; changed?: boolean; overlays: number[]; sub?: string }
export interface OverlayScene { name: string; label: string; style: 'tint' | 'ring'; color: number; count: number }

export interface GridPanelScene extends PanelSceneBase {
  type: 'grid';
  rows: GridCellScene[][];
  pointers: { label: string; r: number; c: number }[];
  rowMarks: { label: string; r: number }[];
  colMarks: { label: string; c: number }[];
  overlays: OverlayScene[];
  minRows: number;
  minCols: number;
  cellW: number;
}

export interface MapPanelScene extends PanelSceneBase {
  type: 'map';
  entries: { key: string; k: string; v: string; node?: number; mark?: CellMark; changed?: boolean; fresh?: boolean }[];
  ghost: { k: string; mark: CellMark } | null;
  minEntries: number;
  keyW: number;
  valW: number;
}

export interface SetPanelScene extends PanelSceneBase {
  type: 'set';
  items: { key: string; text: string; node?: number; mark?: CellMark; fresh?: boolean }[];
  ghost: { text: string; mark: CellMark } | null;
  minItems: number;
  itemW: number;
}

export interface BitsPanelScene extends PanelSceneBase {
  type: 'bits';
  value: string;
  bits: { i: number; b: 0 | 1; changed: boolean }[];
}

export type PanelScene =
  | SeqPanelScene
  | RowsPanelScene
  | IntervalsPanelScene
  | GridPanelScene
  | MapPanelScene
  | SetPanelScene
  | BitsPanelScene;

// ---------------------------------------------------------------------------------------------
// discovery
// ---------------------------------------------------------------------------------------------

const GRID_NAMES = /^(grid|board|matrix|mat|dp|memo|image|img|table|maze|rooms|heights|land|cache|res_grid)$/i;
const INTERVAL_NAMES = /interval|meeting|merged|ranges?$|bookings?|schedule/i;
const STACK_NAMES = /st(ac)?k|^st$/i;
const HEAP_NAMES = /heap|^pq$|^h$|minh|maxh/i;
const QUEUE_NAMES = /^q$|queue|^dq$|deque/i;
/** Index-like names that become pointers once the array has at least one subscript pointer. */
const POINTER_NAMES = ['l', 'r', 'lo', 'hi', 'low', 'high', 'left', 'right', 'start', 'end', 'mid'];
const WINDOW_PAIRS: [string, string][] = [
  ['l', 'r'],
  ['lo', 'hi'],
  ['low', 'high'],
  ['left', 'right'],
  ['start', 'end'],
  ['L', 'R'],
];

const isScalar = (v: Value) => v === null || typeof v !== 'object' || 'float' in v || 'int' in v;
const textOf = (v: Value | undefined, heap: Heap) => formatValue(v, heap, { nodeAsVal: true, maxItems: 4 });
/** Grid cells show strings bare ('1' -> 1, '#' -> #): quotes on every cell are noise. */
const cellText = (v: Value | undefined, heap: Heap) => (typeof v === 'string' ? v || '·' : textOf(v, heap));

interface Stat {
  first: number;
  kinds: Set<string>;
  types: Set<string>;
  len: number;
  rows: number;
  cols: number;
  maxText: number;
  itemText: number; // whole item text (for a list of tuples drawn as one cell each)
  keyText: number;
  bits: number;
  nestedScalar: number; // samples that were a non-empty list of lists of scalars
  nestedOther: number;
  pairs: number; // non-empty samples where every item is a numeric pair
  notPairs: number;
  coords: number; // samples whose items are all (int, int)
  notCoords: number;
  cats: Set<string> | null;
  axisMin: number;
  axisMax: number;
  lastStep: number;
}

const newStat = (i: number): Stat => ({
  first: i,
  kinds: new Set(),
  types: new Set(),
  len: 0,
  rows: 0,
  cols: 0,
  maxText: 0,
  itemText: 0,
  keyText: 0,
  bits: 0,
  nestedScalar: 0,
  nestedOther: 0,
  pairs: 0,
  notPairs: 0,
  coords: 0,
  notCoords: 0,
  cats: new Set(),
  axisMin: Infinity,
  axisMax: -Infinity,
  lastStep: i,
});

const numPair = (o: HeapObject | undefined): [number, number] | null => {
  if (!o || (o.kind !== 'list' && o.kind !== 'tuple') || o.items.length !== 2) return null;
  const a = asNumber(o.items[0]);
  const b = asNumber(o.items[1]);
  return a !== null && b !== null && typeof o.items[0] !== 'boolean' ? [a, b] : null;
};

function sample(st: Stat, v: Value, heap: Heap, i: number) {
  st.lastStep = i;
  if (typeof v === 'string') {
    st.kinds.add('string');
    st.len = Math.max(st.len, v.length);
    st.maxText = Math.max(st.maxText, 1);
    return;
  }
  if (typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'object' && v !== null && 'int' in v)) {
    st.kinds.add('int');
    const n = typeof v === 'number' ? v : typeof v === 'boolean' ? Number(v) : Number(v.int);
    const bits = n < 0 ? 32 : Math.max(1, Math.ceil(Math.log2(n + 1)));
    st.bits = Math.max(st.bits, bits);
    return;
  }
  const obj = getObj(heap, v);
  if (!obj) return;
  st.kinds.add(obj.kind);
  st.types.add(obj.type);
  if (obj.kind === 'dict') {
    st.len = Math.max(st.len, obj.len);
    let coords = obj.entries.length > 0;
    for (const [k, x] of obj.entries) {
      st.keyText = Math.max(st.keyText, textOf(k, heap).length);
      st.maxText = Math.max(st.maxText, textOf(x, heap).length);
      const pair = numPair(getObj(heap, k));
      if (!(pair && Number.isInteger(pair[0]) && Number.isInteger(pair[1]))) coords = false;
    }
    if (obj.entries.length) {
      if (coords) st.coords++;
      else st.notCoords++;
    }
    return;
  }
  if (obj.kind !== 'list' && obj.kind !== 'tuple' && obj.kind !== 'set') return;
  st.len = Math.max(st.len, obj.len);
  let nested = obj.items.length > 0;
  let nestedScalar = obj.items.length > 0;
  let pairs = obj.items.length > 0;
  let coords = obj.items.length > 0;
  let rowsCols = 0;
  for (const x of obj.items) {
    const inner = getObj(heap, x);
    st.itemText = Math.max(st.itemText, textOf(x, heap).length);
    const pair = numPair(inner);
    if (!pair) pairs = false;
    else {
      st.axisMin = Math.min(st.axisMin, pair[0], pair[1]);
      st.axisMax = Math.max(st.axisMax, pair[0], pair[1]);
    }
    if (!(pair && Number.isInteger(pair[0]) && Number.isInteger(pair[1]))) coords = false;
    if (inner && (inner.kind === 'list' || inner.kind === 'tuple')) {
      rowsCols = Math.max(rowsCols, inner.items.length);
      for (const y of inner.items) {
        if (!isScalar(y)) nestedScalar = false;
        const t = cellText(y, heap);
        st.maxText = Math.max(st.maxText, t.length);
        if (st.cats && isScalar(y)) {
          st.cats.add(t);
          if (st.cats.size > 6) st.cats = null;
        }
      }
    } else {
      nested = false;
      nestedScalar = false;
      st.maxText = Math.max(st.maxText, textOf(x, heap).length);
    }
  }
  if (nested) {
    st.rows = Math.max(st.rows, obj.items.length);
    st.cols = Math.max(st.cols, rowsCols);
  }
  if (nestedScalar) st.nestedScalar++;
  else if (nested) st.nestedOther++;
  if (obj.items.length) {
    if (pairs) st.pairs++;
    else st.notPairs++;
    if (coords) st.coords++;
    else st.notCoords++;
  }
}

/** Instances of the solution's own classes (MinStack, LRUCache...): their container attributes get panels. */
const isInstance = (obj: HeapObject | undefined, heap: Heap) => obj?.kind === 'obj' && !isNodeObj(obj, heap);

export function discoverPanels(steps: Step[], facts: Facts, view: ViewConfig, hidden: Set<string>): PanelInfo[] {
  const stats = new Map<string, Stat>();
  const cfgs = view.arrays ?? {};
  const touch = (name: string, v: Value, heap: Heap, i: number) => {
    let st = stats.get(name);
    if (!st) stats.set(name, (st = newStat(i)));
    sample(st, v, heap, i);
  };
  const pointerTargets = new Set([...facts.pointers.keys(), ...facts.twoD, ...facts.keyVars.keys()]);
  // name -> attribute panel it aliases (`heap = self.heap`), and names seen bound to anything else.
  const aliasOf = new Map<string, string>();
  const notAlias = new Set<string>();

  steps.forEach((step, i) => {
    const heap = step.heap;
    for (const frame of step.frames) {
      const selfVar = frame.vars.find((x) => x[0] === 'self');
      const selfObj = selfVar ? getObj(heap, selfVar[1]) : undefined;
      const fieldOfRef = new Map<number, string>();
      if (selfObj?.kind === 'obj') for (const [f, x] of selfObj.fields) if (isRef(x)) fieldOfRef.set(x.ref, `self.${f}`);
      for (const [name, v] of frame.vars) {
        if (isCallable(v) || cfgs[name]?.expr) continue;
        if (name !== 'self' && isRef(v) && fieldOfRef.has(v.ref)) {
          aliasOf.set(name, fieldOfRef.get(v.ref)!);
          continue;
        }
        if (name !== 'self' && fieldOfRef.size) notAlias.add(name);
        const obj = getObj(heap, v);
        // Attributes of `self` (inside methods) and of instances held by the driver (between calls).
        if ((name === 'self' || (frame.id === 0 && isInstance(obj, heap))) && obj?.kind === 'obj') {
          for (const [f, x] of obj.fields) {
            const o = getObj(heap, x);
            const key = `self.${f}`;
            if (hidden.has(key) || hidden.has(f)) continue;
            if (o && (o.kind === 'list' || o.kind === 'set' || o.kind === 'dict' || (o.kind === 'tuple' && pointerTargets.has(key)))) touch(key, x, heap, i);
            else if (facts.bits.has(key) && typeof x === 'number') touch(key, x, heap, i);
          }
          if (name === 'self') continue;
        }
        if (hidden.has(name)) continue;
        if (obj && (obj.kind === 'list' || obj.kind === 'set' || obj.kind === 'dict')) touch(name, v, heap, i);
        else if (obj?.kind === 'tuple' && (pointerTargets.has(name) || obj.len > 3)) touch(name, v, heap, i);
        else if (typeof v === 'string' && pointerTargets.has(name) && v.length > 1) touch(name, v, heap, i);
        else if (facts.bits.has(name) && (typeof v === 'number' || (typeof v === 'object' && v !== null && 'int' in v))) touch(name, v, heap, i);
      }
    }
    for (const [name, cfg] of Object.entries(cfgs)) {
      if (!cfg.expr || cfg.hidden) continue;
      const v = resolvePath(step, cfg.expr);
      if (v !== undefined) touch(name, v, heap, i);
    }
  });

  const hasIntervalName = [...stats.entries()].some(([n, st]) => INTERVAL_NAMES.test(n) && st.pairs > 0 && st.notPairs === 0);
  const aliases = new Map<string, string[]>();
  for (const [a, target] of aliasOf) {
    if (notAlias.has(a) && stats.has(a)) continue;
    aliases.set(target, [...(aliases.get(target) ?? []), a]);
    stats.delete(a);
  }
  const out: PanelInfo[] = [];
  for (const [name, st] of [...stats].sort((a, b) => a[1].first - b[1].first)) {
    const cfg = cfgs[name] ?? {};
    if (cfg.hidden) continue;
    const short = name.startsWith('self.') ? name.slice(5) : name;
    const names = [name, ...(aliases.get(name) ?? [])];
    const anyName = (pred: (n: string) => boolean) => names.some(pred);
    let type: PanelType;
    if (cfg.as) type = cfg.as;
    else if (st.kinds.has('string')) type = 'string';
    else if (st.kinds.has('int')) type = 'bits';
    else if (st.kinds.has('dict')) type = 'map';
    else if (st.kinds.has('set')) type = 'set';
    else if (anyName((n) => facts.heaps.has(n)) || facts.heaps.has(short) || (HEAP_NAMES.test(short) && st.nestedScalar === 0)) type = 'heap';
    else if (st.nestedScalar > 0 && st.nestedOther === 0 && (anyName((n) => facts.twoD.has(n)) || GRID_NAMES.test(short))) type = 'grid';
    else if (st.pairs > 0 && st.notPairs === 0 && (INTERVAL_NAMES.test(short) || (hasIntervalName && !facts.twoD.has(name)))) type = 'intervals';
    else if (
      anyName((n) => !!facts.methods.get(n)?.has('popleft') || !!facts.methods.get(n)?.has('appendleft') || facts.popFront.has(n)) ||
      (QUEUE_NAMES.test(short) && !STACK_NAMES.test(short)) ||
      st.types.has('deque')
    )
      type = 'queue';
    else if (STACK_NAMES.test(short)) type = 'stack';
    // Lists of short tuples ([u, v] edges, [1, 2] combinations) read better as one row of cells.
    else if (st.nestedScalar + st.nestedOther > 0 && st.rows > 0 && !(st.nestedOther === 0 && st.cols <= 3 && st.itemText <= 12 && !anyName((n) => facts.rowVars.has(n)))) type = 'rows';
    else type = 'list';

    const subPointers = [...new Set(names.flatMap((n) => [...(facts.pointers.get(n) ?? [])]))].filter((p) => !names.includes(p));
    const named = subPointers.length ? POINTER_NAMES.filter((p) => !subPointers.includes(p)) : [];
    // a queue is consumed from the front, never indexed: `for i in range(len(q))` counts a BFS level
    const pointers = cfg.noAutoPointers || (type === 'queue' && !cfg.as) ? [] : [...subPointers, ...named];
    const windows: [string, string][] =
      cfg.window === false ? [] : cfg.window ? [cfg.window] : WINDOW_PAIRS.filter(([a, b]) => pointers.includes(a) && pointers.includes(b));
    const cats = type === 'grid' && st.cats && st.cats.size <= 5 ? new Map([...st.cats].sort().map((t, k) => [t, k] as [string, number])) : null;
    out.push({
      name,
      label: cfg.label ?? name,
      type,
      cfg,
      first: st.first,
      size: {
        len: st.len,
        rows: st.rows,
        cols: st.cols,
        maxText: type === 'grid' || type === 'rows' ? st.maxText : Math.max(st.maxText, st.itemText),
        keyText: st.keyText,
        bits: Math.min(32, Math.max(4, Math.ceil(st.bits / 4) * 4)),
      },
      pointers,
      windows,
      cellPointers: uniquePairs([...names.flatMap((n) => facts.cells.get(n) ?? []), ...(type === 'grid' ? facts.coordPairs : [])]),
      rowPointers: [...new Set(names.flatMap((n) => [...(facts.rowVars.get(n) ?? [])]))],
      colPointers: [...new Set(names.flatMap((n) => [...(facts.colVars.get(n) ?? [])]))],
      // an explicit `as` keeps it a panel of its own (Sudoku's box keys (1, 0) are not board cells)
      coords: !cfg.as && (type === 'set' || type === 'list' || type === 'queue' || type === 'stack' || type === 'map') && st.coords > 0 && st.notCoords === 0,
      categories: cats,
      drawnElsewhere: false,
      aliases: aliases.get(name) ?? [],
    });
  }
  return out;
}

const uniquePairs = (xs: { r: string; c: string }[]) => xs.filter((x, i) => xs.findIndex((y) => y.r === x.r && y.c === x.c) === i);

/** min/max over every intervals panel, for a shared number line. */
export function intervalAxis(steps: Step[], panels: PanelInfo[]): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  const names = panels.filter((p) => p.type === 'intervals');
  if (!names.length) return { min: 0, max: 1 };
  for (const step of steps) {
    for (const p of names) {
      const v = locate(step, p)?.value;
      const obj = getObj(step.heap, v);
      if (!obj || (obj.kind !== 'list' && obj.kind !== 'tuple')) continue;
      for (const x of obj.items) {
        const pair = numPair(getObj(step.heap, x));
        if (pair) {
          min = Math.min(min, pair[0], pair[1]);
          max = Math.max(max, pair[0], pair[1]);
        }
      }
    }
  }
  if (!Number.isFinite(min)) return { min: 0, max: 1 };
  return { min, max: max > min ? max : min + 1 };
}

// ---------------------------------------------------------------------------------------------
// per step
// ---------------------------------------------------------------------------------------------

export interface Located { value: Value; frame: Frame | null; scope: string }

/** Where a panel's value is at this step: innermost own binding, then closures, then attributes. */
export function locate(step: Step, p: PanelInfo): Located | null {
  if (p.cfg.expr) {
    const v = resolvePath(step, p.cfg.expr);
    return v === undefined ? null : { value: v, frame: null, scope: p.cfg.expr };
  }
  const frames = step.frames;
  if (p.name.startsWith('self.')) {
    const attr = p.name.slice(5);
    for (let i = frames.length - 1; i >= 1; i--) {
      const self = frames[i].vars.find((x) => x[0] === 'self');
      const obj = self && getObj(step.heap, self[1]);
      const f = obj?.kind === 'obj' ? obj.fields.find((x) => x[0] === attr) : undefined;
      if (f) return { value: f[1], frame: frames[i], scope: 'self' };
    }
    for (const [name, v] of frames[0].vars) {
      const obj = getObj(step.heap, v);
      if (!isInstance(obj, step.heap) || obj?.kind !== 'obj') continue;
      const f = obj.fields.find((x) => x[0] === attr);
      if (f) return { value: f[1], frame: frames[0], scope: `${name}.${attr}` };
    }
    return null;
  }
  for (const ownOnly of [true, false]) {
    for (let i = frames.length - 1; i >= 0; i--) {
      const v = frames[i].vars.find((x) => x[0] === p.name && (!ownOnly || x[2] !== 'free'));
      if (v) return { value: v[1], frame: frames[i], scope: frames[i].id === 0 ? 'main' : frames[i].name };
    }
  }
  return null;
}

interface KeyAccess { mode: 'r' | 'w' | 'rw' | 'in' | 'del'; keys: (Plain | undefined)[]; slice?: [number | null, number | null] }

/** Accesses the line about to run makes on each target, evaluated against this step. */
export function lineAccesses(step: Step, facts: Facts): Map<string, KeyAccess[]> {
  const out = new Map<string, KeyAccess[]>();
  if (step.event !== 'line' || step.line === null) return out;
  for (const a of facts.byLine.get(step.line) ?? []) {
    const list = out.get(a.target) ?? [];
    if (a.slice) {
      const lo = a.slice[0] ? evalExpr(a.slice[0], step) : null;
      const hi = a.slice[1] ? evalExpr(a.slice[1], step) : null;
      list.push({ mode: a.mode, keys: [], slice: [typeof lo === 'number' ? lo : null, typeof hi === 'number' ? hi : null] });
    } else list.push({ mode: a.mode, keys: (a.keys ?? []).map((k) => evalExpr(k, step)) });
    out.set(a.target, list);
  }
  return out;
}

const markOf = (mode: KeyAccess['mode']): CellMark => (mode === 'w' || mode === 'rw' ? 'write' : mode === 'in' ? 'check' : mode === 'del' ? 'del' : 'read');
const stronger = (a: CellMark | undefined, b: CellMark): CellMark => {
  const rank: Record<CellMark, number> = { read: 1, check: 2, del: 3, write: 4 };
  return a && rank[a] >= rank[b] ? a : b;
};

const int = (v: Value | undefined): number | null => {
  const n = asNumber(v);
  return n !== null && Number.isInteger(n) && typeof v !== 'boolean' ? n : null;
};

export interface PanelContext {
  step: Step;
  prev: Step | null;
  facts: Facts;
  access: Map<string, KeyAccess[]>;
  axis: { min: number; max: number };
  coordPanels: PanelInfo[];
  cursors: Cursor[];
  stale: Set<string>;
}

/** Is `name` a variable left over from a finished for loop (in the top frame or `frame`)? */
function staleName(ctx: PanelContext, name: string, frame?: Frame | null): boolean {
  if (!ctx.stale.size) return false;
  const root = name.split('.')[0];
  const top = ctx.step.frames[ctx.step.frames.length - 1];
  return ctx.stale.has(`${top.id}:${root}`) || (!!frame && ctx.stale.has(`${frame.id}:${root}`));
}

/** `for x in <this panel>` loops running now, as pointers labelled by the loop variables. */
function cursorPointers(p: PanelInfo, at: Located, ctx: PanelContext, len: number): { label: string; index: number }[] {
  const names = new Set([p.name, ...p.aliases]);
  return ctx.cursors
    .filter((c) => names.has(c.over) && c.index < len && (!at.frame || at.frame.id === c.frame || c.over.includes('.')))
    .map((c) => ({ label: c.vars.join(', '), index: c.index }));
}

export function buildPanel(p: PanelInfo, ctx: PanelContext): PanelScene {
  const { step } = ctx;
  const at = locate(step, p);
  const before = ctx.prev ? locate(ctx.prev, p) : null;
  const base: PanelSceneBase = { key: p.name, name: p.name, label: p.label, present: !!at, typeName: '', len: 0, scope: at?.scope ?? null, ref: at && isRef(at.value) ? at.value.ref : null };
  const acc = [p.name, ...p.aliases].flatMap((n) => ctx.access.get(n) ?? []);
  switch (p.type) {
    case 'bits':
      return bitsPanel(p, base, at, before);
    case 'map':
      return mapPanel(p, base, at, before, ctx, acc);
    case 'set':
      return setPanel(p, base, at, before, ctx, acc);
    case 'grid':
      return gridPanel(p, base, at, before, ctx, acc);
    case 'rows':
      return rowsPanel(p, base, at, ctx, acc);
    case 'intervals':
      return intervalsPanel(p, base, at, before, ctx, acc);
    default:
      return seqPanel(p, base, at, before, ctx, acc);
  }
}

const cellWidth = (maxText: number, min = 44) => Math.min(170, Math.max(min, maxText * 9 + 18));

/** Items of a list/tuple/set/string value, as (value, heap) pairs. */
function itemsOf(v: Value | undefined, heap: Heap): { items: Value[]; len: number; type: string; obj?: HeapObject } | null {
  if (typeof v === 'string') return { items: [...v], len: v.length, type: 'str' };
  const obj = getObj(heap, v);
  if (!obj || (obj.kind !== 'list' && obj.kind !== 'tuple' && obj.kind !== 'set')) return null;
  return { items: obj.items, len: obj.len, type: obj.type, obj };
}

function seqPanel(p: PanelInfo, base: PanelSceneBase, at: Located | null, before: Located | null, ctx: PanelContext, acc: KeyAccess[]): SeqPanelScene {
  const { step } = ctx;
  const heap = step.heap;
  const type = (p.type === 'list' || p.type === 'stack' || p.type === 'queue' || p.type === 'heap' || p.type === 'string' ? p.type : 'list') as SeqPanelScene['type'];
  const minCells = p.size.len;
  const empty: SeqPanelScene = { ...base, type, cells: [], pointers: [], window: null, more: false, minCells, cellW: cellWidth(p.size.maxText, type === 'string' ? 38 : 44) };
  const it = at ? itemsOf(at.value, heap) : null;
  if (!it) return { ...empty, present: false };
  const prevIt = before && ctx.prev ? itemsOf(before.value, ctx.prev.heap) : null;
  const sameObj = !!prevIt && refOf(before!.value) === refOf(at!.value);
  // Stacks and queues slide: key cells by value + occurrence, so a popleft shifts the rest instead of
  // rewriting every cell. Plain arrays keep index keys: cells stay put and their values change.
  const slide = type === 'stack' || type === 'queue';
  const keyOf = (items: Value[], h: Heap) => {
    const seen = new Map<string, number>();
    return items.map((x, i) => {
      if (!slide) return String(i);
      const r = refOf(x);
      const k = r !== null ? `r${r}` : `v${plainKey(toPlain(x, h))}`;
      const n = seen.get(k) ?? 0;
      seen.set(k, n + 1);
      return `${k}#${n}`;
    });
  };
  const keys = keyOf(it.items, heap);
  const prevKeys = prevIt ? new Set(keyOf(prevIt.items, ctx.prev!.heap)) : null;
  const marks = new Map<number, CellMark>();
  for (const a of acc) {
    if (a.slice) {
      const lo = a.slice[0] ?? 0;
      const hi = a.slice[1] ?? it.len;
      for (let i = Math.max(0, lo < 0 ? it.len + lo : lo); i < Math.min(it.len, hi < 0 ? it.len + hi : hi); i++) marks.set(i, stronger(marks.get(i), 'read'));
    } else if (a.keys.length === 1 && typeof a.keys[0] === 'number') {
      const k = a.keys[0] < 0 ? it.len + a.keys[0] : a.keys[0];
      if (a.mode !== 'in') marks.set(k, stronger(marks.get(k), markOf(a.mode)));
    }
  }
  const cells: CellScene[] = it.items.map((x, i) => {
    const node = isRef(x) && isNodeObj(heap[String(x.ref)], heap) ? x.ref : undefined;
    const text = node !== undefined ? nodeValText(heap, node) : typeof x === 'string' && type === 'string' ? x : textOf(x, heap);
    let changed = false;
    let fresh = false;
    if (prevIt && sameObj) {
      if (slide) fresh = !prevKeys!.has(keys[i]);
      else if (i >= prevIt.items.length) fresh = true;
      else changed = textOf(prevIt.items[i], ctx.prev!.heap) !== textOf(x, heap) || (refOf(prevIt.items[i]) !== refOf(x) && refOf(x) !== null && node === undefined);
    } else if (prevIt && type === 'string' && before && before.value !== at!.value) changed = textOf(prevIt.items[i], ctx.prev!.heap) !== textOf(x, heap);
    return { key: keys[i], text, index: i, node, mark: marks.get(i), changed, fresh };
  });

  const pointers: { label: string; index: number }[] = [];
  const frames = at!.frame ? step.frames.slice(0, step.frames.indexOf(at!.frame) + 1) : step.frames;
  const resolveInt = (name: string) => int(resolvePath(step, name)) ?? (at!.frame ? int(resolvePath(step, name, frames)) : null);
  for (const name of p.pointers) {
    const n = staleName(ctx, name, at!.frame) ? null : resolveInt(name);
    if (n !== null && n >= -1 && n <= it.len) pointers.push({ label: name, index: n });
  }
  for (const c of p.cfg.pointers ?? []) {
    const n = int(resolvePath(step, c.expr));
    if (n !== null && !pointers.some((x) => x.label === c.label)) pointers.push({ label: c.label, index: n });
  }
  if (!p.cfg.noAutoPointers) for (const c of cursorPointers(p, at!, ctx, it.len)) if (!pointers.some((x) => x.label === c.label)) pointers.push(c);
  let window: SeqPanelScene['window'] = null;
  for (const [a, b] of p.windows) {
    const x = pointers.find((q) => q.label === a);
    const y = pointers.find((q) => q.label === b);
    if (x && y && x.index <= y.index) {
      window = { from: Math.max(0, x.index), to: Math.min(it.len - 1, y.index), label: `${a}..${b}` };
      break;
    }
  }
  if (window) for (const c of cells) c.inWindow = c.index >= window.from && c.index <= window.to;
  return { ...empty, present: true, typeName: it.type, len: it.len, cells, pointers, window, more: it.len > it.items.length };
}

function rowsPanel(p: PanelInfo, base: PanelSceneBase, at: Located | null, ctx: PanelContext, acc: KeyAccess[]): RowsPanelScene {
  const heap = ctx.step.heap;
  const empty: RowsPanelScene = { ...base, type: 'rows', rows: [], ghostRow: [], minRows: Math.max(1, p.size.rows), minCells: p.size.cols, cellW: cellWidth(p.size.maxText) };
  const obj = at ? getObj(heap, at.value) : undefined;
  if (!obj || (obj.kind !== 'list' && obj.kind !== 'tuple')) return { ...empty, present: false };
  const markFor = new Map<number, CellMark>();
  for (const a of acc) if (a.keys.length >= 1 && typeof a.keys[0] === 'number') markFor.set(a.keys[0], stronger(markFor.get(a.keys[0]), markOf(a.mode)));
  const ptrs: { label: string; index: number }[] = [];
  for (const name of [...p.pointers, ...(p.cfg.pointers ?? []).map((c) => c.expr)]) {
    const label = p.cfg.pointers?.find((c) => c.expr === name)?.label ?? name;
    const n = staleName(ctx, name, at!.frame) ? null : int(resolvePath(ctx.step, name));
    if (n !== null && !ptrs.some((x) => x.label === label)) ptrs.push({ label, index: n });
  }
  if (!p.cfg.noAutoPointers) for (const c of cursorPointers(p, at!, ctx, obj.len)) if (!ptrs.some((x) => x.label === c.label)) ptrs.push(c);
  const rows = obj.items.map((x, i) => {
    const inner = getObj(heap, x);
    const cells: CellScene[] =
      inner && (inner.kind === 'list' || inner.kind === 'tuple')
        ? inner.items.map((y, j) => {
            const node = isRef(y) && isNodeObj(heap[String(y.ref)], heap) ? y.ref : undefined;
            return { key: String(j), index: j, text: node !== undefined ? nodeValText(heap, node) : textOf(y, heap), node };
          })
        : [];
    return {
      key: refOf(x) !== null ? `r${refOf(x)}` : String(i),
      index: i,
      cells,
      text: cells.length || (inner && (inner.kind === 'list' || inner.kind === 'tuple')) ? undefined : textOf(x, heap),
      marks: ptrs.filter((q) => q.index === i).map((q) => q.label),
      mark: markFor.get(i),
    };
  });
  return { ...empty, present: true, typeName: obj.type, len: obj.len, rows, ghostRow: ptrs.filter((q) => q.index >= obj.items.length).map((q) => q.label) };
}

function intervalsPanel(p: PanelInfo, base: PanelSceneBase, at: Located | null, before: Located | null, ctx: PanelContext, acc: KeyAccess[]): IntervalsPanelScene {
  const heap = ctx.step.heap;
  const empty: IntervalsPanelScene = { ...base, type: 'intervals', items: [], pointers: [], axis: ctx.axis, minRows: p.size.len };
  const obj = at ? getObj(heap, at.value) : undefined;
  if (!obj || (obj.kind !== 'list' && obj.kind !== 'tuple')) return { ...empty, present: false };
  const prevObj = before && ctx.prev ? getObj(ctx.prev.heap, before.value) : undefined;
  const prevByKey = new Map<string, string>();
  if (prevObj && (prevObj.kind === 'list' || prevObj.kind === 'tuple')) {
    prevObj.items.forEach((x, i) => prevByKey.set(refOf(x) !== null ? `r${refOf(x)}` : String(i), textOf(x, ctx.prev!.heap)));
  }
  const marks = new Map<number, CellMark>();
  for (const a of acc) if (a.keys.length >= 1 && typeof a.keys[0] === 'number') {
    const k = a.keys[0] < 0 ? obj.len + a.keys[0] : a.keys[0];
    marks.set(k, stronger(marks.get(k), markOf(a.mode)));
  }
  const items: IntervalsPanelScene['items'] = [];
  obj.items.forEach((x, i) => {
    const pair = numPair(getObj(heap, x));
    if (!pair) return;
    const key = refOf(x) !== null ? `r${refOf(x)}` : String(i);
    const text = textOf(x, heap);
    const old = prevByKey.get(key);
    items.push({ key, index: i, a: pair[0], b: pair[1], text, mark: marks.get(i), changed: old !== undefined && old !== text, fresh: !!prevObj && old === undefined });
  });
  const pointers: { label: string; index: number }[] = [];
  for (const name of p.pointers) {
    const n = staleName(ctx, name, at!.frame) ? null : int(resolvePath(ctx.step, name));
    if (n !== null && n >= 0 && n <= obj.len) pointers.push({ label: name, index: n });
  }
  if (!p.cfg.noAutoPointers) for (const c of cursorPointers(p, at!, ctx, obj.len)) if (!pointers.some((x) => x.label === c.label)) pointers.push(c);
  return { ...empty, present: true, typeName: obj.type, len: obj.len, items, pointers };
}

function gridPanel(p: PanelInfo, base: PanelSceneBase, at: Located | null, before: Located | null, ctx: PanelContext, acc: KeyAccess[]): GridPanelScene {
  const { step } = ctx;
  const heap = step.heap;
  const empty: GridPanelScene = {
    ...base,
    type: 'grid',
    rows: [],
    pointers: [],
    rowMarks: [],
    colMarks: [],
    overlays: [],
    minRows: p.size.rows,
    minCols: p.size.cols,
    cellW: cellWidth(p.size.maxText, 42),
  };
  const obj = at ? getObj(heap, at.value) : undefined;
  if (!obj || (obj.kind !== 'list' && obj.kind !== 'tuple')) return { ...empty, present: false };
  const prevObj = before && ctx.prev ? getObj(ctx.prev.heap, before.value) : undefined;
  const prevText = (r: number, c: number): string | undefined => {
    if (!prevObj || (prevObj.kind !== 'list' && prevObj.kind !== 'tuple')) return undefined;
    const row = getObj(ctx.prev!.heap, prevObj.items[r]);
    if (!row || (row.kind !== 'list' && row.kind !== 'tuple') || c >= row.items.length) return undefined;
    return cellText(row.items[c], ctx.prev!.heap);
  };
  const cellMarks = new Map<string, CellMark>();
  const rowMarkAccess = new Map<number, CellMark>();
  for (const a of acc) {
    if (a.keys.length >= 2 && typeof a.keys[0] === 'number' && typeof a.keys[1] === 'number') {
      const k = `${a.keys[0]},${a.keys[1]}`;
      cellMarks.set(k, stronger(cellMarks.get(k), markOf(a.mode)));
    } else if (a.keys.length === 1 && typeof a.keys[0] === 'number' && a.mode !== 'in') {
      rowMarkAccess.set(a.keys[0], stronger(rowMarkAccess.get(a.keys[0]), markOf(a.mode)));
    }
  }
  // Overlays: sets / queues / dicts of (r, c) pairs (visit, q, ...).
  const overlays: OverlayScene[] = [];
  const overlayCells: Set<string>[] = [];
  const subText = new Map<string, string>();
  for (const op of ctx.coordPanels) {
    const loc = locate(step, op);
    const o = loc ? getObj(heap, loc.value) : undefined;
    if (!o) continue;
    const items = o.kind === 'dict' ? o.entries.map(([k]) => k) : o.kind === 'list' || o.kind === 'tuple' || o.kind === 'set' ? o.items : [];
    const cells = new Set<string>();
    for (const x of items) {
      const pair = numPair(getObj(heap, x));
      if (pair) cells.add(`${pair[0]},${pair[1]}`);
    }
    if (o.kind === 'dict') {
      for (const [k, x] of o.entries) {
        const pair = numPair(getObj(heap, k));
        if (pair && !getObj(heap, x)) subText.set(`${pair[0]},${pair[1]}`, textOf(x, heap));
      }
    }
    const style = op.type === 'set' || op.type === 'map' ? 'tint' : 'ring';
    overlays.push({ name: op.name, label: op.label, style, color: overlays.length, count: cells.size });
    overlayCells.push(cells);
  }
  const rows: GridCellScene[][] = obj.items.map((rv, r) => {
    const row = getObj(heap, rv);
    const items = row && (row.kind === 'list' || row.kind === 'tuple') ? row.items : [];
    return items.map((x, c) => {
      const text = cellText(x, heap);
      const old = prevText(r, c);
      const ov: number[] = [];
      overlayCells.forEach((s, k) => s.has(`${r},${c}`) && ov.push(k));
      return {
        text,
        cat: p.categories?.get(text) ?? -1,
        mark: cellMarks.get(`${r},${c}`) ?? rowMarkAccess.get(r),
        changed: old !== undefined && old !== text,
        overlays: ov,
        sub: subText.get(`${r},${c}`),
      };
    });
  });
  const pointers: GridPanelScene['pointers'] = [];
  for (const { r, c } of p.cellPointers) {
    if (staleName(ctx, r, at!.frame) || staleName(ctx, c, at!.frame)) continue;
    const ri = int(resolvePath(step, r));
    const ci = int(resolvePath(step, c));
    if (ri !== null && ci !== null && !pointers.some((x) => x.r === ri && x.c === ci)) pointers.push({ label: `${r},${c}`, r: ri, c: ci });
  }
  const rowMarks: GridPanelScene['rowMarks'] = [];
  for (const name of p.rowPointers) {
    const n = int(resolvePath(step, name));
    if (n !== null && n >= 0 && n < obj.items.length && !p.cellPointers.some((x) => x.r === name)) rowMarks.push({ label: name, r: n });
  }
  const colMarks: GridPanelScene['colMarks'] = [];
  for (const name of p.colPointers) {
    const n = int(resolvePath(step, name));
    if (n !== null && n >= 0 && !p.cellPointers.some((x) => x.c === name)) colMarks.push({ label: name, c: n });
  }
  for (const c of p.cfg.pointers ?? []) {
    const n = int(resolvePath(step, c.expr));
    if (n !== null) rowMarks.push({ label: c.label, r: n });
  }
  return { ...empty, present: true, typeName: obj.type, len: obj.len, rows, pointers, rowMarks, colMarks, overlays };
}

function mapPanel(p: PanelInfo, base: PanelSceneBase, at: Located | null, before: Located | null, ctx: PanelContext, acc: KeyAccess[]): MapPanelScene {
  const heap = ctx.step.heap;
  const empty: MapPanelScene = {
    ...base,
    type: 'map',
    entries: [],
    ghost: null,
    minEntries: p.size.len,
    keyW: cellWidth(p.size.keyText, 28),
    valW: cellWidth(p.size.maxText, 28),
  };
  const obj = at ? getObj(heap, at.value) : undefined;
  if (!obj || obj.kind !== 'dict') return { ...empty, present: false };
  const prevObj = before && ctx.prev ? getObj(ctx.prev.heap, before.value) : undefined;
  const prev = new Map<string, string>();
  if (prevObj?.kind === 'dict') for (const [k, v] of prevObj.entries) prev.set(plainKey(toPlain(k, ctx.prev!.heap)), textOf(v, ctx.prev!.heap));
  const marks = new Map<string, CellMark>();
  let ghost: MapPanelScene['ghost'] = null;
  const keysNow = new Set(obj.entries.map(([k]) => plainKey(toPlain(k, heap))));
  for (const a of acc) {
    if (a.keys.length !== 1 || a.keys[0] === undefined) continue;
    const k = plainKey(a.keys[0]);
    const m = markOf(a.mode);
    if (keysNow.has(k)) marks.set(k, stronger(marks.get(k), m));
    else if (m === 'write' || m === 'check') ghost = { k: plainText(a.keys[0]), mark: m };
  }
  const entries = obj.entries.map(([k, v]) => {
    const key = plainKey(toPlain(k, heap));
    const vt = textOf(v, heap);
    const old = prev.get(key);
    const node = isRef(v) && isNodeObj(heap[String(v.ref)], heap) ? v.ref : undefined;
    return { key, k: textOf(k, heap), v: vt, node, mark: marks.get(key), changed: old !== undefined && old !== vt, fresh: prevObj?.kind === 'dict' && old === undefined };
  });
  return { ...empty, present: true, typeName: obj.type, len: obj.len, entries, ghost };
}

function plainText(p: Plain): string {
  if (p === null) return 'None';
  if (typeof p === 'string') return `'${p}'`;
  if (typeof p === 'boolean') return p ? 'True' : 'False';
  if (Array.isArray(p)) return `(${p.map(plainText).join(', ')})`;
  if (typeof p === 'object') return '…';
  return String(p);
}

function setPanel(p: PanelInfo, base: PanelSceneBase, at: Located | null, before: Located | null, ctx: PanelContext, acc: KeyAccess[]): SetPanelScene {
  const heap = ctx.step.heap;
  const empty: SetPanelScene = { ...base, type: 'set', items: [], ghost: null, minItems: p.size.len, itemW: cellWidth(p.size.maxText, 30) };
  const obj = at ? getObj(heap, at.value) : undefined;
  if (!obj || obj.kind !== 'set') return { ...empty, present: false };
  const prevObj = before && ctx.prev ? getObj(ctx.prev.heap, before.value) : undefined;
  const prev = prevObj?.kind === 'set' ? new Set(prevObj.items.map((x) => plainKey(toPlain(x, ctx.prev!.heap)))) : null;
  const keysNow = new Set(obj.items.map((x) => plainKey(toPlain(x, heap))));
  const marks = new Map<string, CellMark>();
  let ghost: SetPanelScene['ghost'] = null;
  for (const a of acc) {
    if (a.keys.length !== 1 || a.keys[0] === undefined) continue;
    const k = plainKey(a.keys[0]);
    const m = markOf(a.mode);
    if (keysNow.has(k)) marks.set(k, stronger(marks.get(k), m));
    else if (m === 'write' || m === 'check') ghost = { text: plainText(a.keys[0]), mark: m };
  }
  const items = obj.items.map((x) => {
    const key = plainKey(toPlain(x, heap));
    const node = isRef(x) && isNodeObj(heap[String(x.ref)], heap) ? x.ref : undefined;
    return { key, text: node !== undefined ? nodeValText(heap, node) : textOf(x, heap), node, mark: marks.get(key), fresh: !!prev && !prev.has(key) };
  });
  return { ...empty, present: true, typeName: obj.type, len: obj.len, items, ghost };
}

function bitsPanel(p: PanelInfo, base: PanelSceneBase, at: Located | null, before: Located | null): BitsPanelScene {
  const width = p.size.bits;
  const toBits = (v: Value | undefined): number[] | null => {
    const n = asNumber(v);
    if (n === null || !Number.isInteger(n)) return null;
    const u = n < 0 ? (n >>> 0) : n;
    const out: number[] = [];
    for (let i = width - 1; i >= 0; i--) out.push(Math.floor(u / 2 ** i) % 2);
    return out;
  };
  const now = at ? toBits(at.value) : null;
  if (!now) return { ...base, type: 'bits', present: false, value: '', bits: [] };
  const old = before ? toBits(before.value) : null;
  return {
    ...base,
    type: 'bits',
    present: true,
    typeName: 'int',
    value: formatValue(at!.value, {}),
    bits: now.map((b, k) => ({ i: width - 1 - k, b: b as 0 | 1, changed: !!old && old[k] !== b })),
  };
}
