import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { exercises } from '../data/exercises';
import { useApp } from '../store/useApp';
import { beep, hush, say, unlockAudio, vibrate } from './audio';
import { cuesFor } from './cues';
import {
  elapsed,
  locate,
  pause,
  result,
  resume,
  seek,
  skipIndex,
  startOf,
  upcoming,
  withReady,
  type Clock,
  type Position,
} from './timeline';
import { clearActive, saveActive } from './saved';

/** Away longer than this and the workout pauses where you left it. */
const AWAY_MS = 90_000;
const SKIP_WARMUP_MS = 10_000;

export function usePlayer() {
  const { workout, settings, finish, go } = useApp();
  const steps = useMemo(() => withReady(workout!.steps), [workout]);
  const [saved] = useState(() => useApp.getState().resumeFrom);
  // A restored workout waits, paused, where it was last seen.
  const [clock, setClock] = useState<Clock>(() =>
    saved ? { anchor: saved.clock.anchor, pausedAt: saved.clock.pausedAt ?? saved.savedAt } : { anchor: Date.now() },
  );
  const [now, setNow] = useState(() => Date.now());
  const position = locate(steps, elapsed(clock, now));
  const paused = clock.pausedAt !== undefined;
  const pausedNow = useRef(paused);
  pausedNow.current = paused;

  const done = useRef(new Set<number>(saved?.done));
  const skipped = useRef(new Set<number>(saved?.skipped));
  const reached = useRef(saved?.reached ?? 0);
  const seen = useRef(Date.now());
  const last = useRef<Position>(undefined);
  const ended = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      // Nothing moves while paused, so there is nothing to redraw.
      if (pausedNow.current) return;
      const at = Date.now();
      const left = seen.current;
      if (at - left > AWAY_MS) setClock((c) => pause(c, left));
      seen.current = at;
      setNow(at);
    }, 200);
    const wake = () => document.visibilityState === 'visible' && unlockAudio();
    document.addEventListener('visibilitychange', wake);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', wake);
      hush();
    };
  }, []);

  // The phone's Back button pauses instead of leaving the workout.
  useEffect(() => {
    const hold = () => window.history.pushState({ player: true }, '');
    if (!window.history.state?.player) hold();
    const onBack = () => {
      hold();
      setClock((c) => pause(c, Date.now()));
    };
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, []);

  const end = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    clearActive();
    const summary = result(steps, done.current);
    // Nothing done yet: go back without logging a session.
    if (summary.moves === 0) go('workout');
    else void finish(summary);
  }, [steps, finish, go]);

  useEffect(() => {
    // Every step the clock has run past counts as done.
    const passed = position.finished ? steps.length : position.index;
    for (let i = reached.current; i < passed; i++) if (!skipped.current.has(i)) done.current.add(i);
    reached.current = passed;

    // Nothing sounds while paused; the step announces itself on resume.
    const quiet = paused && !position.finished;
    for (const cue of quiet || position.finished ? [] : cuesFor(steps, last.current, position)) {
      if (cue === 'announce') {
        const next = upcoming(steps, position.index);
        const name = exercises.find((e) => e.id === next?.exerciseId)?.name;
        if (settings.voice && name) say(`Next: ${name}`);
      } else if (cue === 'halfway') {
        if (settings.coachVoice) say('Halfway');
      } else {
        if (cue === 'work' && settings.coachVoice) {
          const move = exercises.find((e) => e.id === steps[position.index].exerciseId);
          if (move) setTimeout(() => say(move.cues[0]), 700);
        }
        if (settings.beeps) beep[cue]();
        if (cue !== 'tick') vibrate(cue === 'switch_sides' ? [200, 100, 200] : 200);
      }
    }
    if (!quiet) last.current = position;

    if (position.finished) {
      if (settings.beeps) beep.work();
      end();
    }
  }, [position, paused, steps, settings, end]);

  useEffect(() => {
    const { workout: w, startedAt } = useApp.getState();
    if (ended.current || !w) return;
    saveActive({
      workout: w,
      startedAt,
      clock,
      done: [...done.current],
      skipped: [...skipped.current],
      reached: reached.current,
      savedAt: Date.now(),
    });
  }, [clock, position.index, position.left]);

  /** Jumps without counting the skipped steps as done. */
  const jump = (index: number, to = startOf(steps, index)) => {
    const at = Date.now();
    unlockAudio();
    reached.current = index;
    last.current = undefined;
    seen.current = at;
    setNow(at);
    setClock((c) => seek(c, at, to));
  };

  const skip = () => {
    const from = position.index;
    const next = skipIndex(steps, from);
    // Skipping the warm-up still leaves 10s to pick up the weights.
    if (steps[from].kind === 'warmup' && position.left > SKIP_WARMUP_MS / 1000) {
      skipped.current.add(from);
      jump(from, startOf(steps, next) - SKIP_WARMUP_MS);
    } else jump(next);
  };

  return {
    steps,
    position,
    paused,
    togglePause: () => {
      const at = Date.now();
      if (paused) unlockAudio();
      else hush();
      seen.current = at;
      setNow(at);
      setClock((c) => (paused ? resume(c, at) : pause(c, at)));
    },
    skip,
    canSkip: position.index < steps.length - 1,
    back: () => jump(position.index),
    end,
  };
}
