import { LABEL_H, textWidth } from './TreeView.tsx';

/** An axis-aligned box in drawing coordinates. */
export interface Box { x1: number; y1: number; x2: number; y2: number }

export const boxAt = (cx: number, cy: number, w: number, h: number): Box => ({ x1: cx - w / 2, y1: cy - h / 2, x2: cx + w / 2, y2: cy + h / 2 });
const hits = (a: Box, b: Box) => a.x1 < b.x2 + 1 && b.x1 < a.x2 + 1 && a.y1 < b.y2 + 1 && b.y1 < a.y2 + 1;
export const clear = (b: Box, obstacles: Box[]) => !obstacles.some((o) => hits(b, o));

/** The small grey lines under a node (`dist=3`, `count=1`), as boxes. */
export function infoBoxes(x: number, y: number, r: number, lines: string[]): Box[] {
  return lines.map((s, i) => boxAt(x, y + r + 9.5 + i * 12, s.length * 6 + 2, 12));
}

export interface Pointer { key: string; text: string; x: number; y: number }

const STEP = LABEL_H + 3;

/**
 * Variable pills for each node: stacked above it, or, when that stack would sit on another node,
 * label or pill, on the first free side (left, right, below its info lines). `obstacles` is
 * everything else drawn; placed stacks are added to it as they go.
 */
export function placePointers(nodes: { x: number; y: number; labels: string[]; below?: number }[], r: number, size: { width: number; height: number; slack?: number }, obstacles: Box[]): Pointer[] {
  const taken = [...obstacles];
  const out: Pointer[] = [];
  for (const n of nodes) {
    const k = n.labels.length;
    if (!k) continue;
    const ws = n.labels.map((s) => textWidth(s));
    const wMax = Math.max(...ws);
    const mid = (i: number) => n.y + (i - (k - 1) / 2) * STEP;
    const sides: { x: (i: number) => number; y: (i: number) => number }[] = [
      { x: () => n.x, y: (i) => n.y - r - 12 - i * STEP },
      { x: () => n.x - r - 6 - wMax / 2, y: mid },
      { x: () => n.x + r + 6 + wMax / 2, y: mid },
      { x: () => n.x, y: (i) => n.y + r + 14 + (n.below ?? 0) * 12 + i * STEP },
    ];
    const boxesOf = (s: (typeof sides)[number]) => n.labels.map((_, i) => boxAt(s.x(i), s.y(i), ws[i], LABEL_H));
    // within the drawing (or `slack` past its sides, for a view narrow enough to have room there)
    const slack = size.slack ?? 4;
    const inside = (bs: Box[]) => bs.every((b) => b.x1 >= -slack && b.x2 <= size.width + slack && b.y2 <= size.height + 2);
    const pick = sides.find((s) => {
      const bs = boxesOf(s);
      return inside(bs) && bs.every((b) => clear(b, taken));
    }) ?? sides[0];
    const bs = boxesOf(pick);
    taken.push(...bs);
    n.labels.forEach((name, i) => out.push({ key: name, text: name, x: pick.x(i), y: pick.y(i) }));
  }
  return out;
}
