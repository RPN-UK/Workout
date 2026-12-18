import { useCalm } from '../calm';
import { useMemo } from 'react';
import type { Exercise } from '../data/types';
import { Body } from './Body';
import { FLOOR, centreOffset, frameBox, place, poseAt, type Pose } from './kinematics';
import { motionFor } from './motionFor';
import { targets } from './muscles';
import { useSeconds } from './useSeconds';

interface Props {
  move: Exercise;
  /** Show this keyframe without animating. */
  frame?: number;
  paused?: boolean;
  className?: string;
}

export function Figure({ move, frame, paused = false, className = '' }: Props) {
  const motion = motionFor(move);
  const offset = useMemo(() => centreOffset(motion), [motion]);
  // Framed to the whole movement, so it fills the space without jumping about.
  const box = useMemo(() => frameBox(motion), [motion]);
  const calm = useCalm();
  const seconds = useSeconds(frame === undefined && !paused && !calm);
  const pose: Pose = frame === undefined ? poseAt(motion, seconds) : motion.frames[frame];
  const first = place(motion.frames[0], motion, offset);
  const floor = FLOOR + 9;

  return (
    <svg viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} className={className} role="img" aria-label={`${move.name} demonstration`}>
      <line x1={box.x + 2} y1={floor} x2={box.x + box.width - 2} y2={floor} className="stroke-slate-600" strokeWidth="3" />
      {motion.prop && (
        <rect
          x={first[motion.prop.under][0] - motion.prop.width / 2}
          y={first[motion.prop.under][1] + 10}
          width={motion.prop.width}
          height={Math.max(0, floor - first[motion.prop.under][1] - 10)}
          rx="4"
          className="fill-slate-700"
        />
      )}
      <Body joints={place(pose, motion, offset)} pose={pose} motion={motion} lit={targets(move)} />
    </svg>
  );
}
