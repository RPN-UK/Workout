import { describe, expect, it } from 'vitest';
import { exercises } from '../data/exercises';
import { FORMATS, defaultTiming } from './format';
import { generate } from './generate';
import { MIX } from './mix';
import type { Length, Level, Step, Tile } from './types';

const TILES: Tile[] = ['full_body', 'upper', 'lower', 'chest', 'back', 'shoulders', 'arms', 'core'];
const LENGTHS: Length[] = [15, 30, 45, 60];
const LEVELS: Level[] = [1, 2, 3];
const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1);

const byId = new Map(exercises.map((e) => [e.id, e]));
const run = (tile: Tile, length: Length, level: Level, seed: number, lowImpact = false) =>
  generate(tile, length, level, defaultTiming(length), seed, { lowImpact });

const total = (steps: Step[]) => steps.reduce((s, x) => s + x.seconds, 0);

/** Moves of each block, in order, as done in round 1. */
function blocks(steps: Step[], finisher = false) {
  const out = new Map<number, string[]>();
  for (const s of steps) {
    if (s.kind !== 'work' || s.round !== 1 || s.side === 2 || Boolean(s.finisher) !== finisher) continue;
    out.set(s.block, [...(out.get(s.block) ?? []), s.exerciseId!]);
  }
  return [...out.values()].map((ids) => ids.map((id) => byId.get(id)!));
}

/** Every combination, so one bad corner of the library cannot slip through. */
function everyWorkout(check: (steps: Step[], tile: Tile, length: Length, level: Level, label: string) => void) {
  for (const tile of TILES)
    for (const length of LENGTHS)
      for (const level of LEVELS)
        for (const seed of SEEDS)
          for (const low of [false, true])
            check(run(tile, length, level, seed, low), tile, length, level, `${tile} ${length} L${level} seed ${seed} low=${low}`);
}

