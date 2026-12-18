
const RADIUS = 90;
const LENGTH = 2 * Math.PI * RADIUS;

export function Ring({ stroke, left, remaining, dim = false }: { stroke: string; left: number; remaining: number; dim?: boolean }) {
  const text = left >= 60 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : String(left);
  return (
    <svg viewBox="0 0 200 200" className={`mx-auto aspect-square w-[min(60vw,25dvh)] shrink-0 short:w-[min(52vw,26dvh)] short-landscape:w-[min(30vw,27dvh)] ${dim ? 'opacity-40' : ''}`} role="timer" aria-label={`${left} seconds left`}>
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
        className={`transition-[stroke-dashoffset] duration-200 ease-linear ${stroke}`}
      />
      <text x="100" y="100" textAnchor="middle" dominantBaseline="central" className={`fill-white font-bold tabular-nums ${text.length > 2 ? 'text-[68px]' : 'text-[96px]'}`}>
        {text}
      </text>
    </svg>
  );
}
