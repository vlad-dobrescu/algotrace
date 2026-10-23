import { AnimatePresence, motion } from 'motion/react';
import type {
  BitsPanelScene,
  CellScene,
  GridPanelScene,
  IntervalsPanelScene,
  MapPanelScene,
  PanelScene,
  RowsPanelScene,
  SeqPanelScene,
  SetPanelScene,
} from '../../core/panels.ts';
import { tween } from '../motion.ts';

const GAP = 4;
const PTR_ROW = 18;

const markCls = (c: { mark?: string; changed?: boolean; fresh?: boolean }) =>
  `${c.mark ? `mark-${c.mark}` : ''} ${c.changed ? 'is-changed' : ''} ${c.fresh ? 'is-fresh' : ''}`;

// Plain lists and strings need no label: the cells say it. The rest name the structure.
const ROLE: Record<string, string> = {
  list: '',
  string: '',
  stack: 'stack',
  queue: 'queue',
  heap: 'min-heap',
  rows: 'list of lists',
  intervals: 'intervals',
  grid: 'grid',
  map: 'hash map',
  set: 'set',
  bits: 'binary',
};

function Head({ p, extra }: { p: PanelScene; extra?: string }) {
  const role = p.type === 'map' && p.typeName && p.typeName !== 'dict' ? p.typeName : p.type === 'queue' && p.typeName === 'deque' ? 'deque (queue)' : ROLE[p.type];
  return (
    <div className="panel-head">
      <code className="panel-name">{p.label}</code>
      {role && role !== p.label && <span className={`role role-${p.type}`}>{role}</span>}
      {p.present ? (
        <span className="muted panel-meta">
          {/* a grid says its shape (3×3) instead of its length */}
          {[p.type !== 'bits' && p.type !== 'grid' && `len ${p.len}`, extra, p.scope && p.scope !== 'main' && (p.scope.includes('.') ? p.scope : `in ${p.scope}`)].filter(Boolean).join(' · ')}
        </span>
      ) : null}
    </div>
  );
}

