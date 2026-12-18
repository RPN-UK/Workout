/** Fast, hip-driven moves. Hard on a tired lower back, so beginners never get them. */
export const BALLISTIC: ReadonlySet<string> = new Set([
  'dumbbell-swing',
  'skier-swing',
  'dumbbell-high-pull',
  'dumbbell-hang-power-clean',
  'clean-and-press',
  'single-arm-dumbbell-snatch',
  'shoulder-to-shoulder-clean-over',
  'deadlift-to-upright-row',
  'dumbbell-cluster',
  'ground-to-overhead',
]);

/** Loaded hip hinges. Two or more in the main work means no ballistic finisher. */
export const LOADED_HINGES: ReadonlySet<string> = new Set([
  'dumbbell-deadlift',
  'romanian-deadlift',
  'single-leg-rdl',
  'staggered-stance-rdl',
  'rdl-row',
]);

/** Slow skill moves that do not belong in a timed finisher. */
export const NOT_FOR_FINISHER: ReadonlySet<string> = new Set(['half-turkish-get-up']);
