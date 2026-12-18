import type { Step } from '../engine/types';

/** Used until you enter your own weight. */
export const DEFAULT_BODY_KG = 75;

/**
 * Metabolic equivalents: how many times resting energy a kind of step uses. Rough figures for dumbbell
 * circuits (hard work about 5-6, finishers about 7, rests near 2). Real use varies a lot with the person.
 */
const MET: Partial<Record<Step['kind'], number>> = { work: 5.5, rest: 2, switch: 2.5, block_rest: 2, water: 1.5, cooldown: 2.5 };

/** Calories for a whole workout plan at the given body weight. */
export function kcalForSteps(steps: Step[], bodyKg = DEFAULT_BODY_KG): number {
  const met = (s: Step) => (s.kind === 'work' && s.finisher ? 7 : (MET[s.kind] ?? 3));
  return steps.reduce((sum, s) => sum + (met(s) * bodyKg * s.seconds) / 3600, 0);
}

/** Rounded to the nearest 10, since the estimate is only roughly right. */
export const roundKcal = (kcal: number) => Math.round(kcal / 10) * 10;
