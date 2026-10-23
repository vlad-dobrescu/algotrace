// Helpers for reading and formatting trace values.
import type { Expr, Frame, HeapObject, Step, Value } from './trace.ts';

export type Heap = Step['heap'];

export const isRef = (v: Value | undefined): v is { ref: number } =>
  typeof v === 'object' && v !== null && 'ref' in v;

export const getObj = (heap: Heap, v: Value | undefined): HeapObject | undefined =>
  isRef(v) ? heap[String(v.ref)] : undefined;

export function field(obj: HeapObject | undefined, name: string): Value | undefined {
  if (!obj || obj.kind !== 'obj') return undefined;
  const f = obj.fields.find((x) => x[0] === name);
  return f ? f[1] : undefined;
}

export const hasField = (obj: HeapObject | undefined, name: string): boolean =>
  !!obj && obj.kind === 'obj' && obj.fields.some((x) => x[0] === name);

/** Binary tree node: any object with `left` and `right` attributes. */
/** Binary tree node: `left`, `right` and a value. (A deque holding `left` / `right` sentinels is not.) */
export const isTreeNodeObj = (obj: HeapObject | undefined): boolean =>
  hasField(obj, 'left') && hasField(obj, 'right') && ['val', 'key', 'value', 'data'].some((f) => hasField(obj, f));

export function treeNodeRef(heap: Heap, v: Value | undefined): number | null {
  return isRef(v) && isTreeNodeObj(heap[String(v.ref)]) ? v.ref : null;
}

/** Linked-list node: a `next` attribute, and not a binary tree node. */
export const isListNodeObj = (obj: HeapObject | undefined): boolean => hasField(obj, 'next') && !isTreeNodeObj(obj);

/** Graph node object (Clone Graph's Node): a `neighbors` list. */
export const isGraphNodeObj = (obj: HeapObject | undefined): boolean => hasField(obj, 'neighbors');

/** Trie / n-ary tree node: a `children` attribute holding a dict or a list. */
export function isTrieNodeObj(obj: HeapObject | undefined, heap: Heap): boolean {
  const c = getObj(heap, field(obj, 'children'));
  return !!c && (c.kind === 'dict' || c.kind === 'list');
}

/** Any object drawn as a node (tree, list, graph or trie node). */
export function isNodeObj(obj: HeapObject | undefined, heap: Heap): boolean {
  return isTreeNodeObj(obj) || hasField(obj, 'next') || isGraphNodeObj(obj) || isTrieNodeObj(obj, heap);
}

export function refOf(v: Value | undefined): number | null {
  return isRef(v) ? v.ref : null;
}

export const isListLike = (obj: HeapObject | undefined) =>
  !!obj && (obj.kind === 'list' || obj.kind === 'tuple' || obj.kind === 'set');

export const isCallable = (v: Value | undefined) => typeof v === 'object' && v !== null && ('fn' in v || 'cls' in v || 'mod' in v);

/** Number value of an int / float trace value, if it has one. */
export function asNumber(v: Value | undefined): number | null {
  if (typeof v === 'number') return v;
  if (typeof v === 'object' && v !== null && 'float' in v) return Number(v.float);
  if (typeof v === 'boolean') return v ? 1 : 0;
  return null;
}

function floatText(repr: string): string {
  if (repr === 'inf') return '∞';
  if (repr === '-inf') return '-∞';
  return repr;
}

const pyStr = (s: string) => (s.includes("'") && !s.includes('"') ? `"${s}"` : `'${s.replace(/'/g, "\\'")}'`);

export interface FormatOptions {
  /** Show tree nodes as their value only (badges, narration) instead of TreeNode(3). */
  nodeAsVal?: boolean;
  maxItems?: number;
  depth?: number;
}

