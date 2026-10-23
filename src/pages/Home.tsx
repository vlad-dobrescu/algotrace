import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, categoryByName, type Category } from '../core/catalog.ts';
import type { Difficulty as Level, Problem } from '../core/problem.ts';
import { lessons, lessonsIn, problemForId, problems } from '../problems.ts';
import type { Route } from '../route.ts';
import { Difficulty, Icon, MainNav, TopBar } from '../ui/chrome.tsx';
import { EASE } from '../ui/motion.ts';
import { isSolved, setSolved, useAllProgress, useSolvedMarks, type Progress } from '../ui/progress.ts';
import { useElementSize } from '../ui/useElementSize.ts';

// The map: each category is a cluster of pointy-top hex tiles around its centre in catalog.ts
// (`tile`): its lessons in the middle, then its problems, spiralling outwards.
const WORLD_W = 1440;
const WORLD_H = 820;
const HEX = 14; // centre to corner; a tile is drawn a little smaller, which leaves the gaps
const COL_W = Math.sqrt(3) * HEX;
const ROW_H = 1.5 * HEX;
const TILE_H = 26;
const LABEL_GAP = 18; // lowest tile centre → top of the region's name
const LABEL_H = 24;
const DRAWER = 412; // the drawer's width plus its margin
const DIVE_K = 2.3;
const NEAR_K = 1.6; // from this zoom on, tiles show their numbers
const MIN_K = 0.45; // smallest fit: below it a phone starts at PHONE_K and pans
const PHONE_K = 0.72;
const MAX_K = 3;
const PHONE = 760; // up to this width the drawer is a bottom sheet...
const SHEET = 0.64; // ...this tall
const MOVE_MS = 640;
const MOVE = `transform ${MOVE_MS}ms cubic-bezier(${EASE.join(', ')})`;

type Item =
  | { kind: 'lesson'; key: string; region: string; lesson: Problem; num: number }
  | { kind: 'problem'; key: string; region: string; id: number; slug: string; title: string; difficulty: Level; premium?: boolean; note?: string; open?: Problem };

interface Region {
  c: Category;
  items: Item[];
  cells: [number, number][];
  /** Lowest and highest tile centres (world y). */
  top: number;
  bottom: number;
  kids: string[];
}

const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]] as const;

/** The first n cells of a hex spiral in axial coordinates (q, r): the centre, then ring after ring. */
function spiral(n: number): [number, number][] {
  const out: [number, number][] = n > 0 ? [[0, 0]] : [];
  for (let ring = 1; out.length < n; ring++) {
    let [q, r] = [-ring, ring]; // each ring starts at its lower-left corner
    for (const [dq, dr] of DIRS) {
      for (let j = 0; j < ring && out.length < n; j++) {
        out.push([q, r]);
        q += dq;
        r += dr;
      }
    }
  }
  return out;
}

const REGIONS: Region[] = CATEGORIES.map((c) => {
  const items: Item[] = [
    ...lessonsIn(c.name).map((l, i): Item => ({ kind: 'lesson', key: `L:${l.key}`, region: c.name, lesson: l, num: i + 1 })),
    ...c.problems.map((cp): Item => {
      const p = problemForId(cp.id);
      return { kind: 'problem', key: `P:${cp.id}`, region: c.name, ...cp, note: p && p.id !== cp.id ? `your ${p.id}` : undefined, open: p };
    }),
    // Your other solutions in this category; one that also solves a listed problem (236 for 235) is that problem's tile.
    ...problems
      .filter((p) => p.category === c.name && !c.problems.some((x) => x.id === p.id || p.also?.includes(x.id)))
      .map((p): Item => ({ kind: 'problem', key: `P:${p.id}`, region: c.name, id: p.id!, slug: p.slug, title: p.title, difficulty: p.difficulty!, note: 'extra', open: p })),
  ];
  const [x, y] = c.tile;
  const cells = spiral(items.length).map(([q, r]): [number, number] => [x + COL_W * (q + r / 2), y + ROW_H * r]);
  const ys = cells.map((p) => p[1]);
  return { c, items, cells, top: Math.min(y, ...ys), bottom: Math.max(y, ...ys), kids: CATEGORIES.filter((k) => k.after.includes(c.name)).map((k) => k.name) };
});
const regionByName = new Map(REGIONS.map((r) => [r.c.name, r]));
const itemByKey = new Map(REGIONS.flatMap((r) => r.items.map((it) => [it.key, it] as const)));

