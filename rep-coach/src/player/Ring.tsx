import type { PlayStep } from './timeline';

const COLOUR: Partial<Record<PlayStep['kind'], string>> = { work: 'stroke-lime-400', water: 'stroke-sky-400' };
const RADIUS = 90;
const LENGTH = 2 * Math.PI * RADIUS;

export function Ring({ kind, left, remaining, dim = false }: { kind: PlayStep['kind']; left: number; remaining: number; dim?: boolean }) {
  const text = left >= 60 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : String(left);
  return (
    <svg viewBox="0 0 200 200" className={`mx-auto w-44 max-w-full shrink-0 ${dim ? 'opacity-40' : ''}`} role="timer" aria-label={`${left} seconds left`}>
      <circle cx="100" cy="100" r={RADIUS} fill="none" strokeWidth="14" className="stroke-white/10" />
      <circle
        cx="100"
        cy="100"
        r={RADIUS}
        fill="none"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={LENGTH}
        strokeDashoffset={LENGTH * (1 - remaining)}
        transform="rotate(-90 100 100)"
        className={`transition-[stroke-dashoffset] duration-200 ease-linear ${COLOUR[kind] ?? 'stroke-slate-500'}`}
      />
      <text x="100" y="100" textAnchor="middle" dominantBaseline="central" className="fill-white text-7xl font-bold tabular-nums">
        {text}
      </text>
    </svg>
  );
}
