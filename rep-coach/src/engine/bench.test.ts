import { describe, expect, it } from 'vitest';
import { NEEDS_BENCH } from '../data/equipment';
import { exercises } from '../data/exercises';
import { defaultTiming } from './format';
import { generate } from './generate';
import { swapOptions } from './swap';
import type { Length, Level, Tile } from './types';

const TILES: Tile[] = ['full_body', 'upper', 'lower', 'chest', 'back', 'shoulders', 'arms', 'core'];

describe('no bench', () => {
  it('lists only real moves', () => {
    const ids = new Set(exercises.map((e) => e.id));
    expect([...NEEDS_BENCH].filter((id) => !ids.has(id))).toEqual([]);
  });

  it('builds every workout, on time, without bench moves', () => {
    for (const tile of TILES)
      for (const length of [15, 30, 45, 60] as Length[])
        for (const level of [1, 2, 3] as Level[])
          for (const lowImpact of [false, true])
            for (let seed = 1; seed <= 5; seed++) {
              const steps = generate(tile, length, level, defaultTiming(length), seed, { lowImpact, bench: false });
              const total = steps.reduce((s, x) => s + x.seconds, 0);
              expect(Math.abs(total - length * 60)).toBeLessThanOrEqual(60);
              expect(steps.filter((s) => s.exerciseId && NEEDS_BENCH.has(s.exerciseId))).toEqual([]);
            }
  }, 60000);

  it('does not offer a bench move as a swap', () => {
    const steps = generate('chest', 30, 2, defaultTiming(30), 1, { bench: false });
    for (const id of new Set(steps.flatMap((s) => s.exerciseId ?? []))) {
      expect(swapOptions(steps, id, 2, { bench: false }).filter((e) => NEEDS_BENCH.has(e.id))).toEqual([]);
    }
  });
});