import { AnimatePresence, motion, type Transition } from 'motion/react';
import type { LinkedScene } from '../../core/views/linked.ts';
import { L_R } from '../../core/views/linked.ts';
import { LABEL_H, Pill, fontFor } from './TreeView.tsx';
import { tween } from '../motion.ts';

/** Linked lists: nodes keep their place; arrows morph when `next` changes. */
export function LinkedView({ scene, duration }: { scene: LinkedScene; duration: number }) {
  const t: Transition = tween(duration);
  const w = Math.max(scene.width, 1);
  const h = Math.max(scene.height, 1);
  const pointers = scene.nodes.flatMap((n) => n.labels.map((name, i) => ({ key: name, text: name, x: n.x, y: n.y - L_R - 12 - i * (LABEL_H + 3) })));
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="view-svg">
      <defs>
        <marker id="ll-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head" />
        </marker>
        <marker id="ll-arrow-hot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head-hot" />
        </marker>
        <marker id="ll-arrow-random" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head-random" />
        </marker>
      </defs>
      <g>
        <AnimatePresence>
          {scene.arrows.map((a) => (
            <motion.path
              key={a.key}
              className={`ll-arrow ll-${a.kind} ${a.hot ? 'll-hot' : ''}`}
              initial={{ d: a.d, opacity: 0 }}
              animate={{ d: a.d, opacity: 1 }}
              exit={{ opacity: 0, transition: tween(duration * 0.5) }}
              transition={t}
              markerEnd={`url(#${a.kind === 'random' ? 'll-arrow-random' : a.hot ? 'll-arrow-hot' : 'll-arrow'})`}
            />
          ))}
          {scene.nones.map((n) => (
            <motion.g key={n.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={t}>
              <motion.path className="ll-arrow ll-none" initial={false} animate={{ d: n.d }} transition={t} markerEnd="url(#ll-arrow)" />
              <motion.text className="ll-none-text" initial={false} animate={{ x: n.x, y: n.y }} transition={t} dominantBaseline="middle" textAnchor="middle">
                None
              </motion.text>
            </motion.g>
          ))}
        </AnimatePresence>
      </g>
      <g>
        <AnimatePresence>
          {scene.nodes.map((n) => (
            <motion.g
              key={n.id}
              className={`node node-${n.state}`}
              initial={{ x: n.x, y: n.y, opacity: 0, scale: 0.4 }}
              animate={{ x: n.x, y: n.y, opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: tween(duration * 0.6) }}
              transition={t}
            >
              <rect className="node-circle" x={-L_R} y={-L_R} width={L_R * 2} height={L_R * 2} rx={9} />
              <text className="node-val" dominantBaseline="central" textAnchor="middle" style={{ fontSize: fontFor(n.val) }}>
                {n.val}
              </text>
              {n.badge && <Pill text={n.badge.text} cls={`badge ${n.badge.fresh ? 'badge-fresh' : ''}`} x={L_R - 3} y={-L_R + 1} anchor="start" />}
            </motion.g>
          ))}
        </AnimatePresence>
      </g>
      <g>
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
        </AnimatePresence>
      </g>
    </svg>
  );
}
