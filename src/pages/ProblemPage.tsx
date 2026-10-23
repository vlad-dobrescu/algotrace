import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { analyze, type Analysis } from '../core/analysis.ts';
import { isAlgorithm, type Problem } from '../core/problem.ts';
import { buildRequest, outputsMatch } from '../core/run.ts';
import { buildScene } from '../core/scene.ts';
import type { Trace } from '../core/trace.ts';
import { onEngineStatus, runTrace, type EngineStatus } from '../engine/engine.ts';
import { lessonsIn, problemsIn } from '../problems.ts';
import { Difficulty, Icon, TopBar } from '../ui/chrome.tsx';
import { CodePanel } from '../ui/CodePanel.tsx';
import { Controls } from '../ui/Controls.tsx';
import { HelpOverlay } from '../ui/HelpOverlay.tsx';
import { InputPanel, type RunInfo } from '../ui/InputPanel.tsx';
import { updateProgress, useSolved } from '../ui/progress.ts';
import { Splitter, useLeftWidth } from '../ui/Splitter.tsx';
import { Stage } from '../ui/Stage.tsx';
import { ComplexityPanel } from '../ui/tabs/ComplexityPanel.tsx';
import { HintsPanel } from '../ui/tabs/HintsPanel.tsx';
import { IdeaPanel } from '../ui/tabs/IdeaPanel.tsx';
import { InterviewTab } from '../ui/tabs/InterviewTab.tsx';
import { NotesPanel } from '../ui/tabs/NotesPanel.tsx';
import { stepDuration, usePlayer } from '../ui/usePlayer.ts';
import { useShortcuts } from '../ui/useShortcuts.ts';
import type { Route } from '../route.ts';
import { store } from '../store.ts';

interface Run {
  id: number;
  an: Analysis;
  trace: Trace;
  info: RunInfo;
}

