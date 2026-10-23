// Layout for rooted trees with any number of children (tries, recursion trees, union-find forests).
// Each subtree gets a horizontal band as wide as its widest level would need; a parent sits centered
// over its children. Bands never overlap, so neither do nodes.

export interface TidyNode { id: number; x: number; y: number; depth: number }
export interface TidyLayout { nodes: Map<number, TidyNode>; width: number; height: number }

export interface TidyOptions {
  nodeWidth: (id: number) => number;
  levelHeight: number;
  gap: number; // between sibling bands
  treeGap?: number; // between separate roots
  padX?: number;
  padTop?: number;
  padBottom?: number;
}

export function layoutTidy(roots: number[], children: (id: number) => number[], o: TidyOptions): TidyLayout {
  const padX = o.padX ?? 24;
  const padTop = o.padTop ?? 30;
  const padBottom = o.padBottom ?? 30;
  const treeGap = o.treeGap ?? o.gap * 2;
  const band = new Map<number, number>();
  const kids = new Map<number, number[]>();
  const seen = new Set<number>();

  // Band widths, post-order (iterative so deep recursion trees don't overflow the JS stack).
  const order: number[] = [];
  const stack = [...roots].reverse();
  for (const r of roots) seen.add(r);
  while (stack.length) {
    const id = stack.pop()!;
    order.push(id);
    const cs = children(id).filter((c) => !seen.has(c)); // cycle / shared-node guard
    for (const c of cs) seen.add(c);
    kids.set(id, cs);
    for (let i = cs.length - 1; i >= 0; i--) stack.push(cs[i]);
  }
  for (let i = order.length - 1; i >= 0; i--) {
    const id = order[i];
    const cs = kids.get(id)!;
    const sum = cs.reduce((s, c) => s + band.get(c)!, 0) + Math.max(0, cs.length - 1) * o.gap;
    band.set(id, Math.max(o.nodeWidth(id), sum));
  }

  const nodes = new Map<number, TidyNode>();
  let maxDepth = 0;
  const place = (root: number, left: number) => {
    const work: [number, number, number][] = [[root, left, 0]];
    const post: number[] = [];
    while (work.length) {
      const [id, l, depth] = work.pop()!;
      maxDepth = Math.max(maxDepth, depth);
      const cs = kids.get(id)!;
      const sum = cs.reduce((s, c) => s + band.get(c)!, 0) + Math.max(0, cs.length - 1) * o.gap;
      let cl = l + (band.get(id)! - sum) / 2;
      nodes.set(id, { id, x: l + band.get(id)! / 2, y: padTop + depth * o.levelHeight, depth });
      for (const c of cs) {
        work.push([c, cl, depth + 1]);
        cl += band.get(c)! + o.gap;
      }
      post.push(id);
    }
    // Center parents over their children (children were placed in their bands above).
    for (let i = post.length - 1; i >= 0; i--) {
      const id = post[i];
      const cs = kids.get(id)!;
      if (cs.length) nodes.get(id)!.x = (nodes.get(cs[0])!.x + nodes.get(cs[cs.length - 1])!.x) / 2;
    }
  };

  let cursor = padX;
  for (const r of roots) {
    place(r, cursor);
    cursor += band.get(r)! + treeGap;
  }
  const width = roots.length ? cursor - treeGap + padX : 0;
  const height = nodes.size ? padTop + maxDepth * o.levelHeight + padBottom : 0;
  return { nodes, width, height };
}
