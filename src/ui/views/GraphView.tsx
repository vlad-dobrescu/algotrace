import { AnimatePresence, motion, type Transition } from 'motion/react';
import type { GraphEdgeScene, GraphScene } from '../../core/views/graph.ts';
import { Pill, fontFor, textWidth } from './TreeView.tsx';
import { boxAt, clear, infoBoxes, placePointers, type Box } from './labels.ts';
import { tween } from '../motion.ts';

const R = 18;

function edgePath(e: GraphEdgeScene): { d: string; cx: number; cy: number } {
  const dx = e.x2 - e.x1;
  const dy = e.y2 - e.y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const x1 = e.x1 + ux * R;
  const y1 = e.y1 + uy * R;
  const x2 = e.x2 - ux * (R + (e.directed ? 5 : 0));
  const y2 = e.y2 - uy * (R + (e.directed ? 5 : 0));
  // Bowed sideways (px) to route around other nodes, and so two-way edges show both arrows.
  const cx = (e.x1 + e.x2) / 2 - uy * e.bend;
  const cy = (e.y1 + e.y2) / 2 + ux * e.bend;
  // Trim the ends to the node circles along the curve's own tangents.
  const t1 = Math.max(1, Math.hypot(cx - e.x1, cy - e.y1));
  const t2 = Math.max(1, Math.hypot(e.x2 - cx, e.y2 - cy));
  const end = R + (e.directed ? 5 : 0);
  const sx = e.bend ? e.x1 + ((cx - e.x1) / t1) * R : x1;
  const sy = e.bend ? e.y1 + ((cy - e.y1) / t1) * R : y1;
  const ex = e.bend ? e.x2 - ((e.x2 - cx) / t2) * end : x2;
  const ey = e.bend ? e.y2 - ((e.y2 - cy) / t2) * end : y2;
  return { d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, cx, cy };
}

/** Where along its edge a weight sits: the middle, or nearer one end when the middle is taken. */
const WEIGHT_T = [0.5, 0.4, 0.6, 0.3, 0.7];

function weightSpot(e: GraphEdgeScene, cx: number, cy: number, taken: Box[]): { x: number; y: number } {
  const at = (t: number) => ({ x: (1 - t) ** 2 * e.x1 + 2 * (1 - t) * t * cx + t * t * e.x2, y: (1 - t) ** 2 * e.y1 + 2 * (1 - t) * t * cy + t * t * e.y2 });
  for (const t of WEIGHT_T) {
    const p = at(t);
    const b = boxAt(p.x, p.y, 18, 16);
    if (clear(b, taken)) {
      taken.push(b);
      return p;
    }
  }
  const p = at(0.5);
  taken.push(boxAt(p.x, p.y, 18, 16));
  return p;
}

function tintOf(scene: GraphScene, overlays: number[]): string {
  const o = overlays.find((k) => scene.overlays[k]?.style === 'tint');
  return o === undefined ? '' : `ov-fill ov-${o % 5}`;
}

export function GraphView({ scene, duration }: { scene: GraphScene; duration: number }) {
  const t: Transition = tween(duration);
  const w = Math.max(scene.width, 1);
  const h = Math.max(scene.height, 1);
  // Everything drawn, as boxes, so weights and variable pills can be placed where they read clearly.
  const taken: Box[] = scene.nodes.flatMap((n) => [
    boxAt(n.x, n.y, 2 * R + 6, 2 * R + 6),
    ...infoBoxes(n.x, n.y, R, n.values),
    ...(n.badge ? [boxAt(n.x + R - 3 + textWidth(n.badge.text) / 2, n.y - R + 1, textWidth(n.badge.text), 17)] : []),
  ]);
  const paths = new Map(scene.edges.map((e) => [e.key, edgePath(e)]));
  const weights = new Map(scene.edges.filter((e) => e.weight !== undefined).map((e) => [e.key, weightSpot(e, paths.get(e.key)!.cx, paths.get(e.key)!.cy, taken)]));
  const pointers = placePointers(scene.nodes.map((n) => ({ ...n, below: n.values.length })), R, { width: w, height: h }, taken);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="view-svg">
      <defs>
        <marker id="g-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head" />
        </marker>
        <marker id="g-arrow-hot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head-hot" />
        </marker>
      </defs>
      <g>
        <AnimatePresence>
          {scene.edges.map((e) => {
            const p = paths.get(e.key)!;
            const wt = weights.get(e.key);
            return (
              <motion.g key={e.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={t}>
                <motion.path
                  className={`g-edge ${e.hot ? 'g-edge-hot' : ''}`}
                  initial={false}
                  animate={{ d: p.d }}
                  transition={t}
                  markerEnd={e.directed ? `url(#${e.hot ? 'g-arrow-hot' : 'g-arrow'})` : undefined}
                />
                {wt && (
                  <motion.g initial={false} animate={{ x: wt.x, y: wt.y }} transition={t}>
                    <rect className="edge-label-bg" x={-9} y={-8} width={18} height={16} rx={5} />
                    <text className="edge-label" dominantBaseline="central" textAnchor="middle">
                      {e.weight}
                    </text>
                  </motion.g>
                )}
              </motion.g>
            );
          })}
        </AnimatePresence>
      </g>
      <g>
        <AnimatePresence>
          {scene.nodes.map((n) => (
            <motion.g
              key={n.key}
              className={`node node-${n.state}`}
              initial={{ x: n.x, y: n.y, opacity: 0, scale: 0.4 }}
              animate={{ x: n.x, y: n.y, opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={t}
            >
              {n.overlays
                .filter((o) => scene.overlays[o]?.style === 'ring')
                .map((o, i) => (
                  <circle key={o} r={R + 5 + i * 4} className={`ov-ring ov-${o % 5}`} />
                ))}
              <circle r={R} className={`node-circle ${tintOf(scene, n.overlays)}`} />
              <text className="node-val" dominantBaseline="central" textAnchor="middle" style={{ fontSize: fontFor(n.label) }}>
                {n.label}
              </text>
              {n.values.map((v, i) => (
                <text key={v} className="node-info" y={R + 13 + i * 12} textAnchor="middle">
                  {v}
                </text>
              ))}
              {n.badge && <Pill text={n.badge.text} cls={`badge ${n.badge.fresh ? 'badge-fresh' : ''}`} x={R - 3} y={-R + 1} anchor="start" />}
            </motion.g>
          ))}
        </AnimatePresence>
      </g>
      <g>
        <AnimatePresence>
          {pointers.map((p) => (
            <motion.g key={p.key} initial={{ x: p.x, y: p.y - 8, opacity: 0 }} animate={{ x: p.x, y: p.y, opacity: 1 }} exit={{ opacity: 0 }} transition={t}>
              <Pill text={p.text} cls="pointer" />
            </motion.g>
          ))}
        </AnimatePresence>
      </g>
    </svg>
  );
}
