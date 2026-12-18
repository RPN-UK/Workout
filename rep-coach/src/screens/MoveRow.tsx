import { useState } from 'react';
import { TierChip } from '../components/TierChip';
import { Button } from '../components/ui';
import { WeightStepper } from '../components/WeightStepper';
import { exercises } from '../data/exercises';
import { PHOTOS } from '../data/photos';
import { swapOptions } from '../engine/swap';
import { Figure } from '../figures/Figure';
import { FormGuide } from '../figures/FormGuide';
import { useApp } from '../store/useApp';

export function MoveRow({ id, open, onToggle }: { id: string; open: boolean; onToggle: () => void }) {
  const { workout, settings, swap } = useApp();
  const [picking, setPicking] = useState(false);
  const move = exercises.find((e) => e.id === id)!;
  const options = picking ? swapOptions(workout!.steps, id, settings.level, settings) : [];

  return (
    <div className="card rounded-3xl p-2">
      <button type="button" className="flex min-h-14 w-full items-center gap-3 text-left transition-[scale] active:scale-[0.96]" aria-expanded={open} onClick={onToggle}>
        <span className="rounded-2xl bg-slate-950/60">
          <Figure move={move} frame={1} className="size-14" />
        </span>
        <span className="flex-1 text-lg leading-tight font-semibold">{move.name}</span>
        <TierChip move={move} />
      </button>
      {open && (
        <div className="fade-in flex flex-col gap-2 p-2">
          <p className="text-slate-300">
            {move.focus}
            {move.unilateral && ' · switch sides'}
          </p>
          <p className="rounded-2xl bg-slate-950/60 p-3">
            <span className="label block">Why it is here</span>
            {move.value}
            {move.secondary.length > 0 && <span className="mt-1 block text-slate-300">Also works: {move.secondary.join(', ')}.</span>}
          </p>
          {!PHOTOS.has(move.id) && <Figure key={move.id} move={move} className="mx-auto h-56 w-full" />}
          <WeightStepper move={move} />
          <FormGuide move={move} />
          <ul className="list-disc pl-5">
            {move.cues.map((cue) => (
              <li key={cue}>{cue}</li>
            ))}
          </ul>
          <Button onClick={() => setPicking(!picking)}>{picking ? 'Keep this move' : 'Swap'}</Button>
          {picking && options.length === 0 && <p className="text-slate-400">No other move fits here.</p>}
          {options.map((option) => (
            <Button key={option.id} variant="ghost" className="text-left" onClick={() => swap(id, option.id)}>
              {option.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
