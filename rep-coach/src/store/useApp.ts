import { create } from 'zustand';
import { DEFAULT_SETTINGS, addSession, loadAll, putSession, saveSettings, type SessionLog, type Settings } from '../db/db';
import { defaultTiming } from '../engine/format';
import { generate } from '../engine/generate';
import { adjustWork, applyRating, type Rating } from '../engine/level';
import { toBlocks } from '../engine/summary';
import { swapMove, swapOptions } from '../engine/swap';
import type { Length, Step, Tile, Timing } from '../engine/types';
import { clearActive, loadActive, type Saved } from '../player/saved';

export type Screen = 'home' | 'workout' | 'player' | 'done' | 'history' | 'settings';

export interface Workout {
  id: string;
  tiles: Tile[];
  length: Length;
  seed: number;
  /** Recent moves this workout was built to avoid. */
  recent: string[];
  timing: Timing;
  steps: Step[];
  swaps: [string, string][];
}

interface AppState {
  ready: boolean;
  error?: string;
  screen: Screen;
  /** Areas picked on the Home screen. */
  picked: Tile[];
  sheetOpen: boolean;
  settings: Settings;
  sessions: SessionLog[];
  workout?: Workout;
  /** The workout before the last shuffle, for Undo. */
  previous?: Workout;
  /** Set when a workout was in progress as the app closed. */
  resumeFrom?: Saved;
  startedAt: number;
  finished?: SessionLog;
  load: () => Promise<void>;
  go: (screen: Screen) => void;
  toggleTile: (tile: Tile) => void;
  openSheet: (open: boolean) => void;
  build: (tiles: Tile[], length: Length) => void;
  shuffle: () => void;
  undoShuffle: () => void;
  dismissError: () => void;
  setTiming: (timing: Timing) => void;
  saveTimingDefault: () => void;
  resetTiming: () => void;
  swap: (from: string, to: string) => void;
  start: () => void;
  finish: (done: Pick<SessionLog, 'completedSteps' | 'seconds' | 'moves' | 'exerciseIds'>) => Promise<void>;
  rate: (rating: Rating) => Promise<void>;
  update: (patch: Partial<Settings>) => void;
}

/** The timing to use for a length: saved default or PRD default, then the rating adjustment. */
export const timingFor = (length: Length, s: Settings): Timing =>
  adjustWork(s.timingByLength[length] ?? defaultTiming(length), s.workAdjust);

function makeWorkout(tiles: Tile[], length: Length, seed: number, timing: Timing, s: Settings, recent: string[], swaps: [string, string][] = []): Workout {
  let steps = generate(tiles, length, s.level, timing, seed, { lowImpact: s.lowImpact, bench: s.bench, recent });
  // Keep the user's swaps when only the timing changed.
  for (const [from, to] of swaps) {
    // If the replacement is now used elsewhere, pick another rather than bring the old move back.
    const taken = steps.some((x) => x.exerciseId === to);
    const next = taken ? swapOptions(steps, from, s.level, s)[0]?.id : to;
    if (next) steps = swapMove(steps, from, next);
  }
  return { id: `${tiles.join('+')}-${length}-${seed}`, tiles, length, seed, timing, steps, recent, swaps };
}

const REMEMBERED = 6;

/** Moves from recent sessions, repeated more the newer they are, so the next one feels different. */
const recentMoves = (sessions: SessionLog[]) =>
  sessions.slice(-REMEMBERED).flatMap((x, i, list) => {
    const weight = REMEMBERED - list.length + i + 1;
    return (x.exerciseIds ?? []).flatMap((id) => Array<string>(weight).fill(id));
  });

