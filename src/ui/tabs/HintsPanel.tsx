import type { Problem } from '../../core/problem.ts';
import { useProgress } from '../progress.ts';
import { Rich } from '../Rich.tsx';

/** Progressive hints: open one at a time, try again in between. */
export function HintsPanel({ problem }: { problem: Problem }) {
  const [prog, set] = useProgress(problem.key);
  const hints = problem.hints ?? [];
  const shown = Math.min(prog.hintsShown ?? 0, hints.length);
  if (!hints.length) return <div className="tab-pad muted">No hints for this one yet.</div>;
  return (
    <div className="tab-pad hints">
      <p className="muted">Open one, then think again before the next. The last one is close to the full idea.</p>
      {hints.map((h, i) =>
        i < shown ? (
          <div key={i} className="hint-card hint-open">
            <span className="hint-num">Hint {i + 1}</span>
            <Rich text={h} />
          </div>
        ) : (
          <button key={i} className={`hint-card hint-locked ${i === shown ? 'hint-next' : ''}`} disabled={i !== shown} onClick={() => set({ hintsShown: i + 1 })}>
            <span className="hint-num">Hint {i + 1}</span>
            <span>{i === shown ? 'Show this hint' : 'Locked until the previous hint is open'}</span>
          </button>
        ),
      )}
      {shown > 0 && (
        <div className="hint-actions">
          <button className="ghost-btn" onClick={() => set({ hintsShown: 0 })}>
            Hide all hints
          </button>
        </div>
      )}
    </div>
  );
}
