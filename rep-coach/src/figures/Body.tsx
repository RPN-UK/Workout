import { HEAD_RADIUS, type Joints, type Motion, type Point, type Pose } from './kinematics';
import type { Part } from './muscles';

const xy = (p: Point) => p.map((n) => n.toFixed(1)).join(',');

/** The toes point a quarter turn forward from the shin. */
function toe([kx, ky]: Point, [fx, fy]: Point): Point {
  const length = Math.hypot(fx - kx, fy - ky) || 1;
  return [fx + ((fy - ky) / length) * 11, fy - ((fx - kx) / length) * 11];
}

function Dumbbell({ at: [x, y] }: { at: Point }) {
  return (
    <g className="fill-sky-400 stroke-slate-950" strokeWidth="1.5">
      <rect x={x - 11} y={y - 2} width="22" height="4" />
      <rect x={x - 14} y={y - 8} width="7" height="16" rx="2" />
      <rect x={x + 7} y={y - 8} width="7" height="16" rx="2" />
    </g>
  );
}

/** A solid figure. Target muscles are lime, the far arm and leg are darker. */
export function Body({ joints: j, pose, motion, lit }: { joints: Joints; pose: Pose; motion: Motion; lit: Set<Part> }) {
  const side = motion.view === 'side';

  // A dark edge under each limb keeps it readable where it crosses the body.
  const limb = (part: Part | undefined, width: number, far: boolean, a: Point, b: Point) => {
    const on = part && lit.has(part);
    const colour = on ? (far ? 'stroke-lime-600' : 'stroke-lime-400') : far ? 'stroke-slate-500' : 'stroke-slate-200';
    return (
      <>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-slate-950" strokeWidth={width + 3} />
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className={colour} strokeWidth={width} />
      </>
    );
  };
  const arm = (far: boolean, shoulder: Point, elbow: Point, hand: Point) => (
    <>
      {limb('upperArms', 11, far, shoulder, elbow)}
      {limb('forearms', 8, far, elbow, hand)}
    </>
  );
  const leg = (far: boolean, hip: Point, knee: Point, foot: Point) => (
    <>
      {limb('thighs', 15, far, hip, knee)}
      {limb('shins', 11, far, knee, foot)}
      {side && limb(undefined, 7, far, foot, toe(knee, foot))}
    </>
  );
  const hipOf = (s: 1 | -1): Point => (side ? j.hip : [j.hip[0] + 8 * s, j.hip[1]]);
  // Facing direction, so you can tell face up from face down.
  const facing = ((pose.torso - 90) * Math.PI) / 180;

  return (
    <g strokeLinecap="round">
      {leg(true, hipOf(-1), j.knee2, j.foot2)}
      {arm(true, j.shoulder2, j.elbow2, j.hand2)}
      {motion.weights === 'both' && <Dumbbell at={j.hand2} />}
      {!side && (
        <polygon points={[j.shoulder2, j.shoulder, hipOf(1), hipOf(-1)].map(xy).join(' ')} className="fill-slate-300 stroke-slate-300" strokeWidth="9" strokeLinejoin="round" />
      )}
      {limb('abs', side ? 18 : 16, false, j.hip, j.mid)}
      {limb('chest', side ? 22 : 20, false, j.mid, j.neck)}
      {lit.has('glutes') && <circle cx={j.hip[0]} cy={j.hip[1]} r="10" className="fill-lime-400" />}
      {leg(false, hipOf(1), j.knee, j.foot)}
      {side && <line x1={j.head[0]} y1={j.head[1]} x2={j.head[0] + 14 * Math.sin(facing)} y2={j.head[1] + 14 * Math.cos(facing)} className="stroke-slate-200" strokeWidth="6" />}
      <circle cx={j.head[0]} cy={j.head[1]} r={HEAD_RADIUS} className="fill-slate-200" />
      {arm(false, j.shoulder, j.elbow, j.hand)}
      {lit.has('shoulders') && <circle cx={j.shoulder[0]} cy={j.shoulder[1]} r="8" className="fill-lime-400" />}
      {lit.has('shoulders') && !side && <circle cx={j.shoulder2[0]} cy={j.shoulder2[1]} r="8" className="fill-lime-400" />}
      {motion.weights !== 'none' && <Dumbbell at={j.hand} />}
    </g>
  );
}
