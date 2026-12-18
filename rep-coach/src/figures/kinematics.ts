/** Angles are in degrees: 0 points down, 90 forward (right), 180 up, 270 back. */
export type Limb = [upper: number, lower: number];

export interface Pose {
  torso: number;
  arm: Limb;
  leg: Limb;
  /** The far arm and leg. They copy the near ones unless set. */
  arm2?: Limb;
  leg2?: Limb;
  /** Raises the whole figure off the floor. */
  lift?: number;
  /** Moves the whole figure forward. */
  dx?: number;
  /** Raises the shoulders only. */
  shrug?: number;
}

export interface Prop {
  /** A box from this joint of the first frame down to the floor. */
  under: JointName;
  width: number;
}

export interface Motion {
  view: 'side' | 'front';
  frames: Pose[];
  /** Which hands hold a dumbbell. */
  weights: 'both' | 'near' | 'none';
  prop?: Prop;
}

export type Point = [number, number];
export type JointName = 'head' | 'neck' | 'mid' | 'hip' | 'shoulder' | 'elbow' | 'hand' | 'knee' | 'foot' | 'shoulder2' | 'elbow2' | 'hand2' | 'knee2' | 'foot2';
export type Joints = Record<JointName, Point>;

export const SIZE = 200;
export const FLOOR = 184;
export const HEAD_RADIUS = 11;

const step = ([x, y]: Point, angle: number, length: number): Point => {
  const r = (angle * Math.PI) / 180;
  return [x + length * Math.sin(r), y + length * Math.cos(r)];
};

/** Joint positions with the hip at the origin. */
export function solve(pose: Pose, view: Motion['view']): Joints {
  const front = view === 'front';
  const hip: Point = [0, 0];
  const mid = step(hip, pose.torso, 24);
  const neck = step(hip, pose.torso, 48 + (pose.shrug ?? 0));
  const head = step(neck, pose.torso, HEAD_RADIUS + 4);

  // From the front, the second side is a mirror image and the body has width.
  const limbs = (side: 1 | -1) => {
    const arm = side === 1 ? pose.arm : (pose.arm2 ?? pose.arm);
    const leg = side === 1 ? pose.leg : (pose.leg2 ?? pose.leg);
    const turn = front ? side : 1;
    const shoulder: Point = front ? [neck[0] + 14 * side, neck[1]] : neck;
    const root: Point = front ? [hip[0] + 8 * side, hip[1]] : hip;
    const elbow = step(shoulder, arm[0] * turn, 26);
    const knee = step(root, leg[0] * turn, 36);
    return { shoulder, elbow, hand: step(elbow, arm[1] * turn, 24), knee, foot: step(knee, leg[1] * turn, 34) };
  };

  const near = limbs(1);
  const far = limbs(-1);
  return {
    head, neck, mid, hip, ...near,
    shoulder2: far.shoulder, elbow2: far.elbow, hand2: far.hand, knee2: far.knee, foot2: far.foot,
  };
}

const shift = (j: Joints, dx: number, dy: number): Joints =>
  Object.fromEntries(Object.entries(j).map(([k, [x, y]]) => [k, [x + dx, y + dy]])) as Joints;

const lowest = (j: Joints) => Math.max(...Object.values(j).map((p) => p[1]), j.head[1] + HEAD_RADIUS);

/** One horizontal offset for the whole motion, so the figure does not slide about. */
export function centreOffset(motion: Motion): number {
  const xs = motion.frames.flatMap((f) => Object.values(solve(f, motion.view)).map((p) => p[0]));
  return SIZE / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
}

/** Positions on screen, with the lowest point resting on the floor. */
export function place(pose: Pose, motion: Motion, offset = centreOffset(motion)): Joints {
  const joints = solve(pose, motion.view);
  return shift(joints, offset + (pose.dx ?? 0), FLOOR - lowest(joints) - (pose.lift ?? 0));
}

/** The area the whole motion uses, with room for limbs, head and dumbbells. */
export function frameBox(motion: Motion) {
  const offset = centreOffset(motion);
  const placed = motion.frames.map((f) => place(f, motion, offset));
  const points = placed.flatMap((j) => Object.values(j));
  const pad = 17;
  const left = Math.min(...points.map((p) => p[0])) - pad;
  const right = Math.max(...points.map((p) => p[0])) + pad;
  const top = Math.min(...points.map((p) => p[1])) - pad;
  // Never zoom in so far that a small pose looks giant.
  const width = Math.max(right - left, 100);
  return { x: (left + right - width) / 2, y: top, width, height: FLOOR + 13 - top };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Turns the short way round, so 350 to 10 is 20 degrees. */
const turn = (a: number, b: number, t: number) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;
const limb = (a: Limb, b: Limb, t: number): Limb => [turn(a[0], b[0], t), turn(a[1], b[1], t)];

export function between(a: Pose, b: Pose, t: number): Pose {
  return {
    torso: turn(a.torso, b.torso, t),
    arm: limb(a.arm, b.arm, t),
    leg: limb(a.leg, b.leg, t),
    arm2: limb(a.arm2 ?? a.arm, b.arm2 ?? b.arm, t),
    leg2: limb(a.leg2 ?? a.leg, b.leg2 ?? b.leg, t),
    dx: mix(a.dx ?? 0, b.dx ?? 0, t),
    lift: mix(a.lift ?? 0, b.lift ?? 0, t),
    shrug: mix(a.shrug ?? 0, b.shrug ?? 0, t),
  };
}

export const SECONDS_PER_MOVE = 1.6;

/** The pose at a time: out through the frames and back again, easing at each one. */
export function poseAt(motion: Motion, seconds: number): Pose {
  const { frames } = motion;
  const spans = frames.length - 1;
  if (spans === 0) return frames[0];
  const phase = (seconds / SECONDS_PER_MOVE) % (spans * 2);
  const along = phase <= spans ? phase : spans * 2 - phase;
  const i = Math.min(Math.floor(along), spans - 1);
  // Rest briefly at each position so it can be read.
  const t = Math.min(1, Math.max(0, (along - i - 0.2) / 0.6));
  return between(frames[i], frames[i + 1], t * t * (3 - 2 * t));
}
