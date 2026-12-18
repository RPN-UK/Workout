import { needsMore, seatFor } from '../data/equipment';
import { avoided } from '../data/stresses';
import { capSpine } from './spine';
import { exercises } from '../data/exercises';
import type { Exercise } from '../data/types';
import { arrange } from './arrange';
import { FINISHER_WORK, FORMATS, SUPERSET_B_OFFSET, estimateSeconds, sideSeconds } from './format';
import { mixFor, type Mix } from './mix';
import { pickMain, type Picked } from './pick';
import { BALLISTIC, LOADED_HINGES, NOT_FOR_FINISHER } from './safety';
import { seeded, shuffle } from './rng';
import { toTimeline } from './timeline';
import type { Length, Level, Options, Step, Tile, Timing } from './types';

const TOLERANCE = 60;
const MAX_BLOCKS = 16;

/** The block count that lands closest to the chosen length with this timing. */
function fitBlocks(length: Length, timing: Timing): number {
  let best = 1;
  const error = (b: number) => Math.abs(estimateSeconds(length, timing, b, 0) - length * 60);
  for (let b = 2; b <= MAX_BLOCKS; b++) if (error(b) < error(best)) best = b;
  return best;
}

interface Plan {
  blocks: number;
  extraRounds: number;
  picked: Picked;
  score: number[];
}

const better = (a: number[], b: number[]) => {
  const i = a.findIndex((x, j) => x !== b[j]);
  return i >= 0 && a[i] < b[i];
};

/**
 * Normally the fitted block count at the chosen rounds. If the pool is too small,
 * fewer blocks with an extra round on some of them (PRD rule 8). Ranked by:
 * on time, fewest moves from outside the mix, most blocks, fewest extra rounds.
 */
function choosePlan(mix: Mix, length: Length, timing: Timing, pool: Exercise[], spent: number): Plan {
  const format = FORMATS[length];
  const target = length * 60;
  const wanted = fitBlocks(length, timing);
  let best: Plan | undefined;

  for (let blocks = wanted; blocks >= 1; blocks--) {
    const maxExtra = blocks < wanted && timing.rounds < 3 ? blocks : 0;
    for (let extraRounds = 0; extraRounds <= maxExtra; extraRounds++) {
      const estimate = estimateSeconds(length, timing, blocks, extraRounds);
      const rounds = timing.rounds + extraRounds / blocks;
      // Each one-sided move runs longer than a normal one; only allow as many as fit.
      const shortestWork = timing.work - (format.superset ? SUPERSET_B_OFFSET : 0);
      const costEach = Math.max(1, (2 * sideSeconds(length, timing) - shortestWork) * rounds);
      const slack = target + TOLERANCE - estimate - spent;
      const maxOneSided = Math.max(0, Math.floor(slack / costEach));
      const picked = pickMain(mix, format, blocks, pool, maxOneSided);
      if (!picked) continue;
      const error = Math.abs(estimate - target);
      // One-sided moves forced in past the limit make the workout run long.
      const oneSided = [...picked.core, ...picked.others.flat()].filter((e) => e.unilateral).length;
      const late = Math.max(0, oneSided - maxOneSided) * costEach;
      const score = [Math.max(0, error + late - TOLERANCE), picked.fallback, -blocks, extraRounds, error];
      if (!best || better(score, best.score)) best = { blocks, extraRounds, picked, score };
    }
  }
  if (!best) throw new Error(`No workout fits ${length} min`);
  return best;
}

/**
 * When unavoidable one-sided moves push a workout past the limit, drop the last
 * block rest: the cool-down follows straight on.
 */
function trimOverrun(steps: Step[], limit: number): Step[] {
  const total = steps.reduce((s, x) => s + x.seconds, 0);
  const last = steps.map((s) => s.kind).lastIndexOf('block_rest');
  return total > limit ? steps.filter((_, i) => i !== last) : steps;
}

export function generate(
  focus: Tile | Tile[],
  length: Length,
  level: Level,
  timing: Timing,
  seed: number,
  options: Options = {},
): Step[] {
  const rng = seeded(seed);
  const format = FORMATS[length];
  // A move listed more often counts as more recent.
  const recent = new Map<string, number>();
  for (const id of options.recent ?? []) recent.set(id, (recent.get(id) ?? 0) + 1);
  const allowed = shuffle(exercises, rng)
    .filter((e) => !(options.lowImpact && e.highImpact))
    .filter((e) => !needsMore(e.id, seatFor(options)))
    .filter((e) => !avoided(e.id, options.avoid))
    // Still random, but never-done moves come first, then the longest ago.
    .sort((a, b) => (recent.get(a.id) ?? 0) - (recent.get(b.id) ?? 0));

  // Level 1 has too few conditioning moves, so its finisher may use level 2.
  const finisherLevel = Math.max(level, 2);
  const finisherPool = allowed
    // Beginners borrow level 2 moves, but never jumping or ballistic ones.
    .filter((e) => e.area === 'full_body' && e.level <= finisherLevel && !(e.level > level && e.highImpact))
    .filter((e) => !NOT_FOR_FINISHER.has(e.id) && !(level === 1 && BALLISTIC.has(e.id)))
    // Keep level 1 moves first, so beginners only borrow what they need.
    .sort((a, b) => (level === 1 ? a.level - b.level : 0))
    // One-sided moves take twice as long, so the finisher has at most one.
    .filter((e, i, list) => !e.unilateral || list.findIndex((x) => x.unilateral) === i);
  let finisher = finisherPool.slice(0, format.finisherMoves);

  const taken = new Set(finisher.map((e) => e.id));
  const pool = allowed.filter((e) => e.level <= level && !taken.has(e.id));
  const spent =
    finisher.filter((e) => e.unilateral).length * (2 * sideSeconds(length, timing) - FINISHER_WORK);

  const chosen = choosePlan(mixFor([focus].flat()), length, timing, pool, spent);
  const plan = { ...chosen, picked: capSpine(chosen.picked, pool) };
  // After two or more loaded hinges, a fast hip-snap finisher is the classic lower-back strain.
  const main = new Set([...plan.picked.core, ...plan.picked.others.flat()].map((e) => e.id));
  if ([...main].filter((id) => LOADED_HINGES.has(id)).length >= 2) {
    const used = new Set([...main, ...finisher.map((e) => e.id)]);
    finisher = finisher.map((move) => {
      if (!BALLISTIC.has(move.id)) return move;
      const swap = finisherPool.find((c) => !BALLISTIC.has(c.id) && !used.has(c.id) && (!c.unilateral || move.unilateral));
      if (swap) used.add(swap.id);
      return swap ?? move;
    });
  }
  const blocks = arrange(plan.picked, format, plan.blocks);
  // Extra rounds go on the earliest blocks, which hold the heavy moves.
  const rounds = blocks.map((_, i) => timing.rounds + (i < plan.extraRounds ? 1 : 0));

  const steps = toTimeline(length, timing, blocks, rounds, finisher);
  return trimOverrun(steps, length * 60 + TOLERANCE);
}
