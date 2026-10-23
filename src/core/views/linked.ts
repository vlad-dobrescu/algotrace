// Linked lists: every object with a `next` attribute (ListNode, LRU's doubly linked Node,
// Copy List's Node with `random`).
//
// 'fixed' layout (default): a node keeps the place where it first appeared for the whole run, so
// re-wiring shows up as arrows changing (reversal reads as arrows flipping, a merge as arrows
// zig-zagging between the two input rows). Input chains get one row each; nodes created later go
// next to the node they were attached to, or onto a row of new nodes.
// 'chain' layout: each step lays the chains out from their heads (for LRU-style moving nodes).

import type { Analysis } from '../analysis.ts';
import type { Step } from '../trace.ts';
import { field, isListNodeObj, nodeValText, refOf } from '../values.ts';
import { nodeStates, pointerLabels, type NodeState } from './states.ts';

export const L_DX = 86;
export const L_DY = 96;
export const L_R = 19;
const PAD_X = 54;
const PAD_TOP = 62;
const PAD_BOTTOM = 50;

interface Pos { row: number; col: number }

export interface LinkedPrep {
  mode: 'fixed' | 'chain';
  fixed: Map<number, Pos> | null;
  perStep: Map<number, Pos>[] | null;
  minCol: number;
  maxCol: number;
  rows: number;
  width: number;
  height: number;
  doubly: boolean;
  random: boolean;
}

const nextOf = (step: Step, id: number) => {
  const r = refOf(field(step.heap[String(id)], 'next'));
  return r !== null && isListNodeObj(step.heap[String(r)]) ? r : null;
};
const listIds = (step: Step) =>
  Object.keys(step.heap)
    .map(Number)
    .filter((id) => isListNodeObj(step.heap[String(id)]));

export function prepareLinked(an: Pick<Analysis, 'steps' | 'firstSeen' | 'view'>): LinkedPrep | null {
  const { steps, firstSeen } = an;
  const all = new Set<number>();
  let doubly = false;
  let random = false;
  for (const s of steps) {
    for (const id of listIds(s)) {
      all.add(id);
      const obj = s.heap[String(id)];
      if (obj.kind === 'obj' && obj.fields.some((f) => f[0] === 'prev')) doubly = true;
      if (obj.kind === 'obj' && obj.fields.some((f) => f[0] === 'random')) random = true;
    }
  }
  if (!all.size) return null;
  const mode = an.view.linked ?? (doubly ? 'chain' : 'fixed');
  const seenAt = (id: number) => firstSeen.get(id) ?? 0;

  if (mode === 'chain') {
    const perStep = steps.map((s) => chainLayout(s, seenAt));
    let rows = 1;
    let maxCol = 0;
    for (const m of perStep) for (const p of m.values()) {
      rows = Math.max(rows, p.row + 1);
      maxCol = Math.max(maxCol, p.col);
    }
    return { mode, fixed: null, perStep, minCol: 0, maxCol, rows, ...size(0, maxCol, rows), doubly, random };
  }

  const pos = new Map<number, Pos>();
  const occupied = new Map<string, number>();
  const place = (id: number, row: number, col: number) => {
    pos.set(id, { row, col });
    occupied.set(`${row}:${col}`, id);
  };
  let rows = 0;
  // 1. Chains reachable from the driver's variables at the start (inputs), in input order.
  const s0 = steps[0];
  const heads: number[] = [];
  for (const [, v] of s0.frames[0].vars) {
    const r = refOf(v);
    if (r === null) continue;
    const obj = s0.heap[String(r)];
    if (isListNodeObj(obj)) heads.push(r);
    else if (obj && (obj.kind === 'list' || obj.kind === 'tuple')) for (const x of obj.items) {
      const rr = refOf(x);
      if (rr !== null && isListNodeObj(s0.heap[String(rr)])) heads.push(rr);
    }
  }
  for (const h of heads) {
    if (pos.has(h)) continue;
    const row = rows++;
    let col = 0;
    for (let cur: number | null = h; cur !== null && !pos.has(cur); cur = nextOf(s0, cur)) place(cur, row, col++);
  }
  // 2. Everything else, in order of appearance.
  let createdRow = -1;
  const nextFree = (row: number) => {
    let c = 0;
    while (occupied.has(`${row}:${c}`)) c++;
    return c;
  };
  const rest = [...all].filter((id) => !pos.has(id)).sort((a, b) => seenAt(a) - seenAt(b) || a - b);
  for (const id of rest) {
    const s = seenAt(id);
    const nxt = nextOf(steps[s], id);
    const np = nxt !== null ? pos.get(nxt) : undefined;
    if (np && !occupied.has(`${np.row}:${np.col - 1}`)) {
      place(id, np.row, np.col - 1); // dummy = ListNode(0, head): just before head
      continue;
    }
    let placed = false;
    for (let k = s; k < Math.min(steps.length, s + 4) && !placed; k++) {
      for (const [pid, pp] of pos) {
        if (nextOf(steps[k], pid) === id && !occupied.has(`${pp.row}:${pp.col + 1}`)) {
          place(id, pp.row, pp.col + 1); // tail.next = ListNode(x): right after its predecessor
          placed = true;
          break;
        }
      }
    }
    if (placed) continue;
    if (createdRow < 0) createdRow = rows++;
    place(id, createdRow, nextFree(createdRow));
  }
  let minCol = 0;
  let maxCol = 0;
  for (const p of pos.values()) {
    minCol = Math.min(minCol, p.col);
    maxCol = Math.max(maxCol, p.col);
  }
  return { mode, fixed: pos, perStep: null, minCol, maxCol, rows: Math.max(1, rows), ...size(minCol, maxCol, Math.max(1, rows)), doubly, random };
}

