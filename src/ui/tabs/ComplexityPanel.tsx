import { useEffect, useMemo, useState } from 'react';
import { seeded } from '../../core/gen.ts';
import type { Problem } from '../../core/problem.ts';
import { buildRequest } from '../../core/run.ts';
import type { Measure } from '../../core/trace.ts';
import { runMeasure } from '../../engine/engine.ts';
import { useProgress } from '../progress.ts';
import { Rich } from '../Rich.tsx';
import { useElementSize } from '../useElementSize.ts';

const OPTIONS = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'];
const norm = (s: string) => s.replace(/\s+/g, '').replace(/\^2/g, '²').replace(/\^n/g, 'ⁿ').replace(/[·*×]/g, '').toLowerCase();
const pretty = (s: string) => s.replace(/\^2/g, '²').replace(/2\^n/g, '2ⁿ');
/** Rough growth order, so an unusual answer (O(h), O(m·n)) sits in place instead of standing out at the end. */
const RANK = ['O(1)', 'O(log n)', 'O(h)', 'O(k)', 'O(h + k)', 'O(n)', 'O(n + m)', 'O(V + E)', 'O(n log n)', 'O(n log k)', 'O(E log V)', 'O(m·n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'];
const rank = (o: string) => {
  const i = RANK.findIndex((r) => norm(r) === norm(o));
  return i >= 0 ? i : RANK.indexOf('O(n²)') - 0.5;
};

function optionsFor(correct: string, tree: boolean): string[] {
  const set = [...OPTIONS, ...(tree ? ['O(h)'] : [])];
  if (!set.some((o) => norm(o) === norm(correct))) set.push(pretty(correct));
  return set.sort((a, b) => rank(a) - rank(b));
}

