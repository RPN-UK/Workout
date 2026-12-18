import { repAt, targetReps } from '../data/reps';
import type { Exercise } from '../data/types';

/** A pace guide, not a sensor: it counts at a controlled tempo for you to follow. */
export function RepCounter({ move, seconds, left }: { move: Exercise; seconds: number; left: number }) {
  const total = targetReps(move, seconds);
  if (total === undefined) return <p className="text-2xl font-bold text-lime-300">Hold</p>;
  return (
    <p className="text-2xl font-bold text-lime-300 tabular-nums">
      Rep {repAt(move, seconds, seconds - left)} <span className="text-lg text-slate-400">of {total}</span>
    </p>
  );
}
