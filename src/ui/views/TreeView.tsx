import { AnimatePresence, motion, type Transition } from 'motion/react';
import type { NodeScene, TreeScene } from '../../core/scene.ts';
import { tween } from '../motion.ts';

export const NODE_R = 19;
export const LABEL_H = 17;
export const textWidth = (s: string, px = 6.6) => Math.max(18, s.length * px + 12);

export function Pill({ text, cls, x = 0, y = 0, anchor = 'middle' }: { text: string; cls: string; x?: number; y?: number; anchor?: 'start' | 'middle' }) {
  const w = textWidth(text);
  const rx = anchor === 'middle' ? x - w / 2 : x;
  return (
    <g className={cls}>
      <rect x={rx} y={y - LABEL_H / 2} width={w} height={LABEL_H} rx={LABEL_H / 2} />
      <text x={rx + w / 2} y={y + 0.5} dominantBaseline="middle" textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

export function fontFor(val: string) {
  if (val.length <= 2) return 14;
  if (val.length === 3) return 12.5;
  return Math.max(9, 34 / val.length + 3);
}

interface Pointer { key: string; text: string; x: number; y: number }

/** Variable labels float above their node. Keyed by name, so `node` visibly slides to the next call's node. */
function pointersOf(nodes: NodeScene[]): Pointer[] {
  const out: Pointer[] = [];
  for (const n of nodes) {
    n.labels.forEach((name, i) => out.push({ key: name, text: name, x: n.x, y: n.y - NODE_R - 12 - i * (LABEL_H + 3) }));
  }
  return out;
}

export function TreeView({ tree, duration }: { tree: TreeScene; duration: number }) {
  const t: Transition = tween(duration);
  const w = Math.max(tree.width, 1);
  const h = Math.max(tree.height, 1);
  const pointers = pointersOf(tree.nodes);
  const sub = tree.nodes.find((n) => n.sub);

  return (
    <>
      {tree.nodes.length === 0 ? (
        <div className="empty-note">No tree nodes in memory right now.</div>
      ) : (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="view-svg">
          <g>
            <AnimatePresence>
              {tree.edges.map((e) => (
                <motion.line
                  key={e.key}
                  className={`edge ${e.toNull ? 'edge-null' : ''} ${e.hot ? 'edge-hot' : ''}`}
                  initial={{ x1: e.x1, y1: e.y1, x2: e.x1, y2: e.y1, opacity: 0 }}
                  animate={{ x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, opacity: 1 }}
                  exit={{ opacity: 0, transition: tween(duration * 0.5) }}
                  transition={t}
                />
              ))}
            </AnimatePresence>
          </g>
          <g>
            <AnimatePresence>
              {tree.nulls.map((n) => (
                <motion.g
                  key={n.key}
                  className={`null null-${n.state}`}
                  initial={{ x: n.x, y: n.y, opacity: 0 }}
                  animate={{ x: n.x, y: n.y, opacity: 1 }}
                  exit={{ opacity: 0, transition: tween(duration * 0.5) }}
                  transition={t}
                >
                  <motion.circle initial={false} animate={{ r: n.state === 'idle' ? 5 : 12 }} transition={t} />
                  {n.state !== 'idle' && (
                    <text className="null-text" dominantBaseline="middle" textAnchor="middle" y={0.5}>
                      None
                    </text>
                  )}
                  {n.badge !== undefined && <Pill text={n.badge} cls="badge badge-fresh" x={15} y={-13} anchor="start" />}
                </motion.g>
              ))}
            </AnimatePresence>
          </g>
          <g>
            <AnimatePresence>
              {tree.nodes.map((n) => (
                <motion.g
                  key={n.id}
                  className={`node node-${n.state} ${n.inList ? 'node-inlist' : ''}`}
                  initial={{ x: n.x, y: n.y, opacity: 0 }}
                  animate={{ x: n.x, y: n.y, opacity: 1 }}
                  exit={{ opacity: 0, transition: tween(duration * 0.6) }}
                  transition={t}
                >
                  {n.inList && <circle className="inlist-ring" r={NODE_R + 5} />}
                  <motion.circle className="node-circle" initial={{ r: 0 }} animate={{ r: NODE_R }} transition={tween(Math.max(duration, 0.2))} />
                  <text className="node-val" dominantBaseline="central" textAnchor="middle" style={{ fontSize: fontFor(n.val) }}>
                    {n.val}
                  </text>
                  {n.badge && (
                    <motion.g key={n.badge.text} initial={n.badge.fresh ? { scale: 0.2, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={tween(Math.max(0.2, duration))}>
                      <Pill text={n.badge.text} cls={`badge ${n.badge.fresh ? 'badge-fresh' : ''}`} x={NODE_R - 3} y={-NODE_R + 1} anchor="start" />
                    </motion.g>
                  )}
                </motion.g>
              ))}
            </AnimatePresence>
          </g>
          <g>
            {tree.titles.map((ti) => (
              <motion.text
                key={ti.key}
                className="tree-title"
                textAnchor="end"
                dominantBaseline="middle"
                initial={false}
                animate={{ x: ti.x - NODE_R - 8, y: ti.y }}
                transition={t}
              >
                {ti.text}
              </motion.text>
            ))}
            <AnimatePresence>
              {pointers.map((p) => (
                <motion.g
                  key={p.key}
                  initial={{ x: p.x, y: p.y - 8, opacity: 0 }}
                  animate={{ x: p.x, y: p.y, opacity: 1 }}
                  exit={{ opacity: 0, transition: tween(duration * 0.5) }}
                  transition={t}
                >
                  <Pill text={p.text} cls="pointer" />
                </motion.g>
              ))}
              {sub?.sub && (
                <motion.g
                  key="sub"
                  initial={{ x: sub.x, y: sub.y + NODE_R + 13, opacity: 0 }}
                  animate={{ x: sub.x, y: sub.y + NODE_R + 13, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={t}
                >
                  <Pill text={sub.sub} cls="sublabel" />
                </motion.g>
              )}
            </AnimatePresence>
          </g>
        </svg>
      )}
    </>
  );
}