function size(minCol: number, maxCol: number, rows: number) {
  return {
    // one extra column on each side for "None" terminators
    width: PAD_X * 2 + (maxCol - minCol + 2) * L_DX,
    height: PAD_TOP + (rows - 1) * L_DY + PAD_BOTTOM,
  };
}

function chainLayout(step: Step, seenAt: (id: number) => number): Map<number, Pos> {
  const ids = listIds(step);
  const incoming = new Set<number>();
  for (const id of ids) {
    const n = nextOf(step, id);
    if (n !== null) incoming.add(n);
  }
  const out = new Map<number, Pos>();
  let row = 0;
  const heads = ids.filter((id) => !incoming.has(id)).sort((a, b) => seenAt(a) - seenAt(b) || a - b);
  const walk = (h: number) => {
    let col = 0;
    for (let cur: number | null = h; cur !== null && !out.has(cur); cur = nextOf(step, cur)) out.set(cur, { row, col: col++ });
    row++;
  };
  heads.forEach(walk);
  for (const id of ids.sort((a, b) => seenAt(a) - seenAt(b))) if (!out.has(id)) walk(id); // pure cycles
  return out;
}

export interface LinkedNodeScene { id: number; x: number; y: number; val: string; state: NodeState; labels: string[]; badge?: { text: string; fresh: boolean } }
export interface ArrowScene { key: string; d: string; kind: 'next' | 'prev' | 'random'; hot: boolean }
export interface NoneScene { key: string; x: number; y: number; d: string }

export interface LinkedScene {
  kind: 'linked';
  key: string;
  title: string;
  nodes: LinkedNodeScene[];
  arrows: ArrowScene[];
  nones: NoneScene[];
  width: number;
  height: number;
  /** What is drawn at this step (room is kept for nodes that come later): centred on screen. */
  drawn: { x0: number; x1: number; y0: number; y1: number };
  focus: { x: number; y: number } | null;
}

/** The nodes and "None" ends, with the same margins the layout keeps around its columns and rows. */
function drawnBox(nodes: { x: number; y: number }[], nones: { x: number; y: number }[]) {
  const pts = [...nodes, ...nones];
  if (!pts.length) return { x0: 0, x1: Infinity, y0: 0, y1: Infinity };
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  return { x0: Math.min(...xs) - PAD_X - L_DX / 2, x1: Math.max(...xs) + PAD_X + L_DX / 2, y0: Math.min(...ys) - PAD_TOP, y1: Math.max(...ys) + PAD_BOTTOM };
}

