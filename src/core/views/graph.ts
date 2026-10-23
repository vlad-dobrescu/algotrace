// Graphs drawn from containers or objects:
//   adj      a dict {u: [v, ...]} or a list of lists adj[u] = [v, ...]; items may be (v, weight) pairs
//   edges    an edge list [[u, v], ...] / [[u, v, w], ...] (configure with view.graph.edges)
//   forest   a union-find parent array: i -> par[i], drawn as a forest that re-shapes as sets merge
//   objects  Node objects with a `neighbors` list (Clone Graph)
// Node colors: current / waiting calls on the stack (from the traversal's node parameters),
// overlays for sets and queues of node ids (visit, cycle, q), small values from dicts / arrays
// keyed by node (indegree, dist).

import type { Analysis } from '../analysis.ts';
import { layoutForce, layoutLayered, routeEdges } from '../layout/graph.ts';
import { layoutTidy } from '../layout/tidy.ts';
import { locate, type OverlayScene, type PanelInfo } from '../panels.ts';
import type { GraphSpec } from '../problem.ts';
import type { Step, Value } from '../trace.ts';
import { asNumber, field, formatValue, getObj, isGraphNodeObj, nodeValText, plainKey, refOf, resolvePath, toPlain, type Heap, type Plain } from '../values.ts';
import { nodeStates, pointerLabels, type NodeState } from './states.ts';

const ADJ_NAMES = /^(adj|graph|g|adj_?list|adjacency|neighbors|nbrs|nei|edges?_?map)$/i;
const PARENT_NAMES = /^(par|parent|parents|uf|leader|roots?)$/i;

interface Edge { u: string; v: string; w?: string }
interface Snapshot { nodes: Map<string, string>; edges: Edge[]; live?: boolean } // node key -> display label; live = source in scope

export interface GraphPrep {
  key: string;
  title: string;
  kind: 'adj' | 'edges' | 'forest' | 'objects';
  source: string;
  panel: PanelInfo | null;
  directed: boolean;
  weighted: boolean;
  nodesVar?: string;
  pos: Map<string, { x: number; y: number }> | null;
  forest: Map<string, { x: number; y: number }>[] | null;
  width: number;
  height: number;
  /** Per step; once the source goes out of scope (the function returned) the last live one stays. */
  snaps: (Snapshot | null)[];
  /** Sideways bow per edge key so edges route around other nodes (fixed layouts only). */
  bends: Map<string, number>;
  nodeVars: Set<string>;
  overlays: PanelInfo[];
  values: PanelInfo[];
}

const labelOf = (p: Plain) => (typeof p === 'string' ? p : p === null ? 'None' : Array.isArray(p) ? `(${p.join(',')})` : typeof p === 'object' ? '?' : String(p));

/** Neighbor item -> [node, weight?]: plain values, or a (node, weight) / (weight, node) pair. */
function neighbor(x: Value, heap: Heap, isKey: (k: string) => boolean): { v: Plain; w?: string } | null {
  const obj = getObj(heap, x);
  if (obj && (obj.kind === 'list' || obj.kind === 'tuple') && obj.items.length === 2) {
    const a = toPlain(obj.items[0], heap) ?? null;
    const b = toPlain(obj.items[1], heap) ?? null;
    if (isKey(plainKey(a)) || !isKey(plainKey(b))) return { v: a, w: formatValue(obj.items[1], heap) };
    return { v: b, w: formatValue(obj.items[0], heap) };
  }
  const p = toPlain(x, heap);
  if (p === undefined || (typeof p === 'object' && p !== null && !Array.isArray(p))) return null;
  return { v: p };
}