/** A thin curve between two region centres; the tiles cover its ends. */
function roadPath([x1, y1]: [number, number], [x2, y2]: [number, number]): string {
  const dx = (x2 - x1) / 2;
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}
const ROADS = CATEGORIES.flatMap((b) => b.after.map((a) => ({ from: a, to: b.name, d: roadPath(categoryByName.get(a)!.tile, b.tile) })));

/** A region and everything it builds on. */
function routeTo(name: string): Set<string> {
  const out = new Set([name]);
  const stack = [name];
  while (stack.length) {
    for (const a of categoryByName.get(stack.pop()!)!.after) {
      if (!out.has(a)) {
        out.add(a);
        stack.push(a);
      }
    }
  }
  return out;
}

interface Marks { progress: Record<string, Progress>; solved: Record<number, boolean> }

/** Solved = ticked by you (problems with a solution in problems/ start ticked); a lesson counts as read once opened. */
const itemDone = (it: Item, m: Marks) => (it.kind === 'lesson' ? !!m.progress[it.lesson.key]?.visited : isSolved(m.solved, it.id));

function statsFor(items: Item[], m: Marks) {
  const s = { solved: 0, total: 0, read: 0, lessons: 0 };
  for (const it of items) {
    if (it.kind === 'lesson') {
      s.lessons++;
      if (itemDone(it, m)) s.read++;
    } else {
      s.total++;
      if (itemDone(it, m)) s.solved++;
    }
  }
  return s;
}

/** The problem or lesson you opened last, and the topic you are on: its category, or else the first one not finished. */
function whereYouAre(m: Marks): { last?: Problem; current: string | null } {
  let last: Problem | undefined;
  for (const p of [...problems, ...lessons]) {
    const t = m.progress[p.key]?.visited;
    if (t && t > (last ? m.progress[last.key].visited! : 0)) last = p;
  }
  if (last && regionByName.has(last.category)) return { last, current: last.category };
  return { last, current: REGIONS.find((r) => r.items.some((it) => !itemDone(it, m)))?.c.name ?? null };
}

type RegionState = 'now' | 'started' | 'done' | 'idle';
const STATE_TEXT: Record<RegionState, string> = { now: 'You are here', started: 'Started', done: 'Done', idle: 'Not started' };

function stateOf(r: Region, m: Marks, current: string | null): RegionState {
  if (r.c.name === current) return 'now';
  const done = r.items.filter((it) => itemDone(it, m)).length;
  return done === 0 ? 'idle' : done === r.items.length ? 'done' : 'started';
}

interface View { k: number; tx: number; ty: number }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** How far out you can zoom: the whole map, or MIN_K if that is enough. */
const minZoom = (w: number, h: number) => Math.min(MIN_K, w / WORLD_W, h / WORLD_H);

function fitView(w: number, h: number, current: string | null): View {
  const whole = Math.min(w / WORLD_W, h / WORLD_H);
  // A phone: the whole map would be unreadable, so start readable and with the current topic in view.
  const k = whole >= MIN_K ? Math.min(whole, 1) : clamp(h / WORLD_H, MIN_K, PHONE_K);
  let tx = (w - WORLD_W * k) / 2;
  const c = current ? categoryByName.get(current) : undefined;
  if (c && WORLD_W * k > w) tx = clamp(w / 2 - c.tile[0] * k, w - WORLD_W * k, 0);
  return { k, tx, ty: Math.max(0, (h - WORLD_H * k) / 2) };
}

