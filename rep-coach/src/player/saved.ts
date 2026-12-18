import type { Workout } from '../store/useApp';
import type { Clock } from './timeline';

/** A workout in progress, kept so closing the app does not lose it. */
export interface Saved {
  workout: Workout;
  startedAt: number;
  clock: Clock;
  done: number[];
  skipped: number[];
  reached: number;
  savedAt: number;
}

const KEY = 'rep-coach-active';
const MAX_AGE = 12 * 60 * 60 * 1000;

export function saveActive(saved: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Storage full or blocked: the workout still runs.
  }
}

export function loadActive(now: number): Saved | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null;
    return saved?.workout?.steps && now - saved.savedAt < MAX_AGE ? saved : undefined;
  } catch {
    return undefined;
  }
}

export function clearActive() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
