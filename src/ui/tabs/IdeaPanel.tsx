import { isAlgorithm, type Problem } from '../../core/problem.ts';
import { lessonsIn } from '../../problems.ts';
import { Rich } from '../Rich.tsx';

export function IdeaPanel({ problem, onOpen }: { problem: Problem; onOpen: (p: Problem) => void }) {
  if (isAlgorithm(problem)) return null; // lessons have their own page
  const e = problem.explain;
  const prereqs = isAlgorithm(problem) ? [] : lessonsIn(problem.category).filter((l) => l.kind === 'algorithm' && (l.usedBy?.includes(problem.id!) ?? false));
  return (
    <div className="idea tab-pad">
      <p className="idea-summary">
        <Rich text={e.summary} />
      </p>
      {(problem.patterns?.length || prereqs.length > 0) && (
        <div className="idea-chips">
          {problem.patterns?.map((p) => (
            <span key={p} className="pattern-chip">
              {p}
            </span>
          ))}
          {prereqs.map((l) => (
            <button key={l.key} className="prereq-chip" onClick={() => onOpen(l)} title="Prerequisite lesson with its own animation">
              Lesson: {l.title.split(': ')[0]} →
            </button>
          ))}
        </div>
      )}
      <h3>The idea, step by step</h3>
      <ol>
        {e.steps.map((s, i) => (
          <li key={i}>
            <Rich text={s} />
          </li>
        ))}
      </ol>
      {e.example && (
        <>
          <h3>Worked example</h3>
          <p>
            <Rich text={e.example} />
          </p>
        </>
      )}
      {e.watch && (
        <>
          <h3>What to watch in the animation</h3>
          <ul>
            {e.watch.map((w, i) => (
              <li key={i}>
                <Rich text={w} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