/** Zoomed in on a region (its tiles and name), centred in the room the drawer leaves: beside it, or above the phone sheet. */
function diveView(w: number, h: number, r: Region): View {
  const wide = w > PHONE;
  const roomW = wide ? w - DRAWER : w;
  const roomH = wide ? h : h * (1 - SHEET) - 8;
  const y0 = r.top - TILE_H / 2;
  const y1 = r.bottom + LABEL_GAP + LABEL_H;
  const k = clamp((roomH - 24) / (y1 - y0), MIN_K, DIVE_K);
  return { k, tx: roomW / 2 - r.c.tile[0] * k, ty: roomH / 2 - ((y0 + y1) / 2) * k };
}

interface Lit { focus: string; route: Set<string>; kids: Set<string> }

const Roads = memo(function Roads({ lit, active }: { lit: Lit | null; active: boolean }) {
  // 2: on the route to the region in focus, 1: leaving it, 0: elsewhere (dimmed while something is in focus).
  const rank = (from: string, to: string) => (!lit ? 0 : lit.route.has(from) && lit.route.has(to) ? 2 : from === lit.focus ? 1 : 0);
  return (
    <svg className="rm-roads" width={WORLD_W} height={WORLD_H} aria-hidden="true">
      {ROADS.map((r) => (
        <path key={`${r.from}>${r.to}`} d={r.d} className={`rm-road ${[active ? 'is-dim' : '', 'is-next', 'is-route'][rank(r.from, r.to)]}`} />
      ))}
      {ROADS.filter((r) => rank(r.from, r.to) === 2).map((r) => (
        <path key={`${lit!.focus}:${r.from}>${r.to}`} d={r.d} className="rm-flow" />
      ))}
    </svg>
  );
});

interface LayerProps {
  marks: Marks;
  lit: Lit | null;
  active: boolean;
  onHover: (region: string | null, tile: string | null) => void;
}

const faded = (r: Region, lit: Lit | null, active: boolean) => active && !!lit && !lit.route.has(r.c.name) && !lit.kids.has(r.c.name);
const fromMouse = (e: React.PointerEvent) => e.pointerType === 'mouse';

const Tiles = memo(function Tiles({ marks, lit, active, hot, onHover, onPick }: LayerProps & { hot: string | null; onPick: (it: Item, again: boolean) => void }) {
  return REGIONS.map((r, ri) => {
    const fade = faded(r, lit, active);
    return r.items.map((it, i) => {
      const [x, y] = r.cells[i];
      const done = itemDone(it, marks);
      const cls = ['rm-tile', it.kind === 'lesson' && 'is-lesson', done && (it.kind === 'lesson' ? 'is-read' : 'is-solved'), fade && 'is-faded', hot === it.key && 'is-hot'];
      return (
        <button
          key={it.key}
          className={cls.filter(Boolean).join(' ')}
          style={{ left: x, top: y, animationDelay: `${ri * 45 + i * 14}ms` }}
          tabIndex={-1}
          aria-label={it.kind === 'lesson' ? `Lesson: ${it.lesson.title}` : `${it.id}. ${it.title}`}
          onPointerEnter={(e) => fromMouse(e) && onHover(r.c.name, it.key)}
          onPointerLeave={(e) => fromMouse(e) && onHover(null, null)}
          onClick={(e) => onPick(it, e.detail > 1)}
        >
          {it.kind === 'problem' && <span className="rm-tid">{it.id}</span>}
        </button>
      );
    });
  });
});