describe('generate', () => {
  it('lands within 60s of the chosen length', () => {
    const late: string[] = [];
    everyWorkout((steps, _t, length, _l, label) => {
      const off = total(steps) - length * 60;
      if (Math.abs(off) > 60) late.push(`${label}: ${off}s`);
    });
    expect(late).toEqual([]);
  });

  it('never repeats a move', () => {
    everyWorkout((steps, _t, _len, _l, label) => {
      const moves = [...blocks(steps), ...blocks(steps, true)].flat();
      expect(new Set(moves.map((m) => m.id)).size, label).toBe(moves.length);
    });
  });

  it('respects level and low-impact mode', () => {
    everyWorkout((steps, _t, _len, level, label) => {
      for (const m of blocks(steps).flat()) expect(m.level, label).toBeLessThanOrEqual(level);
      for (const m of blocks(steps, true).flat()) expect(m.level, label).toBeLessThanOrEqual(Math.max(level, 2));
      if (label.endsWith('low=true')) {
        for (const m of [...blocks(steps), ...blocks(steps, true)].flat()) expect(m.highImpact, label).toBe(false);
      }
    });
  });

  it('ends every bundle and giant set with a core move', () => {
    everyWorkout((steps, _t, length, _l, label) => {
      if (FORMATS[length].superset) return;
      for (const block of blocks(steps)) expect(block[block.length - 1].area, label).toBe('core');
    });
  });

  it('keeps level 3 moves in the second half', () => {
    everyWorkout((steps, _t, _len, _l, label) => {
      const main = blocks(steps);
      for (const m of main.slice(0, Math.ceil(main.length / 2)).flat()) expect(m.level, label + " " + main.map((b) => b.map((x) => x.id + ":" + x.level).join(",")).join(" / ")).toBeLessThan(3);
    });
  });

  it('follows the format table at default timing', () => {
    for (const length of LENGTHS) {
      const f = FORMATS[length];
      const steps = run('full_body', length, 2, 7);
      const main = blocks(steps);
      expect(main).toHaveLength(f.blocks);
      expect(main.every((b) => b.length === f.movesPerBlock)).toBe(true);
      expect(blocks(steps, true).flat()).toHaveLength(f.finisherMoves);
      expect(steps.filter((s) => s.kind === 'water')).toHaveLength(f.waterBreaks);
      // There is no warm-up step; the player's count-in is the only lead-in.
      expect(steps.some((s) => s.kind === 'warmup')).toBe(false);
      expect(steps[steps.length - 1]).toMatchObject({ kind: 'cooldown', seconds: f.cooldown });
    }
  });

  // Level 2 and up has enough moves for every mix except the two long Core sessions.
  it('keeps the non-core mix within 10% (or one move on short sessions)', () => {
    for (const tile of TILES)
      for (const length of LENGTHS)
        for (const level of [2, 3] as Level[])
          for (const seed of SEEDS) {
            if (tile === 'core' && length >= 45) continue;
            const others = blocks(run(tile, length, level, seed)).flat().filter((m) => m.area !== 'core');
            const groups = MIX[tile].others;
            const sum = groups.reduce((s, g) => s + g.share, 0);
            for (const g of groups) {
              const got = others.filter(g.matches).length;
              const want = (g.share / sum) * others.length;
              expect(Math.abs(got - want), `${tile} ${length} L${level} ${g.key}`).toBeLessThanOrEqual(
                Math.max(1, 0.1 * others.length),
              );
            }
          }
  });

  it('splits one-sided moves into two sides with a 4s gap, 50s in all', () => {
    const sides = run('back', 45, 2, 3).concat(run('lower', 45, 2, 3)).filter((s) => s.side);
    expect(sides.length).toBeGreaterThan(0);
    const work = sides.filter((s) => s.kind === 'work');
    const gaps = sides.filter((s) => s.kind === 'switch');
    expect(work.every((s) => s.seconds === 23)).toBe(true);
    expect(gaps.length * 2).toBe(work.length);
    expect(gaps.every((s) => s.seconds === 4)).toBe(true);
    expect(work.length / 2 * 46 + gaps.length * 4).toBe(gaps.length * 50);
  });

  it('changes the block count, not the length, when timing is edited', () => {
    const base = defaultTiming(30);
    const slow = generate('full_body', 30, 2, { ...base, work: 70, rest: 30 }, 5);
    const fast = generate('full_body', 30, 2, { ...base, work: 25, rest: 10 }, 5);
    const normal = generate('full_body', 30, 2, base, 5);
    expect(blocks(slow).length).toBeLessThan(blocks(normal).length);
    expect(blocks(fast).length).toBeGreaterThan(blocks(normal).length);
    // Whole blocks only, so allow half a block either side.
    for (const steps of [slow, fast]) expect(Math.abs(total(steps) - 1800)).toBeLessThanOrEqual(320);
  });

  it('mixes several areas, on time and without repeats', () => {
    const picks: Tile[][] = [['chest', 'back'], ['lower', 'core'], ['shoulders', 'arms'], ['chest', 'back', 'lower'], ['upper', 'lower', 'core']];
    for (const tiles of picks)
      for (const length of LENGTHS)
        for (const level of LEVELS)
          for (const seed of SEEDS) {
            const label = `${tiles.join('+')} ${length} L${level} seed ${seed}`;
            const steps = generate(tiles, length, level, defaultTiming(length), seed);
            expect(Math.abs(total(steps) - length * 60), label).toBeLessThanOrEqual(60);
            const moves = [...blocks(steps), ...blocks(steps, true)].flat();
            expect(new Set(moves.map((m) => m.id)).size, label).toBe(moves.length);
            const main = blocks(steps).flat();
            for (const tile of tiles) {
              const wanted = MIX[tile].others;
              expect(main.some((m) => (tile === 'core' && m.area === 'core') || wanted.some((g) => g.matches(m))), `${label} ${tile}`).toBe(true);
            }
          }
  });

  it('favours moves you have not just done', () => {
    const ids = (steps: Step[]) => blocks(steps).flat().map((m) => m.id);
    for (const seed of SEEDS) {
      const first = ids(run('full_body', 15, 2, seed));
      const next = ids(generate('full_body', 15, 2, defaultTiming(15), seed, { recent: first }));
      expect(next.filter((id) => first.includes(id)), `seed ${seed}`).toEqual([]);
    }
  });

  it('keeps changing over several sessions', () => {
    for (const seed of SEEDS) {
      const history: string[][] = [];
      for (let session = 0; session < 3; session++) {
        const recent = history.flatMap((ids, i) => ids.flatMap((id) => Array<string>(i + 1).fill(id)));
        const steps = generate('full_body', 30, 2, defaultTiming(30), seed, { recent });
        history.push(blocks(steps).flat().map((m) => m.id));
      }
      const all = history.flat();
      // 36 main moves over three sessions, hardly any seen twice.
      expect(all.length - new Set(all).size, `seed ${seed}`).toBeLessThanOrEqual(3);
    }
  });

  it('gives the same workout for the same seed, and a different one for another', () => {
    expect(run('chest', 45, 2, 42)).toEqual(run('chest', 45, 2, 42));
    expect(run('chest', 45, 2, 43)).not.toEqual(run('chest', 45, 2, 42));
  });
});
