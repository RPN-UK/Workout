import { DEFAULT_SETTINGS, type SessionLog, type Settings } from './db';

/** A file you can keep: all history and settings, in plain JSON. */
export interface Backup {
  app: 'rep-coach';
  version: 1;
  exportedAt: number;
  settings: Settings;
  sessions: SessionLog[];
}

const LENGTHS = [15, 30, 45, 60];
const TILES = ['chest', 'back', 'shoulders', 'arms', 'lower', 'core', 'upper', 'full_body'];
const MAX_SESSIONS = 20_000;

const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

export function buildBackup(settings: Settings, sessions: SessionLog[], now: number): Backup {
  // The database id is local to this device, so it is left out.
  return { app: 'rep-coach', version: 1, exportedAt: now, settings, sessions: sessions.map(({ id: _id, ...rest }) => rest) };
}

export const backupFileName = (now: number) => `rep-coach-backup-${new Date(now).toISOString().slice(0, 10)}.json`;

function cleanSession(x: unknown): SessionLog | undefined {
  if (!isObject(x)) return undefined;
  const { workoutId, tile, tiles, exerciseIds, length, startedAt, seconds, moves, completedSteps, rating, weights, kcal } = x;
  if (typeof workoutId !== 'string' || typeof tile !== 'string' || !TILES.includes(tile)) return undefined;
  if (!num(length) || !LENGTHS.includes(length) || !num(startedAt) || !num(seconds) || !num(moves) || !num(completedSteps)) return undefined;
  if (startedAt <= 0 || seconds < 0 || moves < 0 || completedSteps < 0) return undefined;
  const log: SessionLog = { workoutId, tile: tile as SessionLog['tile'], length: length as SessionLog['length'], startedAt, seconds, moves, completedSteps };
  if (Array.isArray(tiles) && tiles.every((t) => typeof t === 'string' && TILES.includes(t))) log.tiles = tiles as SessionLog['tiles'];
  if (Array.isArray(exerciseIds) && exerciseIds.every((e) => typeof e === 'string')) log.exerciseIds = exerciseIds as string[];
  if (isObject(weights)) {
    const kept = Object.entries(weights).filter(([, v]) => num(v) && v > 0 && v < 200);
    if (kept.length) log.weights = Object.fromEntries(kept) as Record<string, number>;
  }
  if (num(kcal) && kcal > 0 && kcal < 5000) log.kcal = kcal;
  if (rating === 'easy' || rating === 'right' || rating === 'hard') log.rating = rating;
  return log;
}

/** Only fields this version knows, each checked. Anything odd falls back to the default. */
export function cleanSettings(x: unknown): Settings {
  const s = isObject(x) ? x : {};
  const out: Settings = { ...DEFAULT_SETTINGS };
  if (s.level === 1 || s.level === 2 || s.level === 3) out.level = s.level;
  if (num(s.workAdjust)) out.workAdjust = Math.min(10, Math.max(-15, s.workAdjust));
  if (num(s.easyRun)) out.easyRun = Math.min(1, Math.max(0, Math.round(s.easyRun)));
  if (Array.isArray(s.dumbbellsKg) && s.dumbbellsKg.length === 3 && s.dumbbellsKg.every(num)) out.dumbbellsKg = s.dumbbellsKg as [number, number, number];
  if (typeof s.dumbbellsAsked === 'boolean') out.dumbbellsAsked = s.dumbbellsAsked;
  if (s.units === 'kg' || s.units === 'lb') out.units = s.units;
  if (Array.isArray(s.avoid)) out.avoid = (['knees', 'back', 'shoulders', 'wrists'] as const).filter((x) => (s.avoid as unknown[]).includes(x));
  for (const key of ['beeps', 'voice', 'lowImpact', 'bench', 'onboarded', 'calm', 'coachVoice', 'easeBack'] as const) if (typeof s[key] === 'boolean') out[key] = s[key];
  if (s.seat === 'none' || s.seat === 'chair' || s.seat === 'bench') out.seat = s.seat;
  if (num(s.easeDismissedFor)) out.easeDismissedFor = s.easeDismissedFor;
  if (num(s.bodyKg) && s.bodyKg >= 30 && s.bodyKg <= 300) out.bodyKg = s.bodyKg;
  if (num(s.weeklyGoal)) out.weeklyGoal = Math.min(7, Math.max(1, Math.round(s.weeklyGoal)));
  if (num(s.weightScale)) out.weightScale = Math.min(2, Math.max(0.5, s.weightScale));
  if (isObject(s.weightsKg)) out.weightsKg = Object.fromEntries(Object.entries(s.weightsKg).filter(([, v]) => num(v) && v > 0 && v < 200)) as Record<string, number>;
  if (isObject(s.timingByLength)) {
    const timing: Settings['timingByLength'] = {};
    for (const len of LENGTHS) {
      const t = s.timingByLength[len];
      if (isObject(t) && num(t.work) && num(t.rest) && num(t.blockRest) && (t.rounds === 1 || t.rounds === 2 || t.rounds === 3)) {
        timing[len as 15] = { work: t.work, rest: t.rest, blockRest: t.blockRest, rounds: t.rounds };
      }
    }
    out.timingByLength = timing;
  }
  if (isObject(s.last) && typeof s.last.tile === 'string' && TILES.includes(s.last.tile) && num(s.last.length) && LENGTHS.includes(s.last.length)) {
    out.last = { tile: s.last.tile as never, length: s.last.length as never };
  }
  return out;
}

export type Parsed = { ok: true; settings: Settings; sessions: SessionLog[]; skipped: number } | { ok: false; error: string };

/** Reads a backup file. Rejects anything that is not one, and drops single bad sessions. */
export function parseBackup(text: string): Parsed {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That file is not a Rep Coach backup.' };
  }
  if (!isObject(data) || data.app !== 'rep-coach') return { ok: false, error: 'That file is not a Rep Coach backup.' };
  if (data.version !== 1) return { ok: false, error: 'That backup is from a newer version of the app. Update the app and try again.' };
  if (!Array.isArray(data.sessions) || data.sessions.length > MAX_SESSIONS) return { ok: false, error: 'The backup has no usable history.' };
  const sessions = data.sessions.flatMap((s) => cleanSession(s) ?? []);
  return { ok: true, settings: cleanSettings(data.settings), sessions, skipped: data.sessions.length - sessions.length };
}

/** Sessions in the backup that this device does not have yet (same start time means same session). */
export const newSessions = (existing: SessionLog[], incoming: SessionLog[]): SessionLog[] => {
  const seen = new Set(existing.map((s) => s.startedAt));
  return incoming.filter((s) => (seen.has(s.startedAt) ? false : (seen.add(s.startedAt), true)));
};
