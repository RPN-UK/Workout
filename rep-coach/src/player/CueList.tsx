/** All cues as a list, or with `only`, just that one, large, for a glance from across the room. */
export function CueList({ cues, only }: { cues: string[]; only?: number }) {
  if (only !== undefined) {
    return (
      <p className="card flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-xl leading-snug font-semibold">
        <span aria-hidden className="text-sm font-bold text-lime-400 tabular-nums">
          {only + 1}/{cues.length}
        </span>
        {cues[only]}
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-1 text-lg">
      {cues.map((cue, i) => (
        <li key={cue} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-1">
          <span aria-hidden className="text-sm font-bold text-lime-400 tabular-nums">
            {i + 1}
          </span>
          {cue}
        </li>
      ))}
    </ul>
  );
}
