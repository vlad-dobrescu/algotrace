// Whole-trace precomputation: everything a single step needs that depends on other steps
// (which node each call is "about", what has returned so far, first appearances, which panels and
// views exist and how much room they need, layouts that must stay put across steps...).

import { loopStates, type LoopState } from './cursors.ts';
import { deriveFacts, type Facts } from './facts.ts';
import { layoutForest, type ForestLayout } from './layout/binary-tree.ts';
import { discoverPanels, intervalAxis, type PanelInfo } from './panels.ts';
import type { LineNote, Problem, ViewConfig } from './problem.ts';
import type { Frame, Span, Step, Trace, Value } from './trace.ts';
import { findVar, formatValue, isNodeObj, isTreeNodeObj, resolvePath, treeNodeRef, valueKey, type Heap } from './values.ts';
import { prepareGraphs, type GraphPrep } from './views/graph.ts';
import { prepareLinked, type LinkedPrep } from './views/linked.ts';
import { prepareRecursion, type RecursionPrep } from './views/recursion.ts';
import { prepareTrie, type TriePrep } from './views/trie.ts';

/** What a call is working on: a node, or an empty child slot of a binary tree node (parent + side). */
export type Subject = { kind: 'node'; id: number } | { kind: 'null'; parent: number; side: string };

export interface FrameMeta {
  id: number;
  name: string;
  callStep: number;
  callSite?: Span;
  args: [string, Value][];
}

export interface ReturnRecord { step: number; frameId: number; func: string; subjects: Subject[]; value: Value }
export interface MarkRecord { step: number; node: number; badge?: string }

/** Variables that never get their own canvas panel. `result` is the output box's job. */
const DEFAULT_HIDDEN = ['self', 'result'];

export interface Analysis {
  problem: Problem;
  trace: Trace;
  steps: Step[];
  lines: string[];
  view: ViewConfig;
  facts: Facts;
  noteForLine: Map<number, string>;
  frameMeta: Map<number, FrameMeta>;
  constParams: Map<string, Set<string>>;
  procedures: Set<string>;
  firstSeen: Map<number, number>;
  prevLine: (number | null)[];
  returns: ReturnRecord[];
  marks: MarkRecord[];
  hidden: Set<string>;
  maxDepth: number;
  /** Per step: where each running `for x in container` loop is, and finished loop variables. */
  loops: LoopState[];
  // views
  panels: PanelInfo[];
  coordPanels: PanelInfo[];
  axis: { min: number; max: number };
  hasTrees: boolean;
  layouts: ForestLayout[];
  /** Room for the trees at each step: the most they have needed so far (see buildTree). */
  treeFit: { width: number; height: number }[];
  linked: LinkedPrep | null;
  trie: TriePrep | null;
  graphs: GraphPrep[];
  recursion: RecursionPrep | null;
  subjectsOf: (step: Step, frame: Frame) => Subject[];
}

const isSelf = (name: string) => name === 'self' || name === 'cls';
const nodeRef = (heap: Heap, v: Value | undefined): number | null =>
  typeof v === 'object' && v !== null && 'ref' in v && isNodeObj(heap[String(v.ref)], heap) ? v.ref : null;

/** The note for each source line: an exact match on the trimmed line first, else the first note whose text it contains. */
export function lineNotes(lines: string[], notes: LineNote[]): (string | null)[] {
  return lines.map((text) => {
    const t = text.trim();
    const hit = notes.find((n) => n.exact && t === n.match) ?? notes.find((n) => !n.exact && t.includes(n.match));
    return hit ? hit.text : null;
  });
}

