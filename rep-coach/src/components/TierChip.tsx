import type { Exercise, Tier } from '../data/types';
import { weightLabel } from '../db/weight';
import { useApp } from '../store/useApp';

/** A coloured dot and a word-free load cue: the chip itself stays neutral so colour never carries the meaning alone. */
const DOT: Record<Tier, [colour: string, word: string, bars: number]> = {
  H: ['bg-red-500', 'heavy', 3],
  M: ['bg-yellow-400', 'medium', 2],
  L: ['bg-green-500', 'light', 1],
  BW: ['bg-slate-400', 'bodyweight', 0],
};

export function TierChip({ move }: { move: Exercise }) {
  const settings = useApp((s) => s.settings);
  const [colour, word, bars] = DOT[move.tier];
  const label = weightLabel(move, settings);
  return (
    <span className="flex shrink-0 items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-lg font-bold tabular-nums ring-1 ring-white/10" aria-label={`${label}, ${word}`}>
      <span aria-hidden className="flex items-end gap-0.5">
        {[1, 2, 3].map((n) => (
          <span key={n} className={`w-1 rounded-sm ${n <= bars ? colour : 'bg-slate-600'}`} style={{ height: 6 + n * 4 }} />
        ))}
      </span>
      {label}
    </span>
  );
}
