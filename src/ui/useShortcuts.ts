import { useEffect, useRef } from 'react';
import type { Player } from './usePlayer.ts';

/**
 * The visualizer's keys: space plays, arrows step, ⌘/Ctrl+Enter runs, ? toggles the help.
 * Ignored while typing, except ⌘/Ctrl+Enter.
 */
export function useShortcuts(player: Player, run: () => void, editing: boolean, setHelp: (f: (h: boolean) => boolean) => void) {
  const keyRef = useRef({ player, run, editing, setHelp });
  keyRef.current = { player, run, editing, setHelp };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const { player: p, run: r, editing: ed, setHelp: help } = keyRef.current;
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest('textarea')) return; // the notes box has its own keys
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation(); // keep CodeMirror from also inserting a blank line
        r();
        return;
      }
      if (ed || el?.closest('input, select, [contenteditable="true"]')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '?') {
        help((h) => !h);
        return;
      }
      if (e.key === 'Escape') help(() => false);
      const actions: Record<string, () => void> = {
        ' ': p.toggle,
        ArrowRight: p.next,
        ArrowLeft: p.prev,
        ArrowDown: p.over,
        ArrowUp: p.out,
        Home: p.first,
        End: p.last,
        b: p.toBreakpoint,
      };
      const act = actions[e.key];
      if (act) {
        e.preventDefault();
        act();
      }
    };
    window.addEventListener('keydown', onKey, true); // capture phase: runs before the editor's own keymap
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
}
