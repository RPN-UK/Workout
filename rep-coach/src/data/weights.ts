import type { Level } from '../engine/types';
import type { Exercise, Tier } from './types';

/** Starting suggestion in kg per dumbbell, for an intermediate. Deliberately cautious. */
const BY_TIER: Record<Exclude<Tier, 'BW'>, number> = { H: 14, M: 8, L: 5 };

const BY_MOVE: Record<string, number> = {
  'dumbbell-shrug': 18, 'sumo-squat': 18, 'dumbbell-hip-thrust': 18, 'goblet-squat': 16,
  'dumbbell-deadlift': 16, 'calf-raise': 14, 'front-rack-squat': 12, 'suitcase-carry-or-hold': 18,
  'farmer-s-march': 18, 'reverse-lunge': 10, 
  'walking-lunge': 10, 'lateral-lunge': 10, 'curtsy-lunge': 10, 'single-leg-rdl': 10,
  'dumbbell-pullover': 12, 'bicep-curl': 9, 'hammer-curl': 10, 'concentration-curl': 7,
  'overhead-tricep-extension': 10, 'tricep-kickback': 4, 'lateral-raise': 5, 'front-raise': 5,
  'reverse-fly': 4, 'cuban-press': 3, 'prone-y-t-raise': 2, 'l-raise-lateral-to-front': 4,
  'russian-twist': 6, 'dead-bug-with-dumbbell': 4, 'weighted-v-up': 4,
  'superman-hold-with-dumbbell': 2, 'side-bend': 10,
  'devil-press': 8, 'man-maker': 8,
  'squat-jump-with-light-dumbbells': 5, 'lunge-curl-and-press': 6, 'skier-swing': 6,
  'dumbbell-swing': 12, 'dumbbell-hang-power-clean': 8, 'dumbbell-burpee': 3, 'upright-row': 6, 'sit-up-to-press': 3,
  'lying-leg-raise-dumbbell-overhead': 2, 'push-press': 10, 'dumbbell-halo': 6, 'hollow-hold-with-dumbbell': 2,
  'bulgarian-split-squat': 12, 'step-up': 12, 'single-arm-floor-press': 14,
  'goblet-squat-heel-raise': 10, 'march-and-press': 3, 'reverse-lunge-with-curl': 6, 'goblet-side-step': 8, 'squat-with-front-raise': 4,
  'dumbbell-glute-bridge': 18, 'dumbbell-split-squat': 10, 'staggered-stance-rdl': 12, 'dumbbell-donkey-kick': 4,
  'side-lying-leg-raise': 3, 'rdl-row': 12, 'jm-press': 8, 'fly-press-hybrid': 6,
  'monkey-row': 6, 'lying-external-rotation': 2, 'wrist-curl': 6, 'reverse-wrist-curl': 3, 'standing-svend-press': 3,
  'dumbbell-press-out': 4, 'figure-8-front-raise': 3, 'standing-iyt-raise': 2, 'incline-curl': 6, 'spider-curl': 6,
  'drag-curl': 7, 'waiter-curl': 8, 'bird-dog-row': 8, 'dumbbell-windmill': 6,
  'pullover-crunch': 5, 'suitcase-crunch': 4, 'c-sit-ab-press': 4, 'glute-bridge-chop': 5, 'half-turkish-get-up': 6,
  'diamond-press': 6, 'wide-curl': 7, 'single-arm-rear-delt-fly': 4, 'alternating-chest-fly': 6, 'seated-calf-raise': 14,
  'side-to-side-squat': 12, 'suitcase-squat': 16, 'forward-lean-lunge': 10, 'rotational-row': 10, 'ground-to-overhead': 8, 'lateral-punch': 2,
  'reverse-lunge-knee-drive': 6, 'reverse-lunge-with-twist': 5, 'shoulder-to-shoulder-clean-over': 8,
};

/** Moves done with a single dumbbell, besides the one-sided ones. */
const ONE_DUMBBELL: ReadonlySet<string> = new Set([
  'goblet-squat-heel-raise', 'goblet-side-step', 'goblet-squat', '1-5-rep-goblet-squat', 'sumo-squat', 'dumbbell-pullover', 'overhead-tricep-extension',
  'russian-twist', 'weighted-crunch', 'dumbbell-swing', 'dumbbell-halo', 'dumbbell-hip-thrust',
  'sit-up-to-press', 'hollow-hold-with-dumbbell', 'dead-bug-with-dumbbell', 'superman-hold-with-dumbbell',
  'weighted-v-up', 'lying-leg-raise-dumbbell-overhead', 'plank-pull-through',
  'dumbbell-glute-bridge', 'waiter-curl', 'standing-svend-press', 'dumbbell-press-out', 'figure-8-front-raise',
  'pullover-crunch', 'suitcase-crunch', 'seated-calf-raise', 'diamond-press', 'ground-to-overhead', 'c-sit-ab-press', 'glute-bridge-chop', 'half-turkish-get-up',
  'shoulder-to-shoulder-clean-over', 'reverse-lunge-with-twist',
]);

const LEVEL_SCALE: Record<Level, number> = { 1: 0.75, 2: 1, 3: 1.15 };

export const baseKg = (move: Pick<Exercise, 'id' | 'tier'>, level: Level): number | undefined =>
  move.tier === 'BW' ? undefined : (BY_MOVE[move.id] ?? BY_TIER[move.tier]) * LEVEL_SCALE[level];

/** One-sided moves that are still done with a dumbbell in each hand. */
const TWO_DUMBBELLS: ReadonlySet<string> = new Set(['bulgarian-split-squat', 'dumbbell-split-squat', 'step-up', 'staggered-stance-rdl']);

export const holding = (move: Pick<Exercise, 'id' | 'unilateral'>) =>
  !TWO_DUMBBELLS.has(move.id) && (move.unilateral || ONE_DUMBBELL.has(move.id)) ? 'one dumbbell' : 'each hand';
