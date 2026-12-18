import { useState } from 'react';
import { TimingSteppers } from '../components/TimingSteppers';
import { Button, Sheet } from '../components/ui';
import { summary, totalSeconds } from '../engine/summary';
import { useApp } from '../store/useApp';

export function TimingSheet({ onClose }: { onClose: () => void }) {
  const { workout, setTiming, saveTimingDefault, resetTiming } = useApp();
  const [saved, setSaved] = useState(false);
  if (!workout) return null;

  return (
    <Sheet title="Timing" onClose={onClose}>
      <TimingSteppers
        timing={workout.timing}
        onChange={(t) => {
          setSaved(false);
          setTiming(t);
        }}
      />
      <p className="text-center text-lg" aria-live="polite">
        Total <strong>{Math.round(totalSeconds(workout.steps) / 60)} min</strong>
        <span className="block text-slate-400">{summary(workout.steps, workout.length)}</span>
      </p>
      <Button
        variant="primary"
        onClick={() => {
          saveTimingDefault();
          setSaved(true);
        }}
      >
        {saved ? 'Saved' : 'Save as my default'}
      </Button>
      <Button
        onClick={() => {
          setSaved(false);
          resetTiming();
        }}
      >
        Reset
      </Button>
    </Sheet>
  );
}
