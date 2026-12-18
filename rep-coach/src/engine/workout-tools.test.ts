import { describe, expect, it } from 'vitest';
import { exercises } from '../data/exercises';
import { streak } from '../db/streak';
import { repAt, targetReps } from '../data/reps';
import { stepKg, suggestedKg, weightLabel } from '../db/weight';
import { defaultTiming } from './format';
import { generate } from './generate';
import { applyRating, ratingHint } from './level';
import { summary, toBlocks, totalSeconds } from './summary';
import { swapMove, swapOptions } from './swap';
import type { Length, Tile } from './types';

const byId = new Map(exercises.map((e) => [e.id, e]));
const chest45 = () => generate('chest', 45, 2, defaultTiming(45), 1);

describe('summary', () => {
  it('describes the format', () => {
    expect(summary(chest45(), 45)).toMatch(/^4 giant sets x 2(-3)? rounds \+ finisher · \d+ moves$/);
  });
});

describe('swap', () => {
  it('offers only moves that keep the rules, and leaves the timing alone', () => {
    const steps = chest45();
    const used = toBlocks(steps).flatMap((b) => b.moves);
    for (const id of used) {
      for (const option of swapOptions(steps, id, 2)) {
        expect(used).not.toContain(option.id);
        expect(option.area).toBe(byId.get(id)!.area);
        expect(option.unilateral).toBe(byId.get(id)!.unilateral);
        const after = swapMove(steps, id, option.id);
        expect(totalSeconds(after)).toBe(totalSeconds(steps));
        expect(after.some((s) => s.exerciseId === id)).toBe(false);
      }
    }
  });
});

describe('ratings', () => {
  it('moves the level, then the work time at the limits, and undoes it first', () => {
    // One "too easy" changes nothing but the count; two in a row go up a level.
    expect(applyRating({ level: 2, workAdjust: 0 }, 'easy')).toEqual({ level: 2, workAdjust: 0, easyRun: 1 });
    expect(applyRating({ level: 2, workAdjust: 0, easyRun: 1 }, 'easy')).toEqual({ level: 3, workAdjust: 0, easyRun: 0 });
    expect(applyRating({ level: 2, workAdjust: 0, easyRun: 1 }, 'right')).toEqual({ level: 2, workAdjust: 0, easyRun: 0 });
    expect(applyRating({ level: 3, workAdjust: 0 }, 'easy')).toEqual({ level: 3, workAdjust: 5, easyRun: 0 });
    expect(applyRating({ level: 3, workAdjust: 5 }, 'hard')).toEqual({ level: 3, workAdjust: 0, easyRun: 0 });
    expect(applyRating({ level: 2, workAdjust: 0 }, 'hard')).toEqual({ level: 1, workAdjust: 0, easyRun: 0 });
    expect(applyRating({ level: 1, workAdjust: 0 }, 'hard')).toEqual({ level: 1, workAdjust: -5, easyRun: 0 });
    expect(applyRating({ level: 1, workAdjust: -5 }, 'easy')).toEqual({ level: 1, workAdjust: 0, easyRun: 0 });
    expect(applyRating({ level: 2, workAdjust: 0 }, 'right')).toEqual({ level: 2, workAdjust: 0, easyRun: 0 });
  });

  it('never lets repeated ratings run away', () => {
    let d: { level: 1 | 2 | 3; workAdjust: number; easyRun?: number } = { level: 3, workAdjust: 0 };
    for (let i = 0; i < 40; i++) d = applyRating(d, 'easy');
    expect(d.workAdjust).toBe(10);
    for (let i = 0; i < 40; i++) d = applyRating(d, 'hard');
    expect(d).toMatchObject({ level: 1, workAdjust: -15 });
  });

  it('describes what a rating will change', () => {
    expect(ratingHint({ level: 2, workAdjust: 0 }, 'easy')).toBe('Once more to level up');
    expect(ratingHint({ level: 2, workAdjust: 0, easyRun: 1 }, 'easy')).toBe('Level 3 next');
    expect(ratingHint({ level: 2, workAdjust: 0 }, 'hard')).toBe('Level 1 next');
    expect(ratingHint({ level: 3, workAdjust: 10 }, 'easy')).toBe('At the limit');
  });
});

describe('streak', () => {
  const at = (day: number) => new Date(2026, 11, day, 18).getTime();
  it('counts days in a row up to today or yesterday', () => {
    expect(streak([], at(17))).toBe(0);
    expect(streak([at(15), at(16), at(17), at(17)], at(17))).toBe(3);
    expect(streak([at(15), at(16)], at(17))).toBe(2);
    expect(streak([at(14), at(15)], at(17))).toBe(0);
  });
});

describe('tier label', () => {
  it('suggests a weight by move and level, in your own sizes if entered', () => {
    const goblet = exercises.find((e) => e.id === 'goblet-squat')!;
    const pushUp = exercises.find((e) => e.id === 'push-up-on-dumbbells')!;
    expect(suggestedKg(goblet, { level: 2, units: 'kg' })).toBe(15);
    expect(suggestedKg(goblet, { level: 1, units: 'kg' })).toBe(12.5);
    expect(suggestedKg(goblet, { level: 2, units: 'kg', dumbbellsKg: [12, 8, 4] })).toBe(12);
    expect(suggestedKg(goblet, { level: 2, units: 'kg', weightsKg: { 'goblet-squat': 22.5 } })).toBe(22.5);
    expect(weightLabel(pushUp, { level: 2, units: 'kg' })).toBe('Bodyweight');
    expect(weightLabel(goblet, { level: 2, units: 'lb' })).toBe('35 lb');
    expect(stepKg(10, 1, 'kg')).toBe(12.5);
    expect(stepKg(10, -1, 'kg')).toBe(9);
    expect(stepKg(1, -1, 'kg')).toBe(1);
  });

  it('paces reps through the interval', () => {
    expect(targetReps({ id: 'bicep-curl' }, 45)).toBe(15);
    expect(targetReps({ id: 'farmer-s-march' }, 45)).toBeUndefined();
    expect(repAt({ id: 'bicep-curl' }, 45, 0)).toBe(1);
    expect(repAt({ id: 'bicep-curl' }, 45, 7)).toBe(3);
    expect(repAt({ id: 'bicep-curl' }, 45, 45)).toBe(15);
  });
});

describe('extreme timing edits', () => {
  it('still builds a workout at both ends of every stepper', () => {
    const tiles: Tile[] = ['full_body', 'upper', 'lower', 'chest', 'back', 'shoulders', 'arms', 'core'];
    for (const tile of tiles)
      for (const length of [15, 30, 45, 60] as Length[])
        for (const level of [1, 3] as const)
          for (const timing of [
            { work: 20, rest: 5, blockRest: 10, rounds: 1 as const },
            { work: 90, rest: 60, blockRest: 120, rounds: 3 as const },
          ]) {
            expect(toBlocks(generate(tile, length, level, timing, 1, { lowImpact: true })).length).toBeGreaterThan(0);
          }
  });
});
