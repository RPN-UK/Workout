import { baseKg } from '../data/weights';
import type { Exercise } from '../data/types';
import type { Settings } from './db';
import { EASE_SCALE } from './ease';
import { fromKg, toKg } from './units';

/** Common dumbbell sizes, so a suggestion is always one you can pick up. */
const SIZES = {
  kg: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30, 32.5, 35, 40],
  lb: [2.5, 5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80],
};

const nearest = (list: number[], to: number) =>
  list.reduce((best, x) => (Math.abs(x - to) < Math.abs(best - to) ? x : best));

type Prefs = Pick<Settings, 'level' | 'units' | 'dumbbellsKg' | 'weightsKg' | 'weightScale' | 'easeBack'>;

/** The sizes to choose between, in the units on screen: your own if entered. */
export const sizesFor = (s: Prefs): number[] => {
  const own = (s.dumbbellsKg ?? []).filter(Boolean).map((kg) => fromKg(kg, s.units));
  return own.length ? [...new Set(own)].sort((a, b) => a - b) : SIZES[s.units];
};

/** What you set for this move, otherwise a starting suggestion. In kg. */
export function suggestedKg(move: Pick<Exercise, 'id' | 'tier'>, s: Prefs): number | undefined {
  const base = baseKg(move, s.level);
  if (base === undefined) return undefined;
  return s.weightsKg?.[move.id] ?? toKg(nearest(sizesFor(s), fromKg(base * (s.weightScale ?? 1) * (s.easeBack ? EASE_SCALE : 1), s.units)), s.units);
}

/** The next size up or down, in kg. */
export function stepKg(kg: number, direction: 1 | -1, units: Settings['units']): number {
  const now = fromKg(kg, units);
  const list = SIZES[units];
  const next = direction > 0 ? list.find((x) => x > now + 0.05) : [...list].reverse().find((x) => x < now - 0.05);
  return toKg(next ?? now, units);
}

export function weightLabel(move: Pick<Exercise, 'id' | 'tier'>, s: Prefs): string {
  const kg = suggestedKg(move, s);
  return kg === undefined ? 'Bodyweight' : `${fromKg(kg, s.units)} ${s.units}`;
}
