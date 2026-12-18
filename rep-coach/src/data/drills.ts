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
