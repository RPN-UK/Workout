import { describe, expect, it } from 'vitest';
import { exercises } from '../data/exercises';
import { defaultTiming } from './format';
import { generate } from './generate';
import type { Length, Level, Step, Tile } from './types';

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