function snapshot(prep: Pick<GraphPrep, 'kind' | 'source' | 'panel' | 'nodesVar'>, step: Step): Snapshot | null {
  const heap = step.heap;
  const nodes = new Map<string, string>();
  const edges: Edge[] = [];
  const addNode = (p: Plain) => nodes.set(plainKey(p), labelOf(p));
  if (prep.nodesVar) {
    const n = asNumber(resolvePath(step, prep.nodesVar));
    if (n !== null) for (let i = 0; i < Math.min(n, 60); i++) addNode(i);
  }
  if (prep.kind === 'objects') {
    for (const [key, obj] of Object.entries(heap)) {
      if (!isGraphNodeObj(obj)) continue;
      nodes.set(`o${key}`, nodeValText(heap, Number(key)));
      const nb = getObj(heap, field(obj, 'neighbors'));
      if (nb && (nb.kind === 'list' || nb.kind === 'tuple' || nb.kind === 'set')) {
        for (const x of nb.items) {
          const r = refOf(x);
          if (r !== null && isGraphNodeObj(heap[String(r)])) edges.push({ u: `o${key}`, v: `o${r}` });
        }
      }
    }
    return nodes.size ? { nodes, edges, live: true } : null;
  }
  const v = prep.panel ? locate(step, prep.panel)?.value : resolvePath(step, prep.source);
  const obj = getObj(heap, v);
  if (!obj) return nodes.size ? { nodes, edges } : null;
  if (prep.kind === 'adj') {
    const rows: [Plain, Value][] =
      obj.kind === 'dict'
        ? obj.entries.map(([k, x]) => [toPlain(k, heap) ?? null, x])
        : obj.kind === 'list' || obj.kind === 'tuple'
          ? obj.items.map((x, i) => [i, x] as [Plain, Value])
          : [];
    for (const [k] of rows) addNode(k);
    const isKey = (k: string) => nodes.has(k);
    for (const [k, x] of rows) {
      const nb = getObj(heap, x);
      if (!nb || (nb.kind !== 'list' && nb.kind !== 'tuple' && nb.kind !== 'set')) continue;
      for (const item of nb.items) {
        const n = neighbor(item, heap, isKey);
        if (!n) continue;
        addNode(n.v);
        edges.push({ u: plainKey(k), v: plainKey(n.v), w: n.w });
      }
    }
  } else if (prep.kind === 'edges') {
    if (obj.kind !== 'list' && obj.kind !== 'tuple') return null;
    for (const e of obj.items) {
      const o = getObj(heap, e);
      if (!o || (o.kind !== 'list' && o.kind !== 'tuple') || o.items.length < 2) continue;
      const a = toPlain(o.items[0], heap) ?? null;
      const b = toPlain(o.items[1], heap) ?? null;
      addNode(a);
      addNode(b);
      edges.push({ u: plainKey(a), v: plainKey(b), w: o.items.length > 2 ? formatValue(o.items[2], heap) : undefined });
    }
  } else if (prep.kind === 'forest') {
    if (obj.kind !== 'list' && obj.kind !== 'tuple' && obj.kind !== 'dict') return null;
    const pairs: [Plain, Plain][] =
      obj.kind === 'dict'
        ? obj.entries.map(([k, x]) => [toPlain(k, heap) ?? null, toPlain(x, heap) ?? null])
        : obj.items.map((x, i) => [i, toPlain(x, heap) ?? null]);
    for (const [i] of pairs) addNode(i);
    for (const [i, p] of pairs) if (plainKey(i) !== plainKey(p) && nodes.has(plainKey(p))) edges.push({ u: plainKey(i), v: plainKey(p) });
  }
  return { nodes, edges, live: true };
}

/** Is this dict / list of lists shaped like an adjacency list (neighbors are mostly nodes)? */
function looksLikeAdjacency(an: Analysis, p: PanelInfo): boolean {
  let best = 0;
  let ok = false;
  for (const step of an.steps) {
    const v = locate(step, p)?.value;
    const obj = getObj(step.heap, v);
    if (!obj) continue;
    const rows: Value[] = obj.kind === 'dict' ? obj.entries.map((e) => e[1]) : obj.kind === 'list' ? obj.items : [];
    const keys = new Set(
      obj.kind === 'dict' ? obj.entries.map(([k]) => plainKey(toPlain(k, step.heap))) : obj.kind === 'list' ? obj.items.map((_, i) => plainKey(i)) : [],
    );
    let total = 0;
    let hits = 0;
    let shaped = rows.length > 0;
    for (const r of rows) {
      const o = getObj(step.heap, r);
      if (!o || (o.kind !== 'list' && o.kind !== 'set' && o.kind !== 'tuple')) {
        shaped = false;
        break;
      }
      for (const x of o.items) {
        const n = neighbor(x, step.heap, (k) => keys.has(k));
        if (!n) {
          shaped = false;
          break;
        }
        total++;
        if (keys.has(plainKey(n.v)) || (typeof n.v === 'number' && obj.kind === 'dict' && [...keys].every((k) => !Number.isNaN(Number(k))))) hits++;
      }
    }
    if (shaped && total > best) {
      best = total;
      ok = hits / total >= 0.5;
    }
  }
  return best > 0 && ok;
}

