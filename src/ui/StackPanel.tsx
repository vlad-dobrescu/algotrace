import { AnimatePresence, motion } from 'motion/react';
import type { Scene } from '../core/scene.ts';
import type { NodeState } from '../core/views/states.ts';
import { tween } from './motion.ts';

/** Nodes drawn on the canvas, so a variable holding one shows the same circle in the same state color. */
function nodesOnCanvas(scene: Scene): Map<number, { val: string; state: NodeState }> {
  const out = new Map<number, { val: string; state: NodeState }>();
  for (const v of scene.views) if (v.kind === 'tree' || v.kind === 'linked') for (const n of v.nodes) out.set(n.id, { val: n.val, state: n.state });
  return out;
}

/**
 * Containers drawn as panels on the canvas, by heap object, with their size. The stack shows just
 * the size for those (the panel shows the contents), so the two do not repeat each other.
 */
function panelsOnCanvas(scene: Scene): Map<number, string> {
  const out = new Map<number, string>();
  for (const p of scene.panels) {
    if (!p.present || p.ref === null || p.type === 'bits') continue;
    out.set(p.ref, p.type === 'grid' ? `${p.rows.length}×${p.rows[0]?.length ?? 0}` : `len ${p.len}`);
  }
  return out;
}

/**
 * One row per call, newest on top: the function, its variables, and where it is. The running call is
 * tinted amber; calls waiting for a child call have a blue dot, like their nodes on the canvas.
 */
export function StackPanel({ scene, duration, nested }: { scene: Scene; duration: number; nested: boolean }) {
  const nodes = nodesOnCanvas(scene);
  const drawn = panelsOnCanvas(scene);
  return (
    <div className="stack">
      <h2 className="stack-title">{nested ? 'Call stack' : 'Variables'}</h2>
      <div className="frames">
        <AnimatePresence initial={false}>
          {scene.frames.map((f) => (
            <motion.div
              key={f.id}
              layout="position"
              className={`frame ${f.isTop ? 'is-running' : ''} ${f.isMain ? 'is-main' : ''}`}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 24, transition: tween(duration * 0.6) }}
              transition={tween(duration)}
            >
              <span className="frame-dot" aria-hidden="true" />
              <code className="frame-fn" title={f.title}>
                {f.isMain ? 'main' : f.name}
              </code>
              <div className="frame-vars">
                {/* a variable from the enclosing function is listed once, on the running call */}
                {f.vars.filter((v) => v.kind !== 'free' || f.isTop).map((v) => {
                  const node = v.node !== undefined ? nodes.get(v.node) : undefined;
                  const size = v.ref !== undefined ? drawn.get(v.ref) : undefined;
                  return (
                    <span
                      key={v.changed ? `${v.name}@${scene.index}` : v.name}
                      className={`var ${v.changed ? 'is-changed' : ''} ${v.kind === 'free' ? 'is-free' : ''}`}
                      title={v.kind === 'free' ? `${v.name}: from the enclosing function` : undefined}
                    >
                      <span className="var-n">{v.name}</span>
                      {node ? (
                        <span className={`var-node state-${node.state}`} title={v.text}>
                          {node.val}
                        </span>
                      ) : size ? (
                        <span className="var-ref" title={v.text}>
                          {size}
                        </span>
                      ) : (
                        <>
                          {v.old !== undefined && <span className="var-old">{v.old}</span>}
                          <span className="var-v">{v.text}</span>
                        </>
                      )}
                    </span>
                  );
                })}
              </div>
              <span className="frame-where">
                {f.returning !== undefined ? (
                  <span className="frame-ret">returns {f.returning}</span>
                ) : f.line === null || f.isMain ? null : f.isTop ? (
                  `line ${f.line}`
                ) : (
                  `paused at line ${f.line}`
                )}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
