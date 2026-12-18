import Dexie, { type Table } from 'dexie';
import type { Rating } from '../engine/level';
import type { Length, Level, Tile, Timing } from '../engine/types';

export interface SessionLog {
  id?: number;
  workoutId: string;
  tile: Tile;
  /** Set when more than one area was trained. */
  tiles?: Tile[];
  exerciseIds?: string[];
  length: Length;
  startedAt: number;
  seconds: number;
  moves: number;
  completedSteps: number;
  rating?: Rating;
  /** Weight in kg used for each move that had one, as it was when the session ended. */
  weights?: Record<string, number>;
  /** Rough calories for the session, worked out when it ended. */
  kcal?: number;
}

import type { Stress } from '../data/stresses';

export interface Settings {
  level: Level;
  workAdjust: number;
  /** Too-easy ratings in a row. */
  easyRun?: number;
  timingByLength: Partial<Record<Length, Timing>>;
  /** Heavy, medium, light. Always stored in kg. */
  dumbbellsKg?: [number, number, number];
  dumbbellsAsked: boolean;
  /** Weights you set yourself, by move id. */
  weightsKg?: Record<string, number>;
  units: 'kg' | 'lb';
  beeps: boolean;
  voice: boolean;
  /** Also say a form cue as work starts and "halfway" in the middle. */
  coachVoice?: boolean;
  lowImpact: boolean;
  bench: boolean;
  /** None, a sturdy chair or step, or a bench. Absent means the old bench switch decides. */
  seat?: 'none' | 'chair' | 'bench';
  /** Less motion: no confetti, still drawings, no entrance animations. */
  calm?: boolean;
  /** Sessions a week that count as a good week. */
  weeklyGoal?: number;
  /** Body weight in kg, for the calorie estimate. */
  bodyKg?: number;
  /** Lighter weights for the next session only; cleared when it ends. */
  easeBack?: boolean;
  /** The last session when the easier-session offer was turned down, so it is not offered again. */
  easeDismissedFor?: number;
  /** Areas to leave out moves for while they are sore. */
  avoid?: Stress[];
  last?: { tile: Tile; tiles?: Tile[]; length: Length };
  /** Set once the welcome card has been answered, or for anyone who already had data. */
  onboarded?: boolean;
  /** 0.7 light, 1 medium, 1.25 heavy: how heavy your usual dumbbells feel. */
  weightScale?: number;
  /** When a backup file was last saved, and how many sessions it held. */
  lastBackupAt?: number;
  backedUpSessions?: number;
}

export const DEFAULT_SETTINGS: Settings = {
  level: 2,
  workAdjust: 0,
  timingByLength: {},
  dumbbellsAsked: false,
  units: 'kg',
  beeps: true,
  voice: false,
  lowImpact: false,
  bench: true,
};

class RepCoachDb extends Dexie {
  sessions!: Table<SessionLog, number>;
  settings!: Table<Settings & { key: 'main' }, string>;

  constructor() {
    super('rep-coach');
    this.version(1).stores({ sessions: '++id, startedAt', settings: 'key' });
    // Same tables. Every future change to the stored shape adds a version here with an upgrade step.
    this.version(2).stores({ sessions: '++id, startedAt', settings: 'key' });
  }
}

const db = new RepCoachDb();

export async function loadAll() {
  const [saved, sessions] = await Promise.all([
    db.settings.get('main'),
    db.sessions.orderBy('startedAt').toArray(),
  ]);
  // Anyone with saved settings or history was here before the welcome card existed.
  const returning = saved !== undefined || sessions.length > 0;
  return { settings: { ...DEFAULT_SETTINGS, ...saved, onboarded: saved?.onboarded ?? returning }, sessions };
}

/** Ask the phone not to clear history when it runs low on space. Called once there is something to keep. */
export const keepData = () => void navigator.storage?.persist?.();

export const addSessions = (sessions: SessionLog[]) => db.sessions.bulkAdd(sessions);

export const saveSettings = (settings: Settings) => db.settings.put({ ...settings, key: 'main' });
export const deleteSession = (id: number) => db.sessions.delete(id);

/** Removes every session and the saved settings. */
export const eraseAll = () => Promise.all([db.sessions.clear(), db.settings.clear()]);

export const addSession = (session: SessionLog) => db.sessions.add(session);
export const putSession = (session: SessionLog) => db.sessions.put(session);
