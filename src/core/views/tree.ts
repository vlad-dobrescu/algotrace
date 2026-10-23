// Binary trees: every object with `left` and `right` reachable at a step, laid out in-order.

import type { Analysis, Subject } from '../analysis.ts';
import { nullKey } from '../layout/binary-tree.ts';
import { fillTemplate, isTreeNodeObj, nodeValText, treeNodeRef } from '../values.ts';
import { nodeStates, pointerLabels, type NodeState } from './states.ts';

export interface NodeScene {
  id: number;
  x: number;
  y: number;
  val: string;
  state: NodeState;
  labels: string[]; // variables of the running call that point here
  badge?: { text: string; fresh: boolean }; // latest return value (or visit order)
  sub?: string; // subject label, e.g. the allowed range in Validate BST
  inList: boolean; // referenced from a container panel (e.g. on the stack)
}
export interface NullScene { key: string; x: number; y: number; state: 'idle' | 'current' | 'active'; badge?: string }
export interface EdgeScene { key: string; x1: number; y1: number; x2: number; y2: number; toNull: boolean; hot: boolean }
export interface TreeTitle { key: string; text: string; x: number; y: number }

export interface TreeScene {
  kind: 'tree';
  key: string;
  title: string;
  nodes: NodeScene[];
  nulls: NullScene[];
  edges: EdgeScene[];
  titles: TreeTitle[];
  width: number;
  height: number;
  /** How wide the trees drawn now are (`width` can be more: the most they have needed so far). */
  used: number;
  focus: { x: number; y: number } | null;
}

export function buildTree(an: Analysis, index: number, inList: Set<number>): TreeScene | null {
  if (!an.hasTrees) return null;
  const step = an.steps[index];
  const heap = step.heap;
  const frames = step.frames;
  const top = frames[frames.length - 1];
  const layout = an.layouts[index];
  const st = nodeStates(an, index);

  const titleNames = new Map<number, string[]>();
  for (const [name, v] of frames[0].vars) {
    const id = treeNodeRef(heap, v);
    if (id !== null && layout.roots.includes(id)) titleNames.set(id, [...(titleNames.get(id) ?? []), name]);
  }
  const labels = pointerLabels(an, index, (id) => isTreeNodeObj(heap[String(id)]), titleNames);

  let subLabel: { id: number; text: string } | null = null;
  const template = top.id === 0 ? undefined : an.view.subjectLabel?.[top.name];
  const firstNode = st.current.find((s) => s.kind === 'node');
  if (template && firstNode?.kind === 'node') subLabel = { id: firstNode.id, text: fillTemplate(template, step, frames) };

  const nodes: NodeScene[] = [];
  for (const p of layout.nodes.values()) {
    const d = st.done.get(p.id);
    nodes.push({
      id: p.id,
      x: p.x,
      y: p.y,
      val: nodeValText(heap, p.id),
      state: st.nodeState(p.id),
      labels: labels.get(p.id) ?? [],
      badge: d?.text !== undefined ? { text: d.text, fresh: d.fresh } : undefined,
      sub: subLabel?.id === p.id ? subLabel.text : undefined,
      inList: inList.has(p.id),
    });
  }
  const nulls = [...layout.nulls.values()].map((n) => {
    const s: Subject = { kind: 'null', parent: n.parent, side: n.side };
    return { key: n.key, x: n.x, y: n.y, state: st.stateOf(s) ?? 'idle', badge: st.nullBadges.get(n.key) } satisfies NullScene;
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const hot = (id: number) => {
    const s = byId.get(id)?.state;
    return s === 'current' || s === 'active';
  };
  const nullState = new Map(nulls.map((n) => [n.key, n.state]));
  const edges = layout.edges.map((e) => ({
    key: e.key,
    x1: e.x1,
    y1: e.y1,
    x2: e.x2,
    y2: e.y2,
    toNull: e.child === null,
    hot: hot(e.parent) && (e.child !== null ? hot(e.child) : nullState.get(e.nullKey!) !== 'idle'),
  }));
  const titles = [...titleNames].map(([id, names]) => {
    const p = layout.nodes.get(id)!;
    return { key: `t${id}`, text: names.join(' = '), x: p.x, y: p.y };
  });
  const cur = nodes.find((n) => n.state === 'current') ?? nulls.find((n) => n.state === 'current') ?? nodes.find((n) => n.labels.length);
  return {
    kind: 'tree',
    key: 'tree',
    title: 'Binary tree',
    nodes,
    nulls,
    edges,
    titles,
    width: an.treeFit[index].width,
    height: an.treeFit[index].height,
    used: layout.width,
    focus: cur ? { x: cur.x, y: cur.y } : null,
  };
}

export { nullKey };
