import { useMemo } from 'react';
import { lastWeights } from '../db/lastTime';
import type { Exercise } from '../data/types';
import { holding } from '../data/weights';
import { fromKg } from '../db/units';
import { stepKg, suggestedKg, weightLabel } from '../db/weight';
import { useApp } from '../store/useApp';
import { Button } from './ui';

/** Change the weight for a move. The choice is remembered. */
export function WeightStepper({ move }: { move: Exercise }) {
  const { settings, sessions, update } = useApp();
  const lastKg = useMemo(() => lastWeights(sessions).get(move.id), [sessions, move.id]);
  const kg = suggestedKg(move, settings);
  if (kg === undefined) return null;
  const set = (direction: 1 | -1) =>
    update({ weightsKg: { ...settings.weightsKg, [move.id]: stepKg(kg, direction, settings.units) } });

  return (
    <div className="flex items-center gap-3">
      <Button className="w-16 px-0! text-2xl" aria-label="Lighter" onClick={() => set(-1)}>
        −
      </Button>
      <p className="flex-1 text-center">
        <span className="block text-2xl font-bold tabular-nums">{weightLabel(move, settings)}</span>
        <span className="block text-sm text-slate-400">{holding(move)}</span>
        {lastKg !== undefined && <span className="block text-sm text-slate-300">Last time: {fromKg(lastKg, settings.units)} {settings.units}</span>}
      </p>
      <Button className="w-16 px-0! text-2xl" aria-label="Heavier" onClick={() => set(1)}>
        +
      </Button>
    </div>
  );
}
