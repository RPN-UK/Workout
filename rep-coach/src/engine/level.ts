import type { Level, Timing } from './types';

export type Rating = 'easy' | 'right' | 'hard';

export interface Difficulty {
  level: Level;
  /** Seconds added to the default work time once the level limits are reached. */
  workAdjust: number;
}

/** PRD: too easy goes up a level, or adds 5s work at level 3. Too hard does the reverse. */
export function applyRating({ level, workAdjust }: Difficulty, rating: Rating): Difficulty {
  if (rating === 'easy') {
    if (workAdjust < 0) return { level, workAdjust: workAdjust + 5 };
    return level < 3 ? { level: (level + 1) as Level, workAdjust } : { level, workAdjust: workAdjust + 5 };
  }
  if (rating === 'hard') {
    if (workAdjust > 0) return { level, workAdjust: workAdjust - 5 };
    return level > 1 ? { level: (level - 1) as Level, workAdjust } : { level, workAdjust: workAdjust - 5 };
  }
  return { level, workAdjust };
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