export function prepareGraphs(an: Analysis): GraphPrep[] {
  const spec = an.view.graph;
  if (spec === false) return [];
  const specs: GraphSpec[] = spec ? (Array.isArray(spec) ? spec : [spec]) : [];
  const preps: GraphPrep[] = [];
  const panelOf = (name: string) => an.panels.find((p) => p.name === name) ?? null;
  const mk = (kind: GraphPrep['kind'], source: string, s: GraphSpec): GraphPrep => ({
    key: `graph:${source}`,
    title: s.label ?? (kind === 'forest' ? `Union-find forest · ${source}` : kind === 'objects' ? 'Graph' : `Graph · ${source}`),
    kind,
    source,
    panel: panelOf(source),
    directed: s.directed ?? false,
    weighted: false,
    nodesVar: s.nodes,
    pos: null,
    forest: null,
    width: 0,
    height: 0,
    snaps: [],
    bends: new Map(),
    nodeVars: new Set(),
    overlays: [],
    values: [],
  });
  for (const s of specs) {
    if (s.adj) preps.push(mk('adj', s.adj, s));
    if (s.edges) preps.push(mk('edges', s.edges, s));
    if (s.parent) preps.push(mk('forest', s.parent, s));
  }
  if (!specs.length) {
    for (const p of an.panels) {
      if ((p.type === 'map' || ((p.type === 'rows' || p.type === 'grid' || p.type === 'list') && ADJ_NAMES.test(p.name))) && looksLikeAdjacency(an, p)) {
        preps.push(mk('adj', p.name, {}));
      } else if ((p.type === 'list' || p.type === 'map') && PARENT_NAMES.test(p.name)) {
        preps.push(mk('forest', p.name, { directed: true }));
      }
    }
  }
  if (an.steps.some((s) => Object.values(s.heap).some(isGraphNodeObj))) preps.push(mk('objects', 'objects', specs.find((s) => !s.adj && !s.edges && !s.parent) ?? {}));

  for (const g of preps) {
    // Union of everything seen, for a layout that never moves.
    const nodes = new Map<string, string>();
    const edges = new Map<string, Edge>();
    const snaps = an.steps.map((s) => snapshot(g, s));
    let last: Snapshot | null = null;
    g.snaps = snaps.map((sn) => (sn?.live ? (last = sn) : last ?? sn));
    for (const sn of snaps) {
      if (!sn) continue;
      for (const [k, l] of sn.nodes) if (!nodes.has(k)) nodes.set(k, l);
      for (const e of sn.edges) {
        edges.set(`${e.u}>${e.v}`, e);
        if (e.w !== undefined) g.weighted = true;
      }
    }
    if (!nodes.size) continue;
    if (g.kind === 'adj' && an.view.graph && !Array.isArray(an.view.graph) && an.view.graph.directed !== undefined) g.directed = an.view.graph.directed;
    else if (g.kind === 'adj' || g.kind === 'edges') {
      const explicit = specs.find((s) => s.adj === g.source || s.edges === g.source)?.directed;
      g.directed = explicit ?? (g.kind === 'adj' && ![...edges.values()].every((e) => edges.has(`${e.v}>${e.u}`)));
    } else if (g.kind === 'objects') g.directed = false;
    const keys = [...nodes.keys()].sort((a, b) => {
      const x = Number(a);
      const y = Number(b);
      return !Number.isNaN(x) && !Number.isNaN(y) ? x - y : a.localeCompare(b);
    });
    const pairs = [...edges.values()].map((e) => [e.u, e.v] as [string, string]);
    if (g.kind === 'forest') {
      g.forest = an.steps.map((_, i) => forestLayout(snaps[i] ?? { nodes, edges: [] }, keys));
      g.width = Math.max(...g.forest.map((m) => Math.max(0, ...[...m.values()].map((p) => p.x)) + 40));
      g.height = Math.max(...g.forest.map((m) => Math.max(0, ...[...m.values()].map((p) => p.y)) + 44));
    } else {
      let groups: string[][] | undefined;
      if (g.kind === 'objects') {
        // Original and clone get the same shape: order each component by node value.
        const byVal = (k: string) => nodes.get(k) ?? '';
        const comps = componentsOf(keys, pairs).map((c) => c.sort((a, b) => Number(byVal(a)) - Number(byVal(b)) || byVal(a).localeCompare(byVal(b))));
        groups = comps.sort((a, b) => (an.firstSeen.get(Number(a[0].slice(1))) ?? 0) - (an.firstSeen.get(Number(b[0].slice(1))) ?? 0));
      }
      const lay = g.directed && g.kind !== 'objects' ? layoutLayered(keys, pairs) : layoutForce(keys, pairs, groups);
      g.pos = lay.pos;
      g.width = lay.width;
      g.height = lay.height;
      g.bends = routeEdges(lay.pos, pairs, g.directed);
    }
    // Which variables hold node ids: keys into the graph, loop variables over neighbors, and the
    // parameters of recursive traversals.
    const vars = new Set<string>([...(an.facts.keyVars.get(g.source) ?? []), ...(an.facts.loopVars.get(g.source) ?? [])]);
    for (const f of an.facts.recursive) for (const p of an.facts.params.get(f) ?? []) if (p !== 'self') vars.add(p);
    for (const p of an.panels) if (p.type === 'set' || p.type === 'queue') for (const v of an.facts.keyVars.get(p.name) ?? []) vars.add(v);
    if (g.kind === 'forest') for (const f of ['find', 'union']) for (const p of an.facts.params.get(f) ?? []) if (p !== 'self') vars.add(p);
    g.nodeVars = vars;
    const nodeKeys = new Set(keys);
    if (g.kind !== 'objects') {
      g.overlays = an.panels.filter(
        (p) => p !== g.panel && (p.type === 'set' || p.type === 'queue' || p.type === 'stack' || (p.type === 'list' && /path|order|res|top|visit|seen/i.test(p.name))) && itemsAreNodes(an, p, nodeKeys),
      );
      g.values = an.panels
        .filter((p) => p !== g.panel && !g.overlays.includes(p) && (p.type === 'map' || p.type === 'list') && keyedByNodes(an, p, nodeKeys, vars))
        .slice(0, 2);
    }
    if (g.panel && g.kind === 'adj') g.panel.drawnElsewhere = true;
  }
  return preps.filter((g) => g.pos || g.forest);
}

