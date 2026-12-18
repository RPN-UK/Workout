import type { ReactNode } from 'react';

/** A titled card that groups related settings. */
export function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="label">{title}</h2>
      <div className="card flex flex-col gap-3 rounded-3xl p-4">{children}</div>
      {hint && <p className="text-sm text-slate-300">{hint}</p>}
    </section>
  );
}

/** Two or three buttons where exactly one is chosen. */
export function Segments<T extends string | number>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-slate-950/60 p-1">
      {options.map(([v, text]) => (
        <button
          key={String(v)}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={`min-h-12 rounded-xl px-1 text-base font-semibold outline-lime-300 transition-colors focus-visible:outline-2 ${value === v ? 'bg-lime-400 text-slate-950' : 'text-slate-200'}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
