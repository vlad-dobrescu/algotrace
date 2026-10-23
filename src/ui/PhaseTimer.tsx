import { useEffect, useState } from 'react';
import { PHASES, TOTAL_MINUTES } from './interview.ts';

const fmt = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Mock-interview clock: walk through the phases with their time budgets. */
export function PhaseTimer({ compact = false }: { compact?: boolean }) {
  const [phase, setPhase] = useState(-1); // -1 = not started
  const [phaseStart, setPhaseStart] = useState(0);
  const [start, setStart] = useState(0);
  const [splits, setSplits] = useState<number[]>([]);
  const [now, setNow] = useState(Date.now());
  const running = phase >= 0 && phase < PHASES.length;

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [running]);

  const begin = () => {
    const t = Date.now();
    setPhase(0);
    setStart(t);
    setPhaseStart(t);
    setSplits([]);
    setNow(t);
  };
  const next = () => {
    const t = Date.now();
    setSplits((s) => [...s, t - phaseStart]);
    setPhase((p) => p + 1);
    setPhaseStart(t);
    setNow(t);
  };

  if (phase < 0) {
    return (
      <div className={`timer ${compact ? 'timer-compact' : ''}`}>
        <div>
          <strong>Mock interview clock</strong>
          <span className="muted"> · {TOTAL_MINUTES} minutes, {PHASES.length} phases. Talk out loud as if someone is listening.</span>
        </div>
        <button className="small-btn small-primary" onClick={begin}>
          Start
        </button>
      </div>
    );
  }
  if (phase >= PHASES.length) {
    const total = splits.reduce((a, b) => a + b, 0);
    return (
      <div className={`timer ${compact ? 'timer-compact' : ''}`}>
        <div className="timer-done">
          <strong>Done in {fmt(total)}</strong> <span className="muted">(budget {TOTAL_MINUTES}:00)</span>
          <div className="timer-splits">
            {PHASES.map((p, i) => (
              <span key={p.key} className={splits[i] > p.minutes * 60000 ? 'split-over' : 'split-ok'}>
                {p.title}: {fmt(splits[i] ?? 0)} / {p.minutes}:00
              </span>
            ))}
          </div>
        </div>
        <button className="small-btn" onClick={() => setPhase(-1)}>
          Reset
        </button>
      </div>
    );
  }
  const cur = PHASES[phase];
  const elapsed = now - phaseStart;
  const budget = cur.minutes * 60000;
  const pct = Math.min(100, (elapsed / budget) * 100);
  return (
    <div className={`timer timer-running ${compact ? 'timer-compact' : ''}`}>
      <div className="timer-main">
        <div className="timer-phase">
          <span className="muted">
            Phase {phase + 1}/{PHASES.length}
          </span>{' '}
          <strong>{cur.title}</strong>
          <span className="muted"> · total {fmt(now - start)}</span>
        </div>
        <div className="timer-bar">
          <div className={`timer-fill ${elapsed > budget ? 'timer-over' : ''}`} style={{ width: `${pct}%` }} />
        </div>
        <div className="muted timer-goal">
          {fmt(elapsed)} / {cur.minutes}:00 · {cur.goal}
        </div>
      </div>
      <div className="timer-btns">
        <button className="small-btn small-primary" onClick={next}>
          {phase === PHASES.length - 1 ? 'Finish' : 'Next phase →'}
        </button>
        <button className="small-btn" onClick={() => setPhase(-1)}>
          Stop
        </button>
      </div>
    </div>
  );
}
