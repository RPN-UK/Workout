import { describe, expect, it } from 'vitest';
import { exercises } from './exercises';
import type { Area, Pattern } from './types';

const AREA_COUNTS: Record<Area, number> = {
  chest: 16,
  back: 18,
  shoulders: 17,
  arms: 21,
  lower: 21,
  core: 17,
  full_body: 18,
};

const PATTERNS: Pattern[] = [
  'push', 'pull', 'squat', 'hinge', 'lunge', 'carry', 'core', 'conditioning',
];

const names = (list: typeof exercises) => list.map((e) => e.name).sort();

describe('exercise library', () => {
  it('has 128 moves with unique ids and names', () => {
    expect(exercises).toHaveLength(128);
    expect(new Set(exercises.map((e) => e.id)).size).toBe(128);
    expect(new Set(exercises.map((e) => e.name)).size).toBe(128);
  });

  it('matches the PRD move count for each area', () => {
    for (const [area, count] of Object.entries(AREA_COUNTS)) {
      expect(exercises.filter((e) => e.area === area), area).toHaveLength(count);
    }
  });

  it('gives every move valid fields and 3 short cues', () => {
    for (const e of exercises) {
      expect(['H', 'M', 'L', 'BW'], e.name).toContain(e.tier);
      expect([1, 2, 3], e.name).toContain(e.level);
      expect(PATTERNS, e.name).toContain(e.pattern);
      expect(e.cues, e.name).toHaveLength(3);
      for (const cue of e.cues) {
        expect(cue.length, `${e.name}: ${cue}`).toBeGreaterThan(0);
        expect(cue.length, `${e.name}: ${cue}`).toBeLessThanOrEqual(40);
      }
    }
  });

  it('marks squat jump and burpee-type moves as high impact', () => {
    expect(names(exercises.filter((e) => e.highImpact))).toEqual([
      'Devil press',
      'Dumbbell burpee',
      'Man maker',
      'Squat jump with light dumbbells',
    ]);
  });

  it('marks one-side-at-a-time moves as unilateral', () => {
    expect(exercises.filter((e) => e.unilateral)).toHaveLength(22);
  });
});
