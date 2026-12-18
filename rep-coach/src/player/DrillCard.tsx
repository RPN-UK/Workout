import { cooldownFor, drillAt, warmupFor } from '../data/drills';

export function DrillCard({ kind, tiles, seconds, left }: { kind: 'warmup' | 'cooldown'; tiles: string[]; seconds: number; left: number }) {
  const drills = kind === 'warmup' ? warmupFor(tiles) : cooldownFor(tiles);
  const i = drillAt(drills.length, seconds, left);
  return (
    <section className="card flex flex-col gap-1 rounded-3xl p-4 text-center">
      <p className="label tabular-nums">
        {i + 1} of {drills.length}
      </p>
      <h2 className="text-3xl font-bold">{drills[i].name}</h2>
      <p className="text-xl text-slate-300">{drills[i].cue}</p>
    </section>
  );
}
