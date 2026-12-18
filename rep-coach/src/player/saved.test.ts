import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultTiming } from '../engine/format';
import { generate } from '../engine/generate';
import { MAX_AGE, loadActive, saveActive } from './saved';
import { elapsed } from './timeline';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
});

const NOW = 1_800_000_000_000;
const good = () => ({
  workout: { id: 'a', tiles: ['chest'], length: 15, seed: 1, recent: [], timing: defaultTiming(15), steps: generate('chest', 15, 2, defaultTiming(15), 1), swaps: [] },
  startedAt: NOW - 1000,
  clock: { anchor: NOW - 1000 },
  done: [],
  skipped: [],
  reached: 0,
  savedAt: NOW - 500,
});

beforeEach(() => store.clear());

describe('saved workout', () => {
  it('restores a good record', () => {
    saveActive(good() as never);
    expect(loadActive(NOW)?.workout.id).toBe('a');
  });

  it.each([
    ['empty steps', (s: ReturnType<typeof good>) => ({ ...s, workout: { ...s.workout, steps: [] } })],
    ['no clock', (s: ReturnType<typeof good>) => ({ ...s, clock: undefined })],
    ['future save time', (s: ReturnType<typeof good>) => ({ ...s, savedAt: NOW + 3_600_000 })],
    ['too old', (s: ReturnType<typeof good>) => ({ ...s, savedAt: NOW - MAX_AGE - 1 })],
    ['bad step', (s: ReturnType<typeof good>) => ({ ...s, workout: { ...s.workout, steps: [{ kind: 'dance', seconds: 5, block: 1 }] } })],
    ['NaN time', (s: ReturnType<typeof good>) => ({ ...s, clock: { anchor: NaN } })],
  ])('throws away a record with %s, and removes it', (_name, make) => {
    store.set('rep-coach-active', JSON.stringify({ ...make(good()), version: 1 }));
    expect(loadActive(NOW)).toBeUndefined();
    expect(store.has('rep-coach-active')).toBe(false);
  });

  it('rejects an old version, garbage and an empty object', () => {
    store.set('rep-coach-active', JSON.stringify(good()));
    expect(loadActive(NOW)).toBeUndefined();
    store.set('rep-coach-active', '{');
    expect(loadActive(NOW)).toBeUndefined();
    store.set('rep-coach-active', '{}');
    expect(loadActive(NOW)).toBeUndefined();
    expect(store.size).toBe(0);
  });

  it('never runs the clock backwards', () => {
    expect(elapsed({ anchor: NOW }, NOW - 5000)).toBe(0);
  });
});
