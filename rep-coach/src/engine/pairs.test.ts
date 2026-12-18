import { describe, expect, it } from 'vitest';
import { exercises } from '../data/exercises';
import { defaultTiming } from './format';
import { generate } from './generate';
import type { Tile } from './types';

/** Share of 15 minute superset pairs that repeat a push or pull pattern, over many seeds. */
function clashShare(tile: Tile, level: 1 | 2 | 3) {
  let pairs = 0;
  let clashes = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const steps = generate([tile], 15, level, defaultTiming(15), seed).filter((s) => s.kind === 'work' && s.round === 1 && !s.finisher && s.side !== 2);
    for (let i = 0; i + 1 < steps.length; i += 2) {
      if (steps[i].block !== steps[i + 1].block) continue;
      const [a, b] = [steps[i], steps[i + 1]].map((s) => exercises.find((e) => e.id === s.exerciseId)!.pattern);
      pairs++;
      if (a === b && (a === 'push' || a === 'pull')) clashes++;
    }
  }
  return clashes / pairs;
}

describe('superset pairing', () => {
  it('rarely pairs two pushes or two pulls in the 15 minute format', () => {
    for (const tile of ['upper', 'full_body'] as Tile[]) {
      expect(clashShare(tile, 2)).toBeLessThan(0.25);
    }
  });
});
