import type { Length, Timing } from './types';

export interface Format {
  warmup: number;
  cooldown: number;
  waterBreaks: number;
  blocks: number;
  movesPerBlock: number;
  finisherMoves: number;
  superset: boolean;
  restBetweenRounds: boolean;
  work: number;
}

export const FORMATS: Record<Length, Format> = {
  15: { warmup: 120, cooldown: 60, waterBreaks: 0, blocks: 3, movesPerBlock: 2, finisherMoves: 0, superset: true, restBetweenRounds: false, work: 45 },
  30: { warmup: 180, cooldown: 120, waterBreaks: 1, blocks: 4, movesPerBlock: 3, finisherMoves: 0, superset: false, restBetweenRounds: false, work: 40 },
  45: { warmup: 180, cooldown: 120, waterBreaks: 1, blocks: 4, movesPerBlock: 4, finisherMoves: 5, superset: false, restBetweenRounds: false, work: 45 },
  60: { warmup: 300, cooldown: 180, waterBreaks: 2, blocks: 5, movesPerBlock: 4, finisherMoves: 6, superset: false, restBetweenRounds: true, work: 45 },
};

export const WATER_SECONDS = 60;
export const SUPERSET_SWITCH_SECONDS = 10;
/** The second superset move works 5s less than the first. */
export const SUPERSET_B_OFFSET = 5;
export const FINISHER_WORK = 40;
export const FINISHER_REST = 15;
export const SIDE_SECONDS = 25;
/** Time to change position between the two sides of a one-sided move. */
export const SIDE_GAP_SECONDS = 4;

export function defaultTiming(length: Length): Timing {
  return { work: FORMATS[length].work, rest: 15, blockRest: 25, rounds: 2 };
}

/** Seconds per side of a one-sided move: 25 at the default work time, scaled with edits. */
export function sideSeconds(length: Length, timing: Timing): number {
  return Math.max(10, Math.round(SIDE_SECONDS + (timing.work - FORMATS[length].work) / 2));
}

/** One round of a block, ignoring one-sided moves. */
export function roundSeconds(format: Format, timing: Timing): number {
  if (format.superset) {
    return timing.work + SUPERSET_SWITCH_SECONDS + (timing.work - SUPERSET_B_OFFSET) + timing.rest;
  }
  return format.movesPerBlock * (timing.work + timing.rest);
}

/** Whole workout with the given block count and number of blocks that get one extra round. */
export function estimateSeconds(length: Length, timing: Timing, blocks: number, extraRounds: number): number {
  const f = FORMATS[length];
  const round = roundSeconds(f, timing);
  const between = f.restBetweenRounds ? timing.blockRest : 0;
  const block = timing.rounds * round + (timing.rounds - 1) * between + timing.blockRest;
  const finisher = f.finisherMoves
    ? f.finisherMoves * (FINISHER_WORK + FINISHER_REST) + timing.blockRest
    : 0;
  return (
    f.warmup +
    f.cooldown +
    f.waterBreaks * WATER_SECONDS +
    blocks * block +
    extraRounds * (round + between) +
    finisher
  );
}
