// Everything the UI draws for one step, as plain data. Pure: no React, no DOM.

import type { Analysis } from './analysis.ts';
import { buildPanel, lineAccesses, type PanelContext, type PanelScene } from './panels.ts';
import type { Frame, HeapObject, Span, Step, StepEvent, Value, VarKind } from './trace.ts';
import { formatValue, getObj, isCallable, isNodeObj, isRef, nodeValText, refOf, type Heap } from './values.ts';
import { buildGraph, type GraphScene } from './views/graph.ts';
import { buildLinked, type LinkedScene } from './views/linked.ts';
import { buildRecursion, type RecursionScene } from './views/recursion.ts';
import { short } from './views/states.ts';
import { buildTree, type TreeScene } from './views/tree.ts';
import { buildTrie, type TrieScene } from './views/trie.ts';

export type { NodeState } from './views/states.ts';
export type { NodeScene, NullScene, EdgeScene, TreeTitle, TreeScene } from './views/tree.ts';
export type { PanelScene } from './panels.ts';

/** A big structure drawn on the canvas (each gets its own zoomable viewport). */
export type ViewScene = TreeScene | LinkedScene | TrieScene | GraphScene | RecursionScene;

export interface VarScene { name: string; text: string; kind: VarKind; changed: boolean; old?: string; node?: number; ref?: number }
export interface FrameScene {
  id: number;
  name: string;
  title: string;
  line: number | null;
  vars: VarScene[];
  isTop: boolean;
  isMain: boolean;
  returning?: string;
}

export type CurrentKind = 'next' | 'call' | 'return' | 'resume' | 'error';
export interface CodeScene {
  current: { line: number; kind: CurrentKind } | null;
  prev: number | null;
  callSite: Span | null; // where the running call was made from
  resultSite: { span: Span; text: string } | null; // on 'resume': the call that just produced a value
  returnText: string | null;
}

export interface Narration { tag: string; text: string; code?: string }
export interface Change { text: string; kind: 'set' | 'add' | 'remove' | 'change' }

export interface Scene {
  index: number;
  event: StepEvent;
  depth: number;
  views: ViewScene[];
  panels: PanelScene[];
  frames: FrameScene[];
  code: CodeScene;
  narration: Narration;
  changes: Change[];
  stdout: string;
}

/** `name(a=1, b=[1, 2])` with the arguments the call was made with. */
export function callTitle(an: Analysis, frame: Frame, heap: Heap): string {
  if (frame.id === 0) return 'main';
  const meta = an.frameMeta.get(frame.id);
  const metaHeap = meta ? an.steps[meta.callStep].heap : heap;
  const args = (meta?.args ?? []).map(([n, v]) => `${n}=${short(v, metaHeap)}`).join(', ');
  return `${frame.name}(${args})`;
}

export function spanText(lines: string[], span: Span): string {
  if (span.line === span.endLine) return (lines[span.line - 1] ?? '').slice(span.col, span.endCol);
  const parts = [(lines[span.line - 1] ?? '').slice(span.col)];
  for (let l = span.line + 1; l < span.endLine; l++) parts.push(lines[l - 1] ?? '');
  parts.push((lines[span.endLine - 1] ?? '').slice(0, span.endCol));
  return parts.map((p) => p.trim()).join(' ');
}

