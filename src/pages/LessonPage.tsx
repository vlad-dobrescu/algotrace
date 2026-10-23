import { useEffect, useMemo, useState } from 'react';
import { analyze, lineNotes, type Analysis } from '../core/analysis.ts';
import { CATEGORIES } from '../core/catalog.ts';
import { explainCondition } from '../core/condition.ts';
import { condNames, decisions, firstRun, pickQuestions, stepLines, type Decision } from '../core/lessonRun.ts';
import { isAlgorithm, type InputKind, type LessonText, type Problem } from '../core/problem.ts';
import { buildRequest } from '../core/run.ts';
import { buildScene, type Scene } from '../core/scene.ts';
import { runTrace } from '../engine/engine.ts';
import { lessonsIn, problemForId } from '../problems.ts';
import type { Route } from '../route.ts';
import { Canvas } from '../ui/Canvas.tsx';
import { Difficulty, Icon, TopBar } from '../ui/chrome.tsx';
import { updateProgress } from '../ui/progress.ts';
import { Rich } from '../ui/Rich.tsx';
import { StaticCode } from '../ui/StaticCode.tsx';
import { stepDuration, usePlayer, type Player } from '../ui/usePlayer.ts';

const NO_STEPS: LessonText['steps'] = [];
const catalogProblem = (id: number) => CATEGORIES.flatMap((c) => c.problems).find((p) => p.id === id);
const pad2 = (n: number) => String(n).padStart(2, '0');

/** "O(n): each node is entered once." -> ["O(n)", "Each node is entered once."] */
function splitCost(text: string, given?: string): [string, string] {
  const m = /^(O\([^)]*\))\s*:?\s*/.exec(text);
  const rest = m ? text.slice(m[0].length) : text;
  const big = (given ?? m?.[1] ?? '').replace(/\^2/g, '²').replace(/\^n/g, 'ⁿ').replace(/\^3/g, '³');
  return [big, rest ? rest[0].toUpperCase() + rest.slice(1) : ''];
}

/** The lesson's code run once on its first example. The figure and the questions both use it. */
function useLessonRun(lesson: Problem): { an: Analysis | null; error: string | null } {
  const [state, setState] = useState<{ key: string; an: Analysis | null; error: string | null }>({ key: '', an: null, error: null });
  useEffect(() => {
    let alive = true;
    const ex = lesson.examples[0];
    runTrace(buildRequest(lesson, ex.args, lesson.code))
      .then((trace) => alive && setState({ key: lesson.key, an: analyze(lesson, trace, lesson.code), error: null }))
      .catch((e) => alive && setState({ key: lesson.key, an: null, error: String(e instanceof Error ? e.message : e) }));
    return () => {
      alive = false;
    };
  }, [lesson]);
  return state.key === lesson.key ? state : { an: null, error: null };
}

// ---- the problem card ------------------------------------------------------------------------

function parseLiteral(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    try {
      return JSON.parse(text.replace(/\bNone\b/g, 'null').replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/'/g, '"'));
    } catch {
      return undefined;
    }
  }
}
const isPrim = (x: unknown) => x === null || ['number', 'string', 'boolean'].includes(typeof x);
const cellText = (x: unknown) => (x === null ? 'None' : typeof x === 'boolean' ? (x ? 'True' : 'False') : String(x));

