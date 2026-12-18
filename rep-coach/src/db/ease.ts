import type { SessionLog } from './db';

export type EaseReason = 'away' | 'hard';

export const AWAY_DAYS = 10;
/** Weights are cut to this share while easing back in. */
export const EASE_SCALE = 0.85;

/** Why to offer an easier next session: a long break, or three "too hard" ratings in a row. */
export function easeReason(sessions: SessionLog[], now: number): EaseReason | undefined {
  const last = sessions.at(-1);
  if (!last) return undefined;
  if ((now - last.startedAt) / 86_400_000 >= AWAY_DAYS) return 'away';
  const lastThree = sessions.slice(-3);
  return lastThree.length === 3 && lastThree.every((s) => s.rating === 'hard') ? 'hard' : undefined;
}