export function buildScene(an: Analysis, index: number): Scene {
  const step = an.steps[index];
  const prev = index > 0 ? an.steps[index - 1] : null;
  const ctx: PanelContext = {
    step,
    prev,
    facts: an.facts,
    access: lineAccesses(step, an.facts),
    axis: an.axis,
    coordPanels: an.coordPanels,
    cursors: an.loops[index]?.cursors ?? [],
    stale: an.loops[index]?.stale ?? new Set(),
  };
  const panels = an.panels.filter((p) => !p.drawnElsewhere).map((p) => buildPanel(p, ctx));
  const inList = new Set<number>();
  for (const p of panels) {
    if (p.type === 'list' || p.type === 'stack' || p.type === 'queue' || p.type === 'heap' || p.type === 'string') {
      for (const c of p.cells) if (c.node !== undefined) inList.add(c.node);
    } else if (p.type === 'set') for (const c of p.items) if (c.node !== undefined) inList.add(c.node);
  }
  const views: ViewScene[] = [];
  const tree = buildTree(an, index, inList);
  if (tree) views.push(tree);
  const linked = buildLinked(an, index);
  if (linked) views.push(linked);
  const trie = buildTrie(an, index);
  if (trie) views.push(trie);
  for (const g of an.graphs) views.push(buildGraph(an, g, index));
  const rec = buildRecursion(an, index);
  if (rec) views.push(rec);

  return {
    index,
    event: step.event,
    depth: step.frames.length - 1,
    views,
    panels,
    frames: buildFrames(an, index),
    code: buildCode(an, index),
    narration: buildNarration(an, index),
    changes: buildChanges(an, index),
    stdout: an.trace.stdout.slice(0, step.out),
  };
}

function buildFrames(an: Analysis, index: number): FrameScene[] {
  const step = an.steps[index];
  const prev = index > 0 ? an.steps[index - 1] : null;
  const prevFrames = new Map((prev?.frames ?? []).map((f) => [f.id, f]));
  const top = step.frames[step.frames.length - 1];
  const out: FrameScene[] = [];
  for (const frame of [...step.frames].reverse()) {
    const before = prevFrames.get(frame.id);
    const vars: VarScene[] = [];
    for (const [name, v, kind] of frame.vars) {
      if (isCallable(v)) continue;
      const obj = getObj(step.heap, v);
      if (name === 'self' && obj?.kind === 'obj' && obj.fields.length === 0) continue;
      const text = formatValue(v, step.heap, { maxItems: 8 });
      let changed = false;
      let oldText: string | undefined;
      if (before && step.event !== 'call') {
        const old = before.vars.find((x) => x[0] === name);
        oldText = old ? formatValue(old[1], prev!.heap, { maxItems: 8 }) : undefined;
        changed = !old || oldText !== text;
      }
      const node = isRef(v) && isNodeObj(obj, step.heap) ? v.ref : undefined;
      vars.push({ name, text, kind, changed, old: changed && oldText !== undefined && !getObj(step.heap, v) ? oldText : undefined, node, ref: isRef(v) ? v.ref : undefined });
    }
    out.push({
      id: frame.id,
      name: frame.name,
      title: callTitle(an, frame, step.heap),
      line: frame.line,
      vars,
      isTop: frame === top,
      isMain: frame.id === 0,
      returning: frame === top && step.event === 'return' ? short(step.retval, step.heap) : undefined,
    });
  }
  return out;
}

function buildCode(an: Analysis, index: number): CodeScene {
  const step = an.steps[index];
  const top = step.frames[step.frames.length - 1];
  const scene: CodeScene = { current: null, prev: null, callSite: null, resultSite: null, returnText: null };
  if (step.line === null || top.id === 0) return scene;
  const kind: CurrentKind =
    step.event === 'call'
      ? 'call'
      : step.event === 'return'
        ? 'return'
        : step.event === 'resume'
          ? 'resume'
          : step.event === 'exception' || step.event === 'unwind'
            ? 'error'
            : 'next';
  scene.current = { line: step.line, kind };
  scene.prev = an.prevLine[index];
  if (step.event !== 'resume') scene.callSite = top.callSite ?? null;
  if (step.event === 'return') scene.returnText = short(step.retval, step.heap);
  if (step.event === 'resume' && step.returned !== undefined) {
    const span = an.frameMeta.get(step.returned)?.callSite;
    if (span) scene.resultSite = { span, text: short(step.retval, step.heap) };
  }
  return scene;
}

