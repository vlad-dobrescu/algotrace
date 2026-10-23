// Main-thread side of the Python worker: one worker, promise per run, restart on timeout.
import type { Measure, Trace, TraceRequest } from '../core/trace.ts';
import type { WorkerIn, WorkerOut } from './py-worker.ts';

export type EngineStatus = 'loading' | 'ready' | 'running' | 'failed';

const RUN_TIMEOUT_MS = 15000;

let worker: Worker | null = null;
let ready: Promise<void> | null = null;
let nextId = 1;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pending = new Map<number, { resolve: (t: any) => void; reject: (e: Error) => void; timer: number }>();
const listeners = new Set<(s: EngineStatus) => void>();
let status: EngineStatus = 'loading';

function setStatus(s: EngineStatus) {
  status = s;
  for (const l of listeners) l(s);
}

export function onEngineStatus(fn: (s: EngineStatus) => void): () => void {
  listeners.add(fn);
  fn(status);
  return () => listeners.delete(fn);
}

function start(): Promise<void> {
  if (ready) return ready;
  setStatus('loading');
  const w = new Worker(new URL('./py-worker.ts', import.meta.url), { type: 'module' });
  worker = w;
  ready = new Promise<void>((resolve, reject) => {
    w.onmessage = (e: MessageEvent<WorkerOut>) => {
      const msg = e.data;
      if (msg.type === 'ready') {
        setStatus('ready');
        resolve();
      } else if (msg.type === 'fatal') {
        setStatus('failed');
        reject(new Error(msg.error));
      } else {
        const p = pending.get(msg.id);
        if (!p) return;
        pending.delete(msg.id);
        clearTimeout(p.timer);
        if (pending.size === 0) setStatus('ready');
        if (msg.type === 'result') p.resolve(msg.trace);
        else if (msg.type === 'measured') p.resolve(msg.results);
        else p.reject(new Error(msg.error));
      }
    };
    w.onerror = (e) => {
      setStatus('failed');
      reject(new Error(e.message || 'Python worker failed to start'));
    };
  });
  const pyodideUrl = new URL('pyodide/', document.baseURI).href;
  w.postMessage({ type: 'init', pyodideUrl } satisfies WorkerIn);
  return ready;
}

/** Kill a stuck worker (e.g. an infinite loop inside a builtin) and start a fresh one. */
function restart() {
  worker?.terminate();
  worker = null;
  ready = null;
  for (const [, p] of pending) p.reject(new Error(`Timed out after ${RUN_TIMEOUT_MS / 1000}s (infinite loop?)`));
  pending.clear();
  void start();
}

export async function runTrace(request: TraceRequest): Promise<Trace> {
  await start();
  setStatus('running');
  const id = nextId++;
  return new Promise<Trace>((resolve, reject) => {
    const timer = window.setTimeout(restart, RUN_TIMEOUT_MS);
    pending.set(id, { resolve, reject, timer });
    worker!.postMessage({ type: 'run', id, request } satisfies WorkerIn);
  });
}

/** Count-only runs for the complexity chart (one message, many sizes). */
export async function runMeasure(requests: TraceRequest[]): Promise<Measure[]> {
  await start();
  setStatus('running');
  const id = nextId++;
  return new Promise<Measure[]>((resolve, reject) => {
    const timer = window.setTimeout(restart, RUN_TIMEOUT_MS * 2);
    pending.set(id, { resolve, reject, timer });
    worker!.postMessage({ type: 'measure', id, requests } satisfies WorkerIn);
  });
}

export function warmUp() {
  void start().catch(() => {});
}
