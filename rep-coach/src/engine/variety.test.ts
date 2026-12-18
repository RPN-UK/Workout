import { describe, expect, it } from 'vitest';
import { defaultTiming } from './format';
import { generate } from './generate';
import type { Length, Tile } from './types';

const NEW_MOVES = [
  'diamond-press', 'wide-curl', 'single-arm-rear-delt-fly', 'alternating-chest-fly', 'seated-calf-raise', 'side-to-side-squat',
  'fire-hydrant', 'scissor-kicks', 'bicycle-crunch', 'suitcase-squat', 'forward-lean-lunge', 'rotational-row', 'ground-to-overhead', 'lateral-punch',
];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

const movesOf = (tile: Tile, length: Length, seed: number) =>
  new Set(
    generate(tile, length, 2, defaultTiming(length), seed, { seat: 'bench' })
      .map((s) => s.exerciseId)
      .filter((id): id is string => !!id),
  );

describe('randomisation', () => {
  it('gives a different set of moves for different seeds', () => {
    const sets = SEEDS.map((seed) => [...movesOf('full_body', 30, seed)].sort().join('|'));
    expect(new Set(sets).size).toBeGreaterThan(190);
  });

  it('is the same for the same seed', () => {
    expect([...movesOf('upper', 30, 7)]).toEqual([...movesOf('upper', 30, 7)]);
  });

  it('does not let one move dominate', () => {
    const counts = new Map<string, number>();
    for (const seed of SEEDS) for (const id of movesOf('full_body', 30, seed)) counts.set(id, (counts.get(id) ?? 0) + 1);
    expect(Math.max(...counts.values()) / SEEDS.length).toBeLessThan(0.45);
  });

  it('uses a wide share of the library over many workouts', () => {
    const seen = new Set<string>();
    for (const tile of ['full_body', 'upper', 'lower', 'chest', 'back', 'shoulders', 'arms', 'core'] as Tile[])
      for (const seed of SEEDS) for (const id of movesOf(tile, 45, seed)) seen.add(id);
    expect(seen.size).toBeGreaterThan(130);
  });

  it('brings in every new move', () => {
    const seen = new Set<string>();
    for (const tile of ['full_body', 'upper', 'lower', 'chest', 'back', 'shoulders', 'arms', 'core'] as Tile[])
      for (const length of [30, 45] as Length[])
        for (const seed of SEEDS) for (const id of movesOf(tile, length, seed)) seen.add(id);
    expect(NEW_MOVES.filter((id) => !seen.has(id))).toEqual([]);
  });
});
