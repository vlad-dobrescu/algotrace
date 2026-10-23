// Which nodes are being worked on at a step, shared by every node-based view (binary trees,
// linked lists, tries, object graphs): current = subjects of the running call, active = subjects
// of calls waiting on the stack, done = subjects of calls that returned (with their return value).

import type { Analysis, Subject } from '../analysis.ts';
import { formatValue, type Heap } from '../values.ts';
import type { Value } from '../trace.ts';
import { nullKey } from '../layout/binary-tree.ts';

export type NodeState = 'idle' | 'current' | 'active' | 'done';

export interface NodeStates {
  current: Subject[];
  active: Subject[];
  done: Map<number, { text?: string; fresh: boolean }>;
  nullBadges: Map<string, string>;
  stateOf: (s: Subject) => 'current' | 'active' | null;
  nodeState: (id: number) => NodeState;
}

export const short = (v: Value | undefined, heap: Heap) => formatValue(v, heap, { nodeAsVal: true, maxItems: 6 });

const sameSubject = (a: Subject, b: Subject) =>
  a.kind === 'node' ? b.kind === 'node' && a.id === b.id : b.kind === 'null' && a.parent === b.parent && a.side === b.side;

export function nodeStates(an: Analysis, index: number): NodeStates {
  const step = an.steps[index];
  const frames = step.frames;
  const top = frames[frames.length - 1];
  const current = top.id === 0 ? [] : an.subjectsOf(step, top);
  const active: Subject[] = [];
  for (const f of frames.slice(1, -1)) active.push(...an.subjectsOf(step, f));

  const badgesOn = an.view.badges !== false;
  const done = new Map<number, { text?: string; fresh: boolean }>();
  const nullBadges = new Map<string, string>();
  const isFresh = (s: number) => s === index || (s === index - 1 && step.event === 'resume');
  for (const r of an.returns) {
    if (r.step > index) break;
    const showBadge = badgesOn && !an.procedures.has(r.func);
    const text = short(r.value, an.steps[r.step].heap);
    for (const s of r.subjects) {
      if (s.kind === 'node') done.set(s.id, { text: showBadge ? text : undefined, fresh: isFresh(r.step) });
      else if (showBadge && isFresh(r.step)) nullBadges.set(nullKey(s.parent, s.side), text);
    }
  }
  for (const m of an.marks) {
    if (m.step > index) break;
    done.set(m.node, { text: m.badge, fresh: m.step === index });
  }
  const stateOf = (s: Subject): 'current' | 'active' | null => {
    if (current.some((c) => sameSubject(c, s))) return 'current';
    if (active.some((c) => sameSubject(c, s))) return 'active';
    return null;
  };
  const nodeState = (id: number): NodeState => stateOf({ kind: 'node', id }) ?? (done.has(id) ? 'done' : 'idle');
  return { current, active, done, nullBadges, stateOf, nodeState };
}

/**
 * Variables that point at node objects: the running call's (or main's, before and after the run),
 * plus `self.x` attributes inside methods (LRU's `self.left`).
 */
export function pointerLabels(an: Analysis, index: number, isNode: (id: number) => boolean, skip?: Map<number, string[]>): Map<number, string[]> {
  const step = an.steps[index];
  const top = step.frames[step.frames.length - 1];
  const out = new Map<number, string[]>();
  const add = (id: number, name: string) => {
    if (skip?.get(id)?.includes(name)) return;
    const l = out.get(id) ?? [];
    if (!l.includes(name)) l.push(name);
    out.set(id, l);
  };
  const stale = an.loops[index]?.stale;
  for (const [name, v, kind] of top.vars) {
    if (kind === 'free' || an.hidden.has(name) || stale?.has(`${top.id}:${name}`)) continue;
    if (typeof v === 'object' && v !== null && 'ref' in v && isNode(v.ref)) add(v.ref, name);
    if (name === 'self') {
      const obj = typeof v === 'object' && v !== null && 'ref' in v ? step.heap[String(v.ref)] : undefined;
      if (obj?.kind === 'obj') {
        for (const [f, x] of obj.fields) if (typeof x === 'object' && x !== null && 'ref' in x && isNode(x.ref)) add(x.ref, `self.${f}`);
      }
    }
  }
  return out;
}
