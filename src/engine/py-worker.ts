// Web Worker: owns the Pyodide instance so tracing never blocks the UI.
import tracerSource from '../../python/tracer.py?raw';
import { setupTracer, type Engine, type PyodideLike } from '../core/run.ts';
import type { Measure, Trace, TraceRequest } from '../core/trace.ts';

export type WorkerIn =
  | { type: 'init'; pyodideUrl: string }
  | { type: 'run'; id: number; request: TraceRequest }
  | { type: 'measure'; id: number; requests: TraceRequest[] };
export type WorkerOut =
  | { type: 'ready' }
  | { type: 'fatal'; error: string }
  | { type: 'result'; id: number; trace: Trace }
  | { type: 'measured'; id: number; results: Measure[] }
  | { type: 'error'; id: number; error: string };

let engine: Promise<Engine> | null = null;
const post = (msg: WorkerOut) => self.postMessage(msg);

async function init(url: string) {
  const { loadPyodide } = await import(/* @vite-ignore */ `${url}pyodide.mjs`);
  const py = (await loadPyodide({ indexURL: url })) as PyodideLike;
  return setupTracer(py, tracerSource);
}

self.onmessage = async (e: MessageEvent<WorkerIn>) => {
  const msg = e.data;
  if (msg.type === 'init') {
    engine ??= init(msg.pyodideUrl);
    engine.then(
      () => post({ type: 'ready' }),
      (err) => post({ type: 'fatal', error: String(err) }),
    );
    return;
  }
  try {
    if (!engine) throw new Error('worker not initialised');
    const py = await engine;
    if (msg.type === 'run') post({ type: 'result', id: msg.id, trace: py.run(msg.request) });
    else post({ type: 'measured', id: msg.id, results: py.measure(msg.requests) });
  } catch (err) {
    post({ type: 'error', id: msg.id, error: String(err) });
  }
};