/** Python-like text for a value, with nested containers abbreviated. */
export function formatValue(v: Value | undefined, heap: Heap, opts: FormatOptions = {}): string {
  const { nodeAsVal = false, maxItems = 8 } = opts;
  const depth = opts.depth ?? 0;
  if (v === undefined) return '?';
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return pyStr(v);
  if ('float' in v) return floatText(v.float);
  if ('int' in v) return v.int;
  if ('fn' in v) return `ƒ ${v.fn}`;
  if ('cls' in v) return `class ${v.cls}`;
  if ('mod' in v) return `module ${v.mod}`;
  const obj = heap[String(v.ref)];
  if (!obj) return '…';
  if (depth > 2) return '…';
  const sub = (x: Value) => formatValue(x, heap, { ...opts, depth: depth + 1 });
  const items = (xs: Value[], len: number) => {
    const shown = xs.slice(0, maxItems).map(sub);
    if (len > shown.length) shown.push('…');
    return shown.join(', ');
  };
  switch (obj.kind) {
    case 'list':
      return obj.type === 'list' ? `[${items(obj.items, obj.len)}]` : `${obj.type}([${items(obj.items, obj.len)}])`;
    case 'tuple':
      return obj.len === 1 ? `(${sub(obj.items[0])},)` : `(${items(obj.items, obj.len)})`;
    case 'set':
      return obj.len === 0 ? 'set()' : `{${items(obj.items, obj.len)}}`;
    case 'dict': {
      const shown = obj.entries.slice(0, maxItems).map(([k, x]) => `${sub(k)}: ${sub(x)}`);
      if (obj.len > shown.length) shown.push('…');
      return `{${shown.join(', ')}}`;
    }
    case 'obj': {
      if (isTreeNodeObj(obj) || hasField(obj, 'next') || isGraphNodeObj(obj)) {
        const val = sub(field(obj, 'val') ?? field(obj, 'key') ?? null);
        return nodeAsVal ? val : `${obj.type}(${val})`;
      }
      if (isTrieNodeObj(obj, heap)) {
        const c = getObj(heap, field(obj, 'children'));
        const keys = c?.kind === 'dict' ? c.entries.map(([k]) => (typeof k === 'string' ? k : formatValue(k, heap))).join('') : '';
        return `${obj.type}(${keys ? keys : '·'})`;
      }
      const fields = obj.fields.map(([k, x]) => `${k}=${sub(x)}`).join(', ');
      return `${obj.type}(${fields})`;
    }
    case 'opaque':
      return obj.repr;
  }
}

/** Short value for a node label: its `val`, as text. */
export function nodeValText(heap: Heap, id: number): string {
  const obj = heap[String(id)];
  const opts = { nodeAsVal: true, maxItems: 3 };
  if (hasField(obj, 'key') && hasField(obj, 'val')) return `${formatValue(field(obj, 'key'), heap, opts)}:${formatValue(field(obj, 'val'), heap, opts)}`;
  if (!hasField(obj, 'val')) return '';
  return formatValue(field(obj, 'val') ?? null, heap, opts);
}

export function findVar(frame: Frame, name: string): Value | undefined {
  const v = frame.vars.find((x) => x[0] === name);
  return v ? v[1] : undefined;
}

/**
 * Resolve a dotted path ('i', 'self.i', 'node.left') or an integer literal against the stack:
 * the top frame first, then the frames below it, then main.
 */
export function resolvePath(step: Step, expr: string, frames: Frame[] = step.frames): Value | undefined {
  const trimmed = expr.trim();
  if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
  const [head, ...rest] = trimmed.split('.');
  let value: Value | undefined;
  for (let i = frames.length - 1; i >= 0 && value === undefined; i--) value = findVar(frames[i], head);
  for (const part of rest) {
    if (value === undefined) return undefined;
    value = field(getObj(step.heap, value), part);
  }
  return value;
}

/** Replace {path} placeholders with formatted values ('?' when a name is not bound yet). */
export function fillTemplate(template: string, step: Step, frames: Frame[]): string {
  return template.replace(/\{([^}]+)\}/g, (_, path: string) => {
    const v = resolvePath(step, path, frames);
    return v === undefined ? '?' : formatValue(v, step.heap, { nodeAsVal: true, maxItems: 3 });
  });
}

/** Stable key for comparing two values within the same trace. */
export function valueKey(v: Value | undefined): string {
  return v === undefined ? 'undefined' : JSON.stringify(v);
}

// ---- plain values and source expressions ------------------------------------

/** A trace value as plain JS, for comparing keys: tuples become arrays, objects stay refs. */
export type Plain = null | boolean | number | string | Plain[] | { ref: number };

export function toPlain(v: Value | undefined, heap: Heap, depth = 0): Plain | undefined {
  if (v === undefined) return undefined;
  if (v === null || typeof v === 'boolean' || typeof v === 'number' || typeof v === 'string') return v;
  if ('float' in v) return Number(v.float.replace('inf', 'Infinity'));
  if ('int' in v) return Number(v.int);
  if ('ref' in v) {
    const obj = heap[String(v.ref)];
    if (obj?.kind === 'tuple' && depth < 4) return obj.items.map((x) => toPlain(x, heap, depth + 1) ?? null);
    return { ref: v.ref };
  }
  return null;
}

