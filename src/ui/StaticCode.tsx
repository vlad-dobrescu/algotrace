import { pythonLanguage } from '@codemirror/lang-python';
import { classHighlighter, highlightTree } from '@lezer/highlight';
import { useMemo, useState } from 'react';
import { Rich } from './Rich.tsx';

interface Seg { text: string; cls: string }

/**
 * Read-only, syntax-highlighted Python for articles (no editor). Colors come from the --syn-* tokens.
 * `notes[i]`, when given, is a short explanation shown beside line i + 1.
 * `follow`: the step bar (the amber current-line marker) glides to the line under the pointer and its note lights up.
 */
export function StaticCode({ code, numbers = true, notes, follow = false }: { code: string; numbers?: boolean; notes?: (string | null)[]; follow?: boolean }) {
  const lines = useMemo(() => {
    const text = code.replace(/\s+$/, '');
    const out: Seg[][] = [[]];
    const push = (s: string, cls: string) =>
      s.split('\n').forEach((part, i) => {
        if (i > 0) out.push([]);
        if (part) out[out.length - 1].push({ text: part, cls });
      });
    let pos = 0;
    highlightTree(pythonLanguage.parser.parse(text), classHighlighter, (from, to, cls) => {
      if (from > pos) push(text.slice(pos, from), '');
      push(text.slice(from, to), cls);
      pos = to;
    });
    if (pos < text.length) push(text.slice(pos), '');
    return out;
  }, [code]);
  const [hot, setHot] = useState<{ i: number; top: number; height: number } | null>(null);
  // Notes start in one column: the width of the longest line (the font is monospaced).
  const width = Math.max(0, ...lines.map((segs) => segs.reduce((n, s) => n + s.text.length, 0)));
  return (
    <div
      className={`static-code ${notes ? 'has-notes' : ''} ${numbers ? '' : 'no-numbers'} ${follow ? 'is-follow' : ''}`}
      style={notes ? { ['--code-ch' as string]: `${width}ch` } : undefined}
      role="region"
      aria-label="Code"
    >
      {follow && <span className={`sc-bar ${hot ? 'is-on' : ''}`} style={hot ? { transform: `translateY(${hot.top}px)`, height: hot.height } : undefined} aria-hidden="true" />}
      {lines.map((segs, i) => (
        <div
          key={i}
          className={`sc-line ${hot?.i === i ? 'is-hot' : ''}`}
          onMouseEnter={follow ? (e) => setHot({ i, top: e.currentTarget.offsetTop, height: e.currentTarget.offsetHeight }) : undefined}
        >
          {numbers && (
            <span className="sc-num" aria-hidden="true">
              {i + 1}
            </span>
          )}
          <span className="sc-text">
            {segs.map((s, j) => (
              <span key={j} className={s.cls || undefined}>
                {s.text}
              </span>
            ))}
          </span>
          {notes && <span className="sc-note">{notes[i] ? <Rich text={notes[i]!} /> : null}</span>}
        </div>
      ))}
    </div>
  );
}
