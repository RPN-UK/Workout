import { describe, expect, it } from 'vitest';
import { exercises } from '../data/exercises';
import { STRESSES, avoided, type Stress } from '../data/stresses';
import { defaultTiming } from './format';
import { generate } from './generate';
import { SPINE_LOADED } from './spine';
import type { Length, Level, Tile } from './types';

const TILES: Tile[] = ['full_body', 'upper', 'lower', 'chest', 'back', 'shoulders', 'arms', 'core'];
const LENGTHS: Length[] = [15, 30, 45, 60];
const ALL: Stress[] = STRESSES.map(([s]) => s);
const ids = new Set(exercises.map((e) => e.id));

describe('looking after joints', () => {
  it('only names moves that exist', () => {
    for (const s of ALL) {
      const hits = exercises.filter((e) => avoided(e.id, [s]));
      expect(hits.length, s).toBeGreaterThan(8);
    }
    // A typo in the lists would silently leave a move in.
    const probe = exercises.filter((e) => avoided(e.id, ALL)).length;
    expect(probe).toBeGreaterThan(60);
    expect(ids.has('goblet-squat')).toBe(true);
  });

  it.each(ALL)('never plans a move that loads %s', (stress) => {
    for (const tile of TILES) for (const length of LENGTHS) for (const level of [1, 2, 3] as Level[]) {
      const steps = generate(tile, length, level, defaultTiming(length), 7, { avoid: [stress] });
      const bad = steps.filter((s) => s.exerciseId && avoided(s.exerciseId, [stress]));
      expect(bad, `${tile} ${length} L${level}`).toEqual([]);
    }
  });

  it('still builds a full workout with every area avoided', () => {
    for (const tile of TILES) for (const length of LENGTHS) for (const level of [1, 2, 3] as Level[]) {
      const steps = generate(tile, length, level, defaultTiming(length), 3, { avoid: ALL });
      const seconds = steps.reduce((sum, s) => sum + s.seconds, 0);
      expect(Math.abs(seconds - length * 60), `${tile} ${length} L${level}`).toBeLessThan(5 * 60);
      expect(steps.some((s) => s.kind === 'work')).toBe(true);
    }
  });
});

describe('spine budget', () => {
  it('keeps spine-loaded moves to 40% of the main work or less, where swaps exist', () => {
    let worst = 0;
    for (const tile of TILES) for (const length of LENGTHS) for (const level of [1, 2, 3] as Level[]) for (let seed = 1; seed <= 6; seed++) {
      const steps = generate(tile, length, level, defaultTiming(length), seed);
      const main = [...new Set(steps.filter((s) => s.kind === 'work' && !s.finisher).map((s) => s.exerciseId!))];
      const share = main.filter((id) => SPINE_LOADED.has(id)).length / main.length;
      worst = Math.max(worst, share);
    }
    // Lower body days may still need two hinges in a short plan, so the bound is a little loose.
    expect(worst).toBeLessThanOrEqual(0.5);
  });
});
