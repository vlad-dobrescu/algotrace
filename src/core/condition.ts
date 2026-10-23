// Evaluates the small Python conditions the lessons test (`abs(nums[l]) > abs(nums[r])`, `lo <= hi`,
// `node is None`, `x in seen`) against one step's variables, so an answer can show the numbers behind it.
// Anything outside this subset (slices, comprehensions, unknown calls) gives up and returns null.

import type { Frame, Step } from './trace.ts';
import { field, formatValue, getObj, plainKey, resolvePath, toPlain, type Heap, type Plain } from './values.ts';

type Tok = { t: 'num' | 'str' | 'name' | 'op'; v: string; at: number; end: number };

const OPS = ['//', '**', '<=', '>=', '==', '!=', '(', ')', '[', ']', ',', '.', '+', '-', '*', '/', '%', '<', '>'];

function tokenize(src: string): Tok[] | null {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\t') {
      i++;
      continue;
    }
    const num = /^\d+(\.\d+)?/.exec(src.slice(i));
    if (num) {
      out.push({ t: 'num', v: num[0], at: i, end: i + num[0].length });
      i += num[0].length;
      continue;
    }
    const name = /^[A-Za-z_]\w*/.exec(src.slice(i));
    if (name) {
      out.push({ t: 'name', v: name[0], at: i, end: i + name[0].length });
      i += name[0].length;
      continue;
    }
    if (c === '"' || c === "'") {
      const j = src.indexOf(c, i + 1);
      if (j < 0) return null;
      out.push({ t: 'str', v: src.slice(i + 1, j), at: i, end: j + 1 });
      i = j + 1;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) return null;
    out.push({ t: 'op', v: op, at: i, end: i + op.length });
    i += op.length;
  }
  return out;
}

type Node =
  | { k: 'lit'; v: Plain; src: string }
  | { k: 'name'; v: string; src: string }
  | { k: 'attr'; obj: Node; name: string; src: string }
  | { k: 'index'; obj: Node; i: Node; src: string }
  | { k: 'call'; fn: string; args: Node[]; src: string }
  | { k: 'list'; items: Node[]; src: string }
  | { k: 'un'; op: '-' | 'not'; a: Node; src: string }
  | { k: 'bin'; op: string; a: Node; b: Node; src: string }
  | { k: 'cmp'; first: Node; rest: [string, Node][]; src: string }
  | { k: 'bool'; op: 'and' | 'or'; items: Node[]; src: string };

function parse(src: string): Node | null {
  const toks = tokenize(src);
  if (!toks) return null;
  let p = 0;
  const peek = (v?: string) => (p < toks.length && (v === undefined || toks[p].v === v) ? toks[p] : undefined);
  const eat = (v: string) => {
    if (!peek(v)) throw new Error(v);
    return toks[p++];
  };
  const text = (from: number) => src.slice(toks[from].at, toks[p - 1].end).trim();

  const atom = (): Node => {
    const s = p;
    const t = toks[p++];
    if (!t) throw new Error('end');
    if (t.t === 'num') return { k: 'lit', v: Number(t.v), src: t.v };
    if (t.t === 'str') return { k: 'lit', v: t.v, src: src.slice(t.at, t.end) };
    if (t.t === 'name') {
      if (t.v === 'None') return { k: 'lit', v: null, src: t.v };
      if (t.v === 'True' || t.v === 'False') return { k: 'lit', v: t.v === 'True', src: t.v };
      return { k: 'name', v: t.v, src: t.v };
    }
    if (t.v === '(') {
      const e = expr();
      if (!peek(',')) {
        eat(')');
        return { ...e, src: text(s) };
      }
      const items = [e]; // a tuple: (r, c)
      while (peek(',')) {
        eat(',');
        if (!peek(')')) items.push(expr());
      }
      eat(')');
      return { k: 'list', items, src: text(s) };
    }
    if (t.v === '[') {
      const items: Node[] = [];
      while (!peek(']')) {
        items.push(expr());
        if (!peek(']')) eat(',');
      }
      eat(']');
      return { k: 'list', items, src: text(s) };
    }
    throw new Error(t.v);
  };
  const postfix = (): Node => {
    const s = p;
    let e = atom();
    for (;;) {
      if (peek('(') && e.k === 'name') {
        eat('(');
        const args: Node[] = [];
        while (!peek(')')) {
          args.push(expr());
          if (!peek(')')) eat(',');
        }
        eat(')');
        e = { k: 'call', fn: e.v, args, src: text(s) };
      } else if (peek('[')) {
        eat('[');
        const i = expr();
        eat(']');
        e = { k: 'index', obj: e, i, src: text(s) };
      } else if (peek('.')) {
        eat('.');
        const n = toks[p++];
        if (!n || n.t !== 'name') throw new Error('attr');
        e = { k: 'attr', obj: e, name: n.v, src: text(s) };
      } else return e;
    }
  };
  const unary = (): Node => {
    const s = p;
    if (peek('-')) {
      eat('-');
      const a = unary();
      return { k: 'un', op: '-', a, src: text(s) };
    }
    const base = postfix();
    if (peek('**')) {
      eat('**');
      const b = unary();
      return { k: 'bin', op: '**', a: base, b, src: text(s) };
    }
    return base;
  };
  const binary = (ops: string[], next: () => Node) => (): Node => {
    const s = p;
    let a = next();
    while (peek() && toks[p].t === 'op' && ops.includes(toks[p].v)) {
      const op = toks[p++].v;
      const b = next();
      a = { k: 'bin', op, a, b, src: text(s) };
    }
    return a;
  };
  const term = binary(['*', '/', '//', '%'], unary);
  const arith = binary(['+', '-'], term);
  const comparison = (): Node => {
    const s = p;
    const first = arith();
    const rest: [string, Node][] = [];
    for (;;) {
      let op: string | null = null;
      if (peek() && toks[p].t === 'op' && ['<', '>', '<=', '>=', '==', '!='].includes(toks[p].v)) op = toks[p++].v;
      else if (peek('in')) op = (p++, 'in');
      else if (peek('not') && toks[p + 1]?.v === 'in') op = ((p += 2), 'not in');
      else if (peek('is')) {
        p++;
        op = peek('not') ? (p++, 'is not') : 'is';
      }
      if (!op) break;
      rest.push([op, arith()]);
    }
    return rest.length ? { k: 'cmp', first, rest, src: text(s) } : first;
  };
  const not = (): Node => {
    const s = p;
    if (peek('not')) {
      p++;
      const a = not();
      return { k: 'un', op: 'not', a, src: text(s) };
    }
    return comparison();
  };
  const boolOp = (op: 'and' | 'or', next: () => Node) => (): Node => {
    const s = p;
    const items = [next()];
    while (peek(op)) {
      p++;
      items.push(next());
    }
    return items.length > 1 ? { k: 'bool', op, items, src: text(s) } : items[0];
  };
  const and = boolOp('and', not);
  const expr = boolOp('or', and);
  try {
    const e = expr();
    return p === toks.length ? e : null;
  } catch {
    return null;
  }
}

