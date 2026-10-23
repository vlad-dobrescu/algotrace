import { motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './chrome.tsx';
import { useElementSize } from './useElementSize.ts';
import { tween } from './motion.ts';

/** Below this, labels get hard to read: scroll / follow instead of shrinking further. */
const MIN_READABLE = 0.62;
const MAX_SCALE = 1.4;

interface Props {
  width: number;
  height: number;
  /** The part of the content drawn now (a list or tree that grows into room kept for it): centred instead of the whole box. */
  drawn?: { x0: number; x1: number; y0?: number; y1?: number };
  /** Point (in content coordinates) to keep in view when the content is bigger than the box. */
  focus: { x: number; y: number } | null;
  maxHeight: number;
  /** Height to fill when the drawing needs less: the drawing is centred in it. */
  fill?: number;
  duration: number;
  children: ReactNode;
  /** Shown only when there is more than one structure on the canvas. */
  title?: ReactNode;
  note?: string | null;
}

/**
 * A viewport for one big structure (tree, list, graph...). Fits small content; for large content it
 * keeps a readable scale and follows the active node, with zoom buttons, drag-to-pan and an expand
 * button for a closer look.
 */
export function Zoomable({ width, height, drawn, focus, maxHeight, fill = 0, duration, children, title, note }: Props) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  const [zoom, setZoom] = useState(1); // user multiplier on top of the automatic scale
  const [pan, setPan] = useState<{ x: number; y: number } | null>(null); // manual offset; null = follow
  const [expanded, setExpanded] = useState(false);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const w = Math.max(width, 1);
  const h = Math.max(height, 1);
  const boxW = Math.max(size.width, 1);
  const limitH = expanded ? Math.max(300, window.innerHeight - 180) : maxHeight;
  const fitW = boxW / w;
  const auto = Math.min(MAX_SCALE, fitW, limitH / h);
  const base = Math.max(auto, Math.min(MIN_READABLE, MAX_SCALE, fitW * 3));
  const scale = base * zoom;
  const fitH = Math.min(limitH, Math.max(140, h * scale + 8));
  const boxH = expanded ? fitH : Math.max(fitH, Math.min(limitH, fill));

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setExpanded(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const x0 = clamp(drawn?.x0 ?? 0, 0, w - 1);
  const x1 = clamp(drawn?.x1 ?? w, x0 + 1, w);
  const y0 = clamp(drawn?.y0 ?? 0, 0, h - 1);
  const y1 = clamp(drawn?.y1 ?? h, y0 + 1, h);
  const cw = (x1 - x0) * scale; // what is drawn, scaled
  const ch = (y1 - y0) * scale;
  // How far the content can move while what is drawn still covers the box.
  const rangeX = [Math.min(-x0 * scale, boxW - x1 * scale), Math.max(-x0 * scale, boxW - x1 * scale)] as const;
  const rangeY = [Math.min(-y0 * scale, boxH - y1 * scale), Math.max(-y0 * scale, boxH - y1 * scale)] as const;
  let tx = (boxW - cw) / 2 - x0 * scale;
  let ty = (boxH - ch) / 2 - y0 * scale;
  if (pan) {
    tx = pan.x;
    ty = pan.y;
  } else {
    if (cw > boxW) tx = focus ? clamp(boxW / 2 - focus.x * scale, ...rangeX) : -x0 * scale;
    if (ch > boxH) ty = focus ? clamp(boxH / 2 - focus.y * scale, ...rangeY) : -y0 * scale;
  }
  const overflow = cw > boxW + 1 || ch > boxH + 1;

  const onPointerDown = (e: React.PointerEvent) => {
    if (!overflow || e.button !== 0 || (e.target as Element).closest('.view-tools')) return;
    drag.current = { x: e.clientX, y: e.clientY, px: tx, py: ty };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    setPan({ x: clamp(d.px + e.clientX - d.x, ...rangeX), y: clamp(d.py + e.clientY - d.y, ...rangeY) });
  };
  const onPointerUp = () => {
    drag.current = null;
  };
  const onWheel = (e: React.WheelEvent) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    setZoom((z) => clamp(z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 0.3, 4));
  };

  return (
    <div className={`view-block ${expanded ? 'view-expanded' : ''}`}>
      {expanded && <div className="view-backdrop" onClick={() => setExpanded(false)} />}
      <div className="view-inner">
        {(title || note) && (
          <div className="view-head">
            {title && <span className="view-title">{title}</span>}
            {note && <span className="view-note">{note}</span>}
          </div>
        )}
        <motion.div
          ref={ref}
          className={`zoom-box ${overflow ? 'zoom-pannable' : ''}`}
          initial={false}
          animate={{ height: boxH }}
          transition={tween(expanded ? 0 : Math.max(0.2, duration))}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={onWheel}
        >
          {/* wait for a real width: a box measured mid-layout (or in a hidden tab) would start the zoom at ~1% */}
          {size.width > 40 && (
            <motion.div
              className="zoom-content"
              style={{ width: w, height: h, transformOrigin: '0 0' }}
              initial={false}
              animate={{ x: tx, y: ty, scale }}
              transition={tween(drag.current ? 0 : Math.max(0.15, duration))}
            >
              {children}
            </motion.div>
          )}
          <div className="view-tools">
            {pan && (
              <button className="tool-btn" onClick={() => setPan(null)} title="Follow the running code again" aria-label="Follow the running code again">
                <Icon name="target" size={14} />
              </button>
            )}
            <button className="tool-btn" onClick={() => setZoom((z) => clamp(z / 1.25, 0.3, 4))} title="Zoom out (⌘ + scroll)" aria-label="Zoom out">
              <Icon name="minus" size={14} />
            </button>
            <button className="tool-btn tool-pct" onClick={() => { setZoom(1); setPan(null); }} title="Fit" aria-label="Fit">
              {Math.round(scale * 100)}%
            </button>
            <button className="tool-btn" onClick={() => setZoom((z) => clamp(z * 1.25, 0.3, 4))} title="Zoom in (⌘ + scroll)" aria-label="Zoom in">
              <Icon name="plus" size={14} />
            </button>
            <button className="tool-btn" onClick={() => setExpanded((x) => !x)} title={expanded ? 'Back (Esc)' : 'Expand this view'} aria-label={expanded ? 'Back' : 'Expand this view'}>
              <Icon name={expanded ? 'x' : 'expand'} size={14} />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
