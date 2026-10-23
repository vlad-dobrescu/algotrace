// What this browser remembers (localStorage): per problem or lesson the personal notes, how many
// hints were opened, the complexity quiz answers and when it was last opened; and which LeetCode
// problems are marked solved.
import { useCallback, useSyncExternalStore } from 'react';
import { problemForId } from '../problems.ts';

export interface Progress {
  notes?: string;
  hintsShown?: number;
  quiz?: { time?: string; space?: string };
  visited?: number; // ms timestamp
}

type Patch = Partial<Progress> | ((p: Progress) => Partial<Progress>);

const KEY = 'lcviz.progress.v1';
const SOLVED_KEY = 'lcviz.solved.v1';
const EMPTY: Progress = {};

function read<T>(key: string): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') as T;
  } catch {
    return {} as T;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: it lasts for this tab only */
  }
}

let progress: Record<string, Progress> | null = null;
let solved: Record<number, boolean> | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

const loadProgress = () => (progress ??= read<Record<string, Progress>>(KEY));
const loadSolved = () => (solved ??= read<Record<number, boolean>>(SOLVED_KEY));

export function updateProgress(key: string, patch: Patch) {
  const all = loadProgress();
  const cur = all[key] ?? EMPTY;
  progress = { ...all, [key]: { ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) } };
  write(KEY, progress);
  notify();
}

export function useAllProgress(): Record<string, Progress> {
  return useSyncExternalStore(subscribe, loadProgress, loadProgress);
}

export function useProgress(key: string): [Progress, (patch: Patch) => void] {
  const all = useAllProgress();
  const set = useCallback((patch: Patch) => updateProgress(key, patch), [key]);
  return [all[key] ?? EMPTY, set];
}

/** Solved = your tick, or, until you untick it, having a solution in problems/ (236's also counts for 235). */
export const isSolved = (marks: Record<number, boolean>, id: number) => marks[id] ?? !!problemForId(id);

export function setSolved(id: number, value: boolean) {
  solved = { ...loadSolved(), [id]: value };
  write(SOLVED_KEY, solved);
  notify();
}

export function useSolvedMarks(): Record<number, boolean> {
  return useSyncExternalStore(subscribe, loadSolved, loadSolved);
}

export function useSolved(id: number | undefined): [boolean, (v: boolean) => void] {
  const marks = useSolvedMarks();
  const set = useCallback((v: boolean) => id !== undefined && setSolved(id, v), [id]);
  return [id !== undefined && isSolved(marks, id), set];
}
