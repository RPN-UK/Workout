import { create } from 'zustand';
import { buildBackup, backupFileName, newSessions, parseBackup } from '../db/backup';
import { saveFile } from '../db/backupFile';
import { DEFAULT_SETTINGS, addSession, addSessions, deleteSession, eraseAll, keepData, loadAll, putSession, saveSettings, type SessionLog, type Settings } from '../db/db';
import { kcalForSteps, roundKcal } from '../db/calories';
import { totalSeconds } from '../engine/summary';
import { exercises } from '../data/exercises';
import { suggestedKg } from '../db/weight';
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
  /** Set when a workout was in progress as the app closed. Home offers to resume or discard it. */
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
  resume: () => void;
  discardSaved: () => void;
  finish: (done: Pick<SessionLog, 'completedSteps' | 'seconds' | 'moves' | 'exerciseIds'>) => Promise<void>;
  rate: (rating: Rating) => Promise<void>;
  update: (patch: Partial<Settings>) => void;
  /** Saves a backup file. Returns a short message for the screen. */
  saveBackup: () => Promise<string>;
  /** Adds the sessions in a backup file and takes its settings. Returns a short message. */
  restore: (text: string) => Promise<string>;
  /** Removes one session from history. Returns it so the screen can offer Undo. */
  removeSession: (startedAt: number) => Promise<SessionLog | undefined>;
  undoRemove: (log: SessionLog) => Promise<void>;
  /** Deletes every session and setting on this phone. */
  erase: () => Promise<void>;
}

/** The timing to use for a length: saved default or PRD default, then the rating adjustment. */
export const timingFor = (length: Length, s: Settings): Timing =>
  adjustWork(s.timingByLength[length] ?? defaultTiming(length), s.workAdjust);

function makeWorkout(tiles: Tile[], length: Length, seed: number, timing: Timing, s: Settings, recent: string[], swaps: [string, string][] = []): Workout {
  let steps = generate(tiles, length, s.level, timing, seed, { lowImpact: s.lowImpact, bench: s.bench, seat: s.seat, avoid: s.avoid, recent });
  // Keep the user's swaps when only the timing changed.
  const applied: [string, string][] = [];
  for (const [from, to] of swaps) {
    // A swap only counts if the move it replaces is still in the workout.
    if (!steps.some((x) => x.exerciseId === from)) continue;
    // If the replacement is now used elsewhere, pick another rather than bring the old move back.
    const taken = steps.some((x) => x.exerciseId === to);
    const next = taken ? swapOptions(steps, from, s.level, s)[0]?.id : to;
    if (next) {
      steps = swapMove(steps, from, next);
      applied.push([from, next]);
    }
  }
  return { id: `${tiles.join('+')}-${length}-${seed}`, tiles, length, seed, timing, steps, recent, swaps: applied };
}

/** The kg shown for each move at the end of a session, so "last time" and best weights can be found later. */
function weightsUsed(ids: string[], s: Settings): Record<string, number> | undefined {
  const out: Record<string, number> = {};
  for (const id of ids) {
    const move = exercises.find((e) => e.id === id);
    const kg = move && suggestedKg(move, s);
    if (kg) out[id] = kg;
  }
  return Object.keys(out).length ? out : undefined;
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

    saveBackup: async () => {
      const { settings, sessions } = get();
      const now = Date.now();
      try {
        const result = await saveFile(backupFileName(now), JSON.stringify(buildBackup(settings, sessions, now), null, 1));
        if (result === 'cancelled') return 'Backup cancelled.';
        update({ lastBackupAt: now, backedUpSessions: sessions.length });
        return 'Backup saved. Keep the file somewhere safe, such as your cloud drive.';
      } catch {
        return 'The backup could not be saved.';
      }
    },

    restore: async (text) => {
      const parsed = parseBackup(text);
      if (!parsed.ok) return parsed.error;
      const fresh = newSessions(get().sessions, parsed.sessions);
      try {
        await addSessions(fresh);
        // The database gives each added session its own id, so read the lot back.
        const loaded = await loadAll();
        set({ sessions: loaded.sessions });
      } catch {
        return 'The backup could not be restored. Nothing was changed.';
      }
      update({ ...parsed.settings, onboarded: true });
      const skipped = parsed.skipped ? ` ${parsed.skipped} damaged ${parsed.skipped === 1 ? "session was" : "sessions were"} skipped.` : '';
      return `Restored ${fresh.length} sessions (${parsed.sessions.length - fresh.length} were already here). Settings were taken from the backup.${skipped}`;
    },

    load: async () => {
      const saved = loadActive(Date.now());
      const restore = saved ? { resumeFrom: saved } : {};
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

    resume: () => {
      const saved = get().resumeFrom;
      if (saved) set({ workout: saved.workout, startedAt: saved.startedAt, screen: 'player', previous: undefined });
    },

    discardSaved: () => {
      clearActive();
      set({ resumeFrom: undefined });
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
        weights: weightsUsed(done.exerciseIds ?? [], get().settings),
        kcal: roundKcal(kcalForSteps(w.steps, get().settings.bodyKg) * Math.min(1, done.seconds / Math.max(1, totalSeconds(w.steps)))),
      };
      if (get().settings.easeBack) get().update({ easeBack: false });
      set({ screen: 'done', finished: log, sessions: [...sessions, log], resumeFrom: undefined });
      keepData();
      try {
        const id = await addSession(log);
        const saved = { ...log, id };
        set({ finished: saved, sessions: get().sessions.map((s) => (s === log ? saved : s)) });
      } catch {
        set({ error: 'This session could not be saved.' });
      }
    },

    removeSession: async (startedAt) => {
      const log = get().sessions.find((s) => s.startedAt === startedAt);
      if (!log) return undefined;
      set({ sessions: get().sessions.filter((s) => s.startedAt !== startedAt) });
      if (log.id !== undefined) await deleteSession(log.id).catch(notSaved);
      return log;
    },

    undoRemove: async (log) => {
      const { id: _old, ...rest } = log;
      try {
        await addSession(rest);
        set({ sessions: (await loadAll()).sessions });
      } catch {
        notSaved();
      }
    },

    erase: async () => {
      try {
        await eraseAll();
      } catch {
        return notSaved();
      }
      clearActive();
      set({ sessions: [], settings: { ...DEFAULT_SETTINGS, onboarded: false }, workout: undefined, previous: undefined, resumeFrom: undefined, finished: undefined, picked: [], screen: 'home', sheetOpen: false });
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
