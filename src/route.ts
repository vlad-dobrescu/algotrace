// Hash routes: #/ (roadmap), #/c/<category> (roadmap with a category open), #/problem/<id>,
// #/learn (all lessons), #/learn/<lesson> (the lesson page), #/learn/<lesson>/run (the lesson in the
// visualizer), #/interview, #/playground (any code).
export type Route =
  | { page: 'home'; category?: string }
  | { page: 'problem'; id: number }
  | { page: 'lessons' }
  | { page: 'lesson'; key: string; run?: boolean }
  | { page: 'interview' }
  | { page: 'playground' };

export function parseRoute(hash: string): Route {
  const parts = decodeURIComponent(hash.replace(/^#\/?/, '')).split('/').filter(Boolean);
  if (parts[0] === 'problem' && /^\d+$/.test(parts[1] ?? '')) return { page: 'problem', id: Number(parts[1]) };
  if (parts[0] === 'learn' && parts[1]) return { page: 'lesson', key: parts[1], run: parts[2] === 'run' };
  if (parts[0] === 'learn') return { page: 'lessons' };
  if (parts[0] === 'interview') return { page: 'interview' };
  if (parts[0] === 'playground') return { page: 'playground' };
  if (parts[0] === 'c' && parts[1]) return { page: 'home', category: parts.slice(1).join('/') };
  if (/^\d+$/.test(parts[0] ?? '')) return { page: 'problem', id: Number(parts[0]) }; // old links: #/226
  return { page: 'home' };
}

export function routeHash(r: Route): string {
  switch (r.page) {
    case 'home':
      return r.category ? `#/c/${encodeURIComponent(r.category)}` : '#/';
    case 'problem':
      return `#/problem/${r.id}`;
    case 'lessons':
      return '#/learn';
    case 'lesson':
      return `#/learn/${r.key}${r.run ? '/run' : ''}`;
    case 'interview':
      return '#/interview';
    case 'playground':
      return '#/playground';
  }
}
