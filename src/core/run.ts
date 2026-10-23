// Running a problem through python/tracer.py. Shared by the browser worker and the Node scripts.

import type { Problem } from './problem.ts';
import type { Measure, Trace, TraceRequest } from './trace.ts';

export const MAX_STEPS = 3000;

/** The small part of the Pyodide API we use. */
export interface PyodideLike {
  FS: { writeFile(path: string, data: string): void };
  runPython(code: string): unknown;
  pyimport(name: string): { run_json(request: string): string; measure_json(requests: string): string };
}

export interface Engine {
  run: (req: TraceRequest) => Trace;
  /** Count-only runs (no snapshots) for the complexity chart. */
  measure: (reqs: TraceRequest[]) => Measure[];
}

/** Install the tracer module once. */
export function setupTracer(py: PyodideLike, tracerSource: string): Engine {
  py.FS.writeFile('/home/pyodide/lcviz_tracer.py', tracerSource);
  py.runPython("import sys\nif '/home/pyodide' not in sys.path: sys.path.insert(0, '/home/pyodide')");
  const mod = py.pyimport('lcviz_tracer');
  return {
    run: (req) => JSON.parse(mod.run_json(JSON.stringify(req))) as Trace,
    measure: (reqs) => JSON.parse(mod.measure_json(JSON.stringify(reqs))) as Measure[],
  };
}

export function buildRequest(problem: Problem, args: Record<string, string>, code: string = problem.code): TraceRequest {
  return {
    code,
    driver: problem.driver,
    inputs: problem.inputs.map((i) => ({ name: i.name, kind: i.kind, tree: i.tree, cycle: i.cycle, text: args[i.name] ?? '' })),
    output: problem.output,
    maxSteps: MAX_STEPS,
    prelude: problem.prelude,
  };
}

/** Compare outputs as JSON values, so spacing and formatting differences don't matter. */
export function outputsMatch(expected: string, actual: string | null): boolean {
  if (actual === null) return false;
  try {
    return JSON.stringify(JSON.parse(expected)) === JSON.stringify(JSON.parse(actual));
  } catch {
    return expected.trim() === actual.trim();
  }
}
