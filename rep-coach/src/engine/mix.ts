import type { Area, Exercise } from '../data/types';
import type { Tile } from './types';

export interface Group {
  key: string;
  share: number;
  matches: (e: Exercise) => boolean;
  /** Kinds of move to include first, when the group has room. */
  needs?: ((e: Exercise) => boolean)[];
}

const area = (a: Area, share: number): Group => ({ key: a, share, matches: (e) => e.area === a });

const arms = (muscle: 'biceps' | 'triceps', share: number): Group => ({
  key: muscle,
  share,
  matches: (e) => e.area === 'arms' && e.focus.toLowerCase().includes(muscle),
});

const lower = (share: number): Group => ({
  ...area('lower', share),
  needs: [(e) => (e.pattern === 'squat' && e.id !== 'calf-raise') || e.pattern === 'lunge', (e) => e.pattern === 'hinge'],
});

const allArms = (share: number): Group => ({
  ...area('arms', share),
  needs: [arms('biceps', 0).matches, arms('triceps', 0).matches],
});

const upper = (total: number): Group[] =>
  (['chest', 'back', 'shoulders', 'arms'] as const).map((a) => area(a, total / 4));

/** Main-work mix by tile. Core is listed separately because it also closes blocks. */
export const MIX: Record<Tile, { core: number; others: Group[] }> = {
  chest: { core: 0.15, others: [area('chest', 0.6), arms('biceps', 0.25)] },
  back: { core: 0.15, others: [area('back', 0.6), arms('triceps', 0.25)] },
  shoulders: { core: 0.15, others: [area('shoulders', 0.6), area('arms', 0.25)] },
  arms: { core: 0.15, others: [allArms(0.6), area('shoulders', 0.25)] },
  lower: { core: 0.25, others: [lower(0.75)] },
  core: { core: 0.7, others: [area('full_body', 0.3)] },
  upper: { core: 0.15, others: upper(0.85) },
  full_body: { core: 0.2, others: [...upper(0.4), lower(0.4)] },
};

/** Splits `total` moves across groups in proportion to their shares (largest remainder). */
export function split(groups: Group[], total: number): number[] {
  const sum = groups.reduce((s, g) => s + g.share, 0);
  const exact = groups.map((g) => (g.share / sum) * total);
  const counts = exact.map(Math.floor);
  let left = total - counts.reduce((s, c) => s + c, 0);
  const order = exact
    .map((x, i) => ({ i, rest: x - counts[i] }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of order) {
    if (left-- <= 0) break;
    counts[i]++;
  }
  return counts;
}

export interface Mix {
  core: number;
  others: Group[];
}

/** Several areas share the session equally: the average of their mixes. */
export function mixFor(tiles: Tile[]): Mix {
  const groups = new Map<string, Group>();
  for (const tile of tiles) {
    for (const g of MIX[tile].others) {
      const share = (groups.get(g.key)?.share ?? 0) + g.share / tiles.length;
      groups.set(g.key, { ...g, share });
    }
  }
  return { core: tiles.reduce((s, t) => s + MIX[t].core, 0) / tiles.length, others: [...groups.values()] };
}