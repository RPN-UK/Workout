import type { Exercise } from './types';

/** Seconds for one controlled rep, where it differs from the usual 3. */
const TEMPO: Record<string, number> = {
  'dumbbell-swing': 2.5, 'skier-swing': 2.5, 'russian-twist': 3, 'dumbbell-halo': 3, 'calf-raise': 2,
  'squat-jump-with-light-dumbbells': 2, 'weighted-crunch': 2.5, thruster: 3.5, 
  'clean-and-press': 4, 'lunge-curl-and-press': 5, 'deadlift-to-upright-row': 4, 'sit-up-to-press': 4,
  '1-5-rep-goblet-squat': 5, '21s-curl': 2.5, 'dumbbell-burpee': 5, 'devil-press': 6, 'man-maker': 10,
  'single-arm-dumbbell-snatch': 3.5, 'renegade-row': 3.5, 'side-plank-with-row': 3.5, 'weighted-v-up': 3.5,
  woodchopper: 2.5,
  'dumbbell-high-pull': 2.5, 'figure-8-front-raise': 4, 'standing-iyt-raise': 5, 'dumbbell-windmill': 4,
  'glute-bridge-chop': 3.5, 'dumbbell-hang-power-clean': 3, 'dumbbell-cluster': 5, 'half-turkish-get-up': 12,
  'shoulder-to-shoulder-clean-over': 4, 'reverse-lunge-with-twist': 4, 'wrist-curl': 2, 'reverse-wrist-curl': 2,
  'rdl-row': 4, 'ground-to-overhead': 4, 'lateral-punch': 1.5, 'bicycle-crunch': 2, 'scissor-kicks': 1.5, 'fire-hydrant': 2.5, 'seated-calf-raise': 2,
};

/** Held or carried: there are no reps to count. */
const HOLDS: ReadonlySet<string> = new Set([
  'suitcase-carry-or-hold', 'farmer-s-march', 'superman-hold-with-dumbbell', 'hollow-hold-with-dumbbell',
]);

export const tempoFor = (move: Pick<Exercise, 'id'>): number | undefined =>
  HOLDS.has(move.id) ? undefined : (TEMPO[move.id] ?? 3);

/** Reps to aim for in a work interval, at a controlled pace. */
export function targetReps(move: Pick<Exercise, 'id'>, seconds: number): number | undefined {
  const tempo = tempoFor(move);
  return tempo === undefined ? undefined : Math.max(1, Math.floor(seconds / tempo));
}

/** The rep you should be on, `elapsed` seconds into the interval. */
export function repAt(move: Pick<Exercise, 'id'>, seconds: number, elapsed: number): number | undefined {
  const total = targetReps(move, seconds);
  return total === undefined ? undefined : Math.min(total, Math.floor(elapsed / tempoFor(move)!) + 1);
}
