import { LIMITS, clamp } from '../engine/level';
import type { Timing } from '../engine/types';
import { Button } from './ui';

const FIELDS: { key: keyof Timing; label: string; step: number; unit: string }[] = [
  { key: 'work', label: 'Work', step: 5, unit: 's' },
  { key: 'rest', label: 'Rest', step: 5, unit: 's' },
  { key: 'blockRest', label: 'Block rest', step: 5, unit: 's' },
  { key: 'rounds', label: 'Rounds', step: 1, unit: '' },
];

export function TimingSteppers({ timing, onChange }: { timing: Timing; onChange: (t: Timing) => void }) {
  return (
    <ul className="flex flex-col gap-2">
      {FIELDS.map(({ key, label, step, unit }) => {
        const [min, max] = LIMITS[key];
        const set = (by: number) => onChange({ ...timing, [key]: clamp(timing[key] + by, min, max) });
        return (
          <li key={key} className="flex items-center justify-between gap-2">
            <span className="text-lg">{label}</span>
            <span className="flex items-center gap-2">
              <Button className="w-14" onClick={() => set(-step)} disabled={timing[key] <= min} aria-label={`Less ${label}`}>
                −
              </Button>
              <output className="w-16 text-center text-2xl font-bold tabular-nums">
                {timing[key]}
                {unit}
              </output>
              <Button className="w-14" onClick={() => set(step)} disabled={timing[key] >= max} aria-label={`More ${label}`}>
                +
              </Button>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
