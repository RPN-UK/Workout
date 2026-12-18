import { useState } from 'react';
import { MoveArt } from '../components/MoveArt';
import { Stats } from '../components/Stats';
import { Page } from '../components/ui';
import { streak } from '../db/streak';
import { useApp } from '../store/useApp';
import { Calendar } from './Calendar';
import { focusLabel, tileArt } from './tiles';

const RATING = { easy: 'Too easy', right: 'Just right', hard: 'Too hard' };

export function History() {
  const { sessions, go } = useApp();
  const [now] = useState(() => Date.now());
  const days = streak(sessions.map((s) => s.startedAt), now);
  const recent = [...sessions].reverse();

  return (
    <Page title="History" onBack={() => go('home')}>
      <Stats
        items={[
          [days, 'day streak'],
          [sessions.length, 'sessions'],
          [Math.round(sessions.reduce((sum, s) => sum + s.seconds, 0) / 60), 'minutes'],
        ]}
      />
      <Calendar times={sessions.map((s) => s.startedAt)} />
      {recent.length === 0 && <p className="text-center text-slate-400">No sessions yet. Your first one starts the streak.</p>}
      <ul className="flex flex-col gap-2">
        {recent.map((s) => (
          <li key={s.startedAt} className="card flex items-center gap-3 rounded-3xl p-3">
            <MoveArt id={tileArt(s.tile)} />
            <div>
            <p className="font-semibold">
              {focusLabel(s.tiles ?? [s.tile])} · {Math.round(s.seconds / 60)} min
            </p>
            <p className="text-slate-400">
              {new Date(s.startedAt).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })} · {s.moves} moves
              {s.rating && ` · ${RATING[s.rating]}`}
            </p>
            </div>
          </li>
        ))}
      </ul>
    </Page>
  );
}
