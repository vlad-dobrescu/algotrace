import { AnimatePresence, motion, type Transition } from 'motion/react';
import type { RecursionScene } from '../../core/views/recursion.ts';
import { Pill } from './TreeView.tsx';
import { tween } from '../motion.ts';

const H = 26;

/** Recursion tree: each call is a pill; the path of calls still on the stack is highlighted. */
export function RecursionView({ scene, duration }: { scene: RecursionScene; duration: number }) {
  const t: Transition = tween(duration);
  const w = Math.max(scene.width, 1);
  const h = Math.max(scene.height, 1);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="view-svg">
      <g>
        <AnimatePresence>
          {scene.edges.map((e) => (
            <motion.line
              key={e.key}
              className={`edge ${e.hot ? 'edge-hot' : ''}`}
              initial={{ x1: e.x1, y1: e.y1 + H / 2, x2: e.x1, y2: e.y1 + H / 2, opacity: 0 }}
              animate={{ x1: e.x1, y1: e.y1 + H / 2, x2: e.x2, y2: e.y2 - H / 2, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={t}
            />
          ))}
        </AnimatePresence>
      </g>
      <g>
        <AnimatePresence>
          {scene.calls.map((c) => (
            <motion.g
              key={c.id}
              className={`call call-${c.state}`}
              initial={{ x: c.x, y: c.y, opacity: 0, scale: 0.5 }}
              animate={{ x: c.x, y: c.y, opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={t}
            >
              <rect x={-c.w / 2} y={-H / 2} width={c.w} height={H} rx={8} className="call-box" />
              <text className="call-text" dominantBaseline="central" textAnchor="middle">
                {c.label || '·'}
              </text>
              {c.badge && (
                <motion.g key={c.badge.text} initial={c.badge.fresh ? { scale: 0.3, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={tween(Math.max(0.2, duration))}>
                  <Pill text={c.badge.text} cls={`badge ${c.badge.fresh ? 'badge-fresh' : ''}`} x={0} y={H / 2 + 11} />
                </motion.g>
              )}
            </motion.g>
          ))}
        </AnimatePresence>
      </g>
    </svg>
  );
}
