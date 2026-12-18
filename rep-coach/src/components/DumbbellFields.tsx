import { fromKg, toKg } from '../db/units';
import type { Settings } from '../db/db';

const LABELS = ['Largest', 'Middle', 'Smallest'];

export function DumbbellFields({ value, units, onChange }: { value: Settings['dumbbellsKg']; units: Settings['units']; onChange: (v: Settings['dumbbellsKg']) => void }) {
  const set = (i: number, text: string) => {
    const next: [number, number, number] = [...(value ?? [0, 0, 0])];
    next[i] = toKg(Math.max(0, Number(text) || 0), units);
    onChange(next.some(Boolean) ? next : undefined);
  };
  return (
    <div className="grid grid-cols-3 gap-2">
      {LABELS.map((label, i) => (
        <label key={label} className="flex flex-col justify-between gap-1 text-base text-slate-300">
          {label}<span className="block text-sm text-slate-400">{units}</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            className="min-h-14 w-full rounded-xl bg-slate-800 px-3 text-xl text-white"
            value={value?.[i] ? fromKg(value[i], units) : ''}
            onChange={(e) => set(i, e.target.value)}
          />
        </label>
      ))}
    </div>
  );
}
