import { DumbbellFields } from '../components/DumbbellFields';
import { Switch } from '../components/Switch';
import { Button, Page } from '../components/ui';
import type { Level } from '../engine/types';
import { useApp } from '../store/useApp';
import { TimingDefaults } from './TimingDefaults';

const LEVELS: [Level, string][] = [
  [1, 'Beginner'],
  [2, 'Intermediate'],
  [3, 'Advanced'],
];

const SWITCHES = [
  ['beeps', 'Beeps'],
  ['voice', 'Voice for next move'],
  ['lowImpact', 'Low-impact mode'],
  ['bench', 'I have a bench'],
] as const;

export function Settings() {
  const { settings, update, go } = useApp();
  return (
    <Page title="Settings" onBack={() => go('home')}>
      <h2 className="label">Level</h2>
      <div className="grid grid-cols-3 gap-2">
        {LEVELS.map(([level, label]) => (
          <Button key={level} className="px-1! text-base" variant={settings.level === level ? 'primary' : 'secondary'} aria-pressed={settings.level === level} onClick={() => update({ level, workAdjust: 0 })}>
            {label}
          </Button>
        ))}
      </div>
      <div className="card flex flex-col rounded-3xl px-4 py-1">
        {SWITCHES.map(([key, label]) => (
          <Switch key={key} label={label} checked={settings[key]} onChange={(on) => update({ [key]: on })} />
        ))}
      </div>
      <p className="-mt-2 text-sm text-slate-400">Turn the bench off to leave out moves that need a bench, chair or step.</p>
      <h2 className="label">Dumbbells</h2>
      <div className="grid grid-cols-2 gap-2">
        {(['kg', 'lb'] as const).map((units) => (
          <Button key={units} variant={settings.units === units ? 'primary' : 'secondary'} aria-pressed={settings.units === units} onClick={() => update({ units })}>
            {units}
          </Button>
        ))}
      </div>
      <DumbbellFields value={settings.dumbbellsKg} units={settings.units} onChange={(dumbbellsKg) => update({ dumbbellsKg })} />
      <TimingDefaults />
    </Page>
  );
}