/** A small array as cells, a small grid as a grid, a short string as characters; anything else as text. */
function ValueView({ text, kind, done }: { text: string; kind: InputKind; done?: boolean }) {
  const v = kind === 'value' ? parseLiteral(text) : undefined;
  const cls = `lp-cell ${done ? 'is-done' : ''}`;
  if (Array.isArray(v) && v.length > 0 && v.length <= 12 && v.every(isPrim)) {
    return (
      <span className="lp-cells">
        {v.map((x, i) => (
          <span key={i} className={cls}>
            {cellText(x)}
          </span>
        ))}
      </span>
    );
  }
  if (Array.isArray(v) && v.length > 0 && v.length <= 6 && v.every((r) => Array.isArray(r) && r.length > 0 && r.length <= 8 && r.every(isPrim))) {
    const cols = Math.max(...(v as unknown[][]).map((r) => r.length));
    return (
      <span className="lp-gridval" style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}>
        {(v as unknown[][]).flatMap((r, i) =>
          Array.from({ length: cols }, (_, j) => (
            <span key={`${i}-${j}`} className={j < r.length ? cls : 'lp-cell is-blank'}>
              {j < r.length ? cellText(r[j]) : ''}
            </span>
          )),
        )}
      </span>
    );
  }
  if (typeof v === 'string' && v.length > 0 && v.length <= 16) {
    return (
      <span className="lp-cells">
        {[...v].map((ch, i) => (
          <span key={i} className={`${cls} is-char`}>
            {ch}
          </span>
        ))}
      </span>
    );
  }
  return <code className="lp-lit">{text}</code>;
}

function ProblemCard({ lesson, summary, onOpen }: { lesson: Problem; summary: string; onOpen: () => void }) {
  const ex = lesson.examples[0];
  return (
    <div className="lp-card">
      <span className="lp-kick">The problem</span>
      <p className="lp-statement">
        <Rich text={summary} />
      </p>
      <div className="lp-example">
        {lesson.inputs.map((inp) => (
          <div key={inp.name} className="lp-example-row">
            <span className="lp-example-name">{inp.name}</span>
            <ValueView text={ex.args[inp.name] ?? ''} kind={inp.kind} />
          </div>
        ))}
        {ex.expected !== undefined && (
          <div className="lp-example-row">
            <span className="lp-example-name">returns</span>
            <ValueView text={ex.expected} kind={lesson.output ?? 'value'} done />
          </div>
        )}
      </div>
      <div>
        <button className="lp-primary" onClick={onOpen}>
          <Icon name="play" size={14} />
          Open the animation
        </button>
      </div>
    </div>
  );
}

// ---- the live figure -------------------------------------------------------------------------

/** The lesson's code running on its first example, with a small player. The method steps beside it move it. */
function LiveFigure({ lesson, scene, error, player, duration, onOpen }: { lesson: Problem; scene: Scene | null; error: string | null; player: Player; duration: number; onOpen: () => void }) {
  const ex = lesson.examples[0];
  const max = Math.max(0, player.visibleCount - 1);
  const input = lesson.inputs.map((i) => `${i.name} = ${ex.args[i.name]}`).join('   ');
  return (
    <figure
      className="live-figure"
      style={{ ['--step' as string]: `${duration}s` }}
      tabIndex={0}
      aria-label="Animation of the lesson code. Space plays, arrow keys step."
      onKeyDown={(e) => {
        if ((e.target as Element).closest('button, input')) return;
        const act = ({ ' ': player.toggle, ArrowRight: player.next, ArrowLeft: player.prev } as Record<string, () => void>)[e.key];
        if (act) {
          e.preventDefault();
          act();
        }
      }}
    >
      <div className="lf-head">
        <code className="lf-input" title={input}>
          {input}
        </code>
        <button className="ghost-btn" onClick={onOpen}>
          Full screen <Icon name="upRight" size={14} />
        </button>
      </div>
      <div className="lf-canvas">
        {scene ? <Canvas key={lesson.key} scene={scene} duration={duration} /> : <div className="empty-note">{error ?? 'Loading Python in your browser…'}</div>}
      </div>
      <figcaption className="lf-caption" aria-live="polite">
        {scene ? (
          <>
            {scene.narration.code && <code className="lf-code">{scene.narration.code}</code>}
            <span>
              <Rich text={scene.narration.text} />
            </span>
          </>
        ) : (
          <span className="muted">Press Play to watch it run.</span>
        )}
      </figcaption>
      <div className="lf-controls">
        <button className="icon-btn" onClick={player.prev} disabled={!scene || !player.canPrev} aria-label="Step back">
          <Icon name="stepBack" />
        </button>
        <button className="play-btn" onClick={player.toggle} disabled={!scene}>
          <Icon name={player.playing ? 'pause' : 'play'} size={15} />
          {player.playing ? 'Pause' : 'Play'}
        </button>
        <button className="icon-btn" onClick={player.next} disabled={!scene || !player.canNext} aria-label="Step forward">
          <Icon name="stepFwd" />
        </button>
        <input
          type="range"
          className="scrub"
          min={0}
          max={max}
          value={player.position}
          disabled={!scene}
          onChange={(e) => player.seek(Number(e.target.value))}
          aria-label="Step"
          style={{ ['--pct' as string]: `${max ? (player.position / max) * 100 : 0}%` }}
        />
        <span className="step-count">{scene ? `${player.position + 1} / ${player.visibleCount}` : '–'}</span>
      </div>
    </figure>
  );
}

