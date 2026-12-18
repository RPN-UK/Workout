import { describe, expect, it } from 'vitest';
import { exercises } from '../data/exercises';
import { defaultTiming } from './format';
import { generate } from './generate';
import { BALLISTIC, LOADED_HINGES } from './safety';
import type { Length, Level, Step, Tile } from './types';

const TILES: Tile[] = ['chest', 'back', 'shoulders', 'arms', 'lower', 'core', 'upper', 'full_body'];
const LENGTHS: Length[] = [15, 30, 45, 60];

const byId = new Map(exercises.map((e) => [e.id, e]));
const movesIn = (steps: Step[]) => [...new Set(steps.flatMap((s) => (s.exerciseId ? [s.exerciseId] : [])))].map((id) => byId.get(id)!);
const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
const run = (tile: Tile, length: Length, level: Level, seed: number) => generate(tile, length, level, defaultTiming(length), seed);

describe('training rules', () => {
  it('never gives a beginner a jumping move they are not ready for', () => {
    for (const seed of seeds) {
      expect(movesIn(run('full_body', 60, 1, seed)).filter((e) => e.highImpact && e.level > 1)).toEqual([]);
    }
  });

  it('includes a squat or lunge and a hinge on leg days', () => {
    for (const tile of ['lower', 'full_body'] as const) {
      for (const seed of seeds) {
        const moves = movesIn(run(tile, 15, 2, seed)).filter((e) => e.area === 'lower');
        expect(moves.some((e) => e.pattern === 'hinge')).toBe(true);
        expect(moves.some((e) => (e.pattern === 'squat' && e.id !== 'calf-raise') || e.pattern === 'lunge')).toBe(true);
      }
    }
  });

  it('works both biceps and triceps on arm days', () => {
    for (const seed of seeds) {
      const focus = movesIn(run('arms', 15, 2, seed)).map((e) => e.focus.toLowerCase());
      expect(focus.some((f) => f.includes('biceps'))).toBe(true);
      expect(focus.some((f) => f.includes('triceps'))).toBe(true);
    }
  });
});
describe('beginner safety', () => {
  const ballistic = (steps: ReturnType<typeof generate>) =>
    steps.filter((s) => s.exerciseId && BALLISTIC.has(s.exerciseId)).map((s) => s.exerciseId);

  it('never gives a level 1 workout a swing, clean, snatch or high pull', () => {
    for (const tile of TILES)
      for (const length of LENGTHS)
        for (const seed of [1, 2, 3, 4, 5, 6, 7, 8])
          expect(ballistic(generate(tile, length, 1, defaultTiming(length), seed)), `${tile} ${length} ${seed}`).toEqual([]);
  });

  it('keeps ballistic moves out of the finisher after two loaded hinges', () => {
    for (const level of [2, 3] as const)
      for (const length of [45, 60] as const)
        for (let seed = 1; seed <= 40; seed++) {
          const steps = generate('lower', length, level, defaultTiming(length), seed);
          const hinges = new Set(steps.filter((s) => s.exerciseId && LOADED_HINGES.has(s.exerciseId)).map((s) => s.exerciseId));
          const fin = steps.filter((s) => s.finisher && s.exerciseId && BALLISTIC.has(s.exerciseId));
          if (hinges.size >= 2) expect(fin, `L${level} ${length} ${seed}`).toEqual([]);
        }
  });

  it('keeps the slow Turkish get-up out of every finisher', () => {
    for (let seed = 1; seed <= 40; seed++)
      expect(generate('full_body', 60, 3, defaultTiming(60), seed).some((s) => s.finisher && s.exerciseId === 'half-turkish-get-up')).toBe(false);
  });
});