function Cells({ cells, cellW, duration, slide }: { cells: CellScene[]; cellW: number; duration: number; slide: boolean }) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {cells.map((c) => (
        <motion.div
          key={c.key}
          layout={slide ? 'position' : false}
          className={`cell ${c.node !== undefined ? 'cell-node' : ''} ${markCls(c)}`}
          style={{ width: cellW }}
          initial={{ opacity: 0, y: -14, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.8, transition: tween(duration * 0.6) }}
          transition={tween(duration)}
          title={c.text}
        >
          <motion.span key={c.text} className="cell-v" initial={{ opacity: 0.2 }} animate={{ opacity: 1 }} transition={tween(duration)}>
            {c.text}
          </motion.span>
          <span className="cell-i">{c.index}</span>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}

function Pointers({ pointers, cellW, duration }: { pointers: { label: string; index: number }[]; cellW: number; duration: number }) {
  // Pointers at the same index stack downward.
  const slot = new Map<number, number>();
  const placed = pointers.map((p) => {
    const k = slot.get(p.index) ?? 0;
    slot.set(p.index, k + 1);
    return { ...p, row: k };
  });
  const rows = Math.max(1, ...[...slot.values()]);
  return (
    <div className="ptrs" style={{ height: 14 + rows * PTR_ROW }}>
      <AnimatePresence>
        {placed.map((p) => (
          <motion.div
            key={p.label}
            className="ptr"
            style={{ width: cellW }}
            initial={{ opacity: 0, x: p.index * (cellW + GAP), y: p.row * PTR_ROW }}
            animate={{ opacity: 1, x: p.index * (cellW + GAP), y: p.row * PTR_ROW }}
            exit={{ opacity: 0 }}
            transition={tween(duration)}
          >
            {p.row === 0 && <span className="ptr-arrow">▲</span>}
            <span className="ptr-label">{p.label}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * The same heap array drawn as the binary tree it encodes: children of i are 2i+1 and 2i+2. Index
 * variables (i, parent, child...) point at tree nodes too, so sift-up / sift-down reads as moving
 * along a path.
 */
function HeapTree({ cells, pointers, duration }: { cells: CellScene[]; pointers: { label: string; index: number }[]; duration: number }) {
  if (cells.length < 2) return null;
  const shown = cells.slice(0, 63);
  const levels = Math.floor(Math.log2(shown.length)) + 1;
  const textOf = (c: CellScene) => (c.text.length > 10 ? `${c.text.slice(0, 9)}…` : c.text);
  const nodeW = (c: CellScene) => Math.max(30, Math.min(84, textOf(c).length * 7.4 + 14));
  const slotW = Math.max(58, ...shown.map((c) => nodeW(c) + 12));
  const width = Math.max(160, 2 ** (levels - 1) * slotW);
  const levelH = 62;
  const top = 30; // room for pointer pills above the root
  const pos = (i: number) => {
    const d = Math.floor(Math.log2(i + 1));
    const k = i + 1 - 2 ** d;
    const span = width / 2 ** d;
    return { x: span * (k + 0.5), y: top + d * levelH };
  };
  const height = top + (levels - 1) * levelH + 30;
  const marked = (c: CellScene | undefined) => !!c?.mark;
  const slot = new Map<number, number>();
  const pills = pointers
    .filter((p) => p.index >= 0 && p.index < shown.length)
    .map((p) => {
      const k = slot.get(p.index) ?? 0;
      slot.set(p.index, k + 1);
      const at = pos(p.index);
      return { ...p, x: at.x, y: at.y - 26 - k * 19 };
    });
  return (
    <svg className="heap-tree" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {shown.map((c, i) => {
        if (i === 0) return null;
        const pi = Math.floor((i - 1) / 2);
        const a = pos(pi);
        const b = pos(i);
        return <line key={`e${i}`} className={`edge ${marked(c) && marked(shown[pi]) ? 'edge-hot' : ''}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
      })}
      {shown.map((c, i) => {
        const p = pos(i);
        const w = nodeW(c);
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`} className={`heap-node ${markCls(c)} ${i === 0 ? 'heap-top' : ''}`}>
            <rect x={-w / 2} y={-15} width={w} height={30} rx={15} />
            <motion.text key={c.text} dominantBaseline="central" textAnchor="middle" initial={{ opacity: 0.2 }} animate={{ opacity: 1 }} transition={tween(duration)}>
              {textOf(c)}
            </motion.text>
            <text className="heap-idx" y={24} textAnchor="middle">
              {i}
            </text>
          </g>
        );
      })}
      <AnimatePresence>
        {pills.map((p) => (
          <motion.g key={p.label} className="pointer" initial={{ x: p.x, y: p.y, opacity: 0 }} animate={{ x: p.x, y: p.y, opacity: 1 }} exit={{ opacity: 0 }} transition={tween(duration)}>
            <rect x={-(p.label.length * 6.6 + 12) / 2} y={-8.5} width={p.label.length * 6.6 + 12} height={17} rx={8.5} />
            <text y={0.5} dominantBaseline="middle" textAnchor="middle">
              {p.label}
            </text>
          </motion.g>
        ))}
      </AnimatePresence>
    </svg>
  );
}

function SeqPanel({ p, duration }: { p: SeqPanelScene; duration: number }) {
  const step = p.cellW + GAP;
  const minW = Math.min(p.minCells * step, 720);
  const slide = p.type === 'stack' || p.type === 'queue';
  return (
    <div className={`panel ${p.present ? '' : 'panel-missing'}`} style={{ minWidth: Math.max(150, minW + 24) }}>
      <Head p={p} extra={p.type === 'stack' ? 'top on the right' : p.type === 'queue' ? 'front on the left' : p.type === 'heap' ? 'smallest at [0]' : undefined} />
      {p.present && p.cells.length === 0 && <div className="arr-empty">empty</div>}
      {p.present && p.cells.length > 0 && (
        <div className="cells-wrap">
          <div className="cells" style={{ minWidth: minW }}>
            {p.window && (
              <motion.div
                className="window-band"
                initial={false}
                animate={{ x: p.window.from * step - 3, width: (p.window.to - p.window.from + 1) * step - GAP + 6 }}
                transition={tween(duration)}
              >
                <span className="window-label">{p.window.label}</span>
              </motion.div>
            )}
            <Cells cells={p.cells} cellW={p.cellW} duration={duration} slide={slide} />
            {p.more && <div className="cell cell-more">…</div>}
            {p.type === 'stack' && <span className="end-tag end-top">top</span>}
          </div>
          {p.type === 'queue' && p.cells.length > 0 && (
            <div className="queue-tags" style={{ width: p.cells.length * step }}>
              <span>front</span>
              {p.cells.length > 1 && <span>back</span>}
            </div>
          )}
          {p.pointers.length > 0 && <Pointers pointers={p.pointers} cellW={p.cellW} duration={duration} />}
          {p.type === 'heap' && <HeapTree cells={p.cells} pointers={p.pointers} duration={duration} />}
        </div>
      )}
    </div>
  );
}

function RowsPanel({ p, duration }: { p: RowsPanelScene; duration: number }) {
  return (
    <div className={`panel ${p.present ? '' : 'panel-missing'}`} style={{ minWidth: Math.min(p.minCells * (p.cellW + GAP), 720) + 110 }}>
      <Head p={p} />
      {p.present && p.rows.length === 0 && p.ghostRow.length === 0 && <div className="arr-empty">empty</div>}
      {/* the rows area keeps its largest size even before the list exists, so nothing jumps when it does */}
      {!p.present && <div className="rows" style={{ minHeight: p.minRows * 58 }} />}
      {p.present && (
        <div className="rows" style={{ minHeight: p.minRows * 58 }}>
          <AnimatePresence initial={false}>
            {p.rows.map((row) => (
              <motion.div
                key={row.key}
                layout="position"
                className={`row ${row.marks.length ? 'row-marked' : ''} ${row.mark ? `mark-${row.mark}` : ''}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={tween(duration)}
              >
                <span className="row-i">{row.index}</span>
                <div className="cells">
                  {row.text !== undefined ? <div className="cell" style={{ width: 'auto', padding: '0 8px' }}>{row.text}</div> : <Cells cells={row.cells} cellW={p.cellW} duration={duration} slide={false} />}
                  {row.text === undefined && row.cells.length === 0 && <div className="arr-empty">[]</div>}
                </div>
                {row.marks.length > 0 && <span className="row-ptr">◀ {row.marks.join(', ')}</span>}
              </motion.div>
            ))}
          </AnimatePresence>
          {p.ghostRow.length > 0 && (
            <div className="row row-marked row-ghost">
              <span className="row-i">{p.rows.length}</span>
              <div className="cells" />
              <span className="row-ptr">◀ {p.ghostRow.join(', ')} (no row yet)</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function IntervalsPanel({ p, duration }: { p: IntervalsPanelScene; duration: number }) {
  const BARS = 310; // width of the number line
  const span = p.axis.max - p.axis.min || 1;
  const x = (v: number) => 30 + ((v - p.axis.min) / span) * BARS;
  const textW = (t: string) => t.length * 6.6;
  const pillW = (t: string) => t.length * 6.6 + 12;
  // Labels sit right of each bar, then pills for the variables pointing at that interval.
  const byIndex = new Map<number, string[]>();
  for (const q of p.pointers) byIndex.set(q.index, [...(byIndex.get(q.index) ?? []), q.label]);
  const tail = Math.max(60, ...p.items.map((it) => textW(it.text) + 12 + (byIndex.get(it.index) ?? []).reduce((s, l) => s + pillW(l) + 4, 0)));
  const W = 30 + BARS + tail + 8;
  const rowH = 22;
  const ticks = niceTicks(p.axis.min, p.axis.max);
  const rows = Math.max(p.minRows, p.items.length);
  const height = 24 + rows * rowH + 8;
  const marked = new Set(p.pointers.map((q) => q.index));
  return (
    <div className={`panel ${p.present ? '' : 'panel-missing'}`}>
      <Head p={p} />
      {p.present && (
        <svg width={W} height={height} className="intervals-svg">
          {ticks.map((tk) => (
            <g key={tk}>
              <line className="iv-grid" x1={x(tk)} x2={x(tk)} y1={14} y2={height - 4} />
              <text className="iv-tick" x={x(tk)} y={10} textAnchor="middle">
                {tk}
              </text>
            </g>
          ))}
          <AnimatePresence>
            {p.items.map((it) => (
              <motion.g
                key={it.key}
                initial={{ opacity: 0, y: 24 + it.index * rowH }}
                animate={{ opacity: 1, y: 24 + it.index * rowH }}
                exit={{ opacity: 0 }}
                transition={tween(duration)}
                className={`iv ${markCls(it)} ${marked.has(it.index) ? 'iv-pointed' : ''}`}
              >
                <text className="iv-index" x={4} y={rowH / 2 - 2} dominantBaseline="middle">
                  {it.index}
                </text>
                <motion.rect
                  className="iv-bar"
                  initial={false}
                  animate={{ x: x(it.a), width: Math.max(4, x(it.b) - x(it.a)) }}
                  transition={tween(duration)}
                  y={2}
                  height={rowH - 8}
                  rx={5}
                />
                <motion.text className="iv-label" initial={false} animate={{ x: x(it.b) + 5 }} transition={tween(duration)} y={rowH / 2 - 2} dominantBaseline="middle">
                  {it.text}
                </motion.text>
              </motion.g>
            ))}
          </AnimatePresence>
          {p.items.flatMap((it) => {
            let px = x(it.b) + 5 + textW(it.text) + 8;
            return (byIndex.get(it.index) ?? []).map((label) => {
              const w = pillW(label);
              const g = (
                <motion.g key={label} className="pointer" initial={false} animate={{ x: px, y: 24 + it.index * rowH + rowH / 2 - 3 }} transition={tween(duration)}>
                  <rect x={0} y={-8.5} width={w} height={17} rx={8.5} />
                  <text x={w / 2} y={0.5} dominantBaseline="middle" textAnchor="middle">
                    {label}
                  </text>
                </motion.g>
              );
              px += w + 4;
              return g;
            });
          })}
        </svg>
      )}
    </div>
  );
}

function niceTicks(min: number, max: number): number[] {
  const span = max - min;
  const raw = span / 6;
  const mag = 10 ** Math.floor(Math.log10(Math.max(raw, 1e-9)));
  const step = [1, 2, 5, 10].map((k) => k * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
}

function GridPanel({ p, duration }: { p: GridPanelScene; duration: number }) {
  const cols = Math.max(p.minCols, ...p.rows.map((r) => r.length), 1);
  const pointerAt = new Map(p.pointers.map((q) => [`${q.r},${q.c}`, q.label]));
  const rowMark = new Map(p.rowMarks.map((m) => [m.r, m.label]));
  const colMark = new Map(p.colMarks.map((m) => [m.c, m.label]));
  return (
    <div className={`panel ${p.present ? '' : 'panel-missing'}`}>
      <Head p={p} extra={p.present ? `${p.rows.length}×${p.rows[0]?.length ?? 0}` : undefined} />
      {p.present && (
        <div className="grid-wrap">
          <div className="grid" style={{ gridTemplateColumns: `28px repeat(${cols}, ${p.cellW}px)` }}>
            <span />
            {Array.from({ length: cols }, (_, c) => (
              <span key={c} className={`grid-ci ${colMark.has(c) ? 'grid-marked' : ''}`}>
                {colMark.has(c) ? `${colMark.get(c)}▼` : c}
              </span>
            ))}
            {p.rows.map((row, r) => [
              <span key={`r${r}`} className={`grid-ri ${rowMark.has(r) ? 'grid-marked' : ''}`}>
                {rowMark.has(r) ? `${rowMark.get(r)}▶` : r}
              </span>,
              ...Array.from({ length: cols }, (_, c) => {
                const cell = row[c];
                if (!cell) return <span key={`${r},${c}`} className="gcell gcell-none" />;
                const ptr = pointerAt.get(`${r},${c}`);
                const tint = cell.overlays.find((o) => p.overlays[o]?.style === 'tint');
                const ring = cell.overlays.find((o) => p.overlays[o]?.style === 'ring');
                return (
                  <motion.span
                    key={`${r},${c}`}
                    className={`gcell ${cell.cat >= 0 ? `cat-${cell.cat}` : ''} ${tint !== undefined ? `ov-fill ov-${tint % 5}` : ''} ${ring !== undefined ? `ov-ringed ov-${ring % 5}` : ''} ${ptr ? 'gcell-ptr' : ''} ${markCls(cell)}`}
                    title={`[${r}][${c}] = ${cell.text}`}
                    initial={false}
                    animate={{ scale: ptr ? 1.06 : 1 }}
                    transition={tween(duration)}
                  >
                    <motion.span key={cell.text} className="gcell-v" initial={{ opacity: 0.2 }} animate={{ opacity: 1 }} transition={tween(duration)}>
                      {cell.text}
                    </motion.span>
                    {cell.sub !== undefined && <span className="gcell-sub">{cell.sub}</span>}
                    {ptr && <span className="gcell-tag">{ptr}</span>}
                  </motion.span>
                );
              }),
            ])}
          </div>
          {p.overlays.length > 0 && (
            <div className="ov-legend">
              {p.overlays.map((o) => (
                <span key={o.name} className={`ov-key ov-${o.color % 5} ov-key-${o.style}`}>
                  <i /> {o.label} <span className="muted">({o.count})</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MapPanel({ p, duration }: { p: MapPanelScene; duration: number }) {
  const tileW = Math.max(p.keyW, p.valW) + 6;
  return (
    <div className={`panel ${p.present ? '' : 'panel-missing'}`} style={{ minWidth: Math.min(Math.max(1, Math.min(p.minEntries, 6)) * (tileW + GAP), 640) + 24 }}>
      <Head p={p} />
      {p.present && p.entries.length === 0 && !p.ghost && <div className="arr-empty">empty</div>}
      {p.present && (
        <div className="tiles">
          <AnimatePresence initial={false} mode="popLayout">
            {p.entries.map((e) => (
              <motion.div
                key={e.key}
                layout="position"
                className={`tile ${markCls(e)} ${e.node !== undefined ? 'tile-node' : ''}`}
                style={{ minWidth: tileW }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={tween(duration)}
                title={`${e.k}: ${e.v}`}
              >
                <span className="tile-k">{e.k}</span>
                <motion.span key={e.v} className="tile-v" initial={{ opacity: 0.2 }} animate={{ opacity: 1 }} transition={tween(duration)}>
                  {e.v}
                </motion.span>
              </motion.div>
            ))}
            {p.ghost && (
              <motion.div key="ghost" className={`tile tile-ghost mark-${p.ghost.mark}`} style={{ minWidth: tileW }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <span className="tile-k">{p.ghost.k}</span>
                <span className="tile-v">{p.ghost.mark === 'check' ? 'not here' : 'new'}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function SetPanel({ p, duration }: { p: SetPanelScene; duration: number }) {
  return (
    <div className={`panel ${p.present ? '' : 'panel-missing'}`} style={{ minWidth: Math.min(Math.max(1, Math.min(p.minItems, 8)) * (p.itemW + GAP), 600) + 24 }}>
      <Head p={p} />
      {p.present && p.items.length === 0 && !p.ghost && <div className="arr-empty">empty</div>}
      {p.present && (
        <div className="chips">
          <AnimatePresence initial={false} mode="popLayout">
            {p.items.map((it) => (
              <motion.span
                key={it.key}
                layout="position"
                className={`set-chip ${markCls(it)} ${it.node !== undefined ? 'set-node' : ''}`}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={tween(duration)}
              >
                {it.text}
              </motion.span>
            ))}
            {p.ghost && (
              <motion.span key="ghost" className={`set-chip set-ghost mark-${p.ghost.mark}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {p.ghost.text} {p.ghost.mark === 'check' ? '∉' : '+'}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function BitsPanel({ p, duration }: { p: BitsPanelScene; duration: number }) {
  return (
    <div className={`panel ${p.present ? '' : 'panel-missing'}`}>
      <Head p={p} />
      {p.present && (
        <div className="bits">
          <span className="bits-dec">{p.value}</span>
          <span className="muted">=</span>
          <div className="bit-row">
            {/* one group per byte: a 32-bit value wraps between bytes instead of overflowing */}
            {[...new Set(p.bits.map((b) => Math.floor(b.i / 8)))].map((byte) => (
              <span key={byte} className="bit-byte">
                {p.bits.filter((b) => Math.floor(b.i / 8) === byte).map((b) => (
                  <motion.span
                    key={b.i}
                    className={`bit bit-${b.b} ${b.changed ? 'is-changed' : ''} ${b.i % 4 === 0 && b.i ? 'bit-gap' : ''}`}
                    initial={false}
                    animate={{ scale: b.changed ? [1.25, 1] : 1 }}
                    transition={tween(duration)}
                    title={`bit ${b.i} (2^${b.i} = ${2 ** b.i})`}
                  >
                    {b.b}
                    <i>{b.i}</i>
                  </motion.span>
                ))}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function PanelView({ p, duration }: { p: PanelScene; duration: number }) {
  switch (p.type) {
    case 'rows':
      return <RowsPanel p={p} duration={duration} />;
    case 'intervals':
      return <IntervalsPanel p={p} duration={duration} />;
    case 'grid':
      return <GridPanel p={p} duration={duration} />;
    case 'map':
      return <MapPanel p={p} duration={duration} />;
    case 'set':
      return <SetPanel p={p} duration={duration} />;
    case 'bits':
      return <BitsPanel p={p} duration={duration} />;
    default:
      return <SeqPanel p={p} duration={duration} />;
  }
}
