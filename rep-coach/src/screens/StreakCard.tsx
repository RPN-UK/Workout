import { useState } from 'react';
import { Icon } from '../components/Icon';
import { dayKey } from '../db/streak';
import { thisWeek, weeksInARow } from '../db/week';

/** This week's sessions against the goal, which days were trained, and weeks in a row. */
export function StreakCard({ times, goal = 3 }: { times: number[]; goal?: number }) {
  const [now] = useState(() => Date.now());
  const count = thisWeek(times, now);
  const weeks = weeksInARow(times, now, goal);
  const done = new Set(times.map(dayKey));
  const monday = new Date(now);
  monday.setHours(12, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const met = count >= goal;

  return (
    <section className="card enter flex items-center gap-4 rounded-3xl p-4 compact:p-3">
      <div className={`flex items-center gap-2 ${met ? 'text-orange-400' : 'text-slate-400'}`}>
        <Icon name="flame" className="size-9" />
        <p className="leading-none">
          <strong className="block whitespace-nowrap text-3xl font-extrabold text-white tabular-nums">
            {count}
            <span className="whitespace-nowrap text-xl text-slate-300"> of {goal}</span>
          </strong>
          <span className="whitespace-nowrap text-sm text-slate-300">{count === 0 && times.length === 0 ? 'ready when you are' : weeks > 1 ? `${weeks} weeks in a row` : 'this week'}</span>
        </p>
      </div>
      <ul className="ml-auto flex gap-1.5">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, i) => {
          const date = new Date(monday);
          date.setDate(monday.getDate() + i);
          const trained = done.has(dayKey(date.getTime()));
          const today = dayKey(date.getTime()) === dayKey(now);
          return (
            <li key={i} className="flex flex-col items-center gap-1 text-xs text-slate-300">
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
