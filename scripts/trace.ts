// Print a readable step-by-step trace, to debug a problem without the browser.
// Usage: node scripts/trace.ts <id-or-folder> [exampleIndex=0] [--json]

import { analyze } from '../src/core/analysis.ts';
import { buildRequest } from '../src/core/run.ts';
import { buildScene } from '../src/core/scene.ts';
import { findProblem, loadProblems, loadTracer } from './node-env.ts';

const [query, exampleArg, ...flags] = process.argv.slice(2);
if (!query) {
  console.error('usage: node scripts/trace.ts <id-or-folder> [exampleIndex] [--json]');
  process.exit(2);
}
const problem = findProblem(await loadProblems(), query);
if (!problem) {
  console.error(`no problem matching "${query}"`);
  process.exit(2);
}
const example = problem.examples[Number(exampleArg ?? 0)] ?? problem.examples[0];
const run = await loadTracer();
const trace = run(buildRequest(problem, example.args));
if (flags.includes('--json')) {
  console.log(JSON.stringify(trace, null, 1));
  process.exit(0);
}
const an = analyze(problem, trace);
console.log(`${problem.id ?? problem.key}. ${problem.title} · ${example.label} · ${trace.steps.length} steps · output ${trace.output}`);
if (trace.error) console.log(`error: ${trace.error.kind}: ${trace.error.message}`);
const brief = (s: string) => (s.length > 60 ? `${s.slice(0, 57)}...` : s);
for (let i = 0; i < trace.steps.length; i++) {
  const s = buildScene(an, i);
  const stack = s.frames.filter((f) => !f.isMain).map((f) => f.title).reverse().join(' > ');
  console.log(`#${String(i).padStart(3)} ${s.narration.tag.padEnd(8)} ${s.narration.text}${s.narration.code ? `  | ${s.narration.code}` : ''}`);
  if (s.changes.length) console.log(`       changed: ${s.changes.map((c) => c.text).join(' · ')}`);
  if (stack) console.log(`       stack: ${brief(stack)}`);
  for (const v of s.views) {
    let body = '';
    if (v.kind === 'tree') {
      body = v.nodes
        .filter((n) => n.state !== 'idle' || n.labels.length || n.badge)
        .map((n) => `${n.val}:${n.state[0]}${n.labels.length ? `[${n.labels}]` : ''}${n.badge ? `→${n.badge.text}` : ''}${n.sub ? `{${n.sub}}` : ''}`)
        .join(' ');
      body += ' ' + v.nulls.filter((n) => n.state !== 'idle' || n.badge).map((n) => `∅${n.key}:${n.state[0]}${n.badge ? `→${n.badge}` : ''}`).join(' ');
    } else if (v.kind === 'linked') {
      body = v.nodes.map((n) => `${n.val}${n.state !== 'idle' ? ':' + n.state[0] : ''}${n.labels.length ? `[${n.labels}]` : ''}`).join(' ') + ` · ${v.arrows.length} arrows, ${v.nones.length} None`;
    } else if (v.kind === 'graph') {
      body = v.nodes.map((n) => `${n.label}${n.state !== 'idle' ? ':' + n.state[0] : ''}${n.labels.length ? `[${n.labels}]` : ''}${n.overlays.length ? `{${n.overlays.map((o) => v.overlays[o].name)}}` : ''}${n.values.length ? `(${n.values})` : ''}`).join(' ') + ` · ${v.edges.length} edges`;
    } else if (v.kind === 'recursion') {
      body = v.calls.map((c) => `(${c.label})${c.state !== 'idle' ? ':' + c.state[0] : ''}${c.badge ? `→${c.badge.text}` : ''}`).join(' ');
    } else if (v.kind === 'trie') {
      body = v.edges.map((e) => e.label).join('') + ' ' + v.nodes.filter((n) => n.labels.length || n.end).map((n) => `${n.id}${n.end ? '*' : ''}${n.info ? '(' + n.info + ')' : ''}[${n.labels}]`).join(' ');
    }
    if (body.trim()) console.log(`       ${v.kind}: ${brief(body.trim()).padEnd(0)}`.slice(0, 200));
  }
  const panels = s.panels
    .filter((p) => p.present)
    .map((p) => {
      const m = (x: { mark?: string; changed?: boolean; fresh?: boolean }) => (x.mark ? `<${x.mark[0]}>` : '') + (x.changed ? '*' : '') + (x.fresh ? '+' : '');
      switch (p.type) {
        case 'map':
          return `${p.name}={${p.entries.map((e) => `${e.k}:${e.v}${m(e)}`)}}${p.ghost ? ` ghost ${p.ghost.k}<${p.ghost.mark}>` : ''}`;
        case 'set':
          return `${p.name}={${p.items.map((e) => `${e.text}${m(e)}`)}}${p.ghost ? ` ghost ${p.ghost.text}<${p.ghost.mark}>` : ''}`;
        case 'bits':
          return `${p.name}=${p.value}=0b${p.bits.map((b) => b.b).join('')}`;
        case 'grid':
          return `${p.name}=grid ${p.rows.length}x${p.rows[0]?.length ?? 0}${p.pointers.map((q) => ` (${q.label})@${q.r},${q.c}`).join('')}${p.overlays.map((o) => ` ${o.name}:${o.count}`).join('')} marks:${p.rows.flatMap((r, ri) => r.map((c, ci) => (c.mark ? `${ri},${ci}<${c.mark[0]}>` : ''))).filter(Boolean).join(' ')}`;
        case 'rows':
          return `${p.name}=[${p.rows.map((r) => `[${r.cells.map((c) => c.text)}]${r.marks.length ? '◀' + r.marks : ''}`)}]`;
        case 'intervals':
          return `${p.name}=intervals[${p.items.map((x) => `${x.a}-${x.b}${m(x)}`)}]`;
        default:
          return `${p.name}(${p.type})=[${p.cells.map((c) => c.text + m(c) + (c.inWindow ? '_' : ''))}]${p.pointers.map((q) => ` ${q.label}@${q.index}`).join('')}`;
      }
    })
    .join('  ');
  if (panels) console.log(`       panels: ${panels}`);
}
