import { useState } from 'react';
import { Button } from '../components/ui';
import { dayKey } from '../db/streak';

export function Calendar({ times }: { times: number[] }) {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const done = new Set(times.map(dayKey));
  const year = month.getFullYear();
  const m = month.getMonth();
  const blanks = (month.getDay() + 6) % 7; // weeks start on Monday
  const length = new Date(year, m + 1, 0).getDate();
  const move = (by: number) => setMonth(new Date(year, m + by, 1));

  return (
    <section className="card rounded-3xl p-3">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => move(-1)} aria-label="Previous month">
          ←
        </Button>
        <h2 className="text-lg font-semibold">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
        <Button variant="ghost" onClick={() => move(1)} aria-label="Next month">
          →
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i} className="text-slate-500">
            {d}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length }, (_, i) => {
          const trained = done.has(dayKey(new Date(year, m, i + 1, 12).getTime()));
          return (
            <span key={i} className={`rounded-full py-2 tabular-nums ${trained ? 'primary font-bold' : ''}`} aria-label={trained ? `${i + 1}, trained` : undefined}>
              {i + 1}
            </span>
          );
        })}
      </div>
    </section>
  );
}
