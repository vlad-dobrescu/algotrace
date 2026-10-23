// Recursion tree: one node per call of a recursive function, children = the calls it made.
// Laid out once for the whole run, so the tree grows into fixed places as calls happen.

import type { Analysis } from '../analysis.ts';
import { layoutTidy } from '../layout/tidy.ts';
import { fillTemplate, formatValue } from '../values.ts';
import type { NodeState } from './states.ts';

const MAX_CALLS = 400;
const LEVEL_H = 64;
const callWidth = (label: string) => Math.max(34, Math.min(190, label.length * 7 + 18));

interface CallNode { id: number; parent: number | null; func: string; label: string; callStep: number; returnStep: number | null; value: string | null; error: boolean }

export interface RecursionPrep {
  calls: Map<number, CallNode>;
  pos: Map<number, { x: number; y: number }>;
  width: number;
  height: number;
  truncated: number; // calls left out (over MAX_CALLS)
  funcs: string[];
}

export function prepareRecursion(an: Analysis): RecursionPrep | null {
  const rec = an.facts.recursive;
  if (!rec.size) return null;
  const calls = new Map<number, CallNode>();
  const kids = new Map<number, number[]>();
  const roots: number[] = [];
  let truncated = 0;
  const funcs = new Set<string>();
  for (const meta of an.frameMeta.values()) {
    if (!rec.has(meta.name)) continue;
    if (calls.size >= MAX_CALLS) {
      truncated++;
      continue;
    }
    funcs.add(meta.name);
    const frames = an.steps[meta.callStep].frames;
    let parent: number | null = null;
    for (let i = frames.length - 2; i >= 1; i--) {
      if (rec.has(frames[i].name) && calls.has(frames[i].id)) {
        parent = frames[i].id;
        break;
      }
    }
    const step = an.steps[meta.callStep];
    const template = an.view.callLabel?.[meta.name];
    const label = template
      ? fillTemplate(template, step, step.frames)
      : meta.args.map(([, v]) => formatValue(v, step.heap, { nodeAsVal: true, maxItems: 6 })).join(', ');
    calls.set(meta.id, { id: meta.id, parent, func: meta.name, label, callStep: meta.callStep, returnStep: null, value: null, error: false });
    if (parent === null) roots.push(meta.id);
    else kids.set(parent, [...(kids.get(parent) ?? []), meta.id]);
  }
  if (!calls.size) return null;
  if (funcs.size > 1) for (const c of calls.values()) c.label = `${c.func}(${c.label})`;
  for (const r of an.returns) {
    const c = calls.get(r.frameId);
    if (c) {
      c.returnStep = r.step;
      c.value = an.procedures.has(r.func) ? null : formatValue(r.value, an.steps[r.step].heap, { nodeAsVal: true, maxItems: 6 });
    }
  }
  an.steps.forEach((s, i) => {
    if (s.event !== 'unwind') return;
    const c = calls.get(s.frames[s.frames.length - 1].id);
    if (c) {
      c.returnStep = i;
      c.error = true;
    }
  });
  const width = (id: number) => callWidth(calls.get(id)!.label);
  const lay = layoutTidy(roots, (id) => kids.get(id) ?? [], { nodeWidth: width, levelHeight: LEVEL_H, gap: 10, padTop: 34, padBottom: 40 });
  const pos = new Map([...lay.nodes].map(([id, n]) => [id, { x: n.x, y: n.y }]));
  return { calls, pos, width: lay.width, height: lay.height, truncated, funcs: [...funcs] };
}

export interface CallScene { id: number; x: number; y: number; label: string; w: number; state: NodeState | 'error'; badge?: { text: string; fresh: boolean } }
export interface CallEdgeScene { key: string; x1: number; y1: number; x2: number; y2: number; hot: boolean }

export interface RecursionScene {
  kind: 'recursion';
  key: string;
  title: string;
  calls: CallScene[];
  edges: CallEdgeScene[];
  width: number;
  height: number;
  focus: { x: number; y: number } | null;
  note: string | null;
}

export function buildRecursion(an: Analysis, index: number): RecursionScene | null {
  const prep = an.recursion;
  if (!prep) return null;
  const step = an.steps[index];
  const onStack = new Set(step.frames.map((f) => f.id));
  const top = step.frames[step.frames.length - 1].id;
  const calls: CallScene[] = [];
  for (const c of prep.calls.values()) {
    if (c.callStep > index) continue;
    const p = prep.pos.get(c.id)!;
    const returned = c.returnStep !== null && c.returnStep < index && !onStack.has(c.id);
    const state: CallScene['state'] = c.id === top ? 'current' : onStack.has(c.id) ? 'active' : returned ? (c.error ? 'error' : 'done') : 'idle';
    calls.push({
      id: c.id,
      x: p.x,
      y: p.y,
      label: c.label,
      w: callWidth(c.label),
      state,
      badge: returned && c.value !== null ? { text: c.value, fresh: c.returnStep === index - 1 } : c.id === top && step.event === 'return' && c.value !== null ? { text: c.value, fresh: true } : undefined,
    });
  }
  const shown = new Set(calls.map((c) => c.id));
  const stateOf = new Map(calls.map((c) => [c.id, c.state]));
  const edges: CallEdgeScene[] = [];
  for (const c of calls) {
    const parent = prep.calls.get(c.id)!.parent;
    if (parent === null || !shown.has(parent)) continue;
    const a = prep.pos.get(parent)!;
    const s = stateOf.get(c.id);
    edges.push({ key: `c${c.id}`, x1: a.x, y1: a.y, x2: c.x, y2: c.y, hot: s === 'current' || s === 'active' });
  }
  const cur = calls.find((c) => c.state === 'current');
  const name = prep.funcs.length === 1 ? prep.funcs[0] : prep.funcs.join(' / ');
  return {
    kind: 'recursion',
    key: 'recursion',
    title: `Recursion tree · ${name}`,
    calls,
    edges,
    width: prep.width,
    height: prep.height,
    focus: cur ? { x: cur.x, y: cur.y } : calls.length ? { x: calls[calls.length - 1].x, y: calls[calls.length - 1].y } : null,
    note: prep.truncated ? `first ${prep.calls.size} calls shown (${prep.truncated} more)` : null,
  };
}
