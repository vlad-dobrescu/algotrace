// Registry: every problems/<NNNN-slug>/ (LeetCode problems with a reference solution) and
// algorithms/<slug>/ (prerequisite lessons) with a problem.ts and a solution.py is picked up
// automatically. Nothing to register by hand.
import type { Difficulty, LessonConfig, Problem } from './core/problem.ts';

const configs = import.meta.glob<LessonConfig>(['../problems/*/problem.ts', '../algorithms/*/problem.ts'], { eager: true, import: 'default' });
const sources = import.meta.glob<string>(['../problems/*/solution.py', '../algorithms/*/solution.py'], { eager: true, query: '?raw', import: 'default' });

const rank: Record<Difficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };

const all: Problem[] = Object.entries(configs).map(([path, config]) => {
  const [, dir, key] = path.split('/');
  const code = sources[`../${dir}/${key}/solution.py`];
  if (code === undefined) throw new Error(`${dir}/${key} has no solution.py`);
  return { ...config, key, code } as Problem;
});

/** LeetCode problems, sorted by category, then difficulty, then number. */
export const problems: Problem[] = all
  .filter((p) => p.kind !== 'algorithm')
  .sort((a, b) => a.category.localeCompare(b.category) || rank[a.difficulty!] - rank[b.difficulty!] || a.id! - b.id!);

/** Prerequisite lessons, in folder order within their category. */
export const lessons: Problem[] = all.filter((p) => p.kind === 'algorithm').sort((a, b) => a.key.localeCompare(b.key));

export const lessonsIn = (category: string) => lessons.filter((l) => l.category === category).sort((a, b) => (lessonOrder(a) - lessonOrder(b)) || a.key.localeCompare(b.key));
export const problemsIn = (category: string) => problems.filter((p) => p.category === category);
const lessonOrder = (p: Problem) => (p.kind === 'algorithm' ? (p.order ?? 50) : 50);

/** A problem by LeetCode number (or folder), or a lesson by slug. */
export function findProblem(idOrKey: string): Problem | undefined {
  return all.find((p) => (p.id !== undefined && String(p.id) === idOrKey) || p.key === idOrKey || p.slug === idOrKey);
}

/** The visualized problem for a LeetCode number, also through `also` (236's solution covers 235). */
export function problemForId(id: number): Problem | undefined {
  return problems.find((p) => p.id === id) ?? problems.find((p) => p.also?.includes(id));
}
