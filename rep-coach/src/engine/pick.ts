import type { Exercise } from '../data/types';
import { split, type Mix } from './mix';
import type { Format } from './format';

/** How many core moves a plan of `blocks` blocks needs: at least one per bundle or giant set. */
export function coreCount(mix: Mix, format: Format, blocks: number): number {
  const n = blocks * format.movesPerBlock;
  const byShare = Math.round(mix.core * n);
  return format.superset ? byShare : Math.min(n, Math.max(blocks, byShare));
}

export interface Picked {
  core: Exercise[];
  others: Exercise[][];
  /** Moves taken from outside the tile's mix because a pool ran out. */
  fallback: number;
}

/**
 * Picks the main-work moves. `pool` is already shuffled and filtered by level.
 * Returns null if even the fallback areas cannot fill the plan without a repeat.
 */
export function pickMain(
  mix: Mix,
  format: Format,
  blocks: number,
  pool: Exercise[],
  maxUnilateral: number,
): Picked | null {
  const used = new Set<string>();
  let unilateral = 0;
  // Level 3 moves must all fit in the second half, so cap how many are picked.
  let advancedLeft = Math.floor(blocks / 2) * Math.max(1, format.movesPerBlock - 1);

  // Flys are all much the same move, so only a few per session.
  let flysLeft = blocks > 4 ? 2 : 1;

  const take = (matches: (e: Exercise) => boolean, count: number, needs: ((e: Exercise) => boolean)[] = [], maxAdvanced = Infinity): Exercise[] => {
    let advancedHere = maxAdvanced;
    const open = pool.filter((e) => !used.has(e.id) && matches(e));
    const first = needs.flatMap((need) => open.find((e) => need(e) && !e.unilateral && e.level < 3) ?? []);
    const free = [...new Set([...first, ...open])];
    const out: Exercise[] = [];
    const skipped: Exercise[] = [];
    const add = (e: Exercise) => {
      if (e.level === 3) {
        if (advancedLeft === 0 || advancedHere === 0) return;
        advancedLeft--;
        advancedHere--;
      }
      out.push(e);
    };
    for (const e of free) {
      if (out.length === count) break;
      const fly = e.id.endsWith('-fly') && e.area === 'chest';
      if ((e.unilateral && unilateral >= maxUnilateral) || (fly && flysLeft === 0)) {
        skipped.push(e);
        continue;
      }
      if (fly) flysLeft--;
      if (e.unilateral) unilateral++;
      add(e);
    }
    // Only go over the one-sided limit when nothing else is left.
    for (const e of skipped) if (out.length < count) add(e);
    out.forEach((e) => used.add(e.id));
    return out;
  };

  const n = blocks * format.movesPerBlock;
  const wantCore = coreCount(mix, format, blocks);
  const { others: groups } = mix;
  const counts = split(groups, n - wantCore);

  const core = take((e) => e.area === 'core', wantCore, [], Math.floor(blocks / 2)); // core closes each block, so no more than the second half's share can be level 3
  const others = groups.map((g, i) => take(g.matches, counts[i], g.needs));

  let missing = n - core.length - others.reduce((s, l) => s + l.length, 0);
  const fallback = missing;

  // Top up from the tile's own groups first, then core, then any strength move.
  const spare: ((e: Exercise) => boolean)[] = [
    ...groups.map((g) => g.matches),
    (e) => e.area === 'core',
    (e) => e.area !== 'full_body',
  ];
  for (let i = 0; i < spare.length && missing > 0; i++) {
    const extra = take(spare[i], missing);
    missing -= extra.length;
    const home = extra.filter((e) => e.area === 'core');
    core.push(...home);
    others[0].push(...extra.filter((e) => e.area !== 'core'));
  }

  return missing > 0 ? null : { core, others, fallback };
}
