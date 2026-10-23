import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { analyze, type Analysis } from '../core/analysis.ts';
import { detect, entryLabel, playgroundProblem, TEMPLATES, type Playground } from '../core/playground.ts';
import { buildRequest } from '../core/run.ts';
import { buildScene } from '../core/scene.ts';
import type { Trace } from '../core/trace.ts';
import { onEngineStatus, runTrace, type EngineStatus } from '../engine/engine.ts';
import type { Route } from '../route.ts';
import { store } from '../store.ts';
import { Icon, MainNav, TopBar } from '../ui/chrome.tsx';
import { CodePanel } from '../ui/CodePanel.tsx';
import { Controls } from '../ui/Controls.tsx';
import { HelpOverlay } from '../ui/HelpOverlay.tsx';
import { InputPanel, type RunInfo } from '../ui/InputPanel.tsx';
import { Splitter, useLeftWidth } from '../ui/Splitter.tsx';
import { Stage } from '../ui/Stage.tsx';
import { stepDuration, usePlayer } from '../ui/usePlayer.ts';
import { useShortcuts } from '../ui/useShortcuts.ts';

interface Run {
  id: number;
  an: Analysis;
  trace: Trace;
  info: RunInfo;
}

const savedArgs = (): Record<string, string> => {
  try {
    return JSON.parse(store.get('playground.args') ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
};

/**
 * Any code, animated: paste a solution (a `Solution` method, a design class, a plain function) and
 * its parameters become input boxes; code with top-level statements runs as a script. Same canvas,
 * call stack and controls as a problem. The code and inputs are remembered in this browser.
 */
export function PlaygroundPage({ go }: { go: (r: Route) => void }) {
  const leftRef = useRef<HTMLElement>(null);
  const [leftW, setLeftW] = useLeftWidth();
  const [code, setCode] = useState(() => store.get('playground.code') ?? TEMPLATES[0].code);
  const [args, setArgs] = useState<Record<string, string>>(savedArgs);
  const [pick, setPick] = useState<string | null>(() => store.get('playground.entry'));
  const [editing, setEditing] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [engine, setEngine] = useState<EngineStatus>('loading');
  const [skipNull, setSkipNull] = useState(() => store.get('skipNull') === '1');
  const [breakpoints, setBreakpoints] = useState<Set<number>>(() => new Set());
  const [help, setHelp] = useState(false);
  const runSeq = useRef(0);

  useEffect(() => onEngineStatus(setEngine), []);
  useEffect(() => store.set('playground.code', code), [code]);
  useEffect(() => store.set('playground.args', JSON.stringify(args)), [args]);
  useEffect(() => store.set('playground.entry', pick ?? ''), [pick]);

  // What the code offers to run, re-read as it is typed.
  const found = useMemo(() => detect(code), [code]);
  const entry = found.entries.find((e) => entryLabel(e) === pick) ?? found.entries[0] ?? null;
  const pg: Playground = useMemo(() => playgroundProblem(code, entry, found.script), [code, entry, found.script]);
  const valueOf = (name: string) => args[name] ?? pg.defaults[name] ?? '';
  const runnable = found.script || entry !== null;

  const execute = useCallback(async (p: Playground, a: Record<string, string>, c: string) => {
    const seq = ++runSeq.current;
    setRunError(null);
    try {
      const trace = await runTrace({ ...buildRequest(p.problem, a, c), script: p.script });
      if (seq !== runSeq.current) return; // a newer run started meanwhile
      const an = analyze(p.problem, trace, c);
      setRun({
        id: seq,
        an,
        trace,
        info: {
          // A script's answer is what it printed: no `result` to show.
          output: p.script && trace.output === 'null' ? null : trace.output,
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

  const doRun = useCallback(() => {
    if (!runnable) return;
    const a = Object.fromEntries(pg.problem.inputs.map((i) => [i.name, valueOf(i.name)]));
    void execute(pg, a, code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pg, args, code, runnable, execute]);

  // Run what was there last time as soon as Python is ready.
  const started = useRef(false);
  useEffect(() => {
    if (started.current || engine !== 'ready') return;
    started.current = true;
    doRun();
  }, [engine, doRun]);

  const initialSpeed = Number(store.get('speed')) || 2;
  const player = usePlayer(run && run.trace.steps.length ? run.an : null, skipNull, initialSpeed, breakpoints);
  useEffect(() => store.set('speed', String(player.speed)), [player.speed]);
  useEffect(() => store.set('skipNull', skipNull ? '1' : '0'), [skipNull]);
  useShortcuts(player, doRun, editing, setHelp);

  const scene = useMemo(
    () => (run && run.trace.steps.length && player.index < run.trace.steps.length ? buildScene(run.an, player.index) : null),
    [run, player.index],
  );
  const duration = stepDuration(player.playing, player.speed);
  const errorLine = run?.trace.error?.line ?? null;
  const noSteps = run !== null && run.trace.steps.length === 0;
  const fallback = !runnable
    ? 'Write a function, a class or a script, then Run.'
    : (runError ??
      (noSteps
        ? (run?.info.error ?? 'Nothing ran: call your function at the bottom, or write a Solution method.')
        : engine === 'loading'
          ? 'Loading Python in your browser (the first time takes a few seconds)…'
          : run
            ? 'Tracing…'
            : 'Press Run.'));

  const loadTemplate = (i: number) => {
    setCode(TEMPLATES[i].code);
    setArgs({});
    setPick(null);
    setEditing(false);
    setBreakpoints(new Set());
    const c = TEMPLATES[i].code;
    const d = detect(c);
    void execute(playgroundProblem(c, d.entries[0] ?? null, d.script), {}, c);
  };

  const columns = leftW ? { gridTemplateColumns: `min(${leftW}px, calc(100% - 420px)) 0 minmax(0, 1fr)` } : undefined;

  return (
    <div className="app" style={{ ['--step' as string]: `${duration}s` }}>
      <TopBar
        go={go}
        wordmark={false}
        end={
          <button className="icon-btn" onClick={() => setHelp(true)} aria-label="Keyboard shortcuts and how to read the picture" title="Help (?)">
            <span className="help-q">?</span>
          </button>
        }
      >
        <MainNav go={go} current="playground" />
      </TopBar>

      <main className="workspace" style={columns}>
        <section className="left" aria-label="Code" ref={leftRef}>
          <div className="tabs play-bar">
            {found.script || found.entries.length < 2 ? (
              <span className="play-call" title="What Run calls">
                {found.script ? 'Script: runs top to bottom' : entry ? <code>{pg.call}</code> : 'Nothing to run yet'}
              </span>
            ) : (
              <select className="play-select" aria-label="What to run" value={entryLabel(entry!)} onChange={(e) => setPick(e.target.value)}>
                {found.entries.map((e) => (
                  <option key={entryLabel(e)} value={entryLabel(e)}>
                    {entryLabel(e)}
                  </option>
                ))}
              </select>
            )}
            {editing ? (
              <span className="muted play-editing">Editing · ⌘↵ runs</span>
            ) : (
              <button className="ghost-btn play-edit" onClick={() => { setEditing(true); player.pause(); }} title="Edit the code, then Run it">
                <Icon name="edit" size={14} /> Edit
              </button>
            )}
            <select className="play-select play-templates" aria-label="Start from a template" value="" onChange={(e) => e.target.value !== '' && loadTemplate(Number(e.target.value))}>
              <option value="">Templates</option>
              {TEMPLATES.map((t, i) => (
                <option key={t.name} value={i}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="code-body">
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
          <InputPanel
            problem={pg.problem}
            args={Object.fromEntries(pg.problem.inputs.map((i) => [i.name, valueOf(i.name)]))}
            exampleIndex={null}
            onArg={(name, value) => setArgs((a) => ({ ...a, [name]: value }))}
            onExample={() => {}}
            onRun={doRun}
            running={engine === 'running'}
            engineReady={(engine === 'ready' || engine === 'running') && runnable}
            info={runError ? { output: null, steps: 0, truncated: false, error: runError, stdout: '' } : (run?.info ?? null)}
          />
        </section>

        <Splitter direction="column" target={leftRef} onResize={setLeftW} min={300} keep={420} />

        <Stage scene={scene} an={run?.an} runId={run?.id ?? 0} duration={duration} fallback={fallback} />
      </main>

      <footer className="footer">
        <Controls player={player} skipNull={skipNull} onSkipNull={setSkipNull} showSkipNull={!!run?.an.hasTrees} disabled={!scene} breakpoints={breakpoints.size} />
      </footer>
      {help && <HelpOverlay onClose={() => setHelp(false)} />}
    </div>
  );
}