function describeArgs(step: Step, frame: Frame): string {
  const parts: string[] = [];
  for (const [name, src] of Object.entries(frame.argSources ?? {})) {
    if (src.parent === undefined || (src.field !== 'left' && src.field !== 'right')) continue;
    if (!isNodeObj(step.heap[String(src.parent)], step.heap)) continue;
    const parent = nodeValText(step.heap, src.parent);
    const v = frame.vars.find((x) => x[0] === name)?.[1];
    parts.push(
      v === null
        ? `\`${name}\` is the empty ${src.field} slot of ${parent} (None)`
        : `\`${name}\` is the ${src.field} child of ${parent}`,
    );
  }
  return parts.length ? `: ${parts.join(', ')}` : '';
}

export function buildNarration(an: Analysis, index: number): Narration {
  const step = an.steps[index];
  const top = step.frames[step.frames.length - 1];
  const heap = step.heap;
  switch (step.event) {
    case 'start':
      return { tag: 'start', text: 'Inputs are ready. Press Play (Space) or step forward (→) to start.' };
    case 'call':
      return { tag: 'call', text: `Call \`${callTitle(an, top, heap)}\`${describeArgs(step, top)}.` };
    case 'line': {
      const note = an.noteForLine.get(step.line!);
      const code = (an.lines[step.line! - 1] ?? '').trim();
      return { tag: `line ${step.line}`, text: note ?? 'Runs this line next.', code };
    }
    case 'return':
      return { tag: 'return', text: `\`${callTitle(an, top, heap)}\` returns \`${short(step.retval, heap)}\`.` };
    case 'resume': {
      const meta = step.returned !== undefined ? an.frameMeta.get(step.returned) : undefined;
      const expr = meta?.callSite ? spanText(an.lines, meta.callSite) : meta?.name;
      return {
        tag: 'back',
        text: `Back in \`${callTitle(an, top, heap)}\`: \`${expr}\` gave \`${short(step.retval, heap)}\`.`,
      };
    }
    case 'exception':
      return { tag: 'error', text: `Raised \`${step.exc ?? 'an exception'}\`.` };
    case 'unwind':
      return { tag: 'error', text: `\`${callTitle(an, top, heap)}\` exits because of the exception.` };
    case 'end': {
      const t = an.trace;
      if (t.error) return { tag: 'error', text: `Stopped: ${t.error.message}` };
      return { tag: 'done', text: `Finished. Output: \`${t.output}\`` };
    }
  }
}

// ---- what the previous line changed ----------------------------------------------------------

const MAX_CHANGES = 5;

function diffContainer(name: string, a: HeapObject, ah: Heap, b: HeapObject, bh: Heap, out: Change[]) {
  const t = (v: Value, h: Heap) => formatValue(v, h, { nodeAsVal: true, maxItems: 4 });
  if ((a.kind === 'list' || a.kind === 'tuple') && (b.kind === 'list' || b.kind === 'tuple')) {
    const x = a.items.map((v) => t(v, ah));
    const y = b.items.map((v) => t(v, bh));
    if (y.length === x.length + 1 && x.every((v, i) => v === y[i])) out.push({ kind: 'add', text: `${name} ← ${y[y.length - 1]} (appended)` });
    else if (y.length === x.length + 1 && x.every((v, i) => v === y[i + 1])) out.push({ kind: 'add', text: `${name} ← ${y[0]} (at the front)` });
    else if (y.length === x.length - 1 && y.every((v, i) => v === x[i])) out.push({ kind: 'remove', text: `${name} → ${x[x.length - 1]} (popped from the end)` });
    else if (y.length === x.length - 1 && y.every((v, i) => v === x[i + 1])) out.push({ kind: 'remove', text: `${name} → ${x[0]} (popped from the front)` });
    else if (y.length === x.length) {
      const diff = y.map((v, i) => (v !== x[i] ? i : -1)).filter((i) => i >= 0);
      if (diff.length === 2 && x[diff[0]] === y[diff[1]] && x[diff[1]] === y[diff[0]]) out.push({ kind: 'change', text: `${name}: swapped [${diff[0]}] and [${diff[1]}]` });
      else for (const i of diff.slice(0, 3)) out.push({ kind: 'change', text: `${name}[${i}]: ${x[i]} → ${y[i]}` });
    } else if (x.join() !== y.join()) out.push({ kind: 'change', text: `${name}: length ${x.length} → ${y.length}` });
    return;
  }
  if (a.kind === 'dict' && b.kind === 'dict') {
    const x = new Map(a.entries.map(([k, v]) => [t(k, ah), t(v, ah)]));
    const y = new Map(b.entries.map(([k, v]) => [t(k, bh), t(v, bh)]));
    for (const [k, v] of y) {
      if (!x.has(k)) out.push({ kind: 'add', text: `${name}[${k}] = ${v}` });
      else if (x.get(k) !== v) out.push({ kind: 'change', text: `${name}[${k}]: ${x.get(k)} → ${v}` });
    }
    for (const k of x.keys()) if (!y.has(k)) out.push({ kind: 'remove', text: `del ${name}[${k}]` });
    return;
  }
  if (a.kind === 'set' && b.kind === 'set') {
    const x = new Set(a.items.map((v) => t(v, ah)));
    const y = new Set(b.items.map((v) => t(v, bh)));
    for (const v of y) if (!x.has(v)) out.push({ kind: 'add', text: `${name} + ${v}` });
    for (const v of x) if (!y.has(v)) out.push({ kind: 'remove', text: `${name} − ${v}` });
  }
}