const curve = (x1: number, y1: number, c1x: number, c1y: number, c2x: number, c2y: number, x2: number, y2: number) =>
  `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

/** An arrow between two node centers, as one cubic curve (so Motion can morph between any two). */
function arrowPath(a: { x: number; y: number }, b: { x: number; y: number }, offset: number, kind: 'next' | 'prev' | 'random'): string {
  const R = L_R + 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (dx === 0 && dy === 0) {
    // self loop above the node
    return curve(a.x - 8, a.y - R, a.x - 34, a.y - 58, a.x + 34, a.y - 58, a.x + 8, a.y - R - 3);
  }
  if (kind === 'random') {
    const dir = a.y <= PAD_TOP + 1 ? -1 : 1;
    const h = 30 + Math.min(40, Math.abs(dx) * 0.2);
    return curve(a.x + 4, a.y + dir * R, a.x + dx * 0.25, a.y + dir * (R + h), b.x - dx * 0.25, b.y + dir * (R + h), b.x - 4, b.y + dir * (R + 4));
  }
  if (dy === 0 && Math.abs(dx) <= L_DX * 1.05) {
    const s = Math.sign(dx);
    const x1 = a.x + s * R;
    const x2 = b.x - s * (R + 4);
    const y = a.y + offset;
    return curve(x1, y, x1 + (x2 - x1) / 3, y, x1 + (2 * (x2 - x1)) / 3, y, x2, y);
  }
  if (dy === 0) {
    // skip along the same row: forward arcs below, backward arcs above
    const dir = dx > 0 ? 1 : -1;
    const h = 22 + Math.min(46, Math.abs(dx) * 0.16);
    return curve(a.x, a.y + dir * R, a.x + dx * 0.15, a.y + dir * (R + h), b.x - dx * 0.15, b.y + dir * (R + h), b.x, b.y + dir * (R + 4));
  }
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const x1 = a.x + ux * R;
  const y1 = a.y + uy * R;
  const x2 = b.x - ux * (R + 4);
  const y2 = b.y - uy * (R + 4);
  return curve(x1, y1, x1 + (x2 - x1) / 3, y1 + (y2 - y1) / 3, x1 + (2 * (x2 - x1)) / 3, y1 + (2 * (y2 - y1)) / 3, x2, y2);
}

export function buildLinked(an: Analysis, index: number): LinkedScene | null {
  const prep = an.linked;
  if (!prep) return null;
  const step = an.steps[index];
  const heap = step.heap;
  const layout = prep.mode === 'fixed' ? prep.fixed! : prep.perStep![index];
  const xy = (p: Pos) => ({ x: PAD_X + (p.col - prep.minCol + 0.5) * L_DX, y: PAD_TOP + p.row * L_DY });
  const st = nodeStates(an, index);
  const labels = pointerLabels(an, index, (id) => isListNodeObj(heap[String(id)]));
  const ids = listIds(step).filter((id) => layout.has(id));
  const at = new Map(ids.map((id) => [id, xy(layout.get(id)!)]));
  const occupied = new Set([...layout.entries()].filter(([id]) => at.has(id)).map(([, p]) => `${p.row}:${p.col}`));

  const nodes: LinkedNodeScene[] = ids.map((id) => {
    const p = at.get(id)!;
    const d = st.done.get(id);
    return {
      id,
      ...p,
      val: nodeValText(heap, id),
      state: st.nodeState(id),
      labels: labels.get(id) ?? [],
      badge: d?.text !== undefined ? { text: d.text, fresh: d.fresh } : undefined,
    };
  });
  const hot = (id: number) => {
    const s = st.nodeState(id);
    return s === 'current' || s === 'active' || (labels.get(id)?.length ?? 0) > 0;
  };
  const arrows: ArrowScene[] = [];
  const nones: NoneScene[] = [];
  const edgeSet = new Set<string>();
  for (const id of ids) {
    const n = refOf(field(heap[String(id)], 'next'));
    if (n !== null && at.has(n)) edgeSet.add(`${id}>${n}`);
  }
  for (const id of ids) {
    const obj = heap[String(id)];
    const a = at.get(id)!;
    const pos = layout.get(id)!;
    for (const kind of ['next', 'prev', 'random'] as const) {
      if (kind === 'prev' && !prep.doubly) continue;
      if (kind === 'random' && !prep.random) continue;
      const v = field(obj, kind);
      const t = refOf(v);
      if (t !== null && at.has(t)) {
        const offset = kind === 'prev' ? 5 : kind === 'next' && edgeSet.has(`${t}>${id}`) ? -5 : prep.doubly ? -5 : 0;
        arrows.push({ key: `${kind}${id}`, d: arrowPath(a, at.get(t)!, offset, kind), kind, hot: kind === 'next' && hot(id) });
      } else if (kind === 'next' && v === null) {
        // "None" terminator: to the right if that slot is free, else to the left, else below.
        const right = !occupied.has(`${pos.row}:${pos.col + 1}`);
        const left = !occupied.has(`${pos.row}:${pos.col - 1}`);
        const R = L_R + 2;
        if (right || left) {
          const s = right ? 1 : -1;
          const x = a.x + s * 62;
          const y = a.y + (prep.doubly ? -5 : 0);
          const x1 = a.x + s * R;
          const x2 = a.x + s * 44;
          nones.push({ key: `none${id}`, x, y: a.y, d: curve(x1, y, x1 + s * 6, y, x2 - s * 6, y, x2, y) });
        } else {
          nones.push({ key: `none${id}`, x: a.x, y: a.y + 44, d: curve(a.x, a.y + R, a.x, a.y + R + 6, a.x, a.y + 26, a.x, a.y + 32) });
        }
      }
    }
  }
  const focusNode = nodes.find((n) => n.state === 'current') ?? nodes.find((n) => n.labels.length);
  return {
    kind: 'linked',
    key: 'linked',
    title: prep.doubly ? 'Doubly linked list' : 'Linked list',
    nodes,
    arrows,
    nones,
    width: prep.width,
    height: prep.height,
    drawn: drawnBox(nodes, nones),
    focus: focusNode ? { x: focusNode.x, y: focusNode.y } : null,
  };
}