type Tab = 'code' | 'guide' | 'notes';
export function ProblemPage({ problem, go }: { problem: Problem; go: (r: Route) => void }) {
  const [solved, setSolvedMark] = useSolved(problem.id);
  const leftRef = useRef<HTMLElement>(null);
  const [leftW, setLeftW] = useLeftWidth();
  const [args, setArgs] = useState<Record<string, string>>(problem.examples[0].args);
  const [exampleIndex, setExampleIndex] = useState<number | null>(0);
  const [code, setCode] = useState(problem.code);
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<Tab>('code');
  const [run, setRun] = useState<Run | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [engine, setEngine] = useState<EngineStatus>('loading');
  const [skipNull, setSkipNull] = useState(() => store.get('skipNull') === '1');
  const [breakpoints, setBreakpoints] = useState<Set<number>>(() => new Set());
  const [help, setHelp] = useState(false);
  const runSeq = useRef(0);
  const lesson = isAlgorithm(problem);

  useEffect(() => onEngineStatus(setEngine), []);

  const execute = useCallback(async (p: Problem, a: Record<string, string>, c: string, expected: string | undefined) => {
    const seq = ++runSeq.current;
    setRunError(null);
    try {
      const trace = await runTrace(buildRequest(p, a, c));
      if (seq !== runSeq.current) return; // a newer run started meanwhile
      const an = analyze(p, trace, c);
      setRun({
        id: seq,
        an,
        trace,
        info: {
          output: trace.output,
          expected,
          passed: expected !== undefined ? outputsMatch(expected, trace.output) : undefined,
          steps: trace.steps.length,
          truncated: trace.truncated,
          error: trace.error ? trace.error.message : null,
          stdout: trace.stdout,
        },
      });
      setEditing(false);
    } catch (e) {
      if (seq === runSeq.current) setRunError(String(e instanceof Error ? e.message : e));
    }
  }, []);

  // Switching problem: reset everything and run the first example.
  useEffect(() => {
    setArgs(problem.examples[0].args);
    setExampleIndex(0);
    setCode(problem.code);
    setEditing(false);
    setRun(null);
    setBreakpoints(new Set());
    setTab('code');
    updateProgress(problem.key, { visited: Date.now() });
    void execute(problem, problem.examples[0].args, problem.code, problem.examples[0].expected);
  }, [problem, execute]);

  const initialSpeed = Number(store.get('speed')) || 2;
  const player = usePlayer(run && run.trace.steps.length ? run.an : null, skipNull, initialSpeed, breakpoints);
  useEffect(() => store.set('speed', String(player.speed)), [player.speed]);
  useEffect(() => store.set('skipNull', skipNull ? '1' : '0'), [skipNull]);

  const scene = useMemo(
    () => (run && run.trace.steps.length && player.index < run.trace.steps.length ? buildScene(run.an, player.index) : null),
    [run, player.index],
  );
  // While playing, each move lasts most of the gap to the next step, so motion reads as continuous.
  const duration = stepDuration(player.playing, player.speed);

  // Compare with `expected` only while the inputs are an example's.
  const runWith = useCallback(
    (c: string) => {
      const ex = exampleIndex !== null ? problem.examples[exampleIndex] : undefined;
      const unchanged = ex && problem.inputs.every((i) => (args[i.name] ?? '') === ex.args[i.name]);
      void execute(problem, args, c, unchanged ? ex.expected : undefined);
    },
    [problem, args, exampleIndex, execute],
  );
  const doRun = useCallback(() => runWith(code), [runWith, code]);

  useShortcuts(player, doRun, editing, setHelp);

  const siblings = lesson ? lessonsIn(problem.category) : problemsIn(problem.category);
  const idx = siblings.findIndex((p) => p.key === problem.key);
  const prevP = idx > 0 ? siblings[idx - 1] : null;
  const nextP = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
  const open = (p: Problem) => go(isAlgorithm(p) ? { page: 'lesson', key: p.key, run: true } : { page: 'problem', id: p.id! });
  const errorLine = run?.trace.error?.line ?? null;
  const noSteps = run !== null && run.trace.steps.length === 0;
  const fallback =
    runError ??
    (noSteps
      ? (run?.info.error ?? 'No steps.')
      : engine === 'loading'
        ? 'Loading Python in your browser (the first time takes a few seconds)…'
        : 'Tracing…');
  const showSkipNull = !!run?.an.hasTrees;
  // Lessons explain themselves on the lesson page: here they only need the code.
  const tabs: [Tab, string][] = lesson
    ? []
    : [
        ['code', 'Code'],
        ['guide', 'Guide'],
        ['notes', 'Notes'],
      ];
  const guideSections: [string, string][] = [
    ['idea', 'Idea'],
    ...(problem.hints?.length ? ([['hints', 'Hints']] as [string, string][]) : []),
    ['complexity', 'Complexity'],
    ['interview', 'Interview'],
  ];
  const guideRef = useRef<HTMLDivElement>(null);
  const jump = (id: string) => guideRef.current?.querySelector(`#guide-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const loadExample = (i: number) => {
    setArgs(problem.examples[i].args);
    setExampleIndex(i);
    void execute(problem, problem.examples[i].args, code, problem.examples[i].expected);
  };

  const columns = leftW ? { gridTemplateColumns: `min(${leftW}px, calc(100% - 420px)) 0 minmax(0, 1fr)` } : undefined;

  return (
    <div className="app" style={{ ['--step' as string]: `${duration}s` }}>
      <TopBar
        go={go}
        wordmark={false}
        end={
          <>
            {!lesson && (
              <button className={`solved-toggle ${solved ? 'is-on' : ''}`} aria-pressed={solved} onClick={() => setSolvedMark(!solved)} title={solved ? 'Marked solved (click to untick)' : 'Mark this problem solved'}>
                <span className="solved-box-mini">{solved && <Icon name="check" size={12} />}</span>
                {solved ? 'Solved' : 'Mark solved'}
              </button>
            )}
            <button className="icon-btn" onClick={() => setHelp(true)} aria-label="Keyboard shortcuts and how to read the picture" title="Help (?)">
              <span className="help-q">?</span>
            </button>
          </>
        }
      >
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href={`#/c/${encodeURIComponent(problem.category)}`} onClick={(e) => (e.preventDefault(), go({ page: 'home', category: problem.category }))}>
            {problem.category}
          </a>
          <span aria-hidden="true">/</span>
          {lesson ? (
            <a className="crumb-title" href={`#/learn/${problem.key}`} onClick={(e) => (e.preventDefault(), go({ page: 'lesson', key: problem.key }))} title="Back to the lesson">
              {problem.title.split(': ')[0]}
            </a>
          ) : (
            <h1 className="crumb-title">
              <span className="crumb-id">{problem.id}</span>
              {problem.title}
            </h1>
          )}
          {problem.difficulty && <Difficulty d={problem.difficulty} />}
          {!lesson && (
            <a className="icon-btn icon-sm" href={`https://leetcode.com/problems/${problem.slug}/`} target="_blank" rel="noreferrer" aria-label="Open on LeetCode" title="Open on LeetCode">
              <Icon name="external" size={15} />
            </a>
          )}
        </nav>
        <div className="sibling-nav">
          <button className="icon-btn icon-sm" disabled={!prevP} onClick={() => prevP && open(prevP)} aria-label={prevP ? `Previous: ${prevP.title}` : 'No previous'} title={prevP ? `Previous: ${prevP.title}` : ''}>
            <Icon name="left" size={16} />
          </button>
          <button className="icon-btn icon-sm" disabled={!nextP} onClick={() => nextP && open(nextP)} aria-label={nextP ? `Next: ${nextP.title}` : 'No next'} title={nextP ? `Next: ${nextP.title}` : ''}>
            <Icon name="right" size={16} />
          </button>
        </div>
      </TopBar>

      <main className="workspace" style={columns}>
        <section className="left" aria-label="Code" ref={leftRef}>
          {tabs.length > 0 && (
            <div className="tabs" role="tablist">
              {tabs.map(([k, label]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'tab tab-on' : 'tab'} onClick={() => setTab(k)}>
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className="code-body" style={{ display: tab === 'code' ? undefined : 'none' }}>
            <div className="code-tools">
              {editing ? (
                <>
                  <span className="muted">Editing</span>
                  <button className="ghost-btn" onClick={() => setCode(problem.code)} disabled={code === problem.code} title="Undo all edits">
                    <Icon name="undo" size={14} /> Reset
                  </button>
                </>
              ) : (
                <>
                  {code !== problem.code && (
                    <button className="ghost-btn" onClick={() => { setCode(problem.code); runWith(problem.code); }} title="Go back to the original solution">
                      <Icon name="undo" size={14} /> Original
                    </button>
                  )}
                  <button className="ghost-btn" onClick={() => { setEditing(true); player.pause(); }} title="Edit the code, then Run your version">
                    <Icon name="edit" size={14} /> Edit
                  </button>
                </>
              )}
            </div>
            <CodePanel
              code={code}
              editable={editing}
              onChange={setCode}
              scene={editing ? null : (scene?.code ?? null)}
              errorLine={errorLine}
              breakpoints={breakpoints}
              waitLines={scene ? scene.frames.filter((f) => !f.isTop && !f.isMain && f.line !== null).map((f) => f.line!) : []}
              onToggleBreakpoint={(line) =>
                setBreakpoints((b) => {
                  const n = new Set(b);
                  if (n.has(line)) n.delete(line);
                  else n.add(line);
                  return n;
                })
              }
            />
          </div>
          {tab === 'code' && (
            <InputPanel
              problem={problem}
              args={args}
              exampleIndex={exampleIndex}
              onArg={(name, value) => {
                setArgs((a) => ({ ...a, [name]: value }));
                setExampleIndex(null);
              }}
              onExample={loadExample}
              onRun={doRun}
              running={engine === 'running'}
              engineReady={engine === 'ready' || engine === 'running'}
              info={runError ? { output: null, steps: 0, truncated: false, error: runError, stdout: '' } : (run?.info ?? null)}
            />
          )}
          {tab === 'guide' && (
            <div className="guide-tab" ref={guideRef}>
              <div className="guide-jump">
                {guideSections.map(([id, label]) => (
                  <button key={id} className="pill-btn" onClick={() => jump(id)}>
                    {label}
                  </button>
                ))}
              </div>
              <section id="guide-idea" className="guide-section">
                <h2>Idea</h2>
                <IdeaPanel problem={problem} onOpen={(l) => go(isAlgorithm(l) ? { page: 'lesson', key: l.key } : { page: 'problem', id: l.id! })} />
              </section>
              {problem.hints?.length ? (
                <section id="guide-hints" className="guide-section">
                  <h2>Hints</h2>
                  <HintsPanel problem={problem} />
                </section>
              ) : null}
              <section id="guide-complexity" className="guide-section">
                <h2>Complexity</h2>
                <ComplexityPanel problem={problem} code={code} />
              </section>
              <section id="guide-interview" className="guide-section">
                <h2>Interview</h2>
                <InterviewTab
                  problem={problem}
                  onExample={(i) => {
                    setTab('code');
                    loadExample(i);
                  }}
                  onGuide={() => go({ page: 'interview' })}
                />
              </section>
            </div>
          )}
          {tab === 'notes' && (
            <div className="guide-tab">
              <NotesPanel problem={problem} />
            </div>
          )}
        </section>

        <Splitter direction="column" target={leftRef} onResize={setLeftW} min={300} keep={420} />

        <Stage scene={scene} an={run?.an} runId={run?.id ?? 0} duration={duration} fallback={fallback} />
      </main>

      <footer className="footer">
        <Controls player={player} skipNull={skipNull} onSkipNull={setSkipNull} showSkipNull={showSkipNull} disabled={!scene} breakpoints={breakpoints.size} />
      </footer>
      {help && <HelpOverlay onClose={() => setHelp(false)} />}
    </div>
  );
}
