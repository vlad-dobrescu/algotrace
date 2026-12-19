import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { warmUp } from './engine/engine.ts';
import { ErrorBoundary } from './ui/ErrorBoundary.tsx';
import { Home } from './pages/Home.tsx';
import { InterviewGuide } from './pages/InterviewGuide.tsx';
import { LessonPage } from './pages/LessonPage.tsx';
import { LessonsIndex } from './pages/LessonsIndex.tsx';
import { PlaygroundPage } from './pages/PlaygroundPage.tsx';
import { ProblemPage } from './pages/ProblemPage.tsx';
import { findProblem, problemForId } from './problems.ts';
import { parseRoute, routeHash, type Route } from './route.ts';

export function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(location.hash));

  useEffect(() => warmUp(), []); // start loading Python while the roadmap is on screen
  useEffect(() => {
    const onHash = () => setRoute(parseRoute(location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = useCallback((r: Route) => {
    const hash = routeHash(r);
    const samePage = r.page === 'home' && parseRoute(location.hash).page === 'home'; // opening a category keeps the map
    if (location.hash !== hash) location.hash = hash;
    else setRoute(r);
    if (!samePage) window.scrollTo(0, 0);
  }, []);

  // The tab title names the page, so history, bookmarks and shared links say what they point at.
  useEffect(() => {
    const p = route.page === 'problem' ? problemForId(route.id) : route.page === 'lesson' ? findProblem(route.key) : undefined;
    const name =
      p ? (p.id ? `${p.id}. ${p.title}` : p.title)
      : route.page === 'lessons' ? 'Lessons'
      : route.page === 'interview' ? 'Interview guide'
      : route.page === 'playground' ? 'Playground'
      : '';
    document.title = name ? `${name} · DSA Visualizer` : 'DSA Visualizer: watch your algorithm run, line by line';
  }, [route]);

  let page;
  if (route.page === 'interview') page = <InterviewGuide go={go} />;
  else if (route.page === 'playground') page = <PlaygroundPage go={go} />;
  else if (route.page === 'lessons') page = <LessonsIndex go={go} />;
  else if (route.page === 'problem' && problemForId(route.id)) page = <ProblemPage problem={problemForId(route.id)!} go={go} />;
  else if (route.page === 'lesson' && findProblem(route.key)) {
    const lesson = findProblem(route.key)!;
    page = route.run || lesson.kind !== 'algorithm' ? <ProblemPage problem={lesson} go={go} /> : <LessonPage lesson={lesson} go={go} />;
  } else page = <Home go={go} category={route.page === 'home' ? route.category : undefined} />;

  // Animations are the point of this tool, so they run even when the OS asks for reduced motion.
  return (
    <MotionConfig reducedMotion="never">
      <ErrorBoundary key={routeHash(route)}>{page}</ErrorBoundary>
    </MotionConfig>
  );
}
