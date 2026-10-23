import { CATEGORIES } from '../core/catalog.ts';
import type { Problem } from '../core/problem.ts';
import { lessons, lessonsIn } from '../problems.ts';
import type { Route } from '../route.ts';
import { Icon, MainNav, TopBar } from '../ui/chrome.tsx';
import { useAllProgress } from '../ui/progress.ts';

const splitTitle = (t: string): [string, string] => {
  const j = t.indexOf(': ');
  return j > 0 ? [t.slice(0, j), t.slice(j + 2)] : [t, ''];
};

function LessonCard({ lesson, n, seen, go }: { lesson: Problem; n: number; seen: boolean; go: (r: Route) => void }) {
  const [head, sub] = splitTitle(lesson.title);
  const uses = lesson.kind === 'algorithm' ? (lesson.usedBy?.length ?? 0) : 0;
  return (
    <a className="lesson-card" href={`#/learn/${lesson.key}`} onClick={(e) => (e.preventDefault(), go({ page: 'lesson', key: lesson.key }))}>
      <span className="lesson-card-top">
        <span className="lesson-num">{n}</span>
        {seen && (
          <span className="seen" title="Read before">
            <Icon name="check" size={16} />
          </span>
        )}
      </span>
      <strong className="lesson-card-title">{head}</strong>
      {sub && <span className="lesson-card-sub">{sub}</span>}
      <span className="lesson-card-blurb">{lesson.kind === 'algorithm' ? lesson.blurb : ''}</span>
      {uses > 0 && (
        <span className="lesson-card-uses">
          {uses} problem{uses === 1 ? '' : 's'} use it
        </span>
      )}
    </a>
  );
}

/** Every lesson, grouped by roadmap category in roadmap order. */
export function LessonsIndex({ go }: { go: (r: Route) => void }) {
  const progress = useAllProgress();
  const groups = CATEGORIES.map((c) => ({ c, ls: lessonsIn(c.name) })).filter((g) => g.ls.length > 0);
  const read = lessons.filter((l) => progress[l.key]?.visited).length;
  return (
    <div className="lessons-page">
      <TopBar go={go}>
        <MainNav go={go} current="lessons" />
      </TopBar>
      <main className="lessons-body">
        <header className="lessons-head">
          <h1>Lessons</h1>
          <p className="lede">
            {lessons.length} algorithms, each with its own animation. Read one before the problems that use it.
          </p>
          <span className="lessons-count">
            <span className="bar">
              <span style={{ width: `${(read / Math.max(1, lessons.length)) * 100}%` }} />
            </span>
            {read} of {lessons.length} read
          </span>
        </header>
        {groups.map(({ c, ls }) => (
          <section key={c.name} className="lessons-group" aria-labelledby={`lg-${c.name}`}>
            <div className="lessons-group-head">
              <h2 id={`lg-${c.name}`}>{c.name}</h2>
              {c.problems.length > 0 && (
                <a href={`#/c/${encodeURIComponent(c.name)}`} onClick={(e) => (e.preventDefault(), go({ page: 'home', category: c.name }))}>
                  {c.problems.length} problems <Icon name="right" size={14} />
                </a>
              )}
            </div>
            <div className="lessons-grid">
              {ls.map((l, i) => (
                <LessonCard key={l.key} lesson={l} n={i + 1} seen={!!progress[l.key]?.visited} go={go} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
