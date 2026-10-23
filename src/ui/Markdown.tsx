import type { ReactNode } from 'react';
import { Rich } from './Rich.tsx';
import { StaticCode } from './StaticCode.tsx';

type Block =
  | { kind: 'p'; lines: string[] }
  | { kind: 'h'; level: number; text: string }
  | { kind: 'ul' | 'ol'; items: string[] }
  | { kind: 'code'; text: string }
  | { kind: 'quote'; lines: string[] };

const BULLET = /^\s*[-*+]\s+(.*)$/;
const NUMBER = /^\s*\d+[.)]\s+(.*)$/;

function parse(src: string): Block[] {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.trimStart().startsWith('```')) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) body.push(lines[i++]);
      i++; // closing fence (or the end)
      out.push({ kind: 'code', text: body.join('\n') });
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      out.push({ kind: 'h', level: h[1].length, text: h[2] });
      i++;
      continue;
    }
    const list = BULLET.test(line) ? 'ul' : NUMBER.test(line) ? 'ol' : null;
    if (list) {
      const re = list === 'ul' ? BULLET : NUMBER;
      const items: string[] = [];
      while (i < lines.length && lines[i].trim()) {
        const m = re.exec(lines[i]);
        if (m) items.push(m[1]);
        else if (items.length && /^\s+/.test(lines[i])) items[items.length - 1] += ` ${lines[i].trim()}`; // wrapped item
        else break;
        i++;
      }
      out.push({ kind: list, items });
      continue;
    }
    if (line.startsWith('>')) {
      const q: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) q.push(lines[i++].replace(/^>\s?/, ''));
      out.push({ kind: 'quote', lines: q });
      continue;
    }
    const p: string[] = [];
    while (i < lines.length && lines[i].trim() && !lines[i].trimStart().startsWith('```') && !/^#{1,3}\s/.test(lines[i]) && !BULLET.test(lines[i]) && !NUMBER.test(lines[i])) p.push(lines[i++]);
    out.push({ kind: 'p', lines: p });
  }
  return out;
}

const withBreaks = (lines: string[]) =>
  lines.flatMap((l, i) => (i ? [<br key={`b${i}`} />, <Rich key={i} text={l} />] : [<Rich key={i} text={l} />]));

/** The small Markdown subset notes need: paragraphs, # headings, - and 1. lists, > quotes, ``` code, `code`, **bold**, *italic*. */
export function Markdown({ text }: { text: string }) {
  return (
    <div className="md">
      {parse(text).map((b, i): ReactNode => {
        switch (b.kind) {
          case 'p':
            return <p key={i}>{withBreaks(b.lines)}</p>;
          case 'h':
            return b.level === 1 ? <h3 key={i}><Rich text={b.text} /></h3> : <h4 key={i}><Rich text={b.text} /></h4>;
          case 'ul':
          case 'ol': {
            const Tag = b.kind;
            return (
              <Tag key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    <Rich text={it} />
                  </li>
                ))}
              </Tag>
            );
          }
          case 'quote':
            return <blockquote key={i}>{withBreaks(b.lines)}</blockquote>;
          case 'code':
            return <StaticCode key={i} code={b.text} numbers={false} />;
        }
      })}
    </div>
  );
}
