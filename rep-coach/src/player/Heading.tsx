import { TierChip } from '../components/TierChip';
import type { Exercise } from '../data/types';
import { RepCounter } from './RepCounter';
import type { PlayStep } from './timeline';

const TITLES: Record<Exclude<PlayStep['kind'], 'work'>, string> = {
  ready: 'Get ready',
  warmup: 'Warm up',
  rest: 'Rest',
  switch: 'Change moves',
  block_rest: 'Block rest',
  water: 'Water break',
  cooldown: 'Cool down',
};

export function Heading({ step, move, left }: { step: PlayStep; move?: Exercise; left: number }) {
  if (step.kind !== 'work' || !move) {
    return <h1 className="text-center text-4xl font-bold">{step.kind === 'work' ? '' : step.kind === 'switch' && step.side ? 'Switch sides' : TITLES[step.kind]}</h1>;
  }
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <h1 className="text-3xl font-bold">{move.name}</h1>
      <div className="flex items-center gap-4">
        <TierChip move={move} />
        <RepCounter move={move} seconds={step.seconds} left={left} />
      </div>
      {step.side && <p className="text-xl text-sky-300">{step.side === 1 ? `Side 1 of 2 · switch sides in ${left}s` : 'Side 2 of 2'}</p>}
    </div>
  );
}
