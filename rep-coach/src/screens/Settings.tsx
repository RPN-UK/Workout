import { DumbbellFields } from '../components/DumbbellFields';
import { STRESSES } from '../data/stresses';
import { Section, Segments } from '../components/Section';
import { Switch } from '../components/Switch';
import { Button, Page } from '../components/ui';
import type { Level } from '../engine/types';
import { DEFAULT_BODY_KG } from '../db/calories';
import { fromKg, toKg } from '../db/units';
import { seatFor, type Seat } from '../data/equipment';
import { useState } from 'react';
import { testBeep, testVoice } from '../player/audio';
import { useApp } from '../store/useApp';
import { TimingDefaults } from './TimingDefaults';

const LEVELS: [Level, string][] = [
  [1, 'Beginner'],
  [2, 'Improver'],
  [3, 'Advanced'],
];

const FEEL: [number, string][] = [
  [0.7, 'Light'],
  [1, 'Medium'],
  [1.25, 'Heavy'],
];

const SEATS: [Seat, string][] = [
  ['none', 'Floor only'],
  ['chair', 'Chair or step'],
  ['bench', 'Bench'],
];

export function Settings() {
  const { settings, sessions, update, saveBackup, restore, erase } = useApp();
  const [erasing, setErasing] = useState(false);
  const avoid = settings.avoid ?? [];
  const [message, setMessage] = useState('');
  const lastBackup = settings.lastBackupAt ? new Date(settings.lastBackupAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'never';
  return (
    <Page title="Settings" tab="settings">
      <Section title="Training" hint="Moves that need a bench, chair or step are left out if you have none.">
        <Segments label="Level" options={LEVELS} value={settings.level} onChange={(level) => update({ level, workAdjust: 0, easyRun: 0 })} />
        <p className="text-slate-300">Sessions a week that make a good week</p>
        <label className="flex items-center justify-between gap-3 text-slate-300">
          Your weight, for the calorie estimate
          <span className="flex items-center gap-2">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              aria-label={`Your weight in ${settings.units}`}
              placeholder={String(fromKg(DEFAULT_BODY_KG, settings.units))}
              className="min-h-12 w-24 rounded-xl bg-slate-800 px-3 text-xl text-white"
              value={settings.bodyKg ? fromKg(settings.bodyKg, settings.units) : ''}
              onChange={(e) => update({ bodyKg: Number(e.target.value) > 0 ? toKg(Number(e.target.value), settings.units) : undefined })}
            />
            {settings.units}
          </span>
        </label>
        <Segments label="Weekly goal" options={[[2, '2'], [3, '3'], [4, '4'], [5, '5']]} value={settings.weeklyGoal ?? 3} onChange={(weeklyGoal) => update({ weeklyGoal })} />
        <Switch label="Low-impact mode" checked={settings.lowImpact} onChange={(lowImpact) => update({ lowImpact })} />
        <p className="text-slate-300">What can you sit or lie on?</p>
        <Segments label="Bench or chair" options={SEATS} value={seatFor(settings)} onChange={(seat) => update({ seat, bench: seat !== 'none' })} />
      </Section>
      <Section title="Looking after" hint="Switch on anything that is sore. Workouts leave out moves that load it, and Swap will not offer them.">
        {STRESSES.map(([key, label, hint]) => (
          <div key={key}>
            <Switch label={label} checked={avoid.includes(key)} onChange={(on) => update({ avoid: on ? [...avoid, key] : avoid.filter((x) => x !== key) })} />
            <p className="-mt-2 text-sm text-slate-300">{hint}</p>
          </div>
        ))}
      </Section>
      <Section title="Equipment">
        <Segments label="Units" options={[['kg', 'kg'], ['lb', 'lb']]} value={settings.units} onChange={(units) => update({ units })} />
        <DumbbellFields value={settings.dumbbellsKg} units={settings.units} onChange={(dumbbellsKg) => update({ dumbbellsKg })} />
        <p className="text-slate-300">How heavy do your dumbbells feel?</p>
        <Segments label="Weight feel" options={FEEL} value={settings.weightScale ?? 1} onChange={(weightScale) => update({ weightScale })} />
      </Section>
      <Section title="Sound and motion">
        <Switch label="Beeps" checked={settings.beeps} onChange={(beeps) => update({ beeps })} />
        <Switch label="Voice for next move" checked={settings.voice} onChange={(voice) => update({ voice })} />
        <Switch label="Voice coach: form cue and halfway" checked={settings.coachVoice ?? false} onChange={(coachVoice) => update({ coachVoice })} />
        <Switch label="Less motion" checked={settings.calm ?? false} onChange={(calm) => update({ calm })} />
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={testBeep}>Test beep</Button>
          <Button onClick={testVoice}>Test voice</Button>
        </div>
        <p className="text-sm text-slate-300">If you hear nothing on an iPhone, turn the ring switch to ring and check the volume. Less motion also follows your phone's setting.</p>
      </Section>
      <TimingDefaults />
      <Section title="Your data">
        <p className="text-slate-300">
          {sessions.length} {sessions.length === 1 ? 'session is' : 'sessions are'} kept on this phone only. Last backup: {lastBackup}.
        </p>
        <Button onClick={() => void saveBackup().then(setMessage)}>Save a backup</Button>
        <label className="card flex min-h-14 cursor-pointer items-center justify-center rounded-2xl px-5 text-lg font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lime-300">
          Restore from a backup
          <input
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void file.text().then(restore).then(setMessage);
            }}
          />
        </label>
        {message && (
          <p role="status" className="text-slate-300">
            {message}
          </p>
        )}
        <p className="text-sm text-slate-300">Restoring adds sessions you do not have yet and takes the settings from the file.</p>
        <Button
          variant="ghost"
          className={erasing ? 'bg-red-600! text-white!' : 'text-red-300!'}
          onClick={() => (erasing ? void erase() : setErasing(true))}
          onBlur={() => setErasing(false)}
        >
          {erasing ? 'Tap again to erase everything' : 'Erase all data'}
        </Button>
        {erasing && <p className="text-sm text-slate-300">This deletes every session and setting on this phone and cannot be undone. Save a backup first if you may want it back.</p>}
      </Section>
    </Page>
  );
}
