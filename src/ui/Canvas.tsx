import { motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Scene, ViewScene } from '../core/scene.ts';
import { tween } from './motion.ts';
import { PanelView } from './panels/PanelView.tsx';
import { useElementSize } from './useElementSize.ts';
import { GraphView } from './views/GraphView.tsx';
import { LinkedView } from './views/LinkedView.tsx';
import { RecursionView } from './views/RecursionView.tsx';
import { TreeView } from './views/TreeView.tsx';
import { TrieView } from './views/TrieView.tsx';
import { Zoomable } from './Zoomable.tsx';

// No legends: the colors mean the same thing everywhere (amber = running, blue = waiting,
// green = returned, purple = a variable). The ? overlay explains them once.

const GAP = 12;
const MIN_ROOM = 120; // the least height a structure's box gets

function ViewBody({ v, duration }: { v: ViewScene; duration: number }) {
  switch (v.kind) {
    case 'tree':
      return <TreeView tree={v} duration={duration} />;
    case 'linked':
      return <LinkedView scene={v} duration={duration} />;
    case 'trie':
      return <TrieView scene={v} duration={duration} />;
    case 'graph':
      return <GraphView scene={v} duration={duration} />;
    case 'recursion':
      return <RecursionView scene={v} duration={duration} />;
  }
}

/**
 * Everything drawn for one step: the structures (trees, lists, graphs...) and the panels
 * (arrays, maps, stacks...). Mount it with a new `key` per run.
 *
 * Layout: when the canvas is wide enough, the panels go in a column to the right of the
 * structures, so a tree keeps its full height (a column too tall scrolls, and the panel that just
 * changed is scrolled into view). Otherwise they go below, centred, and the panels area remembers
 * the tallest it has been during the run and never shrinks back, so the structures above keep
 * their place instead of bouncing as lists grow and empty. Each structure's box fills the height
 * that is left and centres its drawing in it. Every mark here only grows during a run, so the
 * layout settles instead of flipping back and forth.
 */
