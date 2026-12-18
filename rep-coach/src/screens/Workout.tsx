import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Stats } from '../components/Stats';
import { Button, Page, stagger } from '../components/ui';
import { kcalForSteps, roundKcal } from '../db/calories';
import { moveCount, summary, totalSeconds } from '../engine/summary';
import type { Step } from '../engine/types';
import { unlockAudio } from '../player/audio';
import { useApp } from '../store/useApp';
import { MoveList } from './MoveList';
import { TimingSheet } from './TimingSheet';
import { focusLabel } from './tiles';

/** Edited timing can change the real length, so say so when it is clearly different. */
function lengthLabel(length: number, steps: Step[]) {
  const actual = Math.round(totalSeconds(steps) / 60);
  return Math.abs(actual - length) >= 3 ? `${actual} min (not ${length})` : `${length} min`;
}

export function Workout() {
  const { workout, previous, settings, go, start, shuffle, undoShuffle } = useApp();
  const [movesOpen, setMovesOpen] = useState(false);
  const [timingOpen, setTimingOpen] = useState(false);
  if (!workout) return null;
  const { timing, steps } = workout;

  return (
    <Page
      title={`${focusLabel(workout.tiles)} · ${lengthLabel(workout.length, steps)}`}
      onBack={() => go('home')}
      footer={
        <>
          <Button
            variant="primary"
            className="flex min-h-20 items-center justify-center gap-3 rounded-3xl text-3xl"
            onClick={() => {
              unlockAudio();
              start();
            }}
          >
            {/* Nudged right: a triangle looks off-centre when centred exactly. */}
            <Icon name="play" className="ml-1 size-8 fill-current" />
            Go
          </Button>
        </>
      }
    >
      <Stats
        items={[
          [Math.round(totalSeconds(steps) / 60), 'minutes'],
          [moveCount(steps), 'moves'],
          [`~${roundKcal(kcalForSteps(steps, settings.bodyKg))}`, 'kcal'],
        ]}
      />
      <p className="text-center text-slate-300">{summary(steps, workout.length)}</p>
      <Button className="enter flex items-center gap-3 rounded-3xl py-3 text-left" style={stagger(3)} onClick={() => setTimingOpen(true)}>
        <span className="flex-1">
          <span className="label block">Timing</span>
          <span className="block text-base font-medium">
            {timing.work}s work · {timing.rest}s rest · {timing.blockRest}s between blocks · {timing.rounds} {timing.rounds === 1 ? 'round' : 'rounds'}
          </span>
        </span>
        <Icon name="next" className="size-5 text-slate-400" />
      </Button>
      <div className={`grid gap-2 ${previous ? 'grid-cols-2' : ''}`}>
        <Button className="flex items-center justify-center gap-2" onClick={shuffle}>
          <Icon name="shuffle" className="size-5" />
          Shuffle
        </Button>
        {previous && <Button onClick={undoShuffle}>Undo shuffle</Button>}
      </div>
      <Button variant="ghost" className="flex items-center justify-center gap-2" aria-expanded={movesOpen} onClick={() => setMovesOpen(!movesOpen)}>
        {movesOpen ? 'Hide moves' : 'Show moves'}
        <Icon name="down" className={`size-5 transition-transform duration-200 ${movesOpen ? 'rotate-180' : ''}`} />
      </Button>
      {movesOpen && <MoveList />}
      {timingOpen && <TimingSheet onClose={() => setTimingOpen(false)} />}
    </Page>
  );
}
