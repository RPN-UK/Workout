/** Dumbbell mark plus the app name. */
export function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 512 512" className="size-8" aria-hidden>
        <defs>
          <linearGradient id="mark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9f99d" />
            <stop offset="1" stopColor="#84cc16" />
          </linearGradient>
        </defs>
        <g fill="url(#mark)">
          <rect x="150" y="236" width="212" height="40" rx="14" />
          <rect x="104" y="170" width="52" height="172" rx="20" />
          <rect x="356" y="170" width="52" height="172" rx="20" />
          <rect x="64" y="204" width="48" height="104" rx="18" />
          <rect x="400" y="204" width="48" height="104" rx="18" />
        </g>
      </svg>
      <span className="sr-only">Rep Coach</span>
      <span aria-hidden>
        Rep<span className="text-lime-400"> Coach</span>
      </span>
    </span>
  );
}
