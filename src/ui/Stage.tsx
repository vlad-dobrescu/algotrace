import { useRef } from 'react';
import type { Analysis } from '../core/analysis.ts';
import type { Scene } from '../core/scene.ts';
import { Canvas } from './Canvas.tsx';
import { Narration } from './Narration.tsx';
import { Splitter, useSplitHeight } from './Splitter.tsx';
import { StackPanel } from './StackPanel.tsx';

/** The right column: narration and canvas on top, the call stack below, with a splitter between. */
export function Stage({ scene, an, runId, duration, fallback }: { scene: Scene | null; an?: Analysis | null; runId: number; duration: number; fallback: string }) {
  const stackRef = useRef<HTMLDivElement>(null);
  const [stackH, setStackH] = useSplitHeight();
  const stdout = scene?.stdout ?? '';
  return (
    <section className="right" aria-label="Visualization">
      <div className="card canvas">
        <Narration scene={scene} an={an} />
        {scene ? <Canvas key={runId} scene={scene} duration={duration} /> : <div className="empty-note">{fallback}</div>}
        {stdout && (
          <pre className="stdout" title="print() output so far">
            {stdout}
          </pre>
        )}
      </div>
      <Splitter target={stackRef} onResize={setStackH} />
      <div className="card stack-card" ref={stackRef} style={stackH === null ? undefined : { flex: `0 0 ${stackH}px` }}>
        {scene && <StackPanel scene={scene} duration={duration} nested={(an?.maxDepth ?? 0) > 1} />}
      </div>
    </section>
  );
}
