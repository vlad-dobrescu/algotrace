import { useRef, useState } from 'react';

function load(key: string): number | null {
  try {
    const v = Number(localStorage.getItem(key));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

/** A size in px remembered per browser under `key`. null = the CSS default. */
export function useStoredSize(key: string) {
  const [size, setSize] = useState<number | null>(() => load(key));
  const save = (v: number | null) => {
    setSize(v);
    try {
      if (v === null) localStorage.removeItem(key);
      else localStorage.setItem(key, String(Math.round(v)));
    } catch {
      // storage blocked: the size just isn't remembered
    }
  };
  return [size, save] as const;
}

export const useSplitHeight = () => useStoredSize('lcviz.stackHeight.v1');
export const useLeftWidth = () => useStoredSize('lcviz.leftWidth.v1');

interface Props {
  /** The element whose size the handle changes. */
  target: React.RefObject<HTMLElement | null>;
  onResize: (px: number | null) => void;
  /** 'row': a horizontal bar that resizes the element below it. 'column': a vertical bar that resizes the element on its left. */
  direction?: 'row' | 'column';
  min?: number;
  /** Room (px) always left to the other side of the handle. */
  keep?: number;
}

/** A drag handle between two panes. Double-click resets to the default size. Arrow keys nudge it. */
export function Splitter({ target, onResize, direction = 'row', min = 60, keep = 220 }: Props) {
  const drag = useRef<{ at: number; size: number; max: number } | null>(null);
  const [active, setActive] = useState(false);
  const col = direction === 'column';
  const limits = () => {
    const el = target.current!;
    const parent = el.parentElement!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const size = col ? box.width : box.height;
    const max = col ? parent.right - box.left - keep : box.bottom - parent.top - keep;
    return { size, max };
  };
  return (
    <div
      className={`splitter ${col ? 'splitter-col' : 'splitter-row'} ${active ? 'is-active' : ''}`}
      role="separator"
      tabIndex={0}
      aria-orientation={col ? 'vertical' : 'horizontal'}
      aria-label={col ? 'Resize the code column' : 'Resize the call stack'}
      title="Drag to resize · double-click to reset"
      onPointerDown={(e) => {
        if (!target.current || e.button !== 0) return;
        const { size, max } = limits();
        drag.current = { at: col ? e.clientX : e.clientY, size, max };
        setActive(true);
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        e.preventDefault();
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const delta = col ? e.clientX - d.at : d.at - e.clientY;
        onResize(Math.max(min, Math.min(d.max, d.size + delta)));
      }}
      onPointerUp={() => {
        drag.current = null;
        setActive(false);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setActive(false);
      }}
      onDoubleClick={() => onResize(null)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 64 : 16;
        const dir = col ? ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[e.key] : ({ ArrowUp: 1, ArrowDown: -1 } as Record<string, number>)[e.key];
        if (!dir || !target.current) return;
        e.preventDefault();
        e.stopPropagation();
        const { size, max } = limits();
        onResize(Math.max(min, Math.min(max, size + dir * step)));
      }}
    >
      <span />
    </div>
  );
}