export function Canvas({ scene, duration }: { scene: Scene; duration: number }) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  const [panelsRef, panelsSize] = useElementSize<HTMLDivElement>();
  const listRef = useRef<HTMLDivElement>(null);
  const [floor, setFloor] = useState(0); // tallest panels area so far (panels below)
  const [panelsW, setPanelsW] = useState(0); // widest panel so far
  const [more, setMore] = useState(false); // the panels area scrolls and there is more below
  const [slotW, setSlotW] = useState<Record<string, number>>({}); // widest each panel has been
  // A structure with nothing in it yet (a graph before its first edge) is left out until it has.
  const views = scene.views.filter((v) => (v.kind === 'recursion' ? v.calls.length : v.nodes.length) > 0);
  const W = size.width; // content box: the padding is already left out
  const H = size.height;
  const widest = Math.max(0, ...views.map((v) => v.width));
  const side = views.length > 0 && scene.panels.length > 0 && W >= 680 && W - panelsW - GAP >= Math.max(300, Math.min(widest * 0.8, W * 0.5));

  useLayoutEffect(() => {
    const slots = listRef.current ? ([...listRef.current.children] as HTMLElement[]) : [];
    const w = Math.max(0, ...slots.map((c) => c.offsetWidth));
    if (w > panelsW + 0.5) setPanelsW(w);
    if (!side && panelsSize.height > floor + 0.5) setFloor(panelsSize.height);
    let grew = false;
    const next = { ...slotW };
    for (const c of slots) {
      const k = c.dataset.key!;
      if (c.offsetWidth > (next[k] ?? 0) + 0.5) {
        next[k] = c.offsetWidth;
        grew = true;
      }
    }
    if (grew) setSlotW(next);
    const area = panelsRef.current;
    const below = !!area && area.scrollHeight - area.scrollTop - area.clientHeight > 2;
    if (below !== more) setMore(below);
  });

  // A panel that just changed, out of sight in a scrolling column: bring it into view.
  useEffect(() => {
    const area = panelsRef.current;
    if (!area || area.scrollHeight <= area.clientHeight + 1) return;
    const hit = area.querySelector('.is-changed, .is-fresh, .mark-check, .mark-read, .mark-write')?.closest('.panel-slot') as HTMLElement | null;
    if (!hit) return;
    const a = area.getBoundingClientRect();
    const r = hit.getBoundingClientRect();
    if (r.top < a.top || r.bottom > a.bottom) area.scrollTo({ top: area.scrollTop + r.top - a.top - 8, behavior: 'smooth' });
  }, [scene.index, panelsRef]);

  const titles = views.length > 1 ? views.length * 28 : 0;
  const gaps = Math.max(0, views.length - 1) * GAP;
  // Panels below the structures (or on their own) get what is left, at most: past that they scroll
  // (with the bottom fade), so the canvas itself never does.
  const keep = views.length ? Math.max(160 * views.length, H * 0.4) + titles + gaps : 0;
  const cap = side ? Infinity : Math.max(120, H - keep - (views.length ? GAP : 0));
  const panelsH = Math.min(cap, Math.max(floor, panelsSize.height));
  // The height the structures can share: all of it beside the panels, what the panels leave below them.
  const total = Math.max(0, (side ? H : H - panelsH - GAP) - titles - gaps);
  // Several structures split it by how tall each one is, so they end up at about the same scale;
  // one that would get less than MIN_ROOM gets MIN_ROOM, taken from the others (so the sum fits).
  const rooms = new Map<string, number>();
  if (views.length > 1) {
    let floored = new Set<string>();
    for (let pass = 0; pass < views.length; pass++) {
      const rest = views.filter((v) => !floored.has(v.key));
      const left = total - floored.size * MIN_ROOM;
      const sumH = rest.reduce((s, v) => s + Math.max(1, v.height), 0) || 1;
      for (const v of rest) rooms.set(v.key, (left * Math.max(1, v.height)) / sumH);
      const low = rest.filter((v) => rooms.get(v.key)! < MIN_ROOM);
      if (!low.length) break;
      floored = new Set([...floored, ...low.map((v) => v.key)]);
      for (const v of low) rooms.set(v.key, MIN_ROOM);
    }
  }
  const roomOf = (v: ViewScene) => (views.length > 1 ? rooms.get(v.key)! : total);
  // A drawing bigger than its room keeps a readable scale and follows the running code (Zoomable).
  const maxOf = (v: ViewScene) => Math.max(MIN_ROOM, roomOf(v));
  // Two panels with one name (a variable in two calls) say which call; otherwise the scope is noise.
  const labels = scene.panels.map((p) => p.label);
  const shared = new Set(labels.filter((l, i) => labels.indexOf(l) !== i));

  return (
    <div
      className={`canvas-body ${side ? 'is-side' : ''} ${views.length ? '' : 'is-panels-only'}`}
      ref={ref}
      style={{ ['--step' as string]: `${Math.max(0.12, duration)}s` }}
    >
      {views.length > 0 && (
        <div className="views-col">
          {views.map((v) => (
            <Zoomable
              key={v.key}
              width={v.width}
              height={v.height}
              drawn={'drawn' in v ? v.drawn : 'used' in v ? { x0: 0, x1: v.used } : undefined}
              focus={v.focus}
              maxHeight={maxOf(v)}
              fill={roomOf(v)}
              duration={duration}
              title={views.length > 1 ? v.title : null}
              note={v.kind === 'recursion' ? v.note : null}
            >
              <ViewBody v={v} duration={duration} />
            </Zoomable>
          ))}
        </div>
      )}
      <div
        ref={panelsRef}
        className={`panels-area ${more ? 'has-more' : ''}`}
        style={side ? undefined : { minHeight: Math.min(floor, cap) || undefined, maxHeight: cap }}
        onScroll={(e) => {
          const a = e.currentTarget;
          setMore(a.scrollHeight - a.scrollTop - a.clientHeight > 2);
        }}
      >
        {scene.panels.length > 0 && (
          // keyed by the layout: when it switches, the panels take their new places at once
          // instead of sliding across the structures
          <div className="panels" ref={listRef} key={`${side ? 'side' : 'below'}${views.length ? '' : '-only'}`}>
            {scene.panels.map((p) => (
              // Panels reflow as they grow: slide them to their new place instead of jumping.
              <motion.div
                key={p.key}
                data-key={p.key}
                className="panel-slot"
                layout="position"
                transition={tween(duration)}
                style={slotW[p.key] ? { minWidth: `min(${slotW[p.key]}px, 100%)` } : undefined}
              >
                <PanelView p={shared.has(p.label) ? p : { ...p, scope: null }} duration={duration} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
      {!views.length && !scene.panels.length && <div className="empty-note">No data structures in scope yet. Step forward to start.</div>}
    </div>
  );
}
