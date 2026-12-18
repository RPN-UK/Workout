import { useState } from 'react';
import { DumbbellFields } from '../components/DumbbellFields';
import { Button } from '../components/ui';
import type { Settings } from '../db/db';
import { useApp } from '../store/useApp';

/** Optional card shown after the first session only. */
export function DumbbellCard() {
  const { settings, update } = useApp();
  const [weights, setWeights] = useState<Settings['dumbbellsKg']>(settings.dumbbellsKg);
  return (
    <section className="flex flex-col gap-3 card rounded-3xl p-4">
      <h2 className="text-xl font-semibold">What dumbbells do you have?</h2>
      <p className="text-slate-300">Enter up to three sizes and suggested weights will stick to them. Leave blank if yours adjust.</p>
      <DumbbellFields value={weights} units={settings.units} onChange={setWeights} />
      <Button onClick={() => update({ dumbbellsKg: weights, dumbbellsAsked: true })}>Save</Button>
      <Button variant="ghost" onClick={() => update({ dumbbellsAsked: true })}>
        Skip
      </Button>
    </section>
  );
}
