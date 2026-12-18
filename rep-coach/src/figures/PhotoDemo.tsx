import { photoUrl } from '../data/photos';
import type { Exercise } from '../data/types';
import { useSeconds } from './useSeconds';

const HOLD = 1.6;

/** Swaps between the start and finish photo, labelled so you know which is which. */
export function PhotoDemo({ move, paused = false, className = '' }: { move: Exercise; paused?: boolean; className?: string }) {
  const showing = Math.floor(useSeconds(!paused) / HOLD) % 2;
  return (
    <div className={`relative ${className}`}>
      {([0, 1] as const).map((i) => (
        <img
          key={i}
          src={photoUrl(move.id, i)}
          alt={`${move.name}, ${i ? 'finish' : 'start'} position`}
          className={`absolute inset-0 size-full rounded-2xl object-contain transition-opacity duration-300 ${showing === i ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      <span className="label absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/80 px-3 text-white">{showing ? 'Finish' : 'Start'}</span>
    </div>
  );
}
