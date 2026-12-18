import type { SessionLog } from './db';

/** The weight used for each move the last time it was done, in kg. */
export function lastWeights(sessions: SessionLog[]): Map<string, number> {
  const last = new Map<string, number>();
  for (const s of [...sessions].sort((a, b) => a.startedAt - b.startedAt)) {
    for (const [id, kg] of Object.entries(s.weights ?? {})) last.set(id, kg);
  }
  return last;
}

/** Moves lifted heavier than ever before in the sessions already saved. The first time a move is logged is not a best. */
export function newBests(before: SessionLog[], log: SessionLog): { id: string; kg: number }[] {
  const best = new Map<string, number>();
  for (const s of before) for (const [id, kg] of Object.entries(s.weights ?? {})) best.set(id, Math.max(best.get(id) ?? 0, kg));
  return Object.entries(log.weights ?? {})
    .filter(([id, kg]) => best.has(id) && kg > best.get(id)!)
    .map(([id, kg]) => ({ id, kg }));
}
