// Light / dark theme: index.html sets <html data-theme> before the first paint (saved choice, else
// the system setting); this keeps it in sync and lets the header toggle switch it.
import { useSyncExternalStore } from 'react';
import { store } from '../store.ts';

export type Theme = 'light' | 'dark';

const listeners = new Set<() => void>();
const current = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

function apply(t: Theme) {
  document.documentElement.dataset.theme = t;
  for (const l of listeners) l();
}

export function setTheme(t: Theme) {
  store.set('theme', t);
  apply(t);
}

// Follow the system setting until the user picks one.
const media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: light)') : null;
media?.addEventListener('change', (e) => {
  if (!store.get('theme')) apply(e.matches ? 'light' : 'dark');
});

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function useTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(subscribe, current, current);
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')];
}
