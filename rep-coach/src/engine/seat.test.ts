import { describe, expect, it } from 'vitest';
import { CHAIR_OK, NEEDS_BENCH, needsMore, seatFor } from '../data/equipment';
import { exercises } from '../data/exercises';
import { defaultTiming } from './format';
import { generate } from './generate';
import type { Tile } from './types';

describe('seat options', () => {
  it('maps the old switch and the new choice', () => {
    expect(seatFor({})).toBe('bench');
    expect(seatFor({ bench: false })).toBe('none');
    expect(seatFor({ bench: false, seat: 'chair' })).toBe('chair');
  });
  it('lists only real moves, and chair moves are all bench moves', () => {
    const ids = new Set(exercises.map((e) => e.id));
    for (const id of CHAIR_OK) {
      expect(ids.has(id)).toBe(true);
      expect(NEEDS_BENCH.has(id)).toBe(true);
    }
  });
  it('with a chair, leaves out bench-only moves but can keep chair moves', () => {
    expect(needsMore('flat-dumbbell-bench-press', 'chair')).toBe(true);
    expect(needsMore('chair-dip', 'chair')).toBe(false);
    expect(needsMore('chair-dip', 'none')).toBe(true);
    let chairMoves = 0;
    for (const tile of ['chest', 'arms', 'lower', 'shoulders', 'full_body'] as Tile[]) {
      for (let seed = 1; seed <= 6; seed++) {
        const steps = generate([tile], 30, 2, defaultTiming(30), seed, { seat: 'chair' });
        const ids = steps.flatMap((s) => (s.exerciseId ? [s.exerciseId] : []));
        expect(ids.filter((id) => needsMore(id, 'chair'))).toEqual([]);
        chairMoves += ids.filter((id) => CHAIR_OK.has(id)).length;
      }
    }
    expect(chairMoves).toBeGreaterThan(0);
  });
});
