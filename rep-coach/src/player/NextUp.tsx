import { WeightStepper } from '../components/WeightStepper';
import { targetReps } from '../data/reps';
import type { Exercise } from '../data/types';
import { Demo } from '../figures/Demo';
import { CueList } from './CueList';

export function NextUp({ move, seconds, paused }: { move: Exercise; seconds: number; paused: boolean }) {
  return (
    <section className="card enter flex flex-col gap-2 rounded-3xl p-3">
      <p className="label">Next up</p>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{move.name}</h2>
      </div>
      <WeightStepper move={move} />
      {targetReps(move, seconds) !== undefined && <p className="text-center text-lg">Aim for {targetReps(move, seconds)} reps</p>}
      <Demo key={move.id} move={move} paused={paused} className="h-[20dvh] w-full" />
      <CueList cues={move.cues} />
    </section>
  );
}
