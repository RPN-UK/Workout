export function CueList({ cues }: { cues: string[] }) {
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