const Labels = memo(function Labels({ marks, lit, active, current, selected, onHover, onSelect }: LayerProps & { current: string | null; selected: string | null; onSelect: (name: string) => void }) {
  return REGIONS.map((r) => {
    const s = statsFor(r.items, marks);
    const cls = ['rm-region', r.c.name === current ? 'is-now' : lit?.route.has(r.c.name) && 'is-on', faded(r, lit, active) && 'is-faded'];
    return (
      <button
        key={r.c.name}
        className={cls.filter(Boolean).join(' ')}
        style={{ left: r.c.tile[0], top: r.bottom + LABEL_GAP }}
        aria-label={s.total ? `${r.c.name}: ${s.solved} of ${s.total} solved` : r.c.name}
        aria-pressed={selected === r.c.name}
        onPointerEnter={(e) => fromMouse(e) && onHover(r.c.name, null)}
        onPointerLeave={(e) => fromMouse(e) && onHover(null, null)}
        onClick={() => onSelect(r.c.name)}
      >
        <i />
        {r.c.short ?? r.c.name}
        {s.total > 0 && (
          <small>
            {s.solved}/{s.total}
          </small>
        )}
      </button>
    );
  });
});

// The tiles pop in once per page load, not every time you come back to the map.
let introPlayed = false;

interface MapProps {
  selected: string | null;
  current: string | null;
  marks: Marks;
  hot: string | null;
  setHot: (key: string | null) => void;
  onSelect: (name: string) => void;
  onClose: () => void;
  onOpen: (it: Item) => void;
  footer?: React.ReactNode;
}

