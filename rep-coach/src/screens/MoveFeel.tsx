import { useRef, useState } from 'react';
import { exercises } from '../data/exercises';
import { fromKg } from '../db/units';
import { stepKg } from '../db/weight';
import { useApp } from '../store/useApp';

type Feel = -1 | 0 | 1;
const NEXT: Record<string, Feel> = { '0': 1, '1': -1, '-1': 0 };

/** Tap a move to say it felt easy (heavier next time) or too heavy (lighter). Tap again to cycle back. */
export function MoveFeel({ weights }: { weights: Record<string, number> }) {
  const { settings, update } = useApp();
  const [feel, setFeel] = useState<Record<string, Feel>>({});
  // What you had set for each move before this screen, so a third tap puts it back.
  const original = useRef(settings.weightsKg);
  const ids = Object.keys(weights).filter((id) => exercises.some((e) => e.id === id));
  if (ids.length === 0) return null;

  const choose = (id: string) => {
    const next = NEXT[String(feel[id] ?? 0)];
    setFeel({ ...feel, [id]: next });
    const kept = { ...(settings.weightsKg ?? {}) };
    if (next === 0) {
      if (original.current?.[id] === undefined) delete kept[id];
      else kept[id] = original.current[id];
    } else kept[id] = stepKg(weights[id], next, settings.units);
    update({ weightsKg: kept });
  };

  return (
    <section className="card enter flex flex-col gap-2 rounded-3xl p-4" aria-label="How each move felt">
      <p className="label">Any move too easy or too heavy?</p>
      <ul className="flex flex-col gap-1">
        {ids.map((id) => {
          const move = exercises.find((e) => e.id === id)!;
          const f = feel[id] ?? 0;
          const kg = f === 0 ? weights[id] : stepKg(weights[id], f, settings.units);
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => choose(id)}
                className="flex min-h-12 w-full items-center justify-between gap-2 rounded-2xl bg-slate-950/60 px-3 text-left outline-lime-300 transition-[scale] focus-visible:outline-2 active:scale-[0.96]"
              >
                <span>{move.name}</span>
                <span className={`shrink-0 text-sm font-semibold ${f === 1 ? 'text-lime-300' : f === -1 ? 'text-sky-300' : 'text-slate-400'}`}>
                  {f === 0 ? 'Felt right' : f === 1 ? `Easy: ${fromKg(kg, settings.units)} ${settings.units} next` : `Heavy: ${fromKg(kg, settings.units)} ${settings.units} next`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
