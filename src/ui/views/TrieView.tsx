import { AnimatePresence, motion, type Transition } from 'motion/react';
import type { TrieScene } from '../../core/views/trie.ts';
import { Pill, textWidth } from './TreeView.tsx';
import { boxAt, infoBoxes, placePointers, type Box } from './labels.ts';
import { tween } from '../motion.ts';

const R = 14;
/** Where the character sits along its edge: past the parent's info line, nearer the child. */
const EDGE_T = 0.6;

/** Trie: small nodes, characters on the edges, double ring on word ends. */
export function TrieView({ scene, duration }: { scene: TrieScene; duration: number }) {
  const t: Transition = tween(duration);
  const w = Math.max(scene.width, 1);
  const h = Math.max(scene.height, 1);
  const edgeAt = (e: TrieScene['edges'][number]) => ({ x: e.x1 + (e.x2 - e.x1) * EDGE_T, y: e.y1 + (e.y2 - e.y1) * EDGE_T });
  // Everything drawn, as boxes, so a variable pill never sits on a character or another node.
  const taken: Box[] = [
    ...scene.nodes.flatMap((n) => [
      boxAt(n.x, n.y, 2 * R + 10, 2 * R + 10),
      ...infoBoxes(n.x, n.y, R, n.info ? [n.info] : []),
      ...(n.badge ? [boxAt(n.x + R - 2 + textWidth(n.badge.text) / 2, n.y - R + 1, textWidth(n.badge.text), 17)] : []),
    ]),
    ...scene.edges.map((e) => boxAt(edgeAt(e).x, edgeAt(e).y, 16, 18)),
  ];
  const pointers = placePointers(scene.nodes.map((n) => ({ ...n, below: n.info ? 1 : 0 })), R, { width: w, height: h, slack: 16 }, taken);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="view-svg">
      <g>
        <AnimatePresence>
          {scene.edges.map((e) => (
            <motion.g key={e.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={t}>
              <motion.line className={`edge ${e.hot ? 'edge-hot' : ''}`} initial={false} animate={{ x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2 }} transition={t} />
              <motion.g initial={false} animate={edgeAt(e)} transition={t}>
                <rect className="edge-label-bg" x={-8} y={-9} width={16} height={18} rx={5} />
                <text className="edge-label" dominantBaseline="central" textAnchor="middle">
                  {e.label}
                </text>
              </motion.g>
            </motion.g>
          ))}
        </AnimatePresence>
      </g>
      <g>
        <AnimatePresence>
          {scene.nodes.map((n) => (
            <motion.g
              key={n.id}
              className={`node node-${n.state} ${n.end ? 'node-end' : ''}`}
              initial={{ x: n.x, y: n.y, opacity: 0, scale: 0.4 }}
              animate={{ x: n.x, y: n.y, opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={t}
            >
              {n.end && <circle r={R + 4} className="end-ring" />}
              <circle r={R} className="node-circle" />
              {n.val && (
                <text className="node-val" dominantBaseline="central" textAnchor="middle" style={{ fontSize: 11 }}>
                  {n.val}
                </text>
              )}
              {n.info && (
                <text className="node-info" y={R + 13} textAnchor="middle">
                  {n.info}
                </text>
              )}
              {n.badge && <Pill text={n.badge.text} cls={`badge ${n.badge.fresh ? 'badge-fresh' : ''}`} x={R - 2} y={-R + 1} anchor="start" />}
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
