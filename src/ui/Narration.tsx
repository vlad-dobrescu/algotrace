import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Analysis } from '../core/analysis.ts';
import { buildChanges, buildNarration, type Change, type Scene } from '../core/scene.ts';
import { Rich } from './Rich.tsx';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** How many of the run's longest sentences are measured to size the header. */
const MEASURED = 60;

function Row({ tag, text, changes, index, fade }: { tag: string; text: string; changes: Change[]; index?: number; fade?: boolean }) {
  const kind = tag.split(' ')[0];
  return (
    <>
      <span className={`narr-chip chip-${kind}`}>{cap(tag)}</span>
      {/* keyed by step: a new sentence fades in instead of swapping in place */}
      <p key={index} className={`narr-text ${fade ? 'is-fresh' : ''}`} title={text.replace(/`/g, '')}>
        <Rich text={text} />
      </p>
      {changes.length > 0 && (
        <div className="narr-changes">
          {changes.map((c, i) => (
            <span key={`${index}-${i}`} className={`change change-${c.kind}`}>
              {c.text}
            </span>
          ))}
        </div>
      )}
    </>
  );
}

/**
 * The canvas card's header: what the line about to run does, then what the last line changed.
 * Its height is set once per run, from the run's longest sentences (measured off-screen at the
 * current width), so a sentence that needs two lines never covers the canvas and the canvas never
 * moves from one step to the next.
 */
export function Narration({ scene, an, fade = true }: { scene: Scene | null; an?: Analysis | null; fade?: boolean }) {
  const measureRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(0);

  // The steps most likely to wrap: the longest sentence + changes pairs (at most 3000 steps a run).
  const longest = useMemo(() => {
    if (!an) return [];
    const seen = new Set<string>();
    const all: { i: number; tag: string; text: string; changes: Change[]; len: number }[] = [];
    an.steps.forEach((_, i) => {
      const n = buildNarration(an, i);
      const changes = buildChanges(an, i);
      const key = `${n.tag}|${n.text}|${changes.map((c) => c.text).join('|')}`;
      if (seen.has(key)) return;
      seen.add(key);
      all.push({ i, tag: n.tag, text: n.text, changes, len: n.text.length + changes.reduce((s, c) => s + c.text.length + 3, 0) });
    });
    return all.sort((a, b) => b.len - a.len).slice(0, MEASURED);
  }, [an]);

  // Re-measured whenever a copy changes height: a new width, web fonts arriving late.
  useLayoutEffect(() => {
    const rows = measureRef.current ? ([...measureRef.current.children] as HTMLElement[]) : [];
    const measure = () => setTall(Math.max(0, ...rows.map((r) => r.offsetHeight)));
    measure();
    const ro = new ResizeObserver(measure);
    rows.forEach((r) => ro.observe(r));
    return () => ro.disconnect();
  }, [longest]);

  // A sentence the sample missed: grow to fit it rather than cover the canvas.
  useLayoutEffect(() => {
    const h = liveRef.current?.offsetHeight ?? 0;
    if (h > tall + 0.5) setTall((t) => Math.max(t, h));
  });

  return (
    <div className="narration-slot" style={tall ? { height: tall } : undefined}>
      {scene ? (
        <div className={`narration narration-${scene.narration.tag.split(' ')[0]}`} ref={liveRef} aria-live="polite">
          <Row tag={scene.narration.tag} text={scene.narration.text} changes={scene.changes} index={scene.index} fade={fade} />
        </div>
      ) : (
        // No step yet: keep the header's place (the canvas below says why it is empty).
        <div className="narration narration-empty" />
      )}
      {longest.length > 0 && (
        <div className="narr-measure" ref={measureRef} aria-hidden>
          {longest.map((n) => (
            <div key={n.i} className="narration">
              <Row tag={n.tag} text={n.text} changes={n.changes} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
