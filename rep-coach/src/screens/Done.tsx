import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Stats } from '../components/Stats';
import { Button, Page, stagger } from '../components/ui';
import { streak } from '../db/streak';
import type { Rating } from '../engine/level';
import { useApp } from '../store/useApp';
import { DumbbellCard } from './DumbbellCard';

const RATINGS: [Rating, string, string][] = [
  ['easy', 'Too easy', 'Step it up'],
  ['right', 'Just right', 'Keep it'],
  ['hard', 'Too hard', 'Ease off'],
];

export function Done() {
  const { finished, workout, sessions, settings, rate, go } = useApp();
  const [now] = useState(() => Date.now());
  if (!finished) return null;
  // Less than half done: too little to judge the level by.
  const early = !!workout && finished.completedSteps < workout.steps.length / 2;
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
          <h2 className="label text-center">How was it?</h2>
          <div className="grid grid-cols-3 gap-2">
            {RATINGS.map(([rating, label, hint]) => (
              <Button key={rating} variant={rating === 'right' ? 'primary' : 'secondary'} className="min-h-20 rounded-3xl px-1! leading-tight" onClick={() => void rate(rating)}>
                {label}
                <span className="block text-sm font-medium opacity-70">{hint}</span>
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
      <div className="enter flex flex-col items-center gap-3 py-4 text-center">
        <span className="primary grid size-24 place-items-center rounded-full">
          <Icon name="check" className="size-14" />
        </span>
        <p className="text-2xl font-bold">{early ? 'Ended early.' : 'Nice work.'}</p>
      </div>
      <Stats
        items={[
          [Math.round(finished.seconds / 60), 'minutes'],
          [finished.moves, 'moves'],
          [streak(sessions.map((s) => s.startedAt), now), 'day streak'],
        ]}
      />
      {askWeights && (
        <div className="enter" style={stagger(4)}>
          <DumbbellCard />
        </div>
      )}
    </Page>
  );
}
