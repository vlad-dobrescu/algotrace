import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRoute, routeHash, type Route } from '../src/route.ts';

test('every route survives a round trip through its hash', () => {
  const routes: Route[] = [
    { page: 'home' },
    { page: 'home', category: 'Arrays & Hashing' },
    { page: 'problem', id: 226 },
    { page: 'lessons' },
    { page: 'lesson', key: 'binary-search' },
    { page: 'lesson', key: 'binary-search', run: true },
    { page: 'interview' },
    { page: 'playground' },
  ];
  for (const r of routes) assert.deepEqual(parseRoute(routeHash(r)), r.page === 'lesson' ? { run: false, ...r } : r);
});

test('old and unknown links', () => {
  assert.deepEqual(parseRoute('#/226'), { page: 'problem', id: 226 });
  assert.deepEqual(parseRoute('#/nope/x'), { page: 'home' });
  assert.deepEqual(parseRoute(''), { page: 'home' });
});
