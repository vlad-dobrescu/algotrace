import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Analysis } from '../core/analysis.ts';

export const SPEEDS = [0.5, 1, 1.5, 2, 3, 5, 8]; // steps per second

/** Seconds one step's animation takes: most of the gap between steps while playing, short and crisp when stepping by hand. */
export const stepDuration = (playing: boolean, speed: number) => (playing ? Math.max(0.1, Math.min(0.6, 0.88 / speed)) : 0.34);

const depthOf = (an: Analysis, i: number) => an.steps[i].frames.length - 1;

/** Steps that only run a call on an empty child (call / base-case lines / return). */
function isNullCallStep(an: Analysis, i: number): boolean {
  const step = an.steps[i];
  if (step.event !== 'call' && step.event !== 'line' && step.event !== 'return') return false;
  const top = step.frames[step.frames.length - 1];
  const subjects = an.subjectsOf(step, top);
  return subjects.length > 0 && subjects.every((s) => s.kind === 'null');
}

export interface Player {
  index: number;
  count: number;
  playing: boolean;
  speed: number;
  position: number; // index within the visible steps
  visibleCount: number;
  setSpeed: (s: number) => void;
  toggle: () => void;
  pause: () => void;
  first: () => void;
  last: () => void;
  next: () => void;
  prev: () => void;
  over: () => void;
  out: () => void;
  seek: (visiblePosition: number) => void;
  /** Run until the next breakpoint line (or the end). */
  toBreakpoint: () => void;
  canPrev: boolean;
  canNext: boolean;
}

export function usePlayer(an: Analysis | null, skipNullCalls: boolean, initialSpeed: number, breakLines: Set<number> = new Set()): Player {
  const count = an?.steps.length ?? 0;
  const visible = useMemo(() => {
    if (!an) return [];
    const all = an.steps.map((_, i) => i);
    return skipNullCalls ? all.filter((i) => !isNullCallStep(an, i)) : all;
  }, [an, skipNullCalls]);

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(initialSpeed);

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [an]);

  // Position of the current step among the visible ones (last visible step at or before it).
  const position = useMemo(() => {
    let lo = 0;
    for (let i = 0; i < visible.length; i++) if (visible[i] <= index) lo = i;
    return lo;
  }, [visible, index]);

  const nextVisible = useCallback(
    (pred: (i: number) => boolean = () => true) => visible.find((i) => i > index && pred(i)),
    [visible, index],
  );

  // Functional updates, so several key presses before a re-render each move one step.
  const next = useCallback(() => {
    setIndex((cur) => visible.find((i) => i > cur) ?? cur);
  }, [visible]);

  const prev = useCallback(() => {
    setPlaying(false);
    setIndex((cur) => [...visible].reverse().find((i) => i < cur) ?? cur);
  }, [visible]);

  const over = useCallback(() => {
    if (!an) return;
    setPlaying(false);
    const d = depthOf(an, index);
    const n = nextVisible((i) => depthOf(an, i) <= d);
    setIndex(n ?? visible[visible.length - 1] ?? 0);
  }, [an, index, nextVisible, visible]);

  const out = useCallback(() => {
    if (!an) return;
    setPlaying(false);
    const d = depthOf(an, index);
    const n = nextVisible((i) => depthOf(an, i) < d);
    setIndex(n ?? visible[visible.length - 1] ?? 0);
  }, [an, index, nextVisible, visible]);

  const atEnd = visible.length === 0 || index >= visible[visible.length - 1];

  const toggle = useCallback(() => {
    if (playing) return setPlaying(false);
    if (atEnd) setIndex(visible[0] ?? 0);
    setPlaying(true);
  }, [playing, atEnd, visible]);

  const isBreak = useCallback(
    (i: number) => !!an && an.steps[i].event === 'line' && an.steps[i].line !== null && breakLines.has(an.steps[i].line!),
    [an, breakLines],
  );

  // One timer per step: `index` is a dependency, so each step schedules the next one.
  useEffect(() => {
    if (!playing) return;
    if (atEnd) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => {
      const n = visible.find((i) => i > index);
      if (n === undefined) return setPlaying(false);
      setIndex(n);
      if (isBreak(n)) setPlaying(false); // stop on a breakpoint
    }, 1000 / speed);
    return () => window.clearTimeout(t);
  }, [playing, atEnd, speed, index, visible, isBreak]);

  const toBreakpoint = useCallback(() => {
    setPlaying(false);
    setIndex((cur) => visible.find((i) => i > cur && isBreak(i)) ?? visible[visible.length - 1] ?? cur);
  }, [visible, isBreak]);

  return {
    index,
    count,
    playing,
    speed,
    position,
    visibleCount: visible.length,
    setSpeed,
    toggle,
    pause: () => setPlaying(false),
    first: () => {
      setPlaying(false);
      setIndex(visible[0] ?? 0);
    },
    last: () => {
      setPlaying(false);
      setIndex(visible[visible.length - 1] ?? 0);
    },
    next: () => {
      setPlaying(false);
      next();
    },
    prev,
    over,
    out,
    seek: (p: number) => {
      setPlaying(false);
      setIndex(visible[Math.max(0, Math.min(visible.length - 1, p))] ?? 0);
    },
    toBreakpoint,
    canPrev: visible.some((i) => i < index),
    canNext: !atEnd,
  };
}
