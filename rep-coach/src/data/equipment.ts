/** Moves that need a bench, a sturdy chair or a step. Left out when "I have a bench" is off. */
export const NEEDS_BENCH: ReadonlySet<string> = new Set([
  'flat-dumbbell-bench-press',
  'incline-dumbbell-press',
  'dumbbell-fly',
  'incline-fly',
  'dumbbell-pullover',
  'chest-supported-row',
  'seated-overhead-press',
  'concentration-curl',
  'chair-dip',
  'bulgarian-split-squat',
  'step-up',
  'dumbbell-hip-thrust',
  'incline-push-up',
  'decline-push-up',
  'fly-press-hybrid',
  'batwing-row',
  'bird-dog-row',
  'incline-curl',
  'spider-curl',
  'jm-press',
  'seated-calf-raise',
]);

/** What you can sit, step or lie on: nothing, a sturdy chair or step, or a bench. */
export type Seat = 'none' | 'chair' | 'bench';

/** Of the moves above, the ones a sturdy chair or step does just as well as a bench. */
export const CHAIR_OK: ReadonlySet<string> = new Set([
  'chair-dip',
  'step-up',
  'bulgarian-split-squat',
  'incline-push-up',
  'decline-push-up',
  'dumbbell-hip-thrust',
  'seated-overhead-press',
  'concentration-curl',
  'seated-calf-raise',
]);

/** The seat to use: the chosen one, else the old "I have a bench" switch. */
export const seatFor = (o: { seat?: Seat; bench?: boolean }): Seat => o.seat ?? (o.bench === false ? 'none' : 'bench');

/** True when a move needs more than the seat on offer. */
export function needsMore(id: string, seat: Seat): boolean {
  if (!NEEDS_BENCH.has(id) || seat === 'bench') return false;
  return seat === 'none' || !CHAIR_OK.has(id);
}
