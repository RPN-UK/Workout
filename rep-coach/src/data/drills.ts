export interface Drill {
  name: string;
  cue: string;
}

export const WARMUP: Drill[] = [
  { name: 'March on the spot', cue: 'Knees up, swing your arms' },
  { name: 'Arm circles', cue: 'Small to big, then reverse' },
  { name: 'Hip hinges', cue: 'No weights, flat back' },
  { name: 'Bodyweight squats', cue: 'Sit back, chest up' },
  { name: 'Alternating reverse lunges', cue: 'No weights, step softly' },
  { name: 'Incline or wall push-ups', cue: 'Straight line, easy pace' },
];

export const COOLDOWN: Drill[] = [
  { name: 'Chest stretch', cue: 'Hands behind you, lift gently' },
  { name: 'Hip flexor stretch', cue: 'Half kneel, tuck hips under. Swap halfway' },
  { name: 'Hamstring stretch', cue: 'Heel forward, hinge. Swap halfway' },
  { name: 'Lat stretch', cue: 'Reach up and over. Swap halfway' },
];

/** Which drill is showing, sharing the step's time equally between them. */
export const drillAt = (count: number, seconds: number, left: number) =>
  Math.min(count - 1, Math.floor(((seconds - left) * count) / seconds));

type Area = 'chest' | 'back' | 'shoulders' | 'arms' | 'lower' | 'core';

/** Extra drills that prepare each area. Added after the two general ones. */
const WARMUP_FOR: Record<Area, Drill[]> = {
  chest: [
    { name: 'Incline or wall push-ups', cue: 'Straight line, easy pace' },
    { name: 'Open-arm hugs', cue: 'Arms wide, squeeze the chest' },
    { name: 'Shoulder blade squeezes', cue: 'Pull back and down, hold 2 seconds' },
  ],
  back: [
    { name: 'Hip hinges', cue: 'No weights, flat back' },
    { name: 'Cat and cow', cue: 'On hands and knees, round then lift' },
    { name: 'Band-free pull-aparts', cue: 'Arms out front, pull wide and squeeze' },
  ],
  shoulders: [
    { name: 'Shoulder rolls', cue: 'Big slow circles, both ways' },
    { name: 'Wall slides', cue: 'Back to wall, slide arms up and down' },
    { name: 'Light front raises', cue: 'No weights, thumbs up, to shoulder height' },
  ],
  arms: [
    { name: 'Wrist circles', cue: 'Slow, both directions' },
    { name: 'Elbow bends', cue: 'Palms up, curl with no weight' },
    { name: 'Light push-ups', cue: 'Elbows tucked, easy pace' },
  ],
  lower: [
    { name: 'Bodyweight squats', cue: 'Sit back, chest up' },
    { name: 'Alternating reverse lunges', cue: 'No weights, step softly' },
    { name: 'Glute bridges', cue: 'Squeeze at the top, no weights' },
    { name: 'Leg swings', cue: 'Hold a wall, swing front to back' },
  ],
  core: [
    { name: 'Cat and cow', cue: 'On hands and knees, round then lift' },
    { name: 'Dead bug, no weights', cue: 'Low back stays flat on the floor' },
    { name: 'Torso twists', cue: 'Feet planted, rotate gently' },
  ],
};

const COOLDOWN_FOR: Record<Area, Drill[]> = {
  chest: [{ name: 'Chest stretch', cue: 'Hands behind you, lift gently' }, { name: 'Doorway stretch', cue: 'Forearm on the frame, lean through' }],
  back: [{ name: 'Lat stretch', cue: 'Reach up and over. Swap halfway' }, { name: "Child's pose", cue: 'Sit back, arms long, breathe' }],
  shoulders: [{ name: 'Cross-body shoulder stretch', cue: 'Pull the arm across. Swap halfway' }, { name: 'Neck release', cue: 'Ear to shoulder, relax. Swap halfway' }],
  arms: [{ name: 'Triceps stretch', cue: 'Hand down your back. Swap halfway' }, { name: 'Wrist stretch', cue: 'Palm out, fingers back. Swap halfway' }],
  lower: [{ name: 'Hip flexor stretch', cue: 'Half kneel, tuck hips under. Swap halfway' }, { name: 'Hamstring stretch', cue: 'Heel forward, hinge. Swap halfway' }, { name: 'Quad stretch', cue: 'Heel to glute, knees together. Swap halfway' }],
  core: [{ name: 'Cobra stretch', cue: 'Press up gently, hips on the floor' }, { name: "Child's pose", cue: 'Sit back, arms long, breathe' }],
};

const AREAS: Area[] = ['chest', 'back', 'shoulders', 'arms', 'lower', 'core'];
const covers = (tile: string): Area[] => (tile === 'full_body' ? AREAS : tile === 'upper' ? ['chest', 'back', 'shoulders', 'arms'] : AREAS.includes(tile as Area) ? [tile as Area] : []);

/** Takes drills from each area in turn so every chosen area gets a share, without repeating a name. */
function pick(base: Drill[], from: Drill[][], max: number): Drill[] {
  const out = [...base];
  const seen = new Set(out.map((d) => d.name));
  for (let round = 0; out.length < max; round++) {
    let added = false;
    for (const list of from) {
      const d = list[round];
      if (d && !seen.has(d.name) && out.length < max) {
        out.push(d);
        seen.add(d.name);
        added = true;
      }
    }
    if (!added) break;
  }
  return out;
}

/** Warm-up for the areas being trained: two general drills, then drills for those areas. */
export function warmupFor(tiles: string[]): Drill[] {
  const areas = [...new Set(tiles.flatMap(covers))];
  if (areas.length === 0 || areas.length === AREAS.length) return WARMUP;
  return pick(WARMUP.slice(0, 2), areas.map((a) => WARMUP_FOR[a]), 6);
}

/** Cool-down stretches for the areas trained. */
export function cooldownFor(tiles: string[]): Drill[] {
  const areas = [...new Set(tiles.flatMap(covers))];
  if (areas.length === 0 || areas.length === AREAS.length) return COOLDOWN;
  return pick([], areas.map((a) => COOLDOWN_FOR[a]), 4);
}