// ---- evaluation ------------------------------------------------------------------------------

type V = Plain | undefined;

function items(v: V, heap: Heap): Plain[] | undefined {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') return [...v];
  if (v && typeof v === 'object' && 'ref' in v) {
    const obj = heap[String(v.ref)];
    if (!obj) return undefined;
    if (obj.kind === 'list' || obj.kind === 'tuple' || obj.kind === 'set') return obj.items.map((x) => toPlain(x, heap) ?? null);
    if (obj.kind === 'dict') return obj.entries.map(([k]) => toPlain(k, heap) ?? null);
  }
  return undefined;
}

function truthy(v: V, heap: Heap): boolean | undefined {
  if (v === undefined) return undefined;
  if (v === null || v === false || v === 0 || v === '') return false;
  if (typeof v === 'object' && 'ref' in v) {
    const obj = heap[String(v.ref)];
    if (obj && obj.kind !== 'obj' && obj.kind !== 'opaque') return obj.len > 0;
    return true;
  }
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

function compare(op: string, a: V, b: V, heap: Heap): boolean | undefined {
  if (a === undefined || b === undefined) return undefined;
  switch (op) {
    case 'is':
    case 'is not': {
      const same = plainKey(a) === plainKey(b);
      return op === 'is' ? same : !same;
    }
    case '==':
    case '!=': {
      const same = plainKey(a) === plainKey(b);
      return op === '==' ? same : !same;
    }
    case 'in':
    case 'not in': {
      const xs = typeof b === 'string' && typeof a === 'string' ? null : items(b, heap);
      const has = xs ? xs.some((x) => plainKey(x) === plainKey(a)) : typeof b === 'string' && typeof a === 'string' ? b.includes(a) : undefined;
      return has === undefined ? undefined : op === 'in' ? has : !has;
    }
  }
  const ok = (typeof a === 'number' && typeof b === 'number') || (typeof a === 'string' && typeof b === 'string');
  if (!ok) return undefined;
  const x = a as number | string;
  const y = b as number | string;
  return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
}

interface Ctx { step: Step; frames: Frame[]; heap: Heap; seen: [Node, V][] }

function evaluate(e: Node, c: Ctx): V {
  const v = evalNode(e, c);
  c.seen.push([e, v]);
  return v;
}

function evalNode(e: Node, c: Ctx): V {
  const { heap } = c;
  switch (e.k) {
    case 'lit':
      return e.v;
    case 'name':
      return toPlain(resolvePath(c.step, e.v, c.frames), heap);
    case 'attr': {
      const o = evaluate(e.obj, c);
      if (!o || typeof o !== 'object' || !('ref' in o)) return undefined;
      return toPlain(field(getObj(heap, o), e.name), heap);
    }
    case 'index': {
      const o = evaluate(e.obj, c);
      const i = evaluate(e.i, c);
      if (o === undefined || i === undefined) return undefined;
      if (o && typeof o === 'object' && 'ref' in o && heap[String(o.ref)]?.kind === 'dict') {
        const obj = heap[String(o.ref)];
        if (obj.kind !== 'dict') return undefined;
        const hit = obj.entries.find(([k]) => plainKey(toPlain(k, heap)) === plainKey(i));
        return hit ? toPlain(hit[1], heap) : undefined;
      }
      const xs = items(o, heap);
      if (!xs || typeof i !== 'number') return undefined;
      return xs.at(i);
    }
    case 'call': {
      const args = e.args.map((a) => evaluate(a, c));
      if (args.some((a) => a === undefined)) return undefined;
      const nums = args.every((a) => typeof a === 'number') ? (args as number[]) : null;
      switch (e.fn) {
        case 'abs':
          return nums && nums.length === 1 ? Math.abs(nums[0]) : undefined;
        case 'len':
          return items(args[0], heap)?.length;
        case 'min':
        case 'max': {
          const xs = nums && nums.length > 1 ? nums : args.length === 1 ? items(args[0], heap) : undefined;
          if (!xs || !xs.length || !xs.every((x) => typeof x === 'number')) return undefined;
          return e.fn === 'min' ? Math.min(...(xs as number[])) : Math.max(...(xs as number[]));
        }
        case 'ord':
          return typeof args[0] === 'string' && args[0].length === 1 ? args[0].codePointAt(0) : undefined;
      }
      return undefined;
    }
    case 'list': {
      const xs = e.items.map((x) => evaluate(x, c));
      return xs.some((x) => x === undefined) ? undefined : (xs as Plain[]);
    }
    case 'un': {
      const a = evaluate(e.a, c);
      if (e.op === 'not') {
        const t = truthy(a, heap);
        return t === undefined ? undefined : !t;
      }
      return typeof a === 'number' ? -a : undefined;
    }
    case 'bin': {
      const a = evaluate(e.a, c);
      const b = evaluate(e.b, c);
      if (e.op === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
      if (typeof a !== 'number' || typeof b !== 'number') return undefined;
      switch (e.op) {
        case '+':
          return a + b;
        case '-':
          return a - b;
        case '*':
          return a * b;
        case '/':
          return b === 0 ? undefined : a / b;
        case '//':
          return b === 0 ? undefined : Math.floor(a / b);
        case '%':
          return b === 0 ? undefined : ((a % b) + b) % b;
        case '**':
          return a ** b;
      }
      return undefined;
    }
    case 'cmp': {
      // Chained like Python: a < b < c is (a < b) and (b < c).
      let left = evaluate(e.first, c);
      for (const [op, n] of e.rest) {
        const right = evaluate(n, c);
        const r = compare(op, left, right, heap);
        if (r !== true) return r;
        left = right;
      }
      return true;
    }
    case 'bool': {
      for (const n of e.items) {
        const t = truthy(evaluate(n, c), heap);
        if (t === undefined) return undefined;
        if (e.op === 'and' && !t) return false;
        if (e.op === 'or' && t) return true;
      }
      return e.op === 'and';
    }
  }
}

function show(v: V, heap: Heap): string {
  if (v === undefined) return '?';
  if (v === null) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000);
  if (typeof v === 'string') return `'${v}'`;
  if (Array.isArray(v)) return `(${v.map((x) => show(x, heap)).join(', ')})`;
  // A node on its own reads as TreeNode(5); nodes inside a container as their values.
  return formatValue(v, heap, { nodeAsVal: heap[String(v.ref)]?.kind !== 'obj', maxItems: 6 });
}

/**
 * The value of `cond` at `step`, and the sides that decide it: for `abs(nums[l]) > abs(nums[r])`,
 * ['`abs(nums[l])` is `4`', '`abs(nums[r])` is `3`']. Null when the condition is outside the subset.
 */
export function explainCondition(cond: string, step: Step): { value: boolean; facts: string[] } | null {
  const tree = parse(cond);
  if (!tree) return null;
  const top = step.frames.length - 1;
  const ctx: Ctx = { step, frames: step.frames.slice(0, top + 1), heap: step.heap, seen: [] };
  const value = truthy(evaluate(tree, ctx), step.heap);
  if (value === undefined) return null;
  // The operands of each comparison (and a bare value tested for truth), literals left out.
  const deciding: Node[] = [];
  const collect = (n: Node) => {
    if (n.k === 'bool') n.items.forEach(collect);
    else if (n.k === 'un' && n.op === 'not') collect(n.a);
    else if (n.k === 'cmp') [n.first, ...n.rest.map((r) => r[1])].forEach((x) => x.k !== 'lit' && deciding.push(x));
    else if (n.k !== 'lit') deciding.push(n);
  };
  collect(tree);
  const facts: string[] = [];
  const said = new Set<string>();
  for (const n of deciding) {
    const hit = ctx.seen.find(([m]) => m === n);
    if (!hit || hit[1] === undefined || said.has(n.src)) continue;
    said.add(n.src);
    facts.push(`\`${n.src}\` is \`${show(hit[1], step.heap)}\``);
    if (facts.length === 4) break;
  }
  return { value, facts };
}
