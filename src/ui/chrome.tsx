// Shared page chrome: the logo, line icons, the theme toggle and the top bar.
import type { ReactNode } from 'react';
import type { Route } from '../route.ts';
import { useTheme } from './theme.ts';

export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="logo">
      <circle cx="12" cy="5" r="3" fill="var(--accent)" />
      <circle cx="5.5" cy="18.5" r="2.75" stroke="currentColor" strokeWidth="2" />
      <circle cx="18.5" cy="18.5" r="2.75" stroke="currentColor" strokeWidth="2" />
      <path d="M10.4 7.7 7 15.6M13.6 7.7 17 15.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const STROKE: Record<string, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  fit: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  upRight: <path d="M7 17 17 7M9 7h8v8" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  stepBack: (
    <>
      <path d="M17 6.5v11l-8-5.5 8-5.5Z" fill="currentColor" />
      <path d="M7 6v12" />
    </>
  ),
  stepFwd: (
    <>
      <path d="M7 6.5v11l8-5.5-8-5.5Z" fill="currentColor" />
      <path d="M17 6v12" />
    </>
  ),
  over: (
    <>
      <path d="M4 14a8 8 0 0 1 15-3.5" />
      <path d="M20 5v6h-6" />
      <circle cx="12" cy="19" r="1.5" fill="currentColor" />
    </>
  ),
  out: (
    <>
      <path d="M12 20V8" />
      <path d="m7 12 5-5 5 5" />
      <path d="M5 3.5h14" />
    </>
  ),
  toBreak: (
    <>
      <path d="M4 6.5v11l7-5.5-7-5.5Z" fill="currentColor" />
      <circle cx="17" cy="12" r="3.2" fill="var(--error)" stroke="none" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
  expand: <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />,
  target: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </>
  ),
  edit: <path d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4" />,
  undo: <path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />,
};

export function Icon({ name, size = 18 }: { name: keyof typeof STROKE | 'play' | 'pause'; size?: number }) {
  if (name === 'play') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4.8v14.4L19 12 7 4.8Z" fill="currentColor" />
      </svg>
    );
  }
  if (name === 'pause') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
        <path d="M8 5v14M16 5v14" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {STROKE[name]}
    </svg>
  );
}

export function ThemeToggle() {
  const [theme, toggle] = useTheme();
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button className="icon-btn" onClick={toggle} aria-label={label} title={label}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  );
}

export const REPO_URL = 'https://github.com/vlad-dobrescu/algotrace';

/** The GitHub mark (simple-icons path), for the link to the repository. */
function GitHubMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}

/** "Star on GitHub": the open-source repository, on every page. */
export function GitHubLink() {
  return (
    <a className="gh-link" href={REPO_URL} target="_blank" rel="noopener" title="AlgoTrace is open source: star it on GitHub" aria-label="Star AlgoTrace on GitHub">
      <GitHubMark />
      <span className="gh-star" aria-hidden="true">★</span>
      <span className="gh-text">Star on GitHub</span>
    </a>
  );
}

/** The bar at the top of every page: logo (back to the roadmap), the page's own items, GitHub, theme toggle. */
export function TopBar({ go, wordmark = true, children, end }: { go: (r: Route) => void; wordmark?: boolean; children?: ReactNode; end?: ReactNode }) {
  return (
    <header className="topbar">
      <a
        className={`brand ${wordmark ? '' : 'brand-icon'}`}
        href="#/"
        aria-label="Roadmap"
        onClick={(e) => {
          e.preventDefault();
          go({ page: 'home' });
        }}
      >
        <Logo />
        {wordmark && <span>AlgoTrace</span>}
      </a>
      {children}
      <div className="topbar-end">
        {end}
        <GitHubLink />
        <ThemeToggle />
      </div>
    </header>
  );
}

type Section = 'home' | 'lessons' | 'interview' | 'playground';
const SECTIONS: [Section, string, string][] = [
  ['home', 'Roadmap', '#/'],
  ['lessons', 'Lessons', '#/learn'],
  ['interview', 'Interview guide', '#/interview'],
  ['playground', 'Playground', '#/playground'],
];

/** Roadmap · Lessons · Interview guide · Playground, with the current one marked. */
export function MainNav({ go, current }: { go: (r: Route) => void; current: Section }) {
  return (
    <nav className="topnav" aria-label="Main">
      {SECTIONS.map(([page, label, href]) => (
        <a key={page} href={href} aria-current={page === current ? 'page' : undefined} onClick={(e) => (e.preventDefault(), go({ page }))}>
          {label}
        </a>
      ))}
    </nav>
  );
}

const DIFF_CLASS = { Easy: 'diff-easy', Medium: 'diff-medium', Hard: 'diff-hard' } as const;
export function Difficulty({ d }: { d: 'Easy' | 'Medium' | 'Hard' }) {
  return <span className={`diff ${DIFF_CLASS[d]}`}>{d}</span>;
}
