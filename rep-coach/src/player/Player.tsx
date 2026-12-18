import { exercises } from '../data/exercises';
import { Demo } from '../figures/Demo';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../store/useApp';
import { unlockAudio, useSound } from './audio';
import { Controls } from './Controls';
import { CueList } from './CueList';
import { DrillCard } from './DrillCard';
import { Heading } from './Heading';
import { NextUp } from './NextUp';
import { Progress } from './Progress';
import { Ring } from './Ring';
import { toBlocks } from '../engine/summary';
import { READY_SECONDS, upcoming } from './timeline';
import { toneFor } from './tone';
import { usePlayer } from './usePlayer';
import { useWakeLock } from './useWakeLock';

const find = (id?: string) => exercises.find((e) => e.id === id);

const WORDS: Partial<Record<string, string>> = { work: 'GO', rest: 'REST', switch: 'SWITCH', block_rest: 'REST', water: 'WATER', cooldown: 'COOL DOWN' };

/** A big word at each change, so the transition is clear with the sound off or across the room. */
function useFlash(kind: string, index: number) {
  const [flash, setFlash] = useState<{ id: number; word: string; work: boolean }>();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    const word = WORDS[kind];
    if (!word) return;
    setFlash({ id: index, word, work: kind === 'work' });
    const t = setTimeout(() => setFlash(undefined), 900);
    return () => clearTimeout(t);
  }, [kind, index]);
  return flash;
}

function Flash({ word, work }: { word: string; work: boolean }) {
  return (
    <div aria-hidden className={`flash pointer-events-none fixed inset-0 z-40 grid place-items-center text-7xl font-black ${work ? 'bg-lime-400/30 text-lime-200' : 'bg-sky-400/25 text-sky-100'}`}>
      {word}
    </div>
  );
}

/** The cue on screen changes every few seconds, so one big line replaces a list. */
const CUE_SECONDS = 6;

/**
 * One fixed screen: progress at the top, controls at the bottom, and the middle shrinks to fit.
 * Nothing overlaps the timer on any phone. In landscape the timer sits left and the details right.
 */
export function Player() {
  const workout = useApp((s) => s.workout)!;
  const { steps, position, paused, togglePause, skip, canSkip, back, end } = usePlayer();
  const awake = useWakeLock(!paused);
  const soundOn = useSound((s) => s.running);
  const beeps = useApp((s) => s.settings.beeps);
  const flash = useFlash(steps[position.index].kind, position.index);
  const step = steps[position.index];
  const move = find(step.exerciseId);
  // In the warm-up, the first move only appears for the last 30s, leaving room for the drill.
  const hideNext = step.kind === 'work' || (step.kind === 'switch' && !!step.side) || (step.kind === 'warmup' && position.left > 30);
  // The last 10s of the warm-up are for picking up the weights.
  const settingUp = step.kind === 'warmup' && position.left <= READY_SECONDS;
  const nextStep = hideNext ? undefined : upcoming(steps, position.index);
  const next = find(nextStep?.exerciseId);
  const finisher = !!toBlocks(workout.steps).find((b) => b.block === step.block)?.finisher;
  const tone = toneFor(step.kind, finisher);
  const cue = move ? Math.floor(Math.max(0, step.seconds - position.left) / CUE_SECONDS) % move.cues.length : 0;

  return (
    <div
      className={`mx-auto flex h-dvh max-w-md flex-col gap-2 bg-linear-to-b to-transparent to-60% pt-[max(0.75rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] short-landscape:max-w-none ${tone.wash}`}
    >
      {flash && <Flash key={flash.id} word={flash.word} work={flash.work} />}
      {!soundOn && beeps && (
        <button className="rounded-2xl bg-amber-300 py-2 text-lg font-bold text-slate-950" onClick={unlockAudio}>
          Sound is off. Tap to turn it on.
        </button>
      )}
      <Progress workout={workout.steps} step={step} />
      <p role="status" className="sr-only">
        {tone.word}{move ? `: ${move.name}` : ''}
      </p>
      {paused && <p className="rounded-2xl bg-amber-300 py-0.5 text-center text-2xl font-black text-slate-950">PAUSED</p>}
      <main className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden short-landscape:grid short-landscape:grid-cols-[5fr_6fr] short-landscape:items-center short-landscape:gap-4">
        <div className="flex shrink-0 flex-col items-center gap-2">
          <Heading step={settingUp ? { ...step, kind: 'ready' } : step} move={move} left={position.left} />
          <Ring stroke={tone.ring} left={position.left} remaining={position.remaining} dim={paused} />
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto short-landscape:h-full">
          {step.kind === 'work' && move && (
            <>
              <div className="card fade-in min-h-24 flex-1 rounded-3xl py-1">
                <Demo key={move.id} move={move} paused={paused} className="h-full w-full" />
              </div>
              <CueList cues={move.cues} only={cue} />
            </>
          )}
          {step.kind === 'warmup' && !settingUp && <DrillCard kind="warmup" tiles={workout.tiles} seconds={step.seconds - READY_SECONDS} left={position.left - READY_SECONDS} />}
          {step.kind === 'cooldown' && <DrillCard kind="cooldown" tiles={workout.tiles} seconds={step.seconds} left={position.left} />}
          {next && <NextUp move={next} seconds={nextStep!.seconds} paused={paused} />}
          {!awake && <p className="text-center text-sm text-slate-400">This phone may dim the screen. On iPhone: Settings, Display & Brightness, Auto-Lock, Never.</p>}
        </div>
      </main>
      <Controls paused={paused} onPause={togglePause} onSkip={skip} canSkip={canSkip} onBack={back} onEnd={end} />
    </div>
  );
}
