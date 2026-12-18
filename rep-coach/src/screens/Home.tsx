import { useState } from 'react';
import { Icon } from '../components/Icon';
import { MoveArt } from '../components/MoveArt';
import { Button, Page, stagger } from '../components/ui';
import { easeReason } from '../db/ease';
import { suggestTile, usualLength } from '../db/suggest';
import { UpdateChip } from '../components/UpdateChip';
import { useApp } from '../store/useApp';
import { LengthSheet } from './LengthSheet';
import { StreakCard } from './StreakCard';
import { TILES, focusLabel } from './tiles';

/** "12 min ago", "2 h ago". */
function ago(time: number) {
  const minutes = Math.max(1, Math.round((Date.now() - time) / 60_000));
  return minutes < 60 ? `${minutes} min ago` : `${Math.round(minutes / 60)} h ago`;
}

export function Home() {
  const { settings, sessions, picked, sheetOpen, resumeFrom, resume, discardSaved, toggleTile, openSheet, build, saveBackup, update } = useApp();
  const [now] = useState(() => Date.now());
  const reason = easeReason(sessions, now);
  const offer = !settings.easeBack && settings.easeDismissedFor !== sessions.at(-1)?.startedAt ? reason : undefined;
  const needsBackup = sessions.length - (settings.backedUpSessions ?? 0) >= 10;
  // "Again" repeats the last session that was finished, not the last one that was only previewed.
  const latest = sessions.at(-1);
  const again = latest && { tiles: latest.tiles ?? [latest.tile], length: latest.length };
  const suggestion = again && { tile: suggestTile(sessions), length: usualLength(sessions) };

  return (
    <Page
      title="Rep Coach"
      brand
      tab="home"
      footer={
        picked.length > 0 && (
          <Button variant="primary" className="slide-up flex min-h-16 items-center gap-3 text-left" onClick={() => openSheet(true)}>
            <span className="leading-tight">
              <span className="block text-sm font-semibold opacity-70">{focusLabel(picked)}</span>
              Choose time
            </span>
            <Icon name="next" className="ml-auto size-6" />
          </Button>
        )
      }
    >
      {resumeFrom && (
        <section className="enter flex flex-col gap-3 rounded-3xl bg-slate-900 p-4" aria-label="Workout in progress">
          <p className="leading-tight">
            <span className="label block">Workout in progress</span>
            {focusLabel(resumeFrom.workout.tiles)} · {resumeFrom.workout.length} min · paused {ago(resumeFrom.savedAt)}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="primary" onClick={resume}>
              Resume
            </Button>
            <Button variant="ghost" onClick={discardSaved}>
              Discard
            </Button>
          </div>
        </section>
      )}
      <UpdateChip />
      {needsBackup && !resumeFrom && (
        <section className="card flex items-center gap-3 rounded-3xl p-4" aria-label="Back up your history">
          <p className="flex-1 leading-tight">
            <span className="label block">Back up</span>
            {sessions.length} sessions are saved only on this phone.
          </p>
          <Button variant="primary" onClick={() => void saveBackup()}>
            Save
          </Button>
        </section>
      )}
      {offer && (
        <section className="card enter flex flex-col gap-2 rounded-3xl border border-sky-400/40 p-4" aria-label="Easier session">
          <p className="label">{offer === 'away' ? 'Welcome back' : 'Rough patch?'}</p>
          <p>{offer === 'away' ? `It has been a while. Start lighter: weights are cut by about 15% for your next session.` : 'Your last three sessions felt too hard. Take your next one lighter: weights are cut by about 15%.'}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="primary" onClick={() => update({ easeBack: true })}>Go lighter</Button>
            <Button onClick={() => update({ easeDismissedFor: latest!.startedAt })}>Not now</Button>
          </div>
        </section>
      )}
      {settings.easeBack && <p className="rounded-2xl bg-sky-950/60 p-3 text-sky-200" role="status">Lighter session: weights are cut by about 15% until you finish your next workout.</p>}
      <StreakCard times={sessions.map((s) => s.startedAt)} goal={settings.weeklyGoal ?? 3} />
      {/* Pushed to the bottom so the tiles are within thumb reach. */}
      <div className="mt-auto flex flex-col gap-3">
        {suggestion && picked.length === 0 && (
          <div className="enter grid grid-cols-[1fr_auto] gap-2" style={stagger(1)}>
            <Button variant="primary" className="flex min-h-16 items-center gap-3 text-left" onClick={() => build([suggestion.tile], suggestion.length)}>
              <Icon name="play" className="size-6 fill-current" />
              <span className="leading-tight">
                <span className="block text-sm font-semibold opacity-70">Suggested today</span>
                {focusLabel([suggestion.tile])} · {suggestion.length} min
              </span>
            </Button>
            <Button className="grid min-w-16 place-items-center px-3" aria-label={`Same again: ${focusLabel(again.tiles)}, ${again.length} minutes`} onClick={() => build(again.tiles, again.length)}>
              <Icon name="repeat" />
              <span className="text-xs">Again</span>
            </Button>
          </div>
        )}
        <h2 className="label enter compact:sr-only" style={stagger(2)}>
          What are we training? Pick one or more
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {TILES.map(({ tile, label, art }, i) => (
            <Button key={tile} className={`enter relative flex min-h-26 compact:min-h-[4.25rem] items-end overflow-hidden rounded-3xl p-3! text-left ${picked.includes(tile) ? 'ring-2 ring-lime-400' : ''}`} style={stagger(2 + i)} aria-pressed={picked.includes(tile)} onClick={() => toggleTile(tile)}>
              {picked.includes(tile) && (
                <span className="primary absolute top-2 left-2 grid size-7 place-items-center rounded-full">
                  <Icon name="check" className="size-5" />
                </span>
              )}
              <MoveArt id={art} className="absolute top-0 right-0 size-24 compact:size-16" />
              <span className="relative max-w-20 text-lg leading-tight">{label}</span>
            </Button>
          ))}
        </div>
      </div>
      {sheetOpen && <LengthSheet />}
    </Page>
  );
}
