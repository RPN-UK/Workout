import type { Step, StepKind } from '../engine/types';

export type PlayStep = Omit<Step, 'kind'> & { kind: StepKind | 'ready' };

export const READY_SECONDS = 10;

/** The player counts you in before the first step of the workout. */
export const withReady = (steps: Step[]): PlayStep[] => [
  { kind: 'ready', seconds: READY_SECONDS, block: 0, round: 0, indexInBlock: 0 },
  ...steps,
];

/** The clock is two timestamps, so it stays right when the phone sleeps. */
export interface Clock {
  anchor: number;
  pausedAt?: number;
}

/** Never negative, so a phone clock set back cannot run the workout backwards. */
export const elapsed = (clock: Clock, now: number) => Math.max(0, (clock.pausedAt ?? now) - clock.anchor);

export const pause = (clock: Clock, now: number): Clock =>
  clock.pausedAt === undefined ? { ...clock, pausedAt: now } : clock;

export const resume = (clock: Clock, now: number): Clock =>
  clock.pausedAt === undefined ? clock : { anchor: clock.anchor + (now - clock.pausedAt) };

/** Moves the clock to a point in the workout, keeping it paused if it was. */
export const seek = (clock: Clock, now: number, to: number): Clock => ({
  anchor: (clock.pausedAt ?? now) - to,
  pausedAt: clock.pausedAt,
});

export function startOf(steps: PlayStep[], index: number): number {
  return steps.slice(0, index).reduce((s, x) => s + x.seconds * 1000, 0);
}

export interface Position {
  index: number;
  /** Whole seconds left in this step, as shown on screen. */
  left: number;
  /** Share of the step still to go, 1 to 0. */
  remaining: number;
  finished: boolean;
}

export function locate(steps: PlayStep[], ms: number): Position {
  let end = 0;
  for (let index = 0; index < steps.length; index++) {
    const length = steps[index].seconds * 1000;
    end += length;
    if (ms < end) {
      return { index, left: Math.ceil((end - ms) / 1000), remaining: (end - ms) / length, finished: false };
    }
  }
  return { index: steps.length - 1, left: 0, remaining: 0, finished: true };
}

/** Skip goes to the next work step, or to the end if there is none. */
export function nextWorkIndex(steps: PlayStep[], index: number): number {
  const found = steps.findIndex((s, i) => i > index && s.kind === 'work');
  return found < 0 ? steps.length : found;
}

/** Where Skip lands: the next work step, else the next step, so the cool-down is never jumped. */
export function skipIndex(steps: PlayStep[], index: number): number {
  const work = nextWorkIndex(steps, index);
  return work < steps.length ? work : Math.min(index + 1, steps.length - 1);
}

/** The next move to get ready for. The second side of a move does not count. */
export const upcoming = (steps: PlayStep[], index: number) =>
  steps.find((s, i) => i > index && s.kind === 'work' && s.side !== 2);

/** What was actually done. `done` holds the indexes of steps that ran to the end. */
export function result(steps: PlayStep[], done: ReadonlySet<number>) {
  const finished = steps.filter((s, i) => done.has(i) && s.kind !== 'ready');
  const exerciseIds = [...new Set(finished.flatMap((s) => (s.kind === 'work' && s.exerciseId ? [s.exerciseId] : [])))];
  return {
    exerciseIds,
    completedSteps: finished.length,
    seconds: finished.reduce((s, x) => s + x.seconds, 0),
    moves: exerciseIds.length,
  };
}
