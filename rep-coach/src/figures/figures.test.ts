import { describe, expect, it } from 'vitest';
import { exercises } from '../data/exercises';
import { FLOOR, SIZE, centreOffset, place, poseAt } from './kinematics';
import { OVERRIDES, motionFor } from './motionFor';
import { MOTIONS } from './motions';
import { targets } from './muscles';

describe('figures', () => {
  it('only overrides moves that exist', () => {
    const ids = new Set(exercises.map((e) => e.id));
    expect(Object.keys(OVERRIDES).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('gives every move an animation and at least one highlighted muscle', () => {
    for (const move of exercises) {
      expect(motionFor(move).frames.length, move.name).toBeGreaterThanOrEqual(2);
      expect(targets(move).size, move.name).toBeGreaterThan(0);
    }
  });

  it('keeps every pose inside the drawing and on or above the floor', () => {
    for (const [name, motion] of Object.entries(MOTIONS)) {
      const offset = centreOffset(motion);
      for (let t = 0; t < 8; t += 0.1) {
        for (const [joint, [x, y]] of Object.entries(place(poseAt(motion, t), motion, offset))) {
          expect(x, `${name} ${joint} x`).toBeGreaterThanOrEqual(0);
          expect(x, `${name} ${joint} x`).toBeLessThanOrEqual(SIZE);
          expect(y, `${name} ${joint} y`).toBeGreaterThanOrEqual(0);
          expect(y, `${name} ${joint} y`).toBeLessThanOrEqual(FLOOR + 0.01);
        }
      }
    }
  });
});
