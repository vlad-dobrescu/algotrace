// Loading problems and the tracer from Node (no Vite). Used by check-problems.ts and trace.ts.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { LessonConfig, Problem } from '../src/core/problem.ts';
import { setupTracer, type PyodideLike } from '../src/core/run.ts';
import type { Trace, TraceRequest } from '../src/core/trace.ts';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Every problem (problems/) and lesson (algorithms/), like src/problems.ts does with Vite. */
export async function loadProblems(): Promise<Problem[]> {
  const out: Problem[] = [];
  for (const folder of ['problems', 'algorithms']) {
    const dir = join(ROOT, folder);
    if (!existsSync(dir)) continue;
    for (const key of readdirSync(dir).sort()) {
      const cfgPath = join(dir, key, 'problem.ts');
      if (!existsSync(cfgPath)) continue;
      const config = (await import(pathToFileURL(cfgPath).href)).default as LessonConfig;
      const code = readFileSync(join(dir, key, 'solution.py'), 'utf8');
      out.push({ ...config, key, code } as Problem);
    }
  }
  return out;
}

export async function loadTracer(): Promise<(req: TraceRequest) => Trace> {
  return (await loadEngine()).run;
}

export async function loadEngine() {
  const { loadPyodide } = await import('pyodide');
  const py = (await loadPyodide()) as unknown as PyodideLike;
  return setupTracer(py, readFileSync(join(ROOT, 'python', 'tracer.py'), 'utf8'));
}

export function findProblem(problems: Problem[], query: string): Problem | undefined {
  const q = query.toLowerCase();
  return problems.find((p) => (p.id !== undefined && String(p.id) === q) || p.key === q || p.slug === q) ?? problems.find((p) => p.key.includes(q));
}
