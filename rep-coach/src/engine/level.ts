import type { Level, Timing } from './types';

export type Rating = 'easy' | 'right' | 'hard';

export interface Difficulty {
  level: Level;
  /** Seconds added to the default work time once the level limits are reached. */
  workAdjust: number;
  /** Too-easy ratings in a row. Two are needed to go up a level. */
  easyRun?: number;
}

/** Most extra work time, and most trimmed, that ratings can add. */
export const ADJUST = { min: -15, max: 10 } as const;
const STEP = 5;

const within = (n: number) => Math.min(ADJUST.max, Math.max(ADJUST.min, n));

/**
 * Too easy twice in a row goes up a level; at level 3 it adds 5s of work (up to 10s).
 * Too hard acts at once: down a level, or 5s less work at level 1. Approved change to the PRD.
 */
export function applyRating({ level, workAdjust, easyRun = 0 }: Difficulty, rating: Rating): Required<Difficulty> {
  if (rating === 'easy') {
    if (workAdjust < 0) return { level, workAdjust: workAdjust + STEP, easyRun: 0 };
    if (level === 3) return { level, workAdjust: within(workAdjust + STEP), easyRun: 0 };
    if (easyRun >= 1) return { level: (level + 1) as Level, workAdjust, easyRun: 0 };
    return { level, workAdjust, easyRun: 1 };
  }
  if (rating === 'hard') {
    if (workAdjust > 0) return { level, workAdjust: workAdjust - STEP, easyRun: 0 };
    if (level > 1) return { level: (level - 1) as Level, workAdjust, easyRun: 0 };
    return { level, workAdjust: within(workAdjust - STEP), easyRun: 0 };
  }
  return { level, workAdjust, easyRun: 0 };
}

/** What a rating will change, in plain words, shown on the rating buttons. */
export function ratingHint(d: Difficulty, rating: Rating): string {
  if (rating === 'right') return 'Keep it';
  const next = applyRating(d, rating);
  if (next.level !== d.level) return `Level ${next.level} next`;
  if (next.workAdjust !== d.workAdjust) return `${next.workAdjust > d.workAdjust ? '+' : '-'}${STEP}s work`;
  if (rating === 'easy' && next.easyRun === 1) return 'Once more to level up';
  return 'At the limit';
}

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export const LIMITS = {
  work: [20, 90],
  rest: [5, 60],
  blockRest: [10, 120],
  rounds: [1, 3],
} as const;

export const adjustWork = (timing: Timing, by: number): Timing => ({
  ...timing,
  work: clamp(timing.work + by, ...LIMITS.work),
});
