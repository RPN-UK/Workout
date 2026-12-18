import { describe, expect, it } from 'vitest';
import type { Step } from '../engine/types';
import { DEFAULT_BODY_KG, kcalForSteps, roundKcal } from './calories';

const step = (kind: Step['kind'], seconds: number, finisher?: boolean): Step => ({ kind, seconds, block: 1, round: 1, indexInBlock: 0, finisher });

describe('calories', () => {
  it('is nothing for no steps', () => {
    expect(kcalForSteps([])).toBe(0);
  });
  it('counts work harder than rest, and finisher work harder than work', () => {
    expect(kcalForSteps([step('work', 600)])).toBeGreaterThan(kcalForSteps([step('rest', 600)]));
    expect(kcalForSteps([step('work', 600, true)])).toBeGreaterThan(kcalForSteps([step('work', 600)]));
  });
  it('scales with body weight and time, in a believable range', () => {
    const half = kcalForSteps([step('work', 900), step('rest', 900)], 80);
    expect(kcalForSteps([step('work', 900), step('rest', 900)], 40)).toBeCloseTo(half / 2);
    // 30 minutes of circuits for a 75 kg person is about 140-300 kcal.
    const t = kcalForSteps([step('work', 1000), step('rest', 800)], DEFAULT_BODY_KG);
    expect(t).toBeGreaterThan(140);
    expect(t).toBeLessThan(300);
  });
  it('rounds to the nearest 10', () => {
    expect(roundKcal(234)).toBe(230);
    expect(roundKcal(236)).toBe(240);
  });
});
