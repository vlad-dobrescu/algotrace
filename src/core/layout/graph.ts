// Positions for general graphs. Directed graphs are layered left to right (cycles allowed), which
// suits the wide, short canvas and reads like a topological order;
// undirected ones use a small deterministic force-directed layout. Both are computed once over the
// union of every node and edge seen during the run, so nodes never move between steps.

export interface GraphLayout { pos: Map<string, { x: number; y: number }>; width: number; height: number }

const DX = 78;
const LAYER_DX = 108; // between layers of a layered graph
const LAYER_DY = 82; // between nodes in one layer (room for a pointer above and values below)
const PAD = 40;

export function layoutLayered(nodes: string[], edges: [string, string][]): GraphLayout {
  const out = new Map<string, string[]>(nodes.map((n) => [n, []]));
  for (const [u, v] of edges) if (u !== v && out.has(u) && out.has(v)) out.get(u)!.push(v);
  // Drop back edges (found by DFS) so the rest is a DAG we can layer.
  const state = new Map<string, 0 | 1 | 2>();
  const dag: [string, string][] = [];
  for (const start of nodes) {
    if (state.get(start)) continue;
    const stack: [string, number][] = [[start, 0]];
    state.set(start, 1);
    while (stack.length) {
      const top = stack[stack.length - 1];
      const nbrs = out.get(top[0])!;
      if (top[1] >= nbrs.length) {
        state.set(top[0], 2);
        stack.pop();
        continue;
      }
      const v = nbrs[top[1]++];
      const s = state.get(v) ?? 0;
      if (s === 1) continue; // back edge
      dag.push([top[0], v]);
      if (s === 0) {
        state.set(v, 1);
        stack.push([v, 0]);
      }
    }
  }
  const indeg = new Map(nodes.map((n) => [n, 0]));
  const dagOut = new Map<string, string[]>(nodes.map((n) => [n, []]));
  for (const [u, v] of dag) {
    dagOut.get(u)!.push(v);
    indeg.set(v, indeg.get(v)! + 1);
  }
  const layer = new Map(nodes.map((n) => [n, 0]));
  const queue = nodes.filter((n) => indeg.get(n) === 0);
  while (queue.length) {
    const u = queue.shift()!;
    for (const v of dagOut.get(u)!) {
      layer.set(v, Math.max(layer.get(v)!, layer.get(u)! + 1));
      indeg.set(v, indeg.get(v)! - 1);
      if (indeg.get(v) === 0) queue.push(v);
    }
  }
  const layers: string[][] = [];
  for (const n of nodes) (layers[layer.get(n)!] ??= []).push(n);
  // Barycenter ordering, a few sweeps down and up, to reduce crossings.
  const index = () => {
    const m = new Map<string, number>();
    layers.forEach((l) => l?.forEach((n, i) => m.set(n, i)));
    return m;
  };
  const preds = new Map<string, string[]>(nodes.map((n) => [n, []]));
  for (const [u, v] of dag) preds.get(v)!.push(u);
  for (let sweep = 0; sweep < 4; sweep++) {
    const idx = index();
    const down = sweep % 2 === 0;
    for (let li = down ? 1 : layers.length - 2; down ? li < layers.length : li >= 0; li += down ? 1 : -1) {
      const l = layers[li];
      if (!l) continue;
      const score = (n: string) => {
        const refs = down ? preds.get(n)! : dagOut.get(n)!;
        return refs.length ? refs.reduce((s, r) => s + idx.get(r)!, 0) / refs.length : idx.get(n)!;
      };
      l.sort((a, b) => score(a) - score(b));
    }
  }
  const widest = Math.max(1, ...layers.map((l) => l?.length ?? 0));
  const pos = new Map<string, { x: number; y: number }>();
  layers.forEach((l, li) => {
    l?.forEach((n, i) => pos.set(n, { x: PAD + 10 + li * LAYER_DX, y: PAD + 6 + ((widest - l.length) / 2 + i) * LAYER_DY }));
  });
  return { pos, width: PAD * 2 + 20 + (layers.length - 1) * LAYER_DX, height: PAD * 2 + 24 + (widest - 1) * LAYER_DY };
}

export function layoutForce(nodes: string[], edges: [string, string][], groups?: string[][]): GraphLayout {
  const comps = groups ?? components(nodes, edges);
  const pos = new Map<string, { x: number; y: number }>();
  let cursor = PAD;
  let height = 0;
  for (const comp of comps) {
    const local = forceComponent(comp, edges.filter(([u, v]) => comp.includes(u) && comp.includes(v)));
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of local.values()) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
    for (const [n, p] of local) pos.set(n, { x: cursor + p.x - minX + 10, y: PAD + 10 + p.y - minY });
    cursor += maxX - minX + 20 + DX;
    height = Math.max(height, maxY - minY);
  }
  return { pos, width: cursor - DX + PAD, height: height + PAD * 2 + 20 };
}