export const plainKey = (p: Plain | undefined): string => (p === undefined ? '?' : JSON.stringify(p));

function lenOf(p: Plain | undefined, heap: Heap): number | undefined {
  if (typeof p === 'string') return p.length;
  if (Array.isArray(p)) return p.length;
  if (p && typeof p === 'object' && 'ref' in p) {
    const obj = heap[String(p.ref)];
    if (obj && obj.kind !== 'obj' && obj.kind !== 'opaque') return obj.len;
  }
  return undefined;
}

function index(p: Plain | undefined, i: Plain | undefined, heap: Heap): Plain | undefined {
  if (p === undefined || i === undefined) return undefined;
  if (typeof p === 'string' && typeof i === 'number') return p.at(i);
  if (Array.isArray(p) && typeof i === 'number') return p.at(i);
  if (p && typeof p === 'object' && 'ref' in p) {
    const obj = heap[String(p.ref)];
    if (!obj) return undefined;
    if ((obj.kind === 'list' || obj.kind === 'tuple') && typeof i === 'number') {
      const k = i < 0 ? obj.len + i : i;
      return k >= 0 && k < obj.items.length ? toPlain(obj.items[k], heap) : undefined;
    }
    if (obj.kind === 'dict') {
      const want = plainKey(i);
      const hit = obj.entries.find(([k]) => plainKey(toPlain(k, heap)) === want);
      return hit ? toPlain(hit[1], heap) : undefined;
    }
  }
  return undefined;
}

/** Evaluate a source expression (see Expr) against a step; undefined when it can't be. */
export function evalExpr(e: Expr, step: Step, frames: Frame[] = step.frames): Plain | undefined {
  const heap = step.heap;
  const num = (x: Plain | undefined) => (typeof x === 'number' ? x : typeof x === 'boolean' ? Number(x) : undefined);
  if ('n' in e) return toPlain(resolvePath(step, e.n, frames), heap);
  if ('c' in e) return e.c;
  if ('tup' in e) {
    const items = e.tup.map((x) => evalExpr(x, step, frames));
    return items.some((x) => x === undefined) ? undefined : (items as Plain[]);
  }
  if ('sub' in e) return index(evalExpr(e.sub, step, frames), evalExpr(e.i, step, frames), heap);
  if ('call' in e) {
    const a = evalExpr(e.a, step, frames);
    if (e.call === 'len') return lenOf(a, heap);
    return typeof a === 'string' && a.length === 1 ? a.codePointAt(0) : undefined;
  }
  if (e.op === 'neg') {
    const a = num(evalExpr(e.a, step, frames));
    return a === undefined ? undefined : -a;
  }
  const a = evalExpr(e.a, step, frames);
  const b = evalExpr(e.b, step, frames);
  if (e.op === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
  const x = num(a);
  const y = num(b);
  if (x === undefined || y === undefined) return undefined;
  switch (e.op) {
    case '+':
      return x + y;
    case '-':
      return x - y;
    case '*':
      return x * y;
    case '//':
      return y === 0 ? undefined : Math.floor(x / y);
    case '%':
      return y === 0 ? undefined : ((x % y) + y) % y;
  }
}

/** The variable an index expression moves with: `i`, `i + 1`, `mid - 1` -> the name; else null. */
export function baseName(e: Expr | null | undefined): string | null {
  if (!e) return null;
  if ('n' in e) return e.n;
  if ('op' in e && (e.op === '+' || e.op === '-')) {
    if ('n' in e.a && 'c' in e.b) return e.a.n;
    if (e.op === '+' && 'c' in e.a && 'n' in e.b) return e.b.n;
  }
  return null;
}

/** Every name an expression reads. */
export function namesIn(e: Expr | null | undefined, out: Set<string> = new Set()): Set<string> {
  if (!e) return out;
  if ('n' in e) out.add(e.n);
  else if ('tup' in e) e.tup.forEach((x) => namesIn(x, out));
  else if ('sub' in e) {
    namesIn(e.sub, out);
    namesIn(e.i, out);
  } else if ('call' in e) namesIn(e.a, out);
  else if ('op' in e) {
    namesIn(e.a, out);
    if ('b' in e) namesIn(e.b, out);
  }
  return out;
}
