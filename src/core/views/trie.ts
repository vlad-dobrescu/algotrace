// Tries and n-ary trees: objects with a `children` dict ({'a': node}) or list ([node, None, ...]).
// Edges are labelled with the dict key (the character). A node whose flag is set (endOfWord,
// isEnd, word, ...) is drawn as a word end.

import type { Analysis } from '../analysis.ts';
import { layoutTidy } from '../layout/tidy.ts';
import type { HeapObject, Step } from '../trace.ts';
import { field, formatValue, getObj, isTrieNodeObj, refOf, type Heap } from '../values.ts';
import { nodeStates, pointerLabels, type NodeState } from './states.ts';

const NODE_W = 40;
const LEVEL_H = 76; // room for a node's info line above the edge character

const trieIds = (step: Step) =>
  Object.keys(step.heap)
    .map(Number)
    .filter((id) => isTrieNodeObj(step.heap[String(id)], step.heap));

/** Child ids with their edge labels. List children: index -> letter when there are 26 slots. */
function childrenOf(obj: HeapObject | undefined, heap: Heap): { id: number; label: string }[] {
  const c = getObj(heap, field(obj, 'children'));
  if (!c) return [];
  if (c.kind === 'dict') {
    return c.entries
      .map(([k, v]) => ({ id: refOf(v), label: typeof k === 'string' ? k : formatValue(k, heap) }))
      .filter((x): x is { id: number; label: string } => x.id !== null && isTrieNodeObj(heap[String(x.id)], heap));
  }
  if (c.kind === 'list') {
    const out: { id: number; label: string }[] = [];
    c.items.forEach((v, i) => {
      const id = refOf(v);
      if (id !== null && isTrieNodeObj(heap[String(id)], heap)) out.push({ id, label: c.items.length === 26 ? String.fromCharCode(97 + i) : String(i) });
    });
    return out;
  }
  return [];
}

/** Word end: a true boolean field or a non-empty `word` string. Info: a counter or the stored word. */
function marksOf(obj: HeapObject | undefined): { end: boolean; info: string | null } {
  let end = false;
  let info: string | null = null;
  if (!obj || obj.kind !== 'obj') return { end, info };
  for (const [k, v] of obj.fields) {
    if (k === 'children') continue;
    if (v === true) end = true;
    else if (typeof v === 'string' && v && /word/i.test(k)) {
      end = true;
      info = v;
    } else if (typeof v === 'number' && /count|cnt|freq|pass|prefix/i.test(k)) info = `${k}=${v}`;
  }
  return { end, info };
}

/** `fit[i]`: the room the trie has needed up to step i (it only grows); `used[i]`: its width at step i. */
export interface TriePrep { fit: { width: number; height: number }[]; used: number[]; layouts: Map<number, { x: number; y: number }>[] }

function layoutStep(step: Step, firstSeen: Map<number, number>) {
  const ids = trieIds(step);
  if (!ids.length) return { nodes: new Map<number, { x: number; y: number }>(), width: 0, height: 0 };
  const isChild = new Set<number>();
  const kids = new Map<number, number[]>();
  for (const id of ids) {
    const cs = childrenOf(step.heap[String(id)], step.heap).map((c) => c.id);
    kids.set(id, cs);
    for (const c of cs) isChild.add(c);
  }
  const roots = ids.filter((id) => !isChild.has(id)).sort((a, b) => (firstSeen.get(a) ?? 0) - (firstSeen.get(b) ?? 0) || a - b);
  const lay = layoutTidy(roots, (id) => kids.get(id) ?? [], { nodeWidth: () => NODE_W, levelHeight: LEVEL_H, gap: 8, padTop: 44, padBottom: 34 });
  return { nodes: new Map([...lay.nodes].map(([id, n]) => [id, { x: n.x, y: n.y }])), width: lay.width, height: lay.height };
}

export function prepareTrie(an: Pick<Analysis, 'steps' | 'firstSeen'>): TriePrep | null {
  if (!an.steps.some((s) => trieIds(s).length)) return null;
  const layouts = an.steps.map((s) => layoutStep(s, an.firstSeen));
  const fit: { width: number; height: number }[] = [];
  layouts.forEach((l, i) => fit.push({ width: Math.max(fit[i - 1]?.width ?? 0, l.width), height: Math.max(fit[i - 1]?.height ?? 0, l.height) }));
  return { fit, used: layouts.map((l) => l.width), layouts: layouts.map((l) => l.nodes) };
}

export interface TrieNodeScene { id: number; x: number; y: number; val: string; end: boolean; info: string | null; state: NodeState; labels: string[]; badge?: { text: string; fresh: boolean } }
export interface TrieEdgeScene { key: string; x1: number; y1: number; x2: number; y2: number; label: string; hot: boolean }

export interface TrieScene {
  kind: 'trie';
  key: string;
  title: string;
  nodes: TrieNodeScene[];
  edges: TrieEdgeScene[];
  width: number;
  height: number;
  used: number;
  focus: { x: number; y: number } | null;
}

export function buildTrie(an: Analysis, index: number): TrieScene | null {
  const prep = an.trie;
  if (!prep) return null;
  const step = an.steps[index];
  const heap = step.heap;
  const pos = prep.layouts[index];
  const st = nodeStates(an, index);
  const labels = pointerLabels(an, index, (id) => isTrieNodeObj(heap[String(id)], heap));
  const nodes: TrieNodeScene[] = [];
  const edges: TrieEdgeScene[] = [];
  for (const [id, p] of pos) {
    const obj = heap[String(id)];
    const v = field(obj, 'val') ?? field(obj, 'char') ?? field(obj, 'ch');
    const d = st.done.get(id);
    nodes.push({
      id,
      ...p,
      val: v === undefined || v === null ? '' : formatValue(v, heap, { nodeAsVal: true }),
      ...marksOf(obj),
      state: st.nodeState(id),
      labels: labels.get(id) ?? [],
      badge: d?.text !== undefined ? { text: d.text, fresh: d.fresh } : undefined,
    });
    for (const c of childrenOf(obj, heap)) {
      const q = pos.get(c.id);
      if (q) edges.push({ key: `t${c.id}`, x1: p.x, y1: p.y, x2: q.x, y2: q.y, label: c.label, hot: false });
    }
  }
  const labelled = new Set(nodes.filter((n) => n.labels.length || n.state === 'current' || n.state === 'active').map((n) => n.id));
  for (const e of edges) e.hot = labelled.has(Number(e.key.slice(1)));
  const f = nodes.find((n) => n.state === 'current') ?? nodes.find((n) => n.labels.length);
  return { kind: 'trie', key: 'trie', title: 'Trie', nodes, edges, width: prep.fit[index].width, height: prep.fit[index].height, used: prep.used[index], focus: f ? { x: f.x, y: f.y } : null };
}
