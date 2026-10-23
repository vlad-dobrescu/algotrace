import { useState } from 'react';
import type { Problem } from '../../core/problem.ts';
import { GENERIC_CLARIFY } from '../interview.ts';
import { Rich } from '../Rich.tsx';

interface Props {
  problem: Problem;
  onExample: (i: number) => void;
  onGuide: () => void;
}

const List = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((q, i) => (
      <li key={i}>
        <Rich text={q} />
      </li>
    ))}
  </ul>
);

/** What to say in an interview for this problem, phase by phase. Answers stay hidden until opened. */
export function InterviewTab({ problem, onExample, onGuide }: Props) {
  const iv = problem.interview;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const phases: { key: string; title: string; body: React.ReactNode }[] = [
    { key: 'clarify', title: 'Questions to ask', body: <List items={iv?.clarify ?? GENERIC_CLARIFY} /> },
    {
      key: 'edge',
      title: 'Edge cases',
      body: (
        <>
          {iv?.edgeCases ? <List items={iv.edgeCases} /> : <p className="muted">Empty input, one element, duplicates, the largest size.</p>}
          <div className="iv-examples">
            {problem.examples.map((ex, i) => (
              <button key={i} className="pill-btn" onClick={() => onExample(i)} title="Load this example in the visualizer">
                Run {ex.label ?? `Example ${i + 1}`}
              </button>
            ))}
          </div>
        </>
      ),
    },
    ...(iv
      ? [
          { key: 'brute', title: 'Brute force first', body: <Rich text={iv.bruteForce} /> },
          {
            key: 'optimize',
            title: 'Then optimize',
            body: (
              <>
                <Rich text={iv.optimize} />
                {problem.complexity && (
                  <p className="muted">
                    Target: {problem.complexity.time} time, {problem.complexity.space} extra space.
                  </p>
                )}
              </>
            ),
          },
        ]
      : []),
    ...(iv?.followUps?.length ? [{ key: 'follow', title: 'Follow-ups', body: <List items={iv.followUps} /> }] : []),
  ];
  return (
    <div className="tab-pad interview-tab">
      <p className="muted small">
        Say your answer out loud, then open it to compare. The order is the one from the{' '}
        <button className="link-btn" onClick={onGuide}>
          interview guide
        </button>
        .
      </p>
      <ol className="iv-phases">
        {phases.map((ph) => (
          <li key={ph.key} className={`iv-phase ${open[ph.key] ? 'is-open' : ''}`}>
            <button className="iv-phase-head" onClick={() => setOpen((o) => ({ ...o, [ph.key]: !o[ph.key] }))} aria-expanded={!!open[ph.key]}>
              <strong>{ph.title}</strong>
              <span className="muted">{open[ph.key] ? 'Hide' : 'Show'}</span>
            </button>
            {open[ph.key] && <div className="iv-phase-body">{ph.body}</div>}
          </li>
        ))}
      </ol>
    </div>
  );
}