function componentsOf(nodes: string[], edges: [string, string][]): string[][] {
  const parent = new Map(nodes.map((n) => [n, n]));
  const find = (x: string): string => {
    while (parent.get(x) !== x) x = parent.get(x)!;
    return x;
  };
  for (const [u, v] of edges) if (parent.has(u) && parent.has(v)) parent.set(find(u), find(v));
  const groups = new Map<string, string[]>();
  for (const n of nodes) groups.set(find(n), [...(groups.get(find(n)) ?? []), n]);
  return [...groups.values()];
}

function forestLayout(sn: Snapshot, keys: string[]): Map<string, { x: number; y: number }> {
  const parentOf = new Map(sn.edges.map((e) => [e.u, e.v]));
  const ids = new Map(keys.map((k, i) => [k, i]));
  const kids = new Map<number, number[]>();
  for (const [c, p] of parentOf) {
    const pi = ids.get(p);
    const ci = ids.get(c);
    if (pi === undefined || ci === undefined) continue;
    kids.set(pi, [...(kids.get(pi) ?? []), ci]);
  }
  const roots = keys.filter((k) => !parentOf.has(k)).map((k) => ids.get(k)!);
  const lay = layoutTidy(roots, (id) => kids.get(id) ?? [], { nodeWidth: () => 42, levelHeight: 70, gap: 10, treeGap: 26, padTop: 40 });
  const out = new Map<string, { x: number; y: number }>();
  for (const [id, n] of lay.nodes) out.set(keys[id], { x: n.x, y: n.y });
  return out;
}