export function analyze(problem: Problem, trace: Trace, code: string = problem.code): Analysis {
  const steps = trace.steps;
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  const view = problem.view ?? {};
  const hidden = new Set([...DEFAULT_HIDDEN, ...(view.hide ?? [])]);
  for (const [name, cfg] of Object.entries(view.arrays ?? {})) if (cfg.hidden) hidden.add(name);
  const facts = deriveFacts(trace.static);

  // Line notes: exact matches first, then the first note whose text is contained in the line.
  const noteForLine = new Map<number, string>();
  lineNotes(lines, problem.notes ?? []).forEach((n, i) => n !== null && noteForLine.set(i + 1, n));

  // Frame metadata (args at call time) and which params never change between calls of a function.
  const frameMeta = new Map<number, FrameMeta>();
  const paramValues = new Map<string, Map<string, Set<string>>>();
  let maxDepth = 0;
  steps.forEach((step, i) => {
    maxDepth = Math.max(maxDepth, step.frames.length - 1);
    if (step.event !== 'call') return;
    const top = step.frames[step.frames.length - 1];
    const args = top.vars.filter((v) => v[2] === 'param' && !isSelf(v[0])).map((v) => [v[0], v[1]] as [string, Value]);
    frameMeta.set(top.id, { id: top.id, name: top.name, callStep: i, callSite: top.callSite, args });
    let byParam = paramValues.get(top.name);
    if (!byParam) paramValues.set(top.name, (byParam = new Map()));
    for (const [name, v] of args) {
      if (!byParam.has(name)) byParam.set(name, new Set());
      byParam.get(name)!.add(valueKey(v));
    }
  });
  const callCount = new Map<string, number>();
  for (const m of frameMeta.values()) callCount.set(m.name, (callCount.get(m.name) ?? 0) + 1);
  const constParams = new Map<string, Set<string>>();
  for (const [func, byParam] of paramValues) {
    constParams.set(func, new Set([...byParam].filter(([, vals]) => vals.size === 1).map(([name]) => name)));
  }

  // A call's subjects: its node-valued params that vary between calls (p and q in LCA don't),
  // or, if it has none, the first node it creates or holds locally (buildTree's `root`).
  const subjectsOf = (step: Step, frame: Frame): Subject[] => {
    if (frame.id === 0) return [];
    const configured = view.subjects?.[frame.name];
    const consts = constParams.get(frame.name);
    const names =
      configured ?? frame.vars.filter((v) => v[2] === 'param' && !isSelf(v[0]) && !consts?.has(v[0])).map((v) => v[0]);
    const out: Subject[] = [];
    for (const name of names) {
      const v = findVar(frame, name);
      const id = nodeRef(step.heap, v);
      if (id !== null) out.push({ kind: 'node', id });
      else if (v === null) {
        const src = frame.argSources?.[name];
        if (src?.parent !== undefined && (src.field === 'left' || src.field === 'right')) {
          out.push({ kind: 'null', parent: src.parent, side: src.field });
        }
      }
    }
    // Fallback for recursive builders (105's `root`); a function called once has no "current" node.
    if (!configured && out.length === 0 && (callCount.get(frame.name) ?? 0) > 1) {
      for (const [, v, kind] of frame.vars) {
        if (kind !== 'local') continue;
        const id = nodeRef(step.heap, v);
        if (id !== null) {
          out.push({ kind: 'node', id });
          break;
        }
      }
    }
    return out;
  };

  const firstSeen = new Map<number, number>();
  const prevLine: (number | null)[] = [];
  const lastLineOf = new Map<number, number>();
  const returns: ReturnRecord[] = [];
  const marks: MarkRecord[] = [];
  const returnsSomething = new Set<string>();
  const returnFuncs = new Set<string>();
  let hasTrees = false;

  steps.forEach((step, i) => {
    for (const key of Object.keys(step.heap)) {
      if (!firstSeen.has(Number(key))) firstSeen.set(Number(key), i);
      if (!hasTrees && isTreeNodeObj(step.heap[key])) hasTrees = true;
    }
    const top = step.frames[step.frames.length - 1];

    prevLine.push(step.event === 'line' ? (lastLineOf.get(top.id) ?? null) : null);
    if (step.event === 'line' && step.line !== null) lastLineOf.set(top.id, step.line);

    if (step.event === 'return' && top.id !== 0) {
      returnFuncs.add(top.name);
      if (step.retval !== null && step.retval !== undefined) returnsSomething.add(top.name);
      returns.push({ step: i, frameId: top.id, func: top.name, subjects: subjectsOf(step, top), value: step.retval ?? null });
    }

    if (step.event === 'line' && step.line !== null) {
      const text = lines[step.line - 1] ?? '';
      for (const m of view.marks ?? []) {
        if (!text.includes(m.at)) continue;
        const node = nodeRef(step.heap, resolvePath(step, m.node)) ?? treeNodeRef(step.heap, resolvePath(step, m.node));
        if (node === null) continue;
        let badge: string | undefined;
        if (m.badge === 'order') badge = String(marks.length + 1);
        else if (m.badge) badge = formatValue(resolvePath(step, m.badge), step.heap, { nodeAsVal: true });
        marks.push({ step: i, node, badge });
      }
    }
  });

  const procedures = new Set([...returnFuncs].filter((f) => !returnsSomething.has(f)));

  const showNulls = view.showNulls ?? true;
  const seen = (id: number) => firstSeen.get(id) ?? 0;
  const layouts = hasTrees ? steps.map((s) => layoutForest(s.heap, seen, showNulls)) : [];
  // It only grows, so the zoom never pumps in and out; and it never counts trees that appear
  // later, so the view is centred on what exists now (Serialize builds its second tree late).
  const treeFit: { width: number; height: number }[] = [];
  layouts.forEach((l, i) => treeFit.push({ width: Math.max(treeFit[i - 1]?.width ?? 0, l.width), height: Math.max(treeFit[i - 1]?.height ?? 0, l.height) }));

  const panels = discoverPanels(steps, facts, view, hidden);
  // Sets and dicts of (r, c) are drawn on the grid as overlays; their own panel would repeat it.
  if (panels.some((p) => p.type === 'grid')) for (const p of panels) if (p.coords && (p.type === 'set' || p.type === 'map') && !view.arrays?.[p.name]) p.drawnElsewhere = true;
  const an: Analysis = {
    problem,
    trace,
    steps,
    lines,
    view,
    facts,
    noteForLine,
    frameMeta,
    constParams,
    procedures,
    firstSeen,
    prevLine,
    returns,
    marks,
    hidden,
    maxDepth,
    loops: loopStates(steps, trace.static?.each),
    panels,
    coordPanels: panels.filter((p) => p.coords),
    axis: intervalAxis(steps, panels),
    hasTrees,
    layouts,
    treeFit,
    linked: null,
    trie: null,
    graphs: [],
    recursion: null,
    subjectsOf,
  };
  an.linked = prepareLinked(an);
  an.trie = prepareTrie(an);
  an.graphs = prepareGraphs(an);
  an.recursion = wantsRecursion(an) ? prepareRecursion(an) : null;
  return an;
}

/** The recursion tree helps unless another view already shows each call (one call per tree node),
 *  or the calls are a big grid/array flood that the grid shows better. */
function wantsRecursion(an: Analysis): boolean {
  if (an.view.recursion !== undefined) return an.view.recursion;
  if (!an.facts.recursive.size) return false;
  const metas = [...an.frameMeta.values()].filter((m) => an.facts.recursive.has(m.name));
  if (!metas.length) return false;
  let onNodes = 0;
  for (const m of metas) {
    const step = an.steps[m.callStep];
    const top = step.frames[step.frames.length - 1];
    if (an.subjectsOf(step, top).length) onNodes++;
  }
  if (onNodes / metas.length >= 0.5) return false;
  const params = new Set(metas.flatMap((m) => m.args.map(([n]) => n)));
  const indexes = an.panels.some(
    (p) => (p.type === 'grid' && p.cellPointers.some((c) => params.has(c.r) || params.has(c.c))) || p.pointers.some((x) => params.has(x) && p.type !== 'string'),
  );
  return !(indexes && metas.length > 60) && !(an.panels.some((p) => p.type === 'grid' && p.cellPointers.some((c) => params.has(c.r))) && metas.length > 30);
}

