import { useState } from 'react';
import { TimingSteppers } from '../components/TimingSteppers';
import { Button } from '../components/ui';
import { defaultTiming } from '../engine/format';
import type { Length } from '../engine/types';
import { useApp } from '../store/useApp';

export function TimingDefaults() {
  const { settings, update } = useApp();
  const [length, setLength] = useState<Length>(30);
  const saved = settings.timingByLength[length];

  const reset = () => {
    const rest = { ...settings.timingByLength };
    delete rest[length];
    update({ timingByLength: rest });
  };

  return (
    <section className="flex flex-col gap-3">
      <h2 className="label">Work and rest times</h2>
      <div className="grid grid-cols-4 gap-2">
        {([15, 30, 45, 60] as const).map((l) => (
          <Button key={l} className="px-0!" variant={l === length ? 'primary' : 'secondary'} aria-pressed={l === length} onClick={() => setLength(l)}>
            {l} min
          </Button>
        ))}
      </div>
      <TimingSteppers timing={saved ?? defaultTiming(length)} onChange={(t) => update({ timingByLength: { ...settings.timingByLength, [length]: t } })} />
      <Button onClick={reset} disabled={!saved}>
        Reset to defaults
      </Button>
    </section>
  );
}
