import { useState } from 'react';

// From the input size in a problem's constraints to the complexity that fits the time limit.

const CLASSES: { name: string; f: (n: number) => number }[] = [
  { name: 'O(log n)', f: (n) => Math.log2(Math.max(2, n)) },
  { name: 'O(n)', f: (n) => n },
  { name: 'O(n log n)', f: (n) => n * Math.log2(Math.max(2, n)) },
  { name: 'O(n²)', f: (n) => n * n },
  { name: 'O(n³)', f: (n) => n ** 3 },
  { name: 'O(2ⁿ)', f: (n) => 2 ** Math.min(n, 1100) },
  { name: 'O(n!)', f: (n) => (n > 170 ? Infinity : Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a * b, 1)) },
];
const PY_OPS = 1e7; // simple Python steps per second, roughly

function timeText(ops: number): string {
  const s = ops / PY_OPS;
  if (!Number.isFinite(s) || s > 3.15e9) return 'longer than the universe';
  if (s < 1e-3) return '< 1 ms';
  if (s < 1) return `${Math.round(s * 1000)} ms`;
  if (s < 120) return `${s.toFixed(1)} s`;
  if (s < 7200) return `${Math.round(s / 60)} min`;
  if (s < 172800) return `${Math.round(s / 3600)} h`;
  if (s < 3.15e7 * 2) return `${Math.round(s / 86400)} days`;
  return `${(s / 3.15e7).toExponential(1)} years`;
}

/** Pick n with the slider: which complexities finish in about a second in Python. */
export function ConstraintGuide() {
  const [e, setE] = useState(5);
  const n = Math.round(10 ** e);
  return (
    <div className="constraints">
      <p className="muted small">
        Read n from the problem's constraints, then pick an algorithm that finishes in about a second. Rule of thumb: Python runs roughly 10⁷ simple steps per second (C++ about 10⁸), and LeetCode limits are a few seconds.
      </p>
      <label className="slider">
        <span>
          n = <strong>{n.toLocaleString()}</strong>
        </span>
        <input type="range" min={1} max={9} step={0.5} value={e} onChange={(ev) => setE(Number(ev.target.value))} />
      </label>
      <table className="ctable">
        <tbody>
          {CLASSES.map((c) => {
            const ops = c.f(n);
            const s = ops / PY_OPS;
            const cls = s <= 1 ? 'ok' : s <= 10 ? 'meh' : 'bad';
            return (
              <tr key={c.name} className={`crow crow-${cls}`}>
                <td>{c.name}</td>
                <td className="muted">{Number.isFinite(ops) ? (ops < 1e6 ? Math.round(ops).toLocaleString() : ops.toExponential(1)) : '∞'} steps</td>
                <td>{timeText(ops)}</td>
                <td>{cls === 'ok' ? '✓ fine' : cls === 'meh' ? '~ risky' : '✗ too slow'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="muted small">Typical: n ≤ 20 → 2ⁿ or n! (backtracking) · n ≤ 500 → n³ · n ≤ 5·10³ → n² · n ≤ 10⁶ → n log n · larger → n or log n.</p>
    </div>
  );
}

