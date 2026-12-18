import { useState } from 'react';
import { DumbbellFields } from '../components/DumbbellFields';
import { Button, Page } from '../components/ui';
import type { Settings } from '../db/db';
import type { Level } from '../engine/types';
import { useApp } from '../store/useApp';

const EXPERIENCE: [Level, string, string][] = [
  [1, 'New to lifting', 'Gentler moves, lighter weights'],
  [2, 'Some experience', 'A good mix'],
  [2, 'Train regularly', 'Full range, starts at the middle level'],
];

const FEEL: [number, string][] = [
  [0.7, 'Light'],
  [1, 'Medium'],
  [1.25, 'Heavy'],
];

/** Shown once, before the first workout. Skipping starts at the gentlest level. */
export function Welcome() {
  const { settings, update } = useApp();
  const [pick, setPick] = useState<number>();
  const [feel, setFeel] = useState(1);
  const [weights, setWeights] = useState<Settings['dumbbellsKg']>();

  const finish = (level: Level, weightScale: number, dumbbellsKg?: Settings['dumbbellsKg']) =>
    update({ onboarded: true, level, weightScale, dumbbellsKg, dumbbellsAsked: true, workAdjust: 0, easyRun: 0 });

  return (
    <Page
      title="Welcome"
      footer={
        <>
          <Button variant="primary" className="min-h-16 text-xl" disabled={pick === undefined} onClick={() => finish(EXPERIENCE[pick!][0], feel, weights)}>
            Start training
          </Button>
          <Button variant="ghost" className="text-base" onClick={() => finish(1, 1)}>
            Skip, start gently
          </Button>
        </>
      }
    >
      <section className="card flex flex-col gap-2 rounded-3xl p-4">
        <h2 className="text-lg font-bold">Look after yourself</h2>
        <p className="text-slate-300">
          Check with a doctor first if you have a heart, joint, back or blood-pressure condition, are pregnant or have recently given birth, or are over 65 and new to exercise. Stop if you feel sharp pain, dizziness or chest tightness. This app is not medical advice.
        </p>
        <p className="text-slate-300">
          Stop each set with two reps in hand. If a rep fails, lower the weights to your chest or thighs and sit up. Never drop them over your face.
        </p>
      </section>

      <h2 className="label">How experienced are you?</h2>
      <div className="flex flex-col gap-2">
        {EXPERIENCE.map(([, label, hint], i) => (
          <Button key={label} variant={pick === i ? 'primary' : 'secondary'} aria-pressed={pick === i} className="text-left leading-tight" onClick={() => setPick(i)}>
            {label}
            <span className="block text-sm font-medium opacity-70">{hint}</span>
          </Button>
        ))}
      </div>

      <h2 className="label">How heavy do your usual dumbbells feel?</h2>
      <div className="grid grid-cols-3 gap-2">
        {FEEL.map(([value, label]) => (
          <Button key={label} variant={feel === value ? 'primary' : 'secondary'} aria-pressed={feel === value} className="px-1! text-base" onClick={() => setFeel(value)}>
            {label}
          </Button>
        ))}
      </div>
      <p className="-mt-2 text-sm text-slate-400">Pick a weight where the last 3 reps feel hard but your form holds. Suggestions follow this.</p>

      <h2 className="label">Your dumbbells (optional)</h2>
      <DumbbellFields value={weights} units={settings.units} onChange={setWeights} />
    </Page>
  );
}