const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export const useApp = create<AppState>((set, get) => {
  // If loading failed, do not overwrite the saved settings with defaults.
  let loadFailed = false;
  const notSaved = () => set({ error: 'That change could not be saved.' });

  const update = (patch: Partial<Settings>) => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    if (!loadFailed) saveSettings(settings).catch(notSaved);
  };

  const retime = (timing: Timing) => {
    const { workout: w, settings } = get();
    if (w) set({ workout: makeWorkout(w.tiles, w.length, w.seed, timing, settings, w.recent, w.swaps) });
  };

  return {
    ready: false,
    screen: 'home',
    picked: [],
    sheetOpen: false,
    settings: DEFAULT_SETTINGS,
    sessions: [],
    startedAt: 0,
    update,

    load: async () => {
      const saved = loadActive(Date.now());
      const restore = saved ? { workout: saved.workout, startedAt: saved.startedAt, resumeFrom: saved, screen: 'player' as const } : {};
      try {
        set({ ...(await loadAll()), ...restore, ready: true });
      } catch {
        loadFailed = true;
        set({ ...restore, ready: true, error: 'Storage is unavailable, so history and settings will not be saved.' });
      }
    },

    go: (screen) => set({ screen, sheetOpen: false }),
    openSheet: (sheetOpen) => set({ sheetOpen }),

    // Full body already covers everything, so it is picked on its own.
    toggleTile: (tile) => {
      const { picked } = get();
      if (picked.includes(tile)) set({ picked: picked.filter((t) => t !== tile) });
      else set({ picked: tile === 'full_body' ? [tile] : [...picked.filter((t) => t !== 'full_body'), tile] });
    },

    build: (tiles, length) => {
      const { settings, sessions } = get();
      const workout = makeWorkout(tiles, length, newSeed(), timingFor(length, settings), settings, recentMoves(sessions));
      set({ workout, previous: undefined, screen: 'workout', sheetOpen: false, picked: [] });
      update({ last: { tile: tiles[0], tiles, length } });
    },

    shuffle: () => {
      const { workout: w, settings, sessions } = get();
      if (!w) return;
      // Also steer away from the moves on screen now.
      const onScreen = toBlocks(w.steps).flatMap((b) => b.moves);
      const recent = [...recentMoves(sessions), ...onScreen.flatMap((id) => Array<string>(REMEMBERED * 2).fill(id))];
      set({ previous: w, workout: makeWorkout(w.tiles, w.length, newSeed(), w.timing, settings, recent) });
    },

    undoShuffle: () => {
      const { previous } = get();
      if (previous) set({ workout: previous, previous: undefined });
    },
    dismissError: () => set({ error: undefined }),

    setTiming: retime,

    saveTimingDefault: () => {
      const { workout: w, settings } = get();
      if (!w) return;
      // Store it without the rating adjustment, which is added back on use.
      const base = adjustWork(w.timing, -settings.workAdjust);
      update({ timingByLength: { ...settings.timingByLength, [w.length]: base } });
    },

    resetTiming: () => {
      const { workout: w, settings } = get();
      if (!w) return;
      const rest = { ...settings.timingByLength };
      delete rest[w.length];
      update({ timingByLength: rest });
      retime(adjustWork(defaultTiming(w.length), settings.workAdjust));
    },

    swap: (from, to) => {
      const w = get().workout;
      if (w) set({ workout: { ...w, steps: swapMove(w.steps, from, to), swaps: [...w.swaps, [from, to]] } });
    },

    start: () => {
      clearActive();
      set({ screen: 'player', startedAt: Date.now(), resumeFrom: undefined, previous: undefined });
    },

    finish: async (done) => {
      const { workout: w, startedAt, sessions } = get();
      if (!w) return;
      const log: SessionLog = {
        workoutId: w.id,
        tile: w.tiles[0],
        tiles: w.tiles,
        length: w.length,
        startedAt,
        ...done,
      };
      set({ screen: 'done', finished: log, sessions: [...sessions, log] });
      try {
        const id = await addSession(log);
        const saved = { ...log, id };
        set({ finished: saved, sessions: get().sessions.map((s) => (s === log ? saved : s)) });
      } catch {
        set({ error: 'This session could not be saved.' });
      }
    },

    rate: async (rating) => {
      const { finished, sessions, settings } = get();
      set({ screen: 'home' });
      if (!finished) return;
      const rated = { ...finished, rating };
      set({ finished: undefined, sessions: sessions.map((s) => (s.startedAt === rated.startedAt ? rated : s)) });
      update(applyRating(settings, rating));
      if (rated.id !== undefined) await putSession(rated).catch(notSaved);
    },
  };
});
