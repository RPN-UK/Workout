import type { Exercise } from '../data/types';
import {
  FINISHER_REST,
  FINISHER_WORK,
  FORMATS,
  SIDE_GAP_SECONDS,
  SUPERSET_B_OFFSET,
  SUPERSET_SWITCH_SECONDS,
  WATER_SECONDS,
  sideSeconds,
} from './format';
import type { Length, Step, Timing } from './types';

/** Turns arranged blocks into the second-by-second step list. */
export function toTimeline(
  length: Length,
  timing: Timing,
  blocks: Exercise[][],
  rounds: number[],
  finisher: Exercise[],
): Step[] {
  const f = FORMATS[length];

  const workSteps = (
    move: Exercise,
    seconds: number,
    block: number,
    round: number,
    indexInBlock: number,
    isFinisher?: boolean,
  ): Step[] => {
    const base = { kind: 'work' as const, exerciseId: move.id, block, round, indexInBlock, finisher: isFinisher };
    if (!move.unilateral) return [{ ...base, seconds }];
    const each = sideSeconds(length, timing);
    // A short gap to change position. It comes out of the sides, so the total is unchanged.
    const half = each - SIDE_GAP_SECONDS / 2;
    return [
      { ...base, seconds: half, side: 1 },
      { ...base, kind: 'switch' as const, seconds: SIDE_GAP_SECONDS, side: 2 },
      { ...base, seconds: half, side: 2 },
    ];
  };

  const chunks: Step[][] = blocks.map((moves, b) => {
    const block = b + 1;
    const steps: Step[] = [];
    for (let round = 1; round <= rounds[b]; round++) {
      moves.forEach((move, i) => {
        const at = { block, round, indexInBlock: i };
        const seconds = f.superset && i === 1 ? timing.work - SUPERSET_B_OFFSET : timing.work;
        steps.push(...workSteps(move, seconds, block, round, i));
        if (f.superset && i === 0) {
          steps.push({ ...at, kind: 'switch', seconds: SUPERSET_SWITCH_SECONDS });
        } else {
          steps.push({ ...at, kind: 'rest', seconds: timing.rest });
        }
      });
      if (f.restBetweenRounds && round < rounds[b]) {
        steps.push({ kind: 'block_rest', seconds: timing.blockRest, block, round, indexInBlock: 0 });
      }
    }
    steps.push({ kind: 'block_rest', seconds: timing.blockRest, block, round: rounds[b], indexInBlock: 0 });
    return steps;
  });

  if (finisher.length) {
    const block = chunks.length + 1;
    const steps = finisher.flatMap((move, i): Step[] => [
      ...workSteps(move, FINISHER_WORK, block, 1, i, true),
      { kind: 'rest', seconds: FINISHER_REST, block, round: 1, indexInBlock: i, finisher: true },
    ]);
    steps.push({ kind: 'block_rest', seconds: timing.blockRest, block, round: 1, indexInBlock: 0, finisher: true });
    chunks.push(steps);
  }

  addWaterBreaks(chunks, f.waterBreaks);

  return [
    // No warm-up step: the 10 s count-in before the first move is all there is.
    ...(f.warmup > 0 ? [{ kind: 'warmup' as const, seconds: f.warmup, block: 0, round: 0, indexInBlock: 0 }] : []),
    ...chunks.flat(),
    { kind: 'cooldown', seconds: f.cooldown, block: chunks.length + 1, round: 0, indexInBlock: 0 },
  ];
}

/** Puts each water break at the block boundary nearest to halfway (or to each third). */
function addWaterBreaks(chunks: Step[][], count: number): void {
  let elapsed = 0;
  const ends = chunks.map((c) => (elapsed += c.reduce((s, x) => s + x.seconds, 0)));
  const used = new Set<number>();
  for (let n = 1; n <= count; n++) {
    const target = (elapsed * n) / (count + 1);
    let best = -1;
    for (let i = 0; i < ends.length - 1; i++) {
      if (used.has(i)) continue;
      if (best < 0 || Math.abs(ends[i] - target) < Math.abs(ends[best] - target)) best = i;
    }
    if (best >= 0) used.add(best);
  }
  for (const i of used) {
    const last = chunks[i][chunks[i].length - 1];
    chunks[i].push({ ...last, kind: 'water', seconds: WATER_SECONDS });
  }
}
