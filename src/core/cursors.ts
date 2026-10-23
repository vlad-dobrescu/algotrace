// Where each running for loop is. Python doesn't expose an iterator's position, so count it: every
// time a frame comes back to the loop header from inside the body, the loop fetches the next item;
// arriving from anywhere else starts the loop over. The same pass knows which loop variables are
// left over from a loop that already finished (`u` after `for u, v in edges:`), so views can stop
// pointing with them.

import type { StaticInfo, Step } from './trace.ts';

export interface Cursor {
  over: string; // the container's name
  frame: number; // frame id running the loop
  vars: string[]; // loop targets, used as the label
  index: number; // item being fetched (on the header line) or processed (in the body)
}

export interface LoopState {
  cursors: Cursor[];
  /** `${frameId}:${name}` for loop variables whose loops in that frame are all finished. */
  stale: Set<string>;
}

const NONE: LoopState = { cursors: [], stale: new Set() };

export function loopStates(steps: Step[], each: StaticInfo['each']): LoopState[] {
  if (!each?.length) return steps.map(() => NONE);
  const byLine = new Map(each.map((l) => [l.line, l]));
  const last = new Map<number, number>(); // frame id -> line it ran last
  const count = new Map<string, number>(); // `${frame}:${loop line}` -> index
  const endValue = new Map<string, string>(); // stale var -> its value when its loop finished
  return steps.map((s) => {
    const top = s.frames[s.frames.length - 1];
    if (s.event === 'line' && top.line !== null) {
      const lp = byLine.get(top.line);
      if (lp) {
        const k = `${top.id}:${lp.line}`;
        const prev = last.get(top.id);
        const fromBody = prev !== undefined && prev > lp.line && prev <= lp.end && count.has(k);
        count.set(k, fromBody ? count.get(k)! + 1 : 0);
      }
      last.set(top.id, top.line);
    }
    const cursors: Cursor[] = [];
    const live = new Set<string>();
    const done = new Set<string>();
    for (const f of s.frames) {
      if (f.line === null) continue;
      for (const lp of each) {
        const c = count.get(`${f.id}:${lp.line}`);
        if (c === undefined) continue;
        const inside = f.line >= lp.line && f.line <= lp.end;
        for (const v of lp.vars) (inside ? live : done).add(`${f.id}:${v}`);
        if (inside && lp.over) cursors.push({ over: lp.over, frame: f.id, vars: lp.vars, index: c });
      }
    }
    for (const k of live) {
      done.delete(k);
      endValue.delete(k);
    }
    // Still holding what the loop left behind? Then it is a leftover; once reassigned, it isn't.
    for (const f of s.frames) {
      for (const [name, v] of f.vars) {
        const k = `${f.id}:${name}`;
        if (!done.has(k)) continue;
        const sig = JSON.stringify(v);
        if (!endValue.has(k)) endValue.set(k, sig);
        else if (endValue.get(k) !== sig) done.delete(k);
      }
    }
    return cursors.length || done.size ? { cursors, stale: done } : NONE;
  });
}
