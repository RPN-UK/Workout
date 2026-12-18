import { useEffect, useState } from 'react';
import type { SessionLog } from '../db/db';
import { Icon } from '../components/Icon';
import { MoveArt } from '../components/MoveArt';
import { Stats } from '../components/Stats';
import { Button, Page } from '../components/ui';
import { exercises } from '../data/exercises';
import { weightLabel } from '../db/weight';
import { AREAS, balance } from '../db/suggest';
import { weeksInARow } from '../db/week';
import { useApp } from '../store/useApp';
import { Calendar } from './Calendar';
import { focusLabel, tileArt } from './tiles';

const RATING = { easy: 'Could do much more', right: 'About right', hard: 'Maxed out' };

export function History() {
  const { sessions, go, removeSession, undoRemove } = useApp();
  const [removed, setRemoved] = useState<SessionLog>();
  // The undo offer lasts six seconds.
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(() => setRemoved(undefined), 6000);
    return () => clearTimeout(t);
  }, [removed]);
  const [now] = useState(() => Date.now());
  const { settings } = useApp.getState();
  const weeks = weeksInARow(sessions.map((s) => s.startedAt), now, settings.weeklyGoal ?? 3);
  const recent = [...sessions].reverse();
  const [open, setOpen] = useState<number>();
  const counts = balance(sessions, now);
  const most = Math.max(1, ...counts.values());

  return (
    <Page title="History" tab="history">
      <Stats
        items={[
          [weeks, 'weeks in a row'],
          [sessions.length, 'sessions'],
          [Math.round(sessions.reduce((sum, s) => sum + s.seconds, 0) / 60), 'minutes'],
        ]}
      />
      {sessions.length > 0 && (
        <section className="card flex flex-col gap-2 rounded-3xl p-4" aria-label="Balance, last 4 weeks">
          <p className="label">Balance, last 4 weeks</p>
          {AREAS.map((a) => (
            <div key={a} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-sm text-slate-300">{focusLabel([a])}</span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                <span className="block h-full rounded-full bg-lime-300" style={{ width: `${(counts.get(a)! / most) * 100}%` }} />
              </span>
              <span className="w-6 text-right text-sm tabular-nums text-slate-300">{counts.get(a)}</span>
            </div>
          ))}
        </section>
      )}
      <Calendar times={sessions.map((s) => s.startedAt)} />
      {recent.length === 0 && (
        <section className="card flex flex-col items-center gap-3 rounded-3xl p-6 text-center">
          <p className="text-2xl font-bold">Nothing here yet</p>
          <p className="text-slate-300">Finish a workout and it shows up here with the day it was done.</p>
          <Button variant="primary" onClick={() => go('home')}>
            Pick a workout
          </Button>
        </section>
      )}
      <ul className="flex flex-col gap-2">
        {recent.map((s) => (
          <li key={s.startedAt} className="card flex flex-wrap items-center gap-3 rounded-3xl p-3">
            <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left outline-lime-300 focus-visible:outline-2" aria-expanded={open === s.startedAt} onClick={() => setOpen(open === s.startedAt ? undefined : s.startedAt)}>
            <MoveArt id={tileArt(s.tile)} />
            <div>
            <p className="font-semibold">
              {focusLabel(s.tiles ?? [s.tile])} · {Math.round(s.seconds / 60)} min
            </p>
            <p className="text-slate-400">
              {new Date(s.startedAt).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })} · {s.kcal ? `~${s.kcal} kcal` : `${s.moves} moves`}
              {s.rating && ` · ${RATING[s.rating]}`}
            </p>
            </div>
            </button>
            <button
              type="button"
              className="ml-auto grid size-11 shrink-0 place-items-center rounded-full text-slate-300 outline-lime-300 transition-[scale] focus-visible:outline-2 active:scale-[0.96]"
              aria-label={`Delete session on ${new Date(s.startedAt).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}`}
              onClick={() => void removeSession(s.startedAt).then(setRemoved)}
            >
              <Icon name="trash" className="size-5" />
            </button>
            {open === s.startedAt && (
              <ul className="fade-in basis-full border-t border-slate-800 pt-2">
                {(s.exerciseIds ?? []).length === 0 && <li className="text-slate-400">No moves were recorded for this session.</li>}
                {(s.exerciseIds ?? []).map((id) => {
                  const move = exercises.find((e) => e.id === id);
                  const kg = s.weights?.[id];
                  return (
                    move && (
                      <li key={id} className="flex justify-between gap-2 py-0.5">
                        <span>{move.name}</span>
                        <span className="text-slate-300">{kg ? weightLabel(move, { ...settings, weightsKg: { [id]: kg } }) : ''}</span>
                      </li>
                    )
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ul>
      {removed && (
        <div role="status" className="slide-up fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-slate-800 p-3 shadow-xl">
          <p className="flex-1">Session deleted.</p>
          <Button variant="primary" className="min-h-11" onClick={() => void undoRemove(removed).then(() => setRemoved(undefined))}>
            Undo
          </Button>
        </div>
      )}
    </Page>
  );
}
