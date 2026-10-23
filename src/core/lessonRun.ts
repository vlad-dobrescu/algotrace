// What a lesson page derives from one run of the lesson's code: which line each method step is
// about, and the conditions worth asking about ("Your turn"). Pure functions, used by the page
// and by scripts/check-problems.ts.

import type { Analysis } from './analysis.ts';
import type { LessonText } from './problem.ts';

const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

/**
 * The code line each method step is about: the first line that contains one of the step's
 * `code` snippets. A lone name (`k`) would match too many lines, so it does not count.
 */
export function stepLines(steps: LessonText['steps'], lines: string[]): (number | null)[] {
  const code = lines.map(norm);
  return steps.map((st) => {
    for (const m of `${st.title} ${st.text}`.matchAll(/`([^`]+)`/g)) {
      const s = norm(m[1]);
      if (s.length < 4 || /^[\w.]+$/.test(s)) continue;
      const i = code.findIndex((c) => !c.startsWith('#') && c.includes(s));
      if (i >= 0) return i + 1;
    }
    return null;
  });
}

export const firstRun = (an: Analysis, line: number) => an.steps.findIndex((s) => s.event === 'line' && s.line === line);

/** A moment where the code tests a condition: `step` is about to run `line`, and `next` ran after it. */
export interface Decision { step: number; line: number; cond: string; held: boolean; next: number }

/** Every `if` / `elif` / `while` test in the run whose outcome is the very next line of the same call. */
export function decisions(an: Analysis): Decision[] {
  const lines = an.lines;
  const indent = (s: string) => s.length - s.trimStart().length;
  const bodyStart = new Map<number, number | null>();
  const firstBodyLine = (line: number) => {
    if (!bodyStart.has(line)) {
      let found: number | null = null;
      for (let j = line; j < lines.length; j++) {
        const t = lines[j].trim();
        if (!t || t.startsWith('#')) continue;
        found = indent(lines[j]) > indent(lines[line - 1]) ? j + 1 : null;
        break;
      }
      bodyStart.set(line, found);
    }
    return bodyStart.get(line)!;
  };
  const out: Decision[] = [];
  an.steps.forEach((st, i) => {
    if (st.event !== 'line' || st.line == null) return;
    const src = (lines[st.line - 1] ?? '').replace(/\s#[^'"]*$/, '').trim();
    const m = /^(?:if|elif|while)\s+(.+):$/.exec(src);
    const nx = an.steps[i + 1];
    if (!m || !nx || nx.event !== 'line' || nx.line == null) return;
    if (nx.frames[nx.frames.length - 1]?.id !== st.frames[st.frames.length - 1]?.id) return;
    const body = firstBodyLine(st.line);
    if (body == null) return;
    out.push({ step: i, line: st.line, cond: m[1], held: nx.line === body, next: nx.line });
  });
  return out;
}

/** Up to three questions spread over the run (the first test is usually trivial), with both answers when the run has both. */
export function pickQuestions(ds: Decision[]): Decision[] {
  if (ds.length <= 3) return ds;
  const at = (f: number) => ds[Math.round(f * (ds.length - 1))];
  const picks = [...new Set([at(0.25), at(0.5), at(0.75)])];
  if (picks.every((p) => p.held === picks[0].held)) {
    const other = ds.find((d) => d.held !== picks[0].held);
    if (other) picks[picks.length - 1] = other;
  }
  return picks.sort((a, b) => a.step - b.step);
}

const NOT_VARS = new Set(
  'and or not in is None True False len abs min max int str float range sum sorted list set dict tuple ord chr any all enumerate zip self math heapq'.split(' '),
);
/** The variables a condition reads: names that are not called, not attributes, not keywords. */
export function condNames(cond: string): string[] {
  const names = new Set<string>();
  for (const m of cond.matchAll(/(?<![.\w])([A-Za-z_]\w*)(?!\s*\()/g)) if (!NOT_VARS.has(m[1])) names.add(m[1]);
  return [...names];
}
