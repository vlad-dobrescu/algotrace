// Positions for every binary tree in a heap snapshot.
//
// Layout is in-order: walking the tree left subtree -> node -> right subtree, each node takes
// the next horizontal slot. A parent always sits between its two subtrees and nothing overlaps.
// Empty child slots get a narrower slot of their own, so the null circles that calls on None
// light up have a place, and the layout does not jump when they appear.

import type { Heap } from '../values.ts';
import { field, isTreeNodeObj, treeNodeRef } from '../values.ts';

export const NODE_W = 52;
export const NULL_W = 26;
export const NULL_W_HIDDEN = 10;
export const LEVEL_H = 76;
export const TREE_GAP = 56;
export const PAD_X = 64; // left room for tree titles ("root", "subRoot")
export const PAD_TOP = 50; // room for tree titles and pointer labels
export const PAD_BOTTOM = 40; // room for labels under the deepest nodes

export type Side = 'left' | 'right';

export interface PlacedNode { id: number; x: number; y: number; depth: number; root: number }
export interface PlacedNull { key: string; parent: number; side: Side; x: number; y: number }
export interface PlacedEdge { key: string; parent: number; child: number | null; nullKey?: string; x1: number; y1: number; x2: number; y2: number }

export interface ForestLayout {
  nodes: Map<number, PlacedNode>;
  nulls: Map<string, PlacedNull>;
  edges: PlacedEdge[];
  roots: number[];
  width: number;
  height: number;
}

export const nullKey = (parent: number, side: string) => `${parent}:${side}`;

export function layoutForest(heap: Heap, firstSeen: (id: number) => number, showNulls: boolean): ForestLayout {
  const ids: number[] = [];
  const kids = new Map<number, { left: number | null; right: number | null; leftNull: boolean; rightNull: boolean }>();
  for (const [key, obj] of Object.entries(heap)) {
    if (!isTreeNodeObj(obj)) continue;
    const id = Number(key);
    ids.push(id);
    const l = field(obj, 'left');
    const r = field(obj, 'right');
    kids.set(id, { left: treeNodeRef(heap, l), right: treeNodeRef(heap, r), leftNull: l === null, rightNull: r === null });
  }
  const hasParent = new Set<number>();
  for (const k of kids.values()) {
    if (k.left !== null) hasParent.add(k.left);
    if (k.right !== null) hasParent.add(k.right);
  }
  const byAge = (a: number, b: number) => firstSeen(a) - firstSeen(b) || a - b;
  const roots = ids.filter((id) => !hasParent.has(id)).sort(byAge);

  const nodes = new Map<number, PlacedNode>();
  const nulls = new Map<string, PlacedNull>();
  const edges: PlacedEdge[] = [];
  const nullW = showNulls ? NULL_W : NULL_W_HIDDEN;
  let cursor = PAD_X;
  let maxDepth = 0;

  const yOf = (depth: number) => PAD_TOP + depth * LEVEL_H;

  const placeNull = (parent: number, side: Side, depth: number) => {
    const x = cursor + nullW / 2;
    cursor += nullW;
    if (showNulls) {
      const key = nullKey(parent, side);
      nulls.set(key, { key, parent, side, x, y: yOf(depth) });
      maxDepth = Math.max(maxDepth, depth);
    }
  };

  const place = (id: number, depth: number, root: number) => {
    const k = kids.get(id)!;
    nodes.set(id, { id, x: 0, y: yOf(depth), depth, root }); // reserve (cycle guard)
    maxDepth = Math.max(maxDepth, depth);
    if (k.left !== null && !nodes.has(k.left)) place(k.left, depth + 1, root);
    else if (k.leftNull) placeNull(id, 'left', depth + 1);
    nodes.get(id)!.x = cursor + NODE_W / 2;
    cursor += NODE_W;
    if (k.right !== null && !nodes.has(k.right)) place(k.right, depth + 1, root);
    else if (k.rightNull) placeNull(id, 'right', depth + 1);
  };

  const allRoots = [...roots];
  for (const root of roots) {
    place(root, 0, root);
    cursor += TREE_GAP;
  }
  // Nodes only reachable through a cycle: lay each leftover out as its own tree.
  for (const id of ids.sort(byAge)) {
    if (nodes.has(id)) continue;
    allRoots.push(id);
    place(id, 0, id);
    cursor += TREE_GAP;
  }

  for (const [id, k] of kids) {
    const p = nodes.get(id)!;
    for (const side of ['left', 'right'] as const) {
      const child = k[side];
      if (child !== null) {
        const c = nodes.get(child)!;
        edges.push({ key: `e${child}`, parent: id, child, x1: p.x, y1: p.y, x2: c.x, y2: c.y });
      } else {
        const n = nulls.get(nullKey(id, side));
        if (n) edges.push({ key: `n${n.key}`, parent: id, child: null, nullKey: n.key, x1: p.x, y1: p.y, x2: n.x, y2: n.y });
      }
    }
  }

  const width = roots.length || allRoots.length ? cursor - TREE_GAP + PAD_X : 0;
  const height = nodes.size ? yOf(maxDepth) + PAD_BOTTOM : 0;
  return { nodes, nulls, edges, roots: allRoots, width, height };
}