/** What the line that just ran did, in the running frame: `k: 3 → 2`, `stack ← 4 (appended)`. */
export function buildChanges(an: Analysis, index: number): Change[] {
  const step = an.steps[index];
  if (index === 0 || (step.event !== 'line' && step.event !== 'return')) return [];
  const prev = an.steps[index - 1];
  const top = step.frames[step.frames.length - 1];
  const before = prev.frames.find((f) => f.id === top.id);
  if (!before) return [];
  const out: Change[] = [];
  const t = (v: Value | undefined, h: Heap) => formatValue(v, h, { nodeAsVal: true, maxItems: 4 });
  const seenObjs = new Set<number>();
  const visit = (name: string, now: Value, was: Value | undefined) => {
    if (isCallable(now) || (an.hidden.has(name) && name !== 'self')) return;
    if (was === undefined) {
      out.push({ kind: 'set', text: `${name} = ${t(now, step.heap)}` });
      return;
    }
    const a = getObj(prev.heap, was);
    const b = getObj(step.heap, now);
    const ra = refOf(was);
    const rb = refOf(now);
    if (a && b && ra === rb && ra !== null && !isNodeObj(b, step.heap)) {
      if (seenObjs.has(ra)) return;
      seenObjs.add(ra);
      if (b.kind === 'obj') {
        for (const [f, v] of b.fields) {
          const old = a.kind === 'obj' ? a.fields.find((x) => x[0] === f)?.[1] : undefined;
          visit(name === 'self' ? `self.${f}` : `${name}.${f}`, v, old);
        }
        return;
      }
      diffContainer(name, a, prev.heap, b, step.heap, out);
      return;
    }
    if (a && b && ra === rb && isNodeObj(b, step.heap)) {
      // node fields: cur.next = prev, node.left = ...
      if (seenObjs.has(ra!)) return;
      seenObjs.add(ra!);
      if (b.kind === 'obj' && a.kind === 'obj') {
        for (const [f, v] of b.fields) {
          const old = a.fields.find((x) => x[0] === f)?.[1];
          if (old !== undefined && t(old, prev.heap) !== t(v, step.heap) && (refOf(old) !== refOf(v) || !isRef(v))) {
            const id = `${name}.${f}`;
            out.push({ kind: 'change', text: `${id}: ${t(old, prev.heap)} → ${t(v, step.heap)}` });
          }
        }
      }
      return;
    }
    const x = t(was, prev.heap);
    const y = t(now, step.heap);
    if (x !== y || ra !== rb) out.push({ kind: 'change', text: `${name}: ${x} → ${y}` });
  };
  for (const [name, v] of top.vars) visit(name, v, before.vars.find((x) => x[0] === name)?.[1]);
  return out.slice(0, MAX_CHANGES);
}
