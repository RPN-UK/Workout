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
}

export interface Settings {
  level: Level;
  workAdjust: number;
  timingByLength: Partial<Record<Length, Timing>>;
  /** Heavy, medium, light. Always stored in kg. */
  dumbbellsKg?: [number, number, number];
  dumbbellsAsked: boolean;
  /** Weights you set yourself, by move id. */
  weightsKg?: Record<string, number>;
  units: 'kg' | 'lb';
  beeps: boolean;
  voice: boolean;
  lowImpact: boolean;
  bench: boolean;
  last?: { tile: Tile; tiles?: Tile[]; length: Length };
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
  }
}

const db = new RepCoachDb();

export async function loadAll() {
  // Ask the phone not to clear history when it runs low on space.
  void navigator.storage?.persist?.();
  const [saved, sessions] = await Promise.all([
    db.settings.get('main'),
    db.sessions.orderBy('startedAt').toArray(),
  ]);
  return { settings: { ...DEFAULT_SETTINGS, ...saved }, sessions };
}

export const saveSettings = (settings: Settings) => db.settings.put({ ...settings, key: 'main' });
export const addSession = (session: SessionLog) => db.sessions.add(session);
export const putSession = (session: SessionLog) => db.sessions.put(session);
