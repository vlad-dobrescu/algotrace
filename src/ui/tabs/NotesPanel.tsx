import { useEffect, useRef, useState } from 'react';
import type { Problem } from '../../core/problem.ts';
import { Icon } from '../chrome.tsx';
import { Markdown } from '../Markdown.tsx';
import { useProgress } from '../progress.ts';

/** Your notes for one problem, saved in this browser as you type. Shown formatted; click to edit. */
export function NotesPanel({ problem }: { problem: Problem }) {
  const [prog, set] = useProgress(problem.key);
  const notes = prog.notes ?? '';
  const [editing, setEditing] = useState(!notes.trim());
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => setEditing(!(prog.notes ?? '').trim()), [problem.key]); // eslint-disable-line react-hooks/exhaustive-deps

  // Grow the box with its text, so the page scrolls instead of a small inner box.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(260, el.scrollHeight + 2)}px`;
  }, [notes, editing]);

  const done = () => setEditing(!notes.trim());

  return (
    <div className="notes">
      <div className="notes-head">
        <h2>Notes</h2>
        {editing ? (
          notes.trim() && (
            <button className="ghost-btn" onClick={done}>
              <Icon name="check" size={14} /> Done
            </button>
          )
        ) : (
          <button className="ghost-btn" onClick={() => setEditing(true)}>
            <Icon name="edit" size={14} /> Edit
          </button>
        )}
      </div>
      {editing ? (
        <>
          <textarea
            ref={area}
            className="notes-text"
            autoFocus={!!notes}
            value={notes}
            onChange={(e) => set({ notes: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && e.key === 'Enter')) {
                e.preventDefault();
                e.stopPropagation();
                done();
              }
            }}
            placeholder={'The key insight in one line.\n\n- The bug you made\n- A pattern this reminds you of\n\n```\ncode you want to remember\n```'}
            spellCheck
          />
          <p className="notes-help">
            Saved as you type. <code>- item</code> lists, <code>**bold**</code>, <code>`code`</code>, <code>```</code> code blocks. <kbd>Esc</kbd> to finish.
          </p>
        </>
      ) : (
        <div className="notes-view" onDoubleClick={() => setEditing(true)} title="Double-click to edit">
          <Markdown text={notes} />
        </div>
      )}
    </div>
  );
}