function itemsAreNodes(an: Analysis, p: PanelInfo, nodes: Set<string>): boolean {
  let any = false;
  for (const step of an.steps) {
    const obj = getObj(step.heap, locate(step, p)?.value);
    if (!obj || (obj.kind !== 'set' && obj.kind !== 'list' && obj.kind !== 'tuple')) continue;
    for (const x of obj.items) {
      const k = refOf(x) !== null && isGraphNodeObj(step.heap[String(refOf(x))]) ? `o${refOf(x)}` : plainKey(toPlain(x, step.heap));
      if (!nodes.has(k)) return false;
      any = true;
    }
  }
  return any;
}

function keyedByNodes(an: Analysis, p: PanelInfo, nodes: Set<string>, vars: Set<string>): boolean {
  if (p.type === 'list') {
    const keyed = [...(an.facts.keyVars.get(p.name) ?? []), ...(an.facts.pointers.get(p.name) ?? [])].some((v) => vars.has(v));
    return keyed && p.size.len > 0 && p.size.len <= nodes.size + 1 && p.size.rows === 0;
  }
  let any = false;
  for (const step of an.steps) {
    const obj = getObj(step.heap, locate(step, p)?.value);
    if (obj?.kind !== 'dict') continue;
    for (const [k, v] of obj.entries) {
      if (!nodes.has(plainKey(toPlain(k, step.heap)))) return false;
      if (getObj(step.heap, v)) return false; // values must be scalars
      any = true;
    }
  }
  return any;
}

// ---------------------------------------------------------------------------------------------

export interface GraphNodeScene {
  key: string;
  x: number;
  y: number;
  label: string;
  state: NodeState;
  labels: string[];
  overlays: number[];
  values: string[];
  badge?: { text: string; fresh: boolean };
}
export interface GraphEdgeScene { key: string; x1: number; y1: number; x2: number; y2: number; directed: boolean; weight?: string; hot: boolean; bend: number }

export interface GraphScene {
  kind: 'graph';
  key: string;
  title: string;
  nodes: GraphNodeScene[];
  edges: GraphEdgeScene[];
  overlays: OverlayScene[];
  width: number;
  height: number;
  drawn?: { x0: number; x1: number };
  focus: { x: number; y: number } | null;
}