function components(nodes: string[], edges: [string, string][]): string[][] {
  const parent = new Map(nodes.map((n) => [n, n]));
  const find = (x: string): string => {
    while (parent.get(x) !== x) x = parent.get(x)!;
    return x;
  };
  for (const [u, v] of edges) if (parent.has(u) && parent.has(v)) parent.set(find(u), find(v));
  const groups = new Map<string, string[]>();
  for (const n of nodes) {
    const r = find(n);
    groups.set(r, [...(groups.get(r) ?? []), n]);
  }
  return [...groups.values()];
}

function forceComponent(nodes: string[], edges: [string, string][]): Map<string, { x: number; y: number }> {
  const n = nodes.length;
  const k = DX * 0.95;
  const p = nodes.map((_, i) => {
    const a = (2 * Math.PI * i) / Math.max(1, n) - Math.PI / 2;
    const r = n === 1 ? 0 : Math.max(k * 0.7, (n * k) / (2 * Math.PI));
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
  if (n <= 2) return new Map(nodes.map((id, i) => [id, n === 2 ? { x: i * k, y: 0 } : p[i]]));
  const idx = new Map(nodes.map((id, i) => [id, i]));
  const e = edges.filter(([u, v]) => u !== v).map(([u, v]) => [idx.get(u)!, idx.get(v)!] as [number, number]);
  let temp = k;
  for (let it = 0; it < 260; it++) {
    const d = p.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = p[i].x - p[j].x;
        const dy = p[i].y - p[j].y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const f = (k * k) / dist;
        d[i].x += (dx / dist) * f;
        d[i].y += (dy / dist) * f;
        d[j].x -= (dx / dist) * f;
        d[j].y -= (dy / dist) * f;
      }
    }
    for (const [a, b] of e) {
      const dx = p[a].x - p[b].x;
      const dy = p[a].y - p[b].y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const f = (dist * dist) / k;
      d[a].x -= (dx / dist) * f;
      d[a].y -= (dy / dist) * f;
      d[b].x += (dx / dist) * f;
      d[b].y += (dy / dist) * f;
    }
    for (let i = 0; i < n; i++) {
      d[i].x -= p[i].x * 0.02; // mild gravity keeps loose nodes near the rest
      d[i].y -= p[i].y * 0.02;
      const len = Math.max(1e-6, Math.hypot(d[i].x, d[i].y));
      const step = Math.min(len, temp);
      p[i].x += (d[i].x / len) * step;
      p[i].y += (d[i].y / len) * step;
    }
    temp = Math.max(1, temp * 0.97);
  }
  return new Map(nodes.map((id, i) => [id, p[i]]));
}

/**
 * How far each edge bows sideways (px, along the left normal of u -> v) so it misses every other
 * node: straight when clear, otherwise the smallest bend that clears. Two-way directed edges always
 * bow a little so both arrows show. Keys: `u>v` (directed) or `u-v` with u < v (undirected).
 */
export function routeEdges(pos: Map<string, { x: number; y: number }>, edges: [string, string][], directed: boolean, radius = 18): Map<string, number> {
  const out = new Map<string, number>();
  const pts = [...pos.entries()];
  const has = new Set(edges.map(([u, v]) => `${u}>${v}`));
  for (const [u0, v0] of edges) {
    const [u, v] = directed || u0 < v0 ? [u0, v0] : [v0, u0];
    const key = directed ? `${u}>${v}` : `${u}-${v}`;
    if (out.has(key) || u === v) continue;
    const a = pos.get(u);
    const b = pos.get(v);
    if (!a || !b) continue;
    const base = directed && has.has(`${v}>${u}`) ? 16 : 0;
    const tries = [base, ...[30, 52, 78, 110].flatMap((d) => (base ? [base + d] : [d, -d]))];
    out.set(key, tries.find((off) => clears(a, b, off, pts, u, v, radius + 7)) ?? tries[tries.length - 1]);
  }
  return out;
}

function clears(a: { x: number; y: number }, b: { x: number; y: number }, off: number, pts: [string, { x: number; y: number }][], u: string, v: string, gap: number): boolean {
  const len = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
  const cx = (a.x + b.x) / 2 - ((b.y - a.y) / len) * off;
  const cy = (a.y + b.y) / 2 + ((b.x - a.x) / len) * off;
  for (let t = 0.08; t <= 0.92; t += 0.04) {
    const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x;
    const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y;
    for (const [k, p] of pts) if (k !== u && k !== v && Math.hypot(p.x - x, p.y - y) < gap) return false;
  }
  return true;
}
