export type Stress = 'knees' | 'back' | 'shoulders' | 'wrists';

export const STRESSES: [Stress, string, string][] = [
  ['knees', 'Knees', 'Leaves out squats, lunges, jumps and kneeling moves.'],
  ['back', 'Lower back', 'Leaves out hinges, swings, bent-over rows and loaded twists and sit-ups.'],
  ['shoulders', 'Shoulders', 'Leaves out overhead presses, raises, flys and moves that load the shoulder joint.'],
  ['wrists', 'Wrists', 'Leaves out planks, push-ups, dips and anything that bends the wrist under load.'],
];

const set = (...ids: string[]): ReadonlySet<string> => new Set(ids);

/** Moves that load each joint or area enough to leave out when it is sore. Chosen by hand, move by move. */
const AVOID: Record<Stress, ReadonlySet<string>> = {
  knees: set(
    'goblet-squat', 'reverse-lunge', 'bulgarian-split-squat', 'step-up', 'sumo-squat', 'thruster', 'devil-press', 'front-rack-squat',
    'walking-lunge', 'lateral-lunge', 'curtsy-lunge', '1-5-rep-goblet-squat', 'man-maker', 'dumbbell-burpee', 'lunge-curl-and-press',
    'squat-jump-with-light-dumbbells', 'reverse-lunge-knee-drive', 'reverse-lunge-with-twist', 'goblet-squat-heel-raise',
    'reverse-lunge-with-curl', 'goblet-side-step', 'squat-with-front-raise', 'dumbbell-split-squat', 'clean-and-press',
    'dumbbell-hang-power-clean', 'shoulder-to-shoulder-clean-over', 'single-arm-dumbbell-snatch', 'knee-push-up',
    'half-turkish-get-up', 'bird-dog', 'bird-dog-row', 'dumbbell-donkey-kick', 'push-press',
    'side-to-side-squat', 'suitcase-squat', 'forward-lean-lunge', 'fire-hydrant', 'ground-to-overhead',
  ),
  back: set(
    'romanian-deadlift', 'single-leg-rdl', 'dumbbell-deadlift', 'staggered-stance-rdl', 'rdl-row', 'dumbbell-swing', 'skier-swing',
    'deadlift-to-upright-row', 'dumbbell-high-pull', 'dumbbell-hang-power-clean', 'clean-and-press', 'single-arm-dumbbell-snatch',
    'shoulder-to-shoulder-clean-over', 'dumbbell-cluster', 'bent-over-row-two-arms', 'reverse-grip-bent-over-row', 'wide-row-elbows-out',
    'gorilla-row', 'renegade-row', 'dead-stop-row', 'batwing-row', 'bird-dog-row', 'monkey-row', 'reverse-fly', 'rear-delt-row',
    'superman-hold-with-dumbbell', 'weighted-v-up', 'sit-up-to-press', 'russian-twist', 'weighted-crunch', 'dumbbell-windmill',
    'side-bend', 'woodchopper', 'man-maker', 'devil-press', 'dumbbell-burpee', 'hollow-hold-with-dumbbell', 'c-sit-ab-press',
    'suitcase-crunch', 'pullover-crunch', 'lying-leg-raise-dumbbell-overhead', 'standing-overhead-press', 'push-press', 'z-press-seated-on-floor',
    'thruster', 'half-turkish-get-up', 'rotational-row', 'single-arm-rear-delt-fly', 'forward-lean-lunge', 'ground-to-overhead',
    'scissor-kicks', 'bicycle-crunch',
  ),
  shoulders: set(
    'seated-overhead-press', 'arnold-press', 'lateral-raise', 'front-raise', 'upright-row', 'standing-overhead-press', 'single-arm-overhead-press',
    'l-raise-lateral-to-front', 'cuban-press', 'push-press', 'z-press-seated-on-floor', 'dumbbell-halo', 'overhead-tricep-extension',
    'single-arm-overhead-extension', 'thruster', 'devil-press', 'clean-and-press', 'single-arm-dumbbell-snatch', 'man-maker', 'dumbbell-burpee',
    'sit-up-to-press', 'lying-leg-raise-dumbbell-overhead', 'dumbbell-high-pull', 'deadlift-to-upright-row', 'dumbbell-fly', 'floor-fly',
    'incline-fly', 'fly-press-hybrid', 'dumbbell-pullover', 'chair-dip', 'push-up-on-dumbbells', 'dumbbell-windmill', 'half-turkish-get-up',
    'figure-8-front-raise', 'standing-iyt-raise', 'prone-y-t-raise', 'march-and-press', 'squat-with-front-raise', 'lunge-curl-and-press',
    'dumbbell-press-out', 'shoulder-to-shoulder-clean-over', 'renegade-row', 'decline-push-up', 'ground-to-overhead', 'alternating-chest-fly',
  ),
  wrists: set(
    'push-up-on-dumbbells', 'renegade-row', 'plank-pull-through', 'front-plank', 'side-plank', 'side-plank-with-row', 'bird-dog', 'bird-dog-row',
    'push-up', 'knee-push-up', 'incline-push-up', 'decline-push-up', 'chair-dip', 'dumbbell-burpee', 'devil-press', 'man-maker', 'wrist-curl',
    'reverse-wrist-curl', 'reverse-curl', 'front-rack-squat', 'dumbbell-donkey-kick', 'zottman-curl', 'fire-hydrant',
  ),
};

/** True if the move loads any of the areas the person is looking after. */
export const avoided = (id: string, avoid?: Stress[]): boolean => !!avoid?.some((s) => AVOID[s].has(id));
