// npm test: runs every example of every problem through the real tracer (Pyodide in Node),
// compares the output with `expected`, and builds the scene for every step. Each `scale` input
// generator runs at its two smallest sizes through the count-only measurer.
// Usage: node scripts/check-problems.ts [id-or-folder ...]

import { analyze } from '../src/core/analysis.ts';
import { categoryByName } from '../src/core/catalog.ts';
import { explainCondition } from '../src/core/condition.ts';
import { decisions, pickQuestions } from '../src/core/lessonRun.ts';
import type { Problem } from '../src/core/problem.ts';
import { seeded } from '../src/core/gen.ts';
import { buildRequest, outputsMatch } from '../src/core/run.ts';
import { buildScene } from '../src/core/scene.ts';
import { findProblem, loadEngine, loadProblems } from './node-env.ts';

function configProblems(p: Problem, all: Problem[]): string[] {
  const errs: string[] = [];
  if (p.kind === 'algorithm') {
    if (!/^[a-z0-9-]+$/.test(p.key)) errs.push(`lesson folder "${p.key}" should look like binary-search`);
    if (p.slug !== p.key) errs.push(`lesson slug "${p.slug}" should equal its folder name`);
    if (!p.blurb) errs.push('lesson needs a `blurb`');
  } else {
    if (!/^\d{4}-[a-z0-9-]+$/.test(p.key)) errs.push(`folder "${p.key}" should look like 0226-invert-binary-tree`);
    if (all.filter((x) => x.id === p.id).length > 1) errs.push(`duplicate id ${p.id}`);
    if (p.key !== `${String(p.id).padStart(4, '0')}-${p.slug}`) errs.push(`folder should be ${String(p.id).padStart(4, '0')}-${p.slug}`);
  }
  if (!categoryByName.has(p.category)) errs.push(`unknown category "${p.category}" (see src/core/catalog.ts)`);
  if (p.complexity && !/^O\(/.test(p.complexity.time)) errs.push('complexity.time should look like O(n)');
  if (!/\bresult\s*=/.test(p.driver)) errs.push('driver must assign `result`');
  const names = p.inputs.map((i) => i.name);
  p.inputs.forEach((inp, idx) => {
    if (inp.kind === 'treeNode' && !names.slice(0, idx).includes(inp.tree ?? '')) {
      errs.push(`input ${inp.name}: tree "${inp.tree}" must be an earlier input`);
    }
  });
  if (!p.examples.length) errs.push('needs at least one example');
  for (const ex of p.examples) {
    for (const n of names) if (!(n in ex.args)) errs.push(`example "${ex.label}" is missing arg ${n}`);
    for (const n of Object.keys(ex.args)) if (!names.includes(n)) errs.push(`example "${ex.label}" has unknown arg ${n}`);
  }
  const lines = p.code.split('\n').map((l) => l.trim());
  for (const note of p.notes ?? []) {
    const hit = note.exact ? lines.includes(note.match) : lines.some((l) => l.includes(note.match));
    if (!hit) errs.push(`note "${note.match}" matches no line of solution.py`);
  }
  for (const m of p.view?.marks ?? []) if (!lines.some((l) => l.includes(m.at))) errs.push(`mark "${m.at}" matches no line`);
  return errs;
}

const all = await loadProblems();
const args = process.argv.slice(2);
const selected = args.length ? args.map((a) => findProblem(all, a) ?? (console.error(`no problem "${a}"`), process.exit(2))) : all;
const engine = await loadEngine();
const run = engine.run;
const label = (p: Problem) => (p.id !== undefined ? `${p.id} ${p.title}` : `lesson ${p.key}`);

let failures = 0;
for (const p of selected) {
  const cfgErrs = configProblems(p, all);
  for (const e of cfgErrs) console.log(`  ✗ ${p.key}: ${e}`);
  failures += cfgErrs.length;
  for (const ex of p.examples) {
    const t0 = performance.now();
    const trace = run(buildRequest(p, ex.args));
    const ms = Math.round(performance.now() - t0);
    const errs: string[] = [];
    if (trace.truncated) errs.push(`step limit hit (${trace.steps.length} steps)`);
    if (trace.error) errs.push(`${trace.error.kind}: ${trace.error.message}`);
    if (ex.expected !== undefined && !trace.error && !outputsMatch(ex.expected, trace.output)) {
      errs.push(`expected ${ex.expected}, got ${trace.output}`);
    }
    try {
      const an = analyze(p, trace);
      for (let i = 0; i < trace.steps.length; i++) buildScene(an, i);
      // Lesson page "Your turn": a condition the page can evaluate must agree with the run.
      if (p.kind === 'algorithm' && ex === p.examples[0]) {
        for (const d of pickQuestions(decisions(an))) {
          const x = explainCondition(d.cond, an.steps[d.step]);
          if (x && x.value !== d.held) errs.push(`question at line ${d.line}: \`${d.cond}\` evaluates to ${x.value}, the run says ${d.held}`);
        }
      }
    } catch (e) {
      errs.push(`scene build failed: ${(e as Error).stack}`);
    }
    const mark = errs.length ? '✗' : '✓';
    console.log(`${mark} ${label(p)} · ${ex.label ?? ''} · ${trace.steps.length} steps · ${ms} ms · output ${trace.output}`);
    for (const e of errs) console.log(`    ${e}`);
    failures += errs.length;
  }
  // Scale generators (the complexity chart): same seeds as the app, two smallest sizes.
  for (const [variant, g] of Object.entries(p.scale?.inputs ?? {})) {
    const sizes = (p.scale?.sizes ?? [8, 16, 32, 64, 128, 256]).slice(0, 2);
    const errs: string[] = [];
    try {
      const reqs = sizes.map((n) => {
        const args = g(n, seeded(n * 7919 + 1));
        for (const name of p.inputs.map((i) => i.name)) if (!(name in args)) errs.push(`scale "${variant}" n=${n}: missing arg ${name}`);
        return buildRequest(p, args);
      });
      if (!errs.length) engine.measure(reqs).forEach((m, i) => m.ok || errs.push(`scale "${variant}" n=${sizes[i]}: ${m.error}`));
    } catch (e) {
      errs.push(`scale "${variant}": ${(e as Error).message}`);
    }
    if (errs.length) console.log(`✗ ${label(p)} · scale ${variant}`);
    for (const e of errs) console.log(`    ${e}`);
    failures += errs.length;
  }
}
console.log(failures ? `\n${failures} problem(s) found` : `\nAll ${selected.length} problems OK`);
process.exit(failures ? 1 : 0);
