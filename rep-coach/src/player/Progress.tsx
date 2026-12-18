import { toBlocks } from '../engine/summary';
import type { Step } from '../engine/types';
import type { PlayStep } from './timeline';

export function Progress({ workout, step }: { workout: Step[]; step: PlayStep }) {
  const blocks = toBlocks(workout);
  const current = blocks.find((b) => b.block === step.block);
  const past = step.block > blocks.length;
  const name = current?.finisher ? 'Finisher' : current ? `Block ${current.block} of ${blocks.filter((b) => !b.finisher).length}` : undefined;
  // Between blocks there is no current move to count.
  const onMove = step.kind === 'work' || step.kind === 'rest' || step.kind === 'switch';
  const label = current
    ? !onMove
      ? name
      : `${name} · Move ${step.indexInBlock + 1} of ${current.moves.length}${current.rounds > 1 ? ` · Round ${step.round} of ${current.rounds}` : ''}`
    : past
      ? 'Cool-down'
      : step.kind === 'warmup' ? 'Warm-up' : 'Get ready';

  return (
    <div className="flex flex-col gap-2">
      <p className="text-center text-base font-medium text-slate-300 tabular-nums">{label}</p>
      <div className="flex gap-1" aria-hidden>
        {blocks.map((b) => (
          <span key={b.block} className={`h-2 flex-1 rounded-full ${b.block < step.block ? 'bg-lime-400' : b.block === step.block ? 'bg-white' : 'bg-white/15'}`} />
        ))}
      </div>
    </div>
  );
}
