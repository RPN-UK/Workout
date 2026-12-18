import { exercises } from '../data/exercises';
import { Demo } from '../figures/Demo';
import { useApp } from '../store/useApp';
import { Controls } from './Controls';
import { CueList } from './CueList';
import { DrillCard } from './DrillCard';
import { Heading } from './Heading';
import { NextUp } from './NextUp';
import { Progress } from './Progress';
import { Ring } from './Ring';
import { READY_SECONDS, upcoming } from './timeline';
import { usePlayer } from './usePlayer';
import { useWakeLock } from './useWakeLock';

const find = (id?: string) => exercises.find((e) => e.id === id);

/** The top of the screen is tinted by what you should be doing. */
const TINT: Record<string, string> = {
  work: 'from-lime-400/15',
  water: 'from-sky-400/20',
};

export function Player() {
  const workout = useApp((s) => s.workout)!;
  const { steps, position, paused, togglePause, skip, canSkip, back, end } = usePlayer();
  const awake = useWakeLock();
  const step = steps[position.index];
  const move = find(step.exerciseId);
  // In the warm-up, the first move only appears for the last 30s, leaving room for the drill.
  const hideNext = step.kind === 'work' || (step.kind === 'warmup' && position.left > 30);
  // The last 10s of the warm-up are for picking up the weights.
  const settingUp = step.kind === 'warmup' && position.left <= READY_SECONDS;
  const nextStep = hideNext ? undefined : upcoming(steps, position.index);
  const next = find(nextStep?.exerciseId);

  return (
    <div className={`mx-auto flex min-h-dvh max-w-md flex-col gap-2 bg-linear-to-b to-transparent to-60% p-4 ${TINT[step.kind] ?? 'from-slate-400/10'}`}>
      <Progress workout={workout.steps} step={step} />
      {paused && <p className="rounded-2xl bg-amber-300 py-1 text-center text-3xl font-black text-slate-950">PAUSED</p>}
      {step.kind === 'work' && move && (
        <div className="card fade-in shrink-0 rounded-3xl py-1">
          <Demo key={move.id} move={move} paused={paused} className="h-[22dvh] w-full" />
        </div>
      )}
      <Heading step={settingUp ? { ...step, kind: 'ready' } : step} move={move} left={position.left} />
      <Ring kind={step.kind} left={position.left} remaining={position.remaining} dim={paused} />
      {step.kind === 'warmup' && !settingUp && <DrillCard kind="warmup" seconds={step.seconds - READY_SECONDS} left={position.left - READY_SECONDS} />}
      {step.kind === 'cooldown' && <DrillCard kind="cooldown" seconds={step.seconds} left={position.left} />}
      {step.kind === 'work' && move && <CueList cues={move.cues} />}
      {next && <NextUp move={next} seconds={nextStep!.seconds} paused={paused} />}
      {!awake && <p className="text-center text-sm text-slate-400">This phone may dim the screen. Turn auto-lock off.</p>}
      <div className="sticky bottom-0 -mx-4 mt-auto bg-linear-to-t from-slate-950 from-80% to-transparent px-4 pt-3 pb-1">
        <Controls paused={paused} onPause={togglePause} onSkip={skip} canSkip={canSkip} onBack={back} onEnd={end} />
      </div>
    </div>
  );
}