function TileMap({ selected, current, marks, hot, setHot, onSelect, onClose, onOpen, footer }: MapProps) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  const world = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View | null>(null);
  const [animate, setAnimate] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [intro] = useState(() => !introPlayed);
  const touched = useRef(false); // the user moved the map: stop re-fitting on resize
  const movingUntil = useRef(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ x: number; y: number; base: View; moved: boolean; onItem: boolean; pinch?: { d: number; mx: number; my: number } } | null>(null);

  useEffect(() => {
    introPlayed = true;
  }, []);

  const w = size.width || 1440;
  const h = size.height || 840;
  const target = () => (selected ? diveView(w, h, regionByName.get(selected)!) : fitView(w, h, current));
  const v = view ?? target();
  const viewRef = useRef(v);
  viewRef.current = v;

  const move = (next: View, anim: boolean) => {
    movingUntil.current = anim ? performance.now() + MOVE_MS : 0;
    setAnimate(anim);
    setView(next);
  };
  /** Where the world is on screen right now, also half-way through an animated move (so grabbing it never jumps). */
  const live = (): View => {
    if (performance.now() >= movingUntil.current || !world.current) return viewRef.current;
    const m = new DOMMatrixReadOnly(getComputedStyle(world.current).transform);
    return m.a > 0 ? { k: m.a, tx: m.e, ty: m.f } : viewRef.current;
  };
  const zoomAt = (px: number, py: number, f: number, anim: boolean) => {
    const b = live();
    const k = clamp(b.k * f, minZoom(w, h), MAX_K);
    touched.current = true;
    move({ k, tx: px - ((px - b.tx) * k) / b.k, ty: py - ((py - b.ty) * k) / b.k }, anim);
  };
  // Buttons and keys zoom around the middle of the room the drawer leaves.
  const zoomCenter = (f: number) => {
    const wide = w > PHONE;
    zoomAt(selected && wide ? (w - DRAWER) / 2 : w / 2, selected && !wide ? (h * (1 - SHEET)) / 2 : h / 2, f, true);
  };
  const fitAll = () => {
    touched.current = false;
    if (selected) onClose(); // closing zooms back out
    else move(fitView(w, h, current), true);
  };
  const api = useRef({ zoomAt, zoomCenter, fitAll, live, move });
  api.current = { zoomAt, zoomCenter, fitAll, live, move };

  // First fit (or dive, for a #/c/<category> link), and again on resize until the user takes over.
  useEffect(() => {
    if (size.width && !touched.current) move(target(), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height]);

  // Opening a region dives into it; closing zooms back out.
  const prevSelected = useRef(selected);
  useEffect(() => {
    if (prevSelected.current === selected) return;
    prevSelected.current = selected;
    touched.current = false;
    move(target(), true);
    // The map slides under a pointer that hasn't moved, so what it hovered is stale.
    setHover(null);
    setHot(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // Wheel: pinch or mouse wheel zooms around the pointer, two-finger trackpad scroll pans.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const mouseWheel = e.deltaMode !== 0 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 40 && Number.isInteger(e.deltaY));
      if (e.ctrlKey || e.metaKey || mouseWheel) {
        api.current.zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), false);
      } else {
        const b = api.current.live();
        touched.current = true;
        api.current.move({ ...b, tx: b.tx - e.deltaX, ty: b.ty - e.deltaY }, false);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [ref]);

  // + / - / 0 / Esc on the keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '+' || e.key === '=') api.current.zoomCenter(1.3);
      else if (e.key === '-' || e.key === '_') api.current.zoomCenter(1 / 1.3);
      else if (e.key === '0' || e.key === 'Escape') api.current.fitAll();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Stable callbacks, so panning doesn't re-render the tiles.
  const onHover = useMemo(
    () => (region: string | null, tile: string | null) => {
      setHover(region);
      setHot(tile);
    },
    [setHot],
  );
  const pickRef = useRef<(it: Item, again: boolean) => void>(() => {});
  pickRef.current = (it, again) => {
    if (again) return; // the second click of a double click
    if (selected === it.region) onOpen(it);
    else onSelect(it.region);
  };
  const onPick = useMemo(() => (it: Item, again: boolean) => pickRef.current(it, again), []);
  const selectRef = useRef(onSelect);
  selectRef.current = (name) => (name === selected ? onClose() : onSelect(name));
  const onRegion = useMemo(() => (name: string) => selectRef.current(name), []);

  const focus = hover ?? selected ?? current;
  const lit = useMemo<Lit | null>(() => (focus ? { focus, route: routeTo(focus), kids: new Set(regionByName.get(focus)!.kids) } : null), [focus]);
  const active = hover !== null || selected !== null;

  // Pointer gestures: one pointer pans, two pinch-zoom; a press that doesn't move is a click.
  const local = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const capture = (id: number) => {
    try {
      ref.current?.setPointerCapture(id); // from now on the release is a pan, not a click
    } catch {
      /* the pointer is already gone */
    }
  };
  const startPinch = () => {
    const [a, b] = [...pointers.current.values()];
    const g = gesture.current!;
    g.base = live();
    g.moved = true;
    g.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    for (const id of pointers.current.keys()) capture(id);
    setDragging(true);
  };
  const release = (e: React.PointerEvent, click: boolean) => {
    if (!pointers.current.delete(e.pointerId)) return;
    const g = gesture.current;
    if (g && pointers.current.size >= 2) startPinch();
    else if (g && pointers.current.size === 1) {
      // A pinch that lost a finger carries on as a pan.
      const [p] = pointers.current.values();
      gesture.current = { x: p.x, y: p.y, base: viewRef.current, moved: true, onItem: g.onItem };
    } else if (pointers.current.size === 0) {
      gesture.current = null;
      setDragging(false);
      if (click && g && !g.moved && !g.onItem && selected) onClose(); // empty space: back out
    }
  };

  const hotItem = hot ? itemByKey.get(hot) : undefined;
  const shownItem = useRef<Item | undefined>(undefined); // keeps the bar's text while it fades out
  if (hotItem) shownItem.current = hotItem;
  const it = shownItem.current;
  const itDone = it ? itemDone(it, marks) : false;

  return (
    <div
      ref={ref}
      className={`rm-canvas ${dragging ? 'is-dragging' : ''} ${intro ? 'is-intro' : ''}`}
      onPointerDown={(e) => {
        const t = e.target as Element;
        if (e.button !== 0 || t.closest('.rm-tools, .rm-continue')) return;
        const p = local(e);
        pointers.current.set(e.pointerId, p);
        if (pointers.current.size === 1) gesture.current = { ...p, base: live(), moved: false, onItem: !!t.closest('.rm-tile, .rm-region') };
        else if (gesture.current) startPinch();
      }}
      onPointerMove={(e) => {
        if (!pointers.current.has(e.pointerId)) return;
        const p = local(e);
        pointers.current.set(e.pointerId, p);
        const g = gesture.current;
        if (!g) return;
        if (g.pinch) {
          if (pointers.current.size < 2) return;
          const [a, b] = [...pointers.current.values()];
          const k = clamp((g.base.k * Math.hypot(a.x - b.x, a.y - b.y)) / g.pinch.d, minZoom(w, h), MAX_K);
          const wx = (g.pinch.mx - g.base.tx) / g.base.k;
          const wy = (g.pinch.my - g.base.ty) / g.base.k;
          touched.current = true;
          move({ k, tx: (a.x + b.x) / 2 - wx * k, ty: (a.y + b.y) / 2 - wy * k }, false);
          return;
        }
        const dx = p.x - g.x;
        const dy = p.y - g.y;
        if (!g.moved) {
          if (dx * dx + dy * dy < 16) return;
          g.moved = true;
          setDragging(true);
          capture(e.pointerId);
        }
        touched.current = true;
        move({ k: g.base.k, tx: g.base.tx + dx, ty: g.base.ty + dy }, false);
      }}
      onPointerUp={(e) => release(e, true)}
      onPointerCancel={(e) => release(e, false)}
    >
      <div
        ref={world}
        className={`rm-world ${v.k >= NEAR_K ? 'is-near' : ''}`}
        style={{ width: WORLD_W, height: WORLD_H, transform: `translate(${v.tx}px, ${v.ty}px) scale(${v.k})`, transition: animate && !dragging ? MOVE : 'none' }}
      >
        <Roads lit={lit} active={active} />
        <Tiles marks={marks} lit={lit} active={active} hot={hot} onHover={onHover} onPick={onPick} />
        <Labels marks={marks} lit={lit} active={active} current={current} selected={selected} onHover={onHover} onSelect={onRegion} />
      </div>
      <MapHeading marks={marks} />
      <div className={`rm-inspect ${hotItem ? '' : 'is-off'}`} aria-live="polite">
        {it?.kind === 'lesson' && (
          <>
            <span className="rm-inspect-id">Lesson</span>
            <span className="rm-inspect-title">{it.lesson.title}</span>
            <span className={`rm-inspect-tag ${itDone ? 'is-done' : ''}`}>{itDone ? 'Read' : 'Not read'}</span>
          </>
        )}
        {it?.kind === 'problem' && (
          <>
            <span className="rm-inspect-id">{it.id}</span>
            <span className="rm-inspect-title">{it.title}</span>
            <span className={`rm-inspect-tag ${itDone ? 'is-done' : ''}`}>
              {it.difficulty}
              {itDone && ' · Solved'}
            </span>
          </>
        )}
      </div>
      {footer}
      <div className="rm-tools">
        <button className="icon-btn" onClick={() => zoomCenter(1.3)} aria-label="Zoom in" title="Zoom in (+)">
          <Icon name="plus" />
        </button>
        <button className="icon-btn" onClick={() => zoomCenter(1 / 1.3)} aria-label="Zoom out" title="Zoom out (−)">
          <Icon name="minus" />
        </button>
        <button className="icon-btn" onClick={fitAll} aria-label="Fit the whole roadmap" title="Fit (0)">
          <Icon name="fit" />
        </button>
      </div>
    </div>
  );
}

const MapHeading = memo(function MapHeading({ marks }: { marks: Marks }) {
  const s = statsFor(REGIONS.flatMap((r) => r.items), marks);
  return (
    <div className="rm-head">
      <h1>Roadmap</h1>
      <p>
        <b>{s.solved}</b> of {s.total} solved · <b>{s.read}</b> of {s.lessons} lessons read
      </p>
    </div>
  );
});

function ProblemRow({ it, marks, setHot, go }: { it: Extract<Item, { kind: 'problem' }>; marks: Marks; setHot: (key: string | null) => void; go: (r: Route) => void }) {
  const solved = isSolved(marks.solved, it.id);
  const body = (
    <>
      <span className="rm-pid">{it.id}</span>
      <span className="rm-ptitle">
        {it.title}
        {it.note && <span className="rm-pnote">{it.note}</span>}
        {it.premium && <span className="rm-pnote">premium</span>}
      </span>
      <Difficulty d={it.difficulty} />
      <span className="rm-pend">{!it.open && <Icon name="external" size={13} />}</span>
    </>
  );
  return (
    <div className={`rm-prow ${solved ? 'is-solved' : ''}`} onPointerEnter={(e) => fromMouse(e) && setHot(it.key)} onPointerLeave={(e) => fromMouse(e) && setHot(null)}>
      <button
        className={`rm-box ${solved ? 'is-on' : ''}`}
        role="checkbox"
        aria-checked={solved}
        aria-label={`${it.title}: ${solved ? 'solved' : 'not solved'}`}
        title={solved ? 'Solved (click to untick)' : 'Mark as solved'}
        onClick={() => setSolved(it.id, !solved)}
      >
        {solved && <Icon name="check" size={12} />}
      </button>
      {it.open ? (
        <a className="rm-pmain" href={`#/problem/${it.open.id}`} title="Open in the visualizer" onClick={(e) => (e.preventDefault(), go({ page: 'problem', id: it.open!.id! }))}>
          {body}
        </a>
      ) : (
        <a className="rm-pmain" href={`https://leetcode.com/problems/${it.slug}/`} target="_blank" rel="noreferrer" title="Not visualized here yet: opens on LeetCode">
          {body}
        </a>
      )}
    </div>
  );
}

function CategoryDrawer({ name, open, current, marks, setHot, go, onClose }: { name: string; open: boolean; current: string | null; marks: Marks; setHot: (key: string | null) => void; go: (r: Route) => void; onClose: () => void }) {
  const r = regionByName.get(name)!;
  const s = statsFor(r.items, marks);
  const state = stateOf(r, marks, current);
  const ls = r.items.filter((it) => it.kind === 'lesson');
  const ps = r.items.filter((it) => it.kind === 'problem');
  return (
    <aside className={`rm-drawer ${open ? 'is-open' : ''}`} aria-label={r.c.name} aria-hidden={!open} inert={!open}>
      <div className="rm-dhead">
        <div className="rm-dtitles">
          <span className={`rm-kicker is-${state}`}>
            <i />
            {STATE_TEXT[state]}
          </span>
          <h2>{r.c.name}</h2>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Close" title="Close (Esc)">
          <Icon name="x" />
        </button>
      </div>
      <p className="rm-blurb">{r.c.blurb}</p>

      {ls.length > 0 && (
        <section className="rm-section">
          <h3>Lessons</h3>
          {ls.map((l) => (
            <a
              key={l.key}
              className="rm-lrow"
              href={`#/learn/${l.lesson.key}`}
              onClick={(e) => (e.preventDefault(), go({ page: 'lesson', key: l.lesson.key }))}
              onPointerEnter={(e) => fromMouse(e) && setHot(l.key)} onPointerLeave={(e) => fromMouse(e) && setHot(null)}>
              <span className="rm-lnum">{String(l.num).padStart(2, '0')}</span>
              <span>{l.lesson.title}</span>
              {itemDone(l, marks) ? (
                <span className="rm-read" title="Read">
                  <Icon name="check" size={16} />
                </span>
              ) : (
                <span />
              )}
            </a>
          ))}
        </section>
      )}

      {ps.length > 0 && (
        <section className="rm-section">
          <h3>
            Problems · {s.solved} of {s.total} solved
          </h3>
          {ps.map((p) => (
            <ProblemRow key={p.key} it={p} marks={marks} setHot={setHot} go={go} />
          ))}
        </section>
      )}
    </aside>
  );
}

function Search({ go }: { go: (r: Route) => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const out: { key: string; label: string; sub: string; route: Route }[] = [];
    for (const l of lessons) if (l.title.toLowerCase().includes(s)) out.push({ key: l.key, label: l.title, sub: `Lesson · ${l.category}`, route: { page: 'lesson', key: l.key } });
    for (const c of CATEGORIES) {
      for (const cp of c.problems) {
        if (!(String(cp.id) === s || cp.title.toLowerCase().includes(s))) continue;
        const p = problemForId(cp.id);
        out.push({ key: `p${cp.id}`, label: `${cp.id}. ${cp.title}`, sub: p ? c.name : `${c.name} · not visualized yet`, route: p ? { page: 'problem', id: p.id! } : { page: 'home', category: c.name } });
      }
    }
    for (const p of problems) if (!out.some((o) => o.key === `p${p.id}`) && (String(p.id) === s || p.title.toLowerCase().includes(s))) out.push({ key: p.key, label: `${p.id}. ${p.title}`, sub: p.category, route: { page: 'problem', id: p.id! } });
    return out.slice(0, 8);
  }, [q]);
  const pick = (r: Route) => {
    setQ('');
    input.current?.blur();
    go(r);
  };
  return (
    <div className="search">
      <Icon name="search" size={16} />
      <input
        ref={input}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') setActive((a) => Math.min(results.length - 1, a + 1));
          else if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1));
          else if (e.key === 'Enter' && results[active]) pick(results[active].route);
          else if (e.key === 'Escape') {
            setQ('');
            input.current?.blur();
          } else return;
          e.preventDefault();
        }}
        placeholder="Search problems"
        aria-label="Search problems and lessons"
        spellCheck={false}
      />
      <kbd>⌘K</kbd>
      {results.length > 0 && (
        <div className="search-results" role="listbox">
          {results.map((r, i) => (
            <button key={r.key} role="option" aria-selected={i === active} className={i === active ? 'is-active' : ''} onMouseEnter={() => setActive(i)} onClick={() => pick(r.route)}>
              <span>{r.label}</span>
              <span className="muted">{r.sub}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Home({ go, category }: { go: (r: Route) => void; category?: string }) {
  const progress = useAllProgress();
  const solved = useSolvedMarks();
  const marks = useMemo(() => ({ progress, solved }), [progress, solved]);
  const { last, current } = useMemo(() => whereYouAre(marks), [marks]);
  const selected = category && regionByName.has(category) ? category : null;
  const [shown, setShown] = useState(selected ?? current ?? CATEGORIES[0].name); // keep the drawer's content while it slides out
  const [hot, setHot] = useState<string | null>(null);
  useEffect(() => {
    if (selected) setShown(selected);
  }, [selected]);
  const close = () => selected && go({ page: 'home' });
  const openItem = (it: Item) => {
    if (it.kind === 'lesson') go({ page: 'lesson', key: it.lesson.key });
    else if (it.open) go({ page: 'problem', id: it.open.id! });
    else window.open(`https://leetcode.com/problems/${it.slug}/`, '_blank', 'noopener');
  };

  return (
    <div className="home">
      <TopBar go={go} end={<Search go={go} />}>
        <MainNav go={go} current="home" />
      </TopBar>
      <main className={`rm-main ${selected ? 'has-drawer' : ''}`}>
        <TileMap
          selected={selected}
          current={current}
          marks={marks}
          hot={hot}
          setHot={setHot}
          onSelect={(c) => go({ page: 'home', category: c })}
          onClose={close}
          onOpen={openItem}
          footer={
            last && (
              <button
                className={`rm-continue ${selected ? 'is-off' : ''}`}
                tabIndex={selected ? -1 : undefined}
                aria-hidden={!!selected}
                onClick={() => go(last.kind === 'algorithm' ? { page: 'lesson', key: last.key } : { page: 'problem', id: last.id! })}
              >
                <span className="rm-continue-kicker">Continue</span>
                <span className="rm-continue-title">{last.id !== undefined ? `${last.id}. ${last.title}` : last.title}</span>
                <Icon name="arrow" size={16} />
              </button>
            )
          }
        />
        <CategoryDrawer name={shown} open={!!selected} current={current} marks={marks} setHot={setHot} go={go} onClose={close} />
      </main>
    </div>
  );
}
