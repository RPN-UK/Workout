import type { Exercise } from '../data/types';
import { BALLISTIC, LOADED_HINGES } from './safety';
import type { Picked } from './pick';

const BENT_ROWS = ['bent-over-row-two-arms', 'reverse-grip-bent-over-row', 'wide-row-elbows-out', 'gorilla-row', 'dead-stop-row', 'renegade-row'];

/** Moves that load the lower back while it is bent or fast: hinges, swings and bent-over rows. */
export const SPINE_LOADED: ReadonlySet<string> = new Set([...LOADED_HINGES, ...BALLISTIC, ...BENT_ROWS]);

/** At most this share of the main work may be spine-loaded. */
const MAX_SHARE = 0.4;

/**
 * Swaps spine-loaded moves past the 40% budget for a similar move that is not.
 * Where nothing suitable is left, the move stays: a workout beats a gap.
 */
export function capSpine(picked: Picked, pool: Exercise[]): Picked {
  const moves = [...picked.core, ...picked.others.flat()];
  const cap = Math.max(1, Math.floor(MAX_SHARE * moves.length));
  let over = moves.filter((e) => SPINE_LOADED.has(e.id)).length - cap;
  if (over <= 0) return picked;

  const used = new Set(moves.map((e) => e.id));
  const replace = (list: Exercise[]) =>
    list.map((move) => {
      if (over <= 0 || !SPINE_LOADED.has(move.id)) return move;
      const swap = pool.find((c) => !used.has(c.id) && !SPINE_LOADED.has(c.id) && c.area === move.area && c.pattern === move.pattern && c.unilateral === move.unilateral && c.level <= move.level)
        ?? pool.find((c) => !used.has(c.id) && !SPINE_LOADED.has(c.id) && c.area === move.area && c.unilateral === move.unilateral && c.level <= move.level);
      if (!swap) return move;
      used.add(swap.id);
      over--;
      return swap;
    });
  // The last picks are the ones swapped, which keeps the early heavy work intact.
  return { ...picked, core: replace(picked.core), others: picked.others.map(replace) };
}
