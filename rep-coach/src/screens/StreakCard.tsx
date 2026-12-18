import { useState } from 'react';
import { Icon } from '../components/Icon';
import { dayKey, streak } from '../db/streak';

/** The current streak and which days of this week had a session. */
export function StreakCard({ times }: { times: number[] }) {
  const [now] = useState(() => Date.now());
  const days = streak(times, now);
  const done = new Set(times.map(dayKey));
  const monday = new Date(now);
  monday.setHours(12, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return (
    <section className="card enter flex items-center gap-4 rounded-3xl p-4">
      <div className={`flex items-center gap-2 ${days ? 'text-orange-400' : 'text-slate-500'}`}>
        <Icon name="flame" className="size-9" />
        <p className="leading-none">
          <strong className="block text-3xl font-extrabold text-white tabular-nums">{days}</strong>
          <span className="text-sm text-slate-400">day streak</span>
        </p>
      </div>
      <ul className="ml-auto flex gap-1.5">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, i) => {
          const date = new Date(monday);
          date.setDate(monday.getDate() + i);
          const trained = done.has(dayKey(date.getTime()));
          const today = dayKey(date.getTime()) === dayKey(now);
          return (
            <li key={i} className="flex flex-col items-center gap-1 text-xs text-slate-400">
              {letter}
              <span
                className={`grid size-6 place-items-center rounded-full ${trained ? 'primary' : 'bg-slate-800'} ${today ? 'ring-2 ring-lime-300/70' : ''}`}
                aria-label={trained ? 'trained' : 'not trained'}
              >
                {trained && <Icon name="check" className="size-4" />}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