function Quiz({ kind, correct, why, answer, onAnswer, tree }: { kind: 'time' | 'space'; correct: string; why: string; answer?: string; onAnswer: (a: string | undefined) => void; tree: boolean }) {
  const options = optionsFor(correct, tree);
  const done = answer !== undefined;
  const right = done && norm(answer) === norm(correct);
  return (
    <div className="quiz">
      <div className="quiz-q">
        <strong>{kind === 'time' ? 'Time' : 'Extra space'}</strong>
        <span className="muted">{kind === 'time' ? 'How does the running time grow with n?' : 'How much memory besides the input?'}</span>
      </div>
      <div className="quiz-opts">
        {options.map((o) => (
          <button
            key={o}
            className={`quiz-opt ${done && norm(o) === norm(correct) ? 'quiz-right' : ''} ${done && o === answer && !right ? 'quiz-wrong' : ''}`}
            onClick={() => onAnswer(o)}
            disabled={done}
          >
            {o}
          </button>
        ))}
      </div>
      {done && (
        <div className={`quiz-why ${right ? 'quiz-why-ok' : 'quiz-why-bad'}`}>
          <strong>{right ? 'Right.' : `It is ${pretty(correct)}.`}</strong> <Rich text={why} />{' '}
          <button className="link-btn" onClick={() => onAnswer(undefined)}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

type Metric = 'lines' | 'maxDepth' | 'peakItems';
const METRIC_LABEL: Record<Metric, string> = { lines: 'Lines run', maxDepth: 'Stack depth', peakItems: 'Items stored' };
const METRIC_WHAT: Record<Metric, string> = {
  lines: 'lines executed: a stand-in for time',
  maxDepth: 'deepest call stack: recursion memory',
  peakItems: 'most items held in lists, dicts and sets at once',
};
const REFS: { name: string; f: (n: number) => number }[] = [
  { name: 'log n', f: (n) => Math.log2(Math.max(2, n)) },
  { name: 'n', f: (n) => n },
  { name: 'n log n', f: (n) => n * Math.log2(Math.max(2, n)) },
  { name: 'n²', f: (n) => n * n },
];
const SERIES_COLORS = ['var(--active)', 'var(--accent)', 'var(--done)', 'var(--pointer)'];

interface Series { name: string; points: { n: number; m: Measure }[] }

/** About `count` round tick values from 0 to at least `max` (1, 2 or 5 times a power of ten apart). */
function niceTicks(max: number, count: number): number[] {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((f) => f * mag).find((s) => s >= raw) ?? 10 * mag;
  const ticks: number[] = [];
  for (let v = 0; v < max + step * 0.999; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks;
}

const compact = (v: number) => (v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1e4 ? `${+(v / 1e3).toFixed(0)}k` : v >= 1e3 ? `${+(v / 1e3).toFixed(1)}k` : String(+v.toFixed(1)));

/** Push labels apart (at least `gap` px) while keeping them inside [lo, hi]. */
function spread(ys: number[], gap: number, lo: number, hi: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let k = 1; k < order.length; k++) order[k].y = Math.max(order[k].y, order[k - 1].y + gap);
  const over = order.length ? order[order.length - 1].y - hi : 0;
  if (over > 0) for (const o of order) o.y -= over;
  for (let k = order.length - 2; k >= 0; k--) order[k].y = Math.min(order[k].y, order[k + 1].y - gap);
  const out = [...ys];
  for (const o of order) out[o.i] = Math.max(lo, o.y);
  return out;
}

function Chart({ series, metric }: { series: Series[]; metric: Metric }) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  const W = Math.max(300, size.width);
  const H = 240;
  const M = { l: 44, r: 58, t: 14, b: 30 };
  const pw = W - M.l - M.r;
  const ph = H - M.t - M.b;
  const ok = series.map((s) => ({ ...s, pts: s.points.filter((p) => p.m.ok).map((p) => ({ n: p.n, v: p.m[metric] })) }));
  const all = ok.flatMap((s) => s.pts);
  if (!all.length) return <div className="muted">No successful runs to plot.</div>;
  const xt = niceTicks(Math.max(...all.map((p) => p.n)), W < 420 ? 4 : 5);
  const yt = niceTicks(Math.max(1, ...all.map((p) => p.v)), 4);
  const maxN = xt[xt.length - 1];
  const maxY = yt[yt.length - 1];
  const x = (n: number) => M.l + (n / maxN) * pw;
  const y = (v: number) => M.t + ph - (v / maxY) * ph;

  // Reference shapes scaled through the first series' last point, cut where they leave the plot.
  const anchor = ok[0]?.pts[ok[0].pts.length - 1];
  const refs =
    anchor && metric !== 'maxDepth' && anchor.v > 0
      ? REFS.map((r) => {
          const c = anchor.v / r.f(anchor.n);
          const pts: { n: number; v: number }[] = [];
          for (let i = 1; i <= 60; i++) {
            const n = (maxN * i) / 60;
            const v = c * r.f(n);
            if (v > maxY) {
              // finish exactly on the top edge
              let lo = (maxN * (i - 1)) / 60;
              let hi = n;
              for (let k = 0; k < 20; k++) {
                const mid = (lo + hi) / 2;
                if (c * r.f(mid) > maxY) hi = mid;
                else lo = mid;
              }
              pts.push({ n: lo, v: c * r.f(lo) });
              break;
            }
            pts.push({ n, v });
          }
          return { name: r.name, pts };
        }).filter((r) => r.pts.length > 1)
      : [];
  const labelY = spread(
    refs.map((r) => y(r.pts[r.pts.length - 1].v)),
    13,
    M.t + 4,
    M.t + ph,
  );

  return (
    <div ref={ref} className="chart-wrap">
      {size.width > 0 && (
        <svg width={W} height={H} className="chart" role="img" aria-label={`${METRIC_WHAT[metric]} for growing n`}>
          {yt.map((v) => (
            <g key={`y${v}`}>
              <line className="grid" x1={M.l} x2={M.l + pw} y1={y(v)} y2={y(v)} />
              <text className="tick" x={M.l - 8} y={y(v)} textAnchor="end" dominantBaseline="middle">
                {compact(v)}
              </text>
            </g>
          ))}
          {xt.map((n) => (
            <text key={`x${n}`} className="tick" x={x(n)} y={M.t + ph + 18} textAnchor="middle">
              {n}
            </text>
          ))}
          <line className="axis" x1={M.l} x2={M.l + pw} y1={M.t + ph} y2={M.t + ph} />
          <text className="tick tick-axis" x={M.l + pw + 22} y={M.t + ph + 18}>
            n
          </text>
          {refs.map((r, i) => {
            const end = r.pts[r.pts.length - 1];
            return (
              <g key={r.name} className="ref">
                <polyline points={r.pts.map((p) => `${x(p.n)},${y(p.v)}`).join(' ')} />
                <line className="ref-lead" x1={x(end.n) + 3} y1={y(end.v)} x2={M.l + pw + 4} y2={labelY[i]} />
                <text x={M.l + pw + 8} y={labelY[i]} dominantBaseline="middle">
                  {r.name}
                </text>
              </g>
            );
          })}
          {ok.map((s, si) => (
            <g key={s.name} style={{ color: SERIES_COLORS[si % SERIES_COLORS.length] }}>
              <polyline className="series" strokeDasharray={si > 0 ? '7 5' : undefined} points={s.pts.map((p) => `${x(p.n)},${y(p.v)}`).join(' ')} />
              {s.pts.map((p) => (
                <circle key={p.n} className="dot" cx={x(p.n)} cy={y(p.v)} r={4}>
                  <title>
                    {s.name}, n = {p.n}: {p.v.toLocaleString()}
                  </title>
                </circle>
              ))}
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}

/** "From n = 128 to 256 (× 2), lines run went 897 → 1,794 (× 2.00): about linear." */
function growthText(points: { n: number; y: number }[], metric: Metric): string | null {
  const ok = points.filter((p) => p.y > 0);
  if (ok.length < 3) return null;
  const a = ok[ok.length - 2];
  const b = ok[ok.length - 1];
  const k = Math.log(b.y / a.y) / Math.log(b.n / a.n);
  const shape = k < 0.25 ? 'about constant (or log n)' : k < 0.75 ? 'slower than n (log n or √n)' : k < 1.35 ? 'about linear (n or n log n)' : k < 1.7 ? 'between n log n and n²' : k < 2.4 ? 'about quadratic (n²)' : 'faster than n²';
  const what = metric === 'lines' ? 'lines run' : metric === 'maxDepth' ? 'stack depth' : 'items stored';
  return `From n = ${a.n} to ${b.n} (× ${+(b.n / a.n).toFixed(1)}), ${what} went ${a.y.toLocaleString()} → ${b.y.toLocaleString()} (× ${(b.y / a.y).toFixed(2)}): ${shape}.`;
}

function Growth({ problem, code }: { problem: Problem; code: string }) {
  const scale = problem.scale!;
  const sizes = scale.sizes ?? [8, 16, 32, 64, 128, 256];
  const [data, setData] = useState<Series[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [metric, setMetric] = useState<Metric>('lines');
  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      const out: Series[] = [];
      for (const [name, g] of Object.entries(scale.inputs)) {
        const reqs = sizes.map((n) => buildRequest(problem, g(n, seeded(n * 7919 + 1)), code));
        const ms = await runMeasure(reqs);
        out.push({ name, points: sizes.map((n, i) => ({ n, m: ms[i] })) });
      }
      setData(out);
      const bad = out.flatMap((s) => s.points).find((p) => !p.m.ok);
      if (bad) setError(`n = ${bad.n}: ${bad.m.error}`);
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e));
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    setData(null);
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem.key, code]);
  const all = (data ?? []).map((s) => ({ name: s.name, text: growthText(s.points.filter((p) => p.m.ok).map((p) => ({ n: p.n, y: p.m[metric] })), metric) }));
  const same = all.length > 1 && all.every((v) => v.text === all[0].text);
  const verdicts = same ? [{ name: '', text: all[0].text }] : all;
  return (
    <div className="growth">
      <div className="growth-head">
        <h3>Measured</h3>
        <div className="seg seg-sm" role="group" aria-label="What to plot">
          {(Object.keys(METRIC_LABEL) as Metric[]).map((m) => (
            <button key={m} aria-pressed={metric === m} onClick={() => setMetric(m)} title={METRIC_WHAT[m]}>
              {METRIC_LABEL[m]}
            </button>
          ))}
        </div>
        <button className="ghost-btn" onClick={run} disabled={busy}>
          {busy ? 'Measuring…' : 'Re-run'}
        </button>
      </div>
      <p className="muted small">
        The code above, run on inputs of size {sizes.join(', ')}. Dashed grey curves are the shapes log n, n, n log n and n², scaled to meet the last point.
        {scale.note ? ` ${scale.note}` : ''}
      </p>
      {data && data.length > 1 && (
        <div className="series-keys">
          {data.map((s, i) => (
            <span key={s.name}>
              <i style={{ background: SERIES_COLORS[i % SERIES_COLORS.length] }} /> {s.name} input
            </span>
          ))}
        </div>
      )}
      {data ? <Chart series={data} metric={metric} /> : <div className="chart-wrap chart-loading muted">Measuring…</div>}
      {verdicts.map((v) =>
        v.text ? (
          <p key={v.name} className="growth-verdict">
            {v.name && data && data.length > 1 && <span className="muted">{v.name}: </span>}
            {v.text}
          </p>
        ) : null,
      )}
      {error && <p className="result-err small">{error}</p>}
    </div>
  );
}

export function ComplexityPanel({ problem, code }: { problem: Problem; code: string }) {
  const [prog, set] = useProgress(problem.key);
  const c = problem.complexity;
  const quiz = useMemo(() => prog.quiz ?? {}, [prog.quiz]);
  return (
    <div className="tab-pad complexity-tab">
      {c ? (
        <>
          <p className="muted small">Decide first, then check. n is the input size{problem.explain.time.includes('h') ? '; h is the height of the tree' : ''}.</p>
          <Quiz kind="time" tree={problem.category === 'Trees'} correct={c.time} why={problem.explain.time} answer={quiz.time} onAnswer={(a) => set({ quiz: { ...quiz, time: a } })} />
          <Quiz kind="space" tree={problem.category === 'Trees'} correct={c.space} why={problem.explain.space} answer={quiz.space} onAnswer={(a) => set({ quiz: { ...quiz, space: a } })} />
        </>
      ) : (
        <ul className="complexity">
          <li>
            <strong>Time</strong> <Rich text={problem.explain.time} />
          </li>
          <li>
            <strong>Space</strong> <Rich text={problem.explain.space} />
          </li>
        </ul>
      )}
      {problem.scale && <Growth problem={problem} code={code} />}
    </div>
  );
}
