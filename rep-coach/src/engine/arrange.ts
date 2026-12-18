import type { Exercise, Tier } from '../data/types';
import type { Format } from './format';
import type { Picked } from './pick';

const WEIGHT: Record<Tier, number> = { H: 3, M: 2, BW: 2, L: 1 };
/** Single-joint moves go after the compound ones, whatever weight they use. */
const ISOLATION = new Set(['calf-raise', 'dumbbell-shrug', 'dumbbell-fly', 'incline-fly', 'floor-fly', 'reverse-fly']);
const heavyFirst = (a: Exercise, b: Exercise) =>
  Number(ISOLATION.has(a.id)) - Number(ISOLATION.has(b.id)) || WEIGHT[b.tier] - WEIGHT[a.tier];

/** Merges the groups so areas alternate, keeping each group's heavy-first order. */
function interleave(groups: Exercise[][]): Exercise[] {
  const lists = groups.map((g) => [...g].sort(heavyFirst));
  const sizes = lists.map((l) => l.length);
  const out: Exercise[] = [];
  const total = sizes.reduce((s, n) => s + n, 0);
  while (out.length < total) {
    let best = -1;
    let bestDone = Infinity;
    lists.forEach((list, i) => {
      if (!list.length) return;
      const done = (sizes[i] - list.length + 0.5) / sizes[i];
      if (done < bestDone) {
        best = i;
        bestDone = done;
      }
    });
    out.push(lists[best].shift()!);
  }
  return out;
}

/** Level 3 moves only appear in the second half of the main work. */
function holdBackAdvanced(blocks: Exercise[][], coreCloses: boolean): void {
  const half = Math.ceil(blocks.length / 2);
  const early = blocks.slice(0, half);
  const late = blocks.slice(half);
  for (const block of early) {
    block.forEach((move, i) => {
      if (move.level < 3) return;
      // Where core closes each block, the closing move can only trade places with another closer.
      const closes = coreCloses && i === block.length - 1;
      const candidates = late.flatMap((b) =>
        b
          .map((e, j) => ({ b, j, e }))
          .filter((c) => c.e.level < 3 && (!coreCloses || (c.j === c.b.length - 1) === closes)),
      );
      // A closing core move may also trade with any easier core move that is not closing, so the block still ends on core.
      const spare = closes
        ? late.flatMap((b) => b.map((e, j) => ({ b, j, e })).filter((c) => c.e.level < 3 && c.e.area === move.area))
        : [];
      const swap = candidates.find((c) => c.e.area === move.area) ?? candidates[0] ?? spare[0];
      if (!swap) return;
      block[i] = swap.e;
      swap.b[swap.j] = move;
    });
  }
}

const OPPOSITE: Partial<Record<string, string>> = { push: 'pull', pull: 'push' };
const clash = (pair: Exercise[]) => pair.length === 2 && !!OPPOSITE[pair[0].pattern] && pair[0].pattern === pair[1].pattern;

/**
 * Supersets work best as push then pull (or the reverse), so one side rests while the other works.
 * Swaps the second move of a pair that repeats a pattern with a move from another pair, when that fixes
 * one pair and breaks none. Level 3 moves stay in the half they were in.
 */
export function pairAntagonists(blocks: Exercise[][]): void {
  const half = Math.ceil(blocks.length / 2);
  blocks.forEach((pair, a) => {
    if (!clash(pair)) return;
    const want = OPPOSITE[pair[0].pattern];
    for (let b = 0; b < blocks.length; b++) {
      if (b === a) continue;
      for (let j = 0; j < blocks[b].length; j++) {
        const other = blocks[b][j];
        if (other.pattern !== want) continue;
        if ((other.level === 3 || pair[1].level === 3) && b < half !== a < half) continue;
        const trial = blocks[b].map((m, k) => (k === j ? pair[1] : m));
        if (clash(trial) && !clash(blocks[b])) continue;
        const was = blocks[b][j];
        blocks[b][j] = pair[1];
        pair[1] = was;
        return;
      }
    }
  });
}

export function arrange(picked: Picked, format: Format, blockCount: number): Exercise[][] {
  const size = format.movesPerBlock;
  const core = [...picked.core].sort(heavyFirst);
  // Bundles and giant sets close on a core move; supersets mix core in like any other area.
  const closers = format.superset ? [] : core.splice(0, blockCount);
  const body = interleave([...picked.others, core].filter((g) => g.length));

  const blocks = Array.from({ length: blockCount }, (_, i) => {
    const room = size - (closers[i] ? 1 : 0);
    const moves = body.splice(0, room);
    if (closers[i]) moves.push(closers[i]);
    return moves;
  });
  holdBackAdvanced(blocks, !format.superset);
  if (format.superset) pairAntagonists(blocks);
  return blocks;
}