// ---- your turn: predict a condition ----------------------------------------------------------

function YourTurn({ an, picks }: { an: Analysis; picks: Decision[] }) {
  const [qi, setQi] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const d = picks[Math.min(qi, picks.length - 1)];
  const scene = useMemo(() => buildScene(an, d.step), [an, d.step]);
  const top = scene.frames.find((f) => f.isTop);
  const vals = condNames(d.cond)
    .map((n) => top?.vars.find((v) => v.name === n))
    .filter((v) => v !== undefined);
  const hint = an.noteForLine.get(d.line);
  const nextNote = an.noteForLine.get(d.next);
  const line = (n: number) => (an.lines[n - 1] ?? '').trim();
  const right = answer !== null && answer === d.held;
  // The numbers behind the answer, when the condition is simple enough to evaluate here (and agrees with the run).
  const why = useMemo(() => {
    const x = explainCondition(d.cond, an.steps[d.step]);
    return x && x.value === d.held && x.facts.length ? x.facts : null;
  }, [an, d]);

  return (
    <div className="lp-quiz">
      <div className="lp-quiz-canvas">
        <Canvas key={an.problem.key} scene={scene} duration={0.4} />
      </div>
      <div className="lp-quiz-body">
        <span className="lp-kick">
          Question {qi + 1} of {picks.length}
        </span>
        <p className="lp-quiz-q">
          Line {d.line} is about to run. Is its condition true here?
        </p>
        <code className="lp-quiz-line">{line(d.line)}</code>
        {vals.length > 0 && (
          <div className="lp-vals">
            {vals.map((v) => (
              <code key={v.name}>
                {v.name} = {v.text}
              </code>
            ))}
          </div>
        )}
        {hint && answer === null && (
          <p className="lp-quiz-hint">
            <Rich text={hint} />
          </p>
        )}
        <div className="lp-opts">
          {[true, false].map((opt) => (
            <button
              key={String(opt)}
              className={`lp-opt ${answer === null ? '' : opt === d.held ? 'is-right' : opt === answer ? 'is-wrong' : 'is-muted'}`}
              onClick={() => setAnswer(opt)}
              disabled={answer !== null}
            >
              {opt ? 'True' : 'False'}
            </button>
          ))}
        </div>
        {answer !== null && (
          <div className={`lp-fb ${right ? 'is-right' : 'is-wrong'}`} role="status">
            <Icon name={right ? 'check' : 'x'} size={18} />
            <span>
              {right ? 'Right. ' : 'Not this time. '}
              It is <strong>{d.held ? 'true' : 'false'}</strong>
              {why ? (
                <>
                  {': '}
                  <Rich text={why.join(', ')} />
                </>
              ) : null}
              . So line {d.next} runs next: <code>{line(d.next)}</code>
              {nextNote ? (
                <>
                  {' '}
                  <Rich text={nextNote} />
                </>
              ) : null}
            </span>
          </div>
        )}
        {answer !== null && picks.length > 1 && (
          <div>
            <button
              className="ghost-btn"
              onClick={() => {
                setQi((qi + 1) % picks.length);
                setAnswer(null);
              }}
            >
              {qi + 1 < picks.length ? 'Next question' : 'Start over'} <Icon name="arrow" size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---- the section rail ------------------------------------------------------------------------

interface Section { id: string; label: string }

/** The sections as a list, with one marker (the step bar) gliding to the section being read. */
function SectionRail({ sections, lessonKey, siblings, category, problems, go }: { sections: Section[]; lessonKey: string; siblings: Problem[]; category: string; problems: number; go: (r: Route) => void }) {
  const [cur, setCur] = useState(0);
  const ids = sections.map((s) => s.id).join(' ');
  useEffect(() => {
    const list = ids.split(' ');
    const onScroll = () => {
      let c = 0;
      list.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 140) c = i;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) c = list.length - 1;
      setCur(c);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids]);
  const short = (title: string) => (title.indexOf(': ') > 0 ? title.slice(0, title.indexOf(': ')) : title);

  return (
    <nav className="lp-rail" aria-label="Lesson sections">
      <span className="lp-kick">In this lesson</span>
      <div className="lp-rail-list">
        <span className="lp-rail-bar" style={{ transform: `translateY(${cur * 34}px)` }} aria-hidden="true" />
        {sections.map((s, i) => (
          <a
            key={s.id}
            href={`#/learn/${lessonKey}`}
            className={i === cur ? 'is-current' : undefined}
            aria-current={i === cur ? 'location' : undefined}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            <span className="lp-rail-num">{pad2(i + 1)}</span>
            {s.label}
          </a>
        ))}
      </div>
      {siblings.length > 1 && (
        <>
          <span className="lp-kick lp-rail-more">{category}</span>
          <div className="lp-rail-lessons">
            {siblings.map((l, i) => (
              <a
                key={l.key}
                href={`#/learn/${l.key}`}
                aria-current={l.key === lessonKey ? 'page' : undefined}
                onClick={(e) => (e.preventDefault(), go({ page: 'lesson', key: l.key }))}
              >
                <span className="lp-rail-num">{i + 1}</span>
                {short(l.title)}
              </a>
            ))}
          </div>
        </>
      )}
      {problems > 0 && (
        <a className="lp-rail-problems" href={`#/c/${encodeURIComponent(category)}`} onClick={(e) => (e.preventDefault(), go({ page: 'home', category }))}>
          {problems} problems
          <Icon name="right" size={15} />
        </a>
      )}
    </nav>
  );
}

/** Term / meaning pairs (words, variants, follow-up questions). `stacked` puts the meaning under its term. */
function Pairs({ items, stacked = false }: { items: [string, string][]; stacked?: boolean }) {
  return (
    <dl className={`lp-terms ${stacked ? 'is-stacked' : ''}`}>
      {items.map(([term, meaning]) => (
        <div key={term}>
          <dt>
            <Rich text={term} />
          </dt>
          <dd>
            <Rich text={meaning} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ol className="lp-list">
      {items.map((x, i) => (
        <li key={i}>
          <span>{pad2(i + 1)}</span>
          <span>
            <Rich text={x} />
          </span>
        </li>
      ))}
    </ol>
  );
}

function SecHead({ n, title }: { n: number; title: string }) {
  return (
    <h2 className="lp-h2">
      <span>{pad2(n)}</span>
      {title}
    </h2>
  );
}

// ---- the page --------------------------------------------------------------------------------

export function LessonPage({ lesson, go }: { lesson: Problem; go: (r: Route) => void }) {
  const siblings = lessonsIn(lesson.category);
  const idx = siblings.findIndex((l) => l.key === lesson.key);
  const next = idx >= 0 ? siblings[idx + 1] : undefined;
  useEffect(() => {
    updateProgress(lesson.key, { visited: Date.now() });
  }, [lesson.key]);

  const { an, error } = useLessonRun(lesson);
  const ready = an && an.steps.length ? an : null;
  const player = usePlayer(ready, false, 2);
  const scene = useMemo(() => (ready && player.index < ready.steps.length ? buildScene(ready, player.index) : null), [ready, player.index]);
  const duration = stepDuration(player.playing, player.speed);
  const codeLines = useMemo(() => lesson.code.replace(/\s+$/, '').split('\n'), [lesson.code]);
  const steps = isAlgorithm(lesson) ? lesson.lesson.steps : NO_STEPS;
  const stepAt = useMemo(() => stepLines(steps, codeLines), [steps, codeLines]);
  const picks = useMemo(() => (ready ? pickQuestions(decisions(ready)) : []), [ready]);

  // The method step being shown: the one picked, or the one whose line the animation is on.
  const [active, setActive] = useState(0);
  useEffect(() => setActive(0), [lesson.key]);
  const curLine = scene?.code.current?.line ?? null;
  useEffect(() => {
    if (curLine == null) return;
    const i = stepAt.indexOf(curLine);
    setActive((a) => (stepAt[a] === curLine || i < 0 ? a : i));
  }, [curLine, stepAt]);

  if (!isAlgorithm(lesson)) return null;
  const t = lesson.lesson;
  const e = lesson.explain;
  const j = lesson.title.indexOf(': ');
  const head = j > 0 ? lesson.title.slice(0, j) : lesson.title;
  const after = j > 0 ? lesson.title.slice(j + 2) : '';
  const sub = after && after[0].toUpperCase() + after.slice(1);
  const [time, timeText] = splitCost(e.time, lesson.complexity?.time);
  const [space, spaceText] = splitCost(e.space, lesson.complexity?.space);
  const usedBy = (lesson.usedBy ?? []).filter((id) => catalogProblem(id));
  const categoryProblems = CATEGORIES.find((c) => c.name === lesson.category)?.problems.length ?? 0;
  const short = (title: string) => (title.indexOf(': ') > 0 ? title.slice(0, title.indexOf(': ')) : title);
  const notes = lineNotes(codeLines, lesson.notes ?? []);
  const openRun = () => go({ page: 'lesson', key: lesson.key, run: true });
  // Until the run is in, assume a lesson whose code tests a condition gets questions.
  const hasQuiz = ready ? picks.length > 0 : /^\s*(if|elif|while)\s.+:\s*$/m.test(lesson.code);

  const pickStep = (i: number) => {
    setActive(i);
    if (!ready) return;
    const line = stepAt[i];
    const target = line != null ? firstRun(ready, line) : i === 0 ? 0 : i === steps.length - 1 ? ready.steps.length - 1 : -1;
    if (target >= 0) player.seek(target);
  };

  const sections: Section[] = [
    { id: 'lp-problem', label: 'The problem' },
    ...(t.idea ? [{ id: 'lp-idea', label: 'The idea' }] : []),
    ...(t.terms && t.terms.length > 0 ? [{ id: 'lp-words', label: 'Words' }] : []),
    { id: 'lp-method', label: 'The method' },
    ...(hasQuiz ? [{ id: 'lp-turn', label: 'Your turn' }] : []),
    { id: 'lp-trace', label: 'Trace it' },
    { id: 'lp-code', label: 'The code' },
    ...(t.template ? [{ id: 'lp-template', label: 'Template' }] : []),
    ...(t.variants && t.variants.length > 0 ? [{ id: 'lp-variants', label: 'Variants' }] : []),
    { id: 'lp-cost', label: 'Cost' },
    { id: 'lp-spot', label: 'Spot it' },
    { id: 'lp-mistakes', label: 'Mistakes' },
    ...(t.followUps && t.followUps.length > 0 ? [{ id: 'lp-follow', label: 'Follow-ups' }] : []),
    { id: 'lp-takeaway', label: 'Takeaway' },
    ...(usedBy.length > 0 ? [{ id: 'lp-practice', label: 'Practice' }] : []),
  ];
  const num = (id: string) => sections.findIndex((s) => s.id === id) + 1;

  return (
    <div className="lesson-page">
      <TopBar go={go}>
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href="#/learn" onClick={(ev) => (ev.preventDefault(), go({ page: 'lessons' }))}>
            Lessons
          </a>
          <span aria-hidden="true">/</span>
          <a href={`#/c/${encodeURIComponent(lesson.category)}`} onClick={(ev) => (ev.preventDefault(), go({ page: 'home', category: lesson.category }))}>
            {lesson.category}
          </a>
        </nav>
      </TopBar>

      <div className="lp-layout">
        <SectionRail sections={sections} lessonKey={lesson.key} siblings={siblings} category={lesson.category} problems={categoryProblems} go={go} />

        <main className="lp-main">
          <header id="lp-problem" className="lp-sec lp-hero">
            {idx >= 0 && siblings.length > 1 && (
              <span className="lp-eyebrow">
                Lesson {idx + 1} of {siblings.length}
              </span>
            )}
            <div className="lp-titles">
              <h1>{head}</h1>
              {sub && <p className="lp-sub">{sub}</p>}
            </div>
            <ProblemCard lesson={lesson} summary={e.summary} onOpen={openRun} />
            <p className="lp-prose">
              <Rich text={t.why} />
            </p>
          </header>

          {t.idea && (
            <section id="lp-idea" className="lp-sec">
              <SecHead n={num('lp-idea')} title="The idea" />
              <p className="lp-prose">
                <Rich text={t.idea} />
              </p>
            </section>
          )}

          {t.terms && t.terms.length > 0 && (
            <section id="lp-words" className="lp-sec">
              <SecHead n={num('lp-words')} title="Words" />
              <Pairs items={t.terms} />
            </section>
          )}

          <section id="lp-method" className="lp-sec">
            <SecHead n={num('lp-method')} title="The method" />
            <div className="lp-method">
              <ol className="lp-steps">
                {t.steps.map((st, i) => (
                  <li key={i}>
                    <button className={`lp-step ${i === active ? 'is-active' : ''}`} onClick={() => pickStep(i)} aria-pressed={i === active}>
                      <span className="lp-step-num">{pad2(i + 1)}</span>
                      <span className="lp-step-title">
                        <Rich text={st.title} />
                      </span>
                      <span className="lp-step-text">
                        <Rich text={st.text} />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="lp-figure">
                <LiveFigure lesson={lesson} scene={scene} error={error} player={player} duration={duration} onOpen={openRun} />
              </div>
            </div>
          </section>

          {hasQuiz && (
            <section id="lp-turn" className="lp-sec">
              <SecHead n={num('lp-turn')} title="Your turn" />
              {ready && picks.length > 0 ? <YourTurn key={lesson.key} an={ready} picks={picks} /> : <div className="lp-quiz lp-quiz-wait">{error ?? 'Loading Python in your browser…'}</div>}
            </section>
          )}

          <section id="lp-trace" className="lp-sec">
            <SecHead n={num('lp-trace')} title="Trace it by hand" />
            <figure className="lp-trace">
              <figcaption>
                <Rich text={t.trace.caption} />
              </figcaption>
              <div className="lp-trace-scroll">
                <table>
                  <thead>
                    <tr>
                      {t.trace.head.map((h, i) => (
                        <th key={i}>
                          <Rich text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {t.trace.rows.map((r, i) => (
                      <tr key={i}>
                        {r.map((c, k) => (
                          <td key={k}>
                            <Rich text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {t.trace.note && (
                <p className="lp-trace-note">
                  <Rich text={t.trace.note} />
                </p>
              )}
            </figure>
          </section>

          <section id="lp-code" className="lp-sec">
            <SecHead n={num('lp-code')} title="The code" />
            <StaticCode code={lesson.code} notes={notes} follow />
          </section>

          {t.template && (
            <section id="lp-template" className="lp-sec">
              <SecHead n={num('lp-template')} title="The template" />
              {t.template.note && (
                <p className="lp-prose">
                  <Rich text={t.template.note} />
                </p>
              )}
              <StaticCode code={t.template.code} />
            </section>
          )}

          {t.variants && t.variants.length > 0 && (
            <section id="lp-variants" className="lp-sec">
              <SecHead n={num('lp-variants')} title="Variants" />
              <Pairs items={t.variants} />
            </section>
          )}

          <section id="lp-cost" className="lp-sec">
            <SecHead n={num('lp-cost')} title="Cost" />
            <div className="lp-cost-grid">
              {(
                [
                  ['Time', time, timeText],
                  ['Extra space', space, spaceText],
                ] as const
              ).map(([label, big, text]) => (
                <div key={label} className="lp-cost">
                  <span className="lp-kick">{label}</span>
                  <span className="lp-cost-big">{big}</span>
                  <span className="lp-cost-text">
                    <Rich text={text} />
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section id="lp-spot" className="lp-sec">
            <SecHead n={num('lp-spot')} title="How to spot it" />
            <List items={t.spot} />
          </section>

          <section id="lp-mistakes" className="lp-sec">
            <div className="lp-two">
              <div>
                <SecHead n={num('lp-mistakes')} title="Mistakes to avoid" />
                <List items={t.pitfalls} />
              </div>
              {t.edgeCases && t.edgeCases.length > 0 && (
                <div>
                  <h2 className="lp-h2">Edge cases</h2>
                  <List items={t.edgeCases} />
                </div>
              )}
            </div>
          </section>

          {t.followUps && t.followUps.length > 0 && (
            <section id="lp-follow" className="lp-sec">
              <SecHead n={num('lp-follow')} title="Follow-up questions" />
              <Pairs items={t.followUps} stacked />
            </section>
          )}

          <section id="lp-takeaway" className="lp-sec">
            <SecHead n={num('lp-takeaway')} title="Takeaway" />
            <p className="lp-takeaway">
              <Rich text={t.takeaway} />
            </p>
          </section>

          {usedBy.length > 0 && (
            <section id="lp-practice" className="lp-sec">
              <SecHead n={num('lp-practice')} title="Practice it" />
              <div className="lp-practice">
                {usedBy.map((id) => {
                  const cp = catalogProblem(id)!;
                  const p = problemForId(id);
                  return p ? (
                    <a key={id} className="lp-prob" href={`#/problem/${p.id}`} onClick={(ev) => (ev.preventDefault(), go({ page: 'problem', id: p.id! }))}>
                      <span className="prob-id">{id}</span>
                      <span className="lp-prob-title">{cp.title}</span>
                      <Difficulty d={cp.difficulty} />
                      <Icon name="right" size={15} />
                    </a>
                  ) : (
                    <a key={id} className="lp-prob is-todo" href={`https://leetcode.com/problems/${cp.slug}/`} target="_blank" rel="noreferrer" title="Not visualized yet: opens on LeetCode">
                      <span className="prob-id">{id}</span>
                      <span className="lp-prob-title">{cp.title}</span>
                      <Difficulty d={cp.difficulty} />
                      <Icon name="external" size={14} />
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          {next ? (
            <a className="lp-next" href={`#/learn/${next.key}`} onClick={(ev) => (ev.preventDefault(), go({ page: 'lesson', key: next.key }))}>
              <span>
                <span className="lp-kick">Next lesson</span>
                <span className="lp-next-title">{short(next.title)}</span>
              </span>
              <Icon name="arrow" size={20} />
            </a>
          ) : (
            <a className="lp-next" href={`#/c/${encodeURIComponent(lesson.category)}`} onClick={(ev) => (ev.preventDefault(), go({ page: 'home', category: lesson.category }))}>
              <span>
                <span className="lp-kick">Done with the {lesson.category} lessons</span>
                <span className="lp-next-title">{categoryProblems > 0 ? `${categoryProblems} problems to practise` : 'Back to the roadmap'}</span>
              </span>
              <Icon name="arrow" size={20} />
            </a>
          )}
        </main>
      </div>
    </div>
  );
}