export function buildGraph(an: Analysis, g: GraphPrep, index: number): GraphScene {
  const step = an.steps[index];
  const heap = step.heap;
  const sn = g.snaps[index] ?? { nodes: new Map(), edges: [] };
  const pos = g.forest ? g.forest[index] : g.pos!;
  const frames = step.frames;
  const top = frames[frames.length - 1];

  // States and labels.
  const state = new Map<string, NodeState>();
  const labels = new Map<string, string[]>();
  const badges = new Map<string, { text: string; fresh: boolean }>();
  const addLabel = (k: string, name: string) => {
    const l = labels.get(k) ?? [];
    if (!l.includes(name)) l.push(name);
    labels.set(k, l);
  };
  if (g.kind === 'objects') {
    const st = nodeStates(an, index);
    for (const k of sn.nodes.keys()) {
      const id = Number(k.slice(1));
      state.set(k, st.nodeState(id));
      const d = st.done.get(id);
      if (d?.text !== undefined) badges.set(k, { text: d.text, fresh: d.fresh });
    }
    for (const [id, names] of pointerLabels(an, index, (id) => isGraphNodeObj(heap[String(id)]))) names.forEach((n) => addLabel(`o${id}`, n));
  } else {
    const keyOfVar = (v: Value | undefined) => {
      const k = plainKey(toPlain(v, heap));
      return sn.nodes.has(k) ? k : null;
    };
    // Finished traversal calls: their node parameters are done (with the return value).
    for (const r of an.returns) {
      if (r.step > index) break;
      if (g.kind === 'forest' || !an.facts.recursive.has(r.func)) continue;
      const meta = an.frameMeta.get(r.frameId);
      if (!meta) continue;
      for (const [name, v] of meta.args) {
        if (!g.nodeVars.has(name)) continue;
        const k = keyOfVar(v);
        if (!k) continue;
        state.set(k, 'done');
        if (!an.procedures.has(r.func) && an.view.badges !== false) badges.set(k, { text: formatValue(r.value, an.steps[r.step].heap, { nodeAsVal: true }), fresh: r.step >= index - 1 });
      }
    }
    frames.forEach((f, fi) => {
      if (f.id === 0) return;
      const params = new Set(an.frameMeta.get(f.id)?.args.map(([n]) => n) ?? []);
      for (const [name, v] of f.vars) {
        if (!g.nodeVars.has(name) || !params.has(name)) continue;
        const k = keyOfVar(v);
        if (k) state.set(k, fi === frames.length - 1 ? 'current' : state.get(k) === 'current' ? 'current' : 'active');
      }
    });
    const stale = an.loops[index]?.stale;
    for (const [name, v] of top.vars) {
      if (!g.nodeVars.has(name) || an.hidden.has(name) || stale?.has(`${top.id}:${name}`)) continue;
      const k = keyOfVar(v);
      if (k) addLabel(k, name);
    }
  }

  // Overlays: sets / queues of node ids.
  const overlays: OverlayScene[] = [];
  const member = new Map<string, number[]>();
  g.overlays.forEach((p, oi) => {
    const obj = getObj(heap, locate(step, p)?.value);
    let count = 0;
    if (obj && (obj.kind === 'set' || obj.kind === 'list' || obj.kind === 'tuple')) {
      for (const x of obj.items) {
        const k = plainKey(toPlain(x, heap));
        if (!sn.nodes.has(k)) continue;
        member.set(k, [...(member.get(k) ?? []), oi]);
        count++;
      }
    }
    overlays.push({ name: p.name, label: p.label, style: p.type === 'set' ? 'tint' : 'ring', color: oi, count });
  });
  // Values keyed by node (indegree, dist).
  const values = new Map<string, string[]>();
  for (const p of g.values) {
    const obj = getObj(heap, locate(step, p)?.value);
    if (!obj) continue;
    const pairs: [Plain, Value][] =
      obj.kind === 'dict' ? obj.entries.map(([k, v]) => [toPlain(k, heap) ?? null, v]) : obj.kind === 'list' ? obj.items.map((v, i) => [i, v]) : [];
    for (const [k, v] of pairs) {
      const key = plainKey(k);
      if (sn.nodes.has(key)) values.set(key, [...(values.get(key) ?? []), `${p.label}=${formatValue(v, heap)}`]);
    }
  }

  const nodes: GraphNodeScene[] = [];
  for (const [k, label] of sn.nodes) {
    const p = pos.get(k);
    if (!p) continue;
    nodes.push({ key: k, ...p, label, state: state.get(k) ?? 'idle', labels: labels.get(k) ?? [], overlays: member.get(k) ?? [], values: values.get(k) ?? [], badge: badges.get(k) });
  }
  const hotSet = new Set(nodes.filter((n) => n.state === 'current' || n.state === 'active' || n.labels.length).map((n) => n.key));
  const seen = new Set<string>();
  const edges: GraphEdgeScene[] = [];
  const directed = g.directed || g.kind === 'forest';
  for (const e of sn.edges) {
    const a = pos.get(e.u);
    const b = pos.get(e.v);
    if (!a || !b) continue;
    // Undirected edges are drawn from the smaller key, the orientation routeEdges bent them in.
    const flip = !directed && e.v < e.u;
    const id = directed ? `${e.u}>${e.v}` : flip ? `${e.v}-${e.u}` : `${e.u}-${e.v}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const back = directed && sn.edges.some((x) => x.u === e.v && x.v === e.u);
    const [p, q] = flip ? [b, a] : [a, b];
    edges.push({ key: id, x1: p.x, y1: p.y, x2: q.x, y2: q.y, directed, weight: e.w, hot: hotSet.has(e.u) && hotSet.has(e.v), bend: g.bends.get(id) ?? (back ? 16 : 0) });
  }
  const f = nodes.find((n) => n.state === 'current') ?? nodes.find((n) => n.labels.length);
  // What is drawn now, with the layout's 40px margin: a forest's row shrinks as trees merge.
  const xs = nodes.map((n) => n.x);
  const drawn = xs.length ? { x0: Math.min(...xs) - 40, x1: Math.max(...xs) + 40 } : undefined;
  return { kind: 'graph', key: g.key, title: g.title, nodes, edges, overlays, width: g.width, height: g.height, drawn, focus: f ? { x: f.x, y: f.y } : null };
}
