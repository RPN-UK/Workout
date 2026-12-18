import { WeightStepper } from '../components/WeightStepper';
import { targetReps } from '../data/reps';
import type { Exercise } from '../data/types';
import { Demo } from '../figures/Demo';
import { CueList } from './CueList';

export function NextUp({ move, seconds, paused }: { move: Exercise; seconds: number; paused: boolean }) {
  return (
    <section className="card enter flex shrink-0 flex-col gap-2 rounded-3xl p-3">
      <p className="label">Next up</p>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{move.name}</h2>
      </div>
      <p className="text-base text-slate-300">{move.value}</p>
      <WeightStepper move={move} />
      {targetReps(move, seconds) !== undefined && <p className="text-center text-lg">Aim for {targetReps(move, seconds)} reps</p>}
      <Demo key={move.id} move={move} paused={paused} className="h-[16dvh] min-h-24 w-full short:hidden" />
      <CueList cues={move.cues} />
    </section>
  );
}
