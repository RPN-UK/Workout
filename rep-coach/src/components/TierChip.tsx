import type { Exercise, Tier } from '../data/types';
import { weightLabel } from '../db/weight';
import { useApp } from '../store/useApp';

const CHIP: Record<Tier, string> = {
  H: 'bg-red-600 text-white',
  M: 'bg-yellow-400 text-slate-950',
  L: 'bg-green-500 text-slate-950',
  BW: 'bg-slate-600 text-white',
};

/** The suggested weight. The colour still shows heavy, medium or light at a glance. */
export function TierChip({ move }: { move: Exercise }) {
  const settings = useApp((s) => s.settings);
  return <span className={`shrink-0 rounded-full px-3 py-1 text-lg font-bold tabular-nums ${CHIP[move.tier]}`}>{weightLabel(move, settings)}</span>;
}
