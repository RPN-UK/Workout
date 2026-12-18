import type { Workout } from '../store/useApp';
import type { Clock } from './timeline';

/** A workout in progress, kept so closing the app does not lose it. */
export interface Saved {
  version: 1;
  workout: Workout;
  startedAt: number;
  clock: Clock;
  done: number[];
  skipped: number[];
  reached: number;
  savedAt: number;
}

const KEY = 'rep-coach-active';
/** Older than this and it is more likely forgotten than paused. */
export const MAX_AGE = 3 * 60 * 60 * 1000;
const KINDS = new Set(['warmup', 'work', 'rest', 'switch', 'block_rest', 'water', 'cooldown']);

export function saveActive(saved: Omit<Saved, 'version'>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...saved, version: 1 }));
  } catch {
    // Storage full or blocked: the workout still runs.
  }
}

const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const nums = (x: unknown): x is number[] => Array.isArray(x) && x.every(num);

/** True only for a record this version wrote and can safely play. Anything else is thrown away. */
export function isValidSaved(x: unknown, now: number): x is Saved {
  const s = x as Partial<Saved> | null;
  if (!s || typeof s !== 'object' || s.version !== 1) return false;
  const w = s.workout as Partial<Workout> | undefined;
  if (!w || typeof w !== 'object' || !Array.isArray(w.steps) || w.steps.length === 0) return false;
  if (!w.steps.every((p) => p && KINDS.has(p.kind) && num(p.seconds) && p.seconds >= 0 && num(p.block))) return false;
  if (!Array.isArray(w.tiles) || w.tiles.length === 0 || !num(w.length) || !w.timing || !Array.isArray(w.swaps)) return false;
  const c = s.clock as Partial<Clock> | undefined;
  if (!c || !num(c.anchor) || (c.pausedAt !== undefined && !num(c.pausedAt))) return false;
  if (!nums(s.done) || !nums(s.skipped) || !num(s.reached) || s.reached < 0 || !num(s.startedAt) || !num(s.savedAt)) return false;
  // A time in the future means the phone clock was wrong when it was saved.
  return s.savedAt <= now + 60_000 && now - s.savedAt < MAX_AGE;
}

export function loadActive(now: number): Saved | undefined {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (saved === null) return undefined;
    if (isValidSaved(saved, now)) return saved;
    clearActive();
  } catch {
    clearActive();
  }
  return undefined;
}

export function clearActive() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
