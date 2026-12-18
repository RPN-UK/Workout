import type { Length, Tile } from '../engine/types';
import type { SessionLog } from './db';

export const AREAS: Tile[] = ['chest', 'back', 'shoulders', 'arms', 'lower', 'core'];

/** The areas a session worked. Upper body and full body cover several. */
export const covered = (tile: Tile): Tile[] => (tile === 'full_body' ? AREAS : tile === 'upper' ? ['chest', 'back', 'shoulders', 'arms'] : [tile]);

/** The area trained least recently, or never. Ties keep the usual order. */
export function suggestTile(sessions: SessionLog[]): Tile {
  const last = new Map<Tile, number>(AREAS.map((a) => [a, -1]));
  for (const s of sessions) for (const t of s.tiles ?? [s.tile]) for (const a of covered(t)) last.set(a, Math.max(last.get(a)!, s.startedAt));
  return [...AREAS].sort((a, b) => last.get(a)! - last.get(b)!)[0];
}

/** Sessions in the last `days` days that worked each area. */
export function balance(sessions: SessionLog[], now: number, days = 28): Map<Tile, number> {
  const out = new Map<Tile, number>(AREAS.map((a) => [a, 0]));
  for (const s of sessions) {
    if (now - s.startedAt > days * 86_400_000) continue;
    for (const a of new Set((s.tiles ?? [s.tile]).flatMap(covered))) out.set(a, out.get(a)! + 1);
  }
  return out;
}

/** The length chosen most often in the last five sessions. */
export function usualLength(sessions: SessionLog[], fallback: Length = 30): Length {
  const counts = new Map<Length, number>();
  for (const s of sessions.slice(-5)) counts.set(s.length, (counts.get(s.length) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : fallback;
}
