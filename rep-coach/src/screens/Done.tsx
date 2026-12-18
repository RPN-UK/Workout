import { useState } from 'react';
import { Celebrate } from '../components/Celebrate';
import { Stats } from '../components/Stats';
import { Button, Page, stagger } from '../components/ui';
import { UpdateChip } from '../components/UpdateChip';
import { exercises } from '../data/exercises';
import { weightLabel } from '../db/weight';
import { newBests } from '../db/lastTime';
import { thisWeek } from '../db/week';
import { ratingHint, type Rating } from '../engine/level';
import { useApp } from '../store/useApp';
import { MoveFeel } from './MoveFeel';
import { DumbbellCard } from './DumbbellCard';

const RATINGS: [Rating, string][] = [
  ['easy', 'Could do much more'],
  ['right', 'About right'],
  ['hard', 'Maxed out'],
];

export function Done() {
  const { finished, workout, sessions, settings, rate, go } = useApp();
  const [now] = useState(() => Date.now());
  if (!finished) return null;
  // Less than half done: too little to judge the level by.
  const early = !!workout && finished.completedSteps < workout.steps.length / 2;
  const bests = early ? [] : newBests(sessions.filter((s) => s.startedAt !== finished.startedAt), finished);
  const askWeights = sessions.length === 1 && !settings.dumbbellsAsked;

  return (
    <Page
      title="Done"
      footer={
        early ? (
          <Button variant="primary" className="min-h-20 rounded-3xl text-2xl" onClick={() => go('home')}>
            Done
          </Button>
        ) : (
        <>
          <h2 className="label text-center">How hard was it overall?</h2>
          <div className="grid grid-cols-3 gap-2">
            {RATINGS.map(([rating, label]) => (
              <Button key={rating} variant={rating === 'right' ? 'primary' : 'secondary'} className="min-h-20 rounded-3xl px-1! leading-tight" onClick={() => void rate(rating)}>
                {label}
                <span className="block text-sm font-medium opacity-70">{ratingHint(settings, rating)}</span>
              </Button>
            ))}
          </div>
          <Button variant="ghost" className="text-base" onClick={() => go('home')}>
            Skip rating
          </Button>
        </>
        )
      }
    >
      <UpdateChip />
      <div className="flex flex-col items-center gap-1 text-center">
        {!early && <Celebrate finished />}
        <p className="text-3xl font-extrabold">{early ? 'Ended early' : 'Workout complete'}</p>
        <p className="text-slate-300">{early ? 'Every bit counts. Come back when you can.' : `Session ${sessions.length}`}</p>
      </div>
      <Stats
        items={[
          [Math.round(finished.seconds / 60), 'minutes'],
          [finished.kcal ? `~${finished.kcal}` : finished.moves, finished.kcal ? 'kcal' : 'moves'],
          [`${thisWeek(sessions.map((s) => s.startedAt), now)} of ${settings.weeklyGoal ?? 3}`, 'this week'],
        ]}
      />
      {bests.length > 0 && (
        <section className="card enter flex flex-col gap-1 rounded-3xl p-4" style={stagger(3)} aria-label="New best weights">
          <p className="label">New best</p>
          {bests.map(({ id, kg }) => {
            const move = exercises.find((e) => e.id === id)!;
            return (
              <p key={id} className="text-lg">
                {move.name}: <strong>{weightLabel(move, { ...settings, weightsKg: { [id]: kg } })}</strong>
              </p>
            );
          })}
        </section>
      )}
      {!early && finished.weights && <MoveFeel weights={finished.weights} />}
      {askWeights && (
        <div className="enter" style={stagger(4)}>
          <DumbbellCard />
        </div>
      )}
    </Page>
  );
}
