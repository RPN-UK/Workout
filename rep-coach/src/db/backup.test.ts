import { describe, expect, it } from 'vitest';
import { exercises } from '../data/exercises';
import { backupFileName, buildBackup, cleanSettings, newSessions, parseBackup } from './backup';
import { DEFAULT_SETTINGS, type SessionLog } from './db';
import { suggestedKg } from './weight';

const session = (startedAt: number, extra: Partial<SessionLog> = {}): SessionLog => ({
  id: startedAt % 7,
  workoutId: 'chest-15-1',
  tile: 'chest',
  length: 15,
  startedAt,
  seconds: 900,
  moves: 6,
  completedSteps: 20,
  exerciseIds: ['floor-press'],
  rating: 'right',
  ...extra,
});

describe('backup', () => {
  const settings = { ...DEFAULT_SETTINGS, level: 3 as const, weightsKg: { 'floor-press': 17.5 }, units: 'lb' as const, onboarded: true, weightScale: 1.25 };
  const file = JSON.stringify(buildBackup(settings, [session(1000), session(2000)], 5000));

  it('round trips sessions and settings, leaving out device ids', () => {
    expect(file).not.toContain('"id"');
    const parsed = parseBackup(file);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.sessions).toHaveLength(2);
    expect(parsed.sessions[0]).toMatchObject({ startedAt: 1000, rating: 'right', exerciseIds: ['floor-press'] });
    expect(parsed.settings).toMatchObject({ level: 3, units: 'lb', weightsKg: { 'floor-press': 17.5 }, weightScale: 1.25 });
  });

  it('names the file by date', () => {
    expect(backupFileName(Date.UTC(2026, 11, 18))).toBe('rep-coach-backup-2026-12-18.json');
  });

  it.each([
    ['not json', '{'],
    ['an empty object', '{}'],
    ['another app', JSON.stringify({ app: 'other', version: 1, sessions: [] })],
    ['a newer version', JSON.stringify({ app: 'rep-coach', version: 2, sessions: [] })],
    ['no sessions list', JSON.stringify({ app: 'rep-coach', version: 1 })],
  ])('rejects %s', (_name, text) => {
    expect(parseBackup(text).ok).toBe(false);
  });

  it('drops damaged sessions but keeps the rest', () => {
    const text = JSON.stringify({ app: 'rep-coach', version: 1, settings: {}, sessions: [session(1000), { startedAt: 'x' }, session(3000, { length: 99 as never }), 5, null] });
    const parsed = parseBackup(text);
    expect(parsed.ok && parsed.sessions.map((s) => s.startedAt)).toEqual([1000]);
    expect(parsed.ok && parsed.skipped).toBe(4);
  });

  it('only adds sessions the device does not have', () => {
    const fresh = newSessions([session(1000)], [session(1000), session(2000), session(2000)]);
    expect(fresh.map((s) => s.startedAt)).toEqual([2000]);
  });

  it('cleans odd settings back to safe values', () => {
    const s = cleanSettings({ level: 9, workAdjust: 500, units: 'stone', weightScale: 40, weightsKg: { a: 10, b: -1, c: 'x' }, beeps: 'yes', dumbbellsKg: [1, 2], easyRun: 7 });
    expect(s).toMatchObject({ level: 2, workAdjust: 10, units: 'kg', weightScale: 2, weightsKg: { a: 10 }, beeps: true, easyRun: 1 });
    expect(s.dumbbellsKg).toBeUndefined();
  });
});

describe('looking after', () => {
  it('keeps known areas only', () => {
    expect(cleanSettings({ avoid: ['knees', 'elbows', 'back', 5] }).avoid).toEqual(['knees', 'back']);
    expect(cleanSettings({}).avoid).toBeUndefined();
  });
});

describe('weight feel', () => {
  const press = exercises.find((e) => e.id === 'floor-press')!;
  it('scales suggested weights', () => {
    const base = { level: 2 as const, units: 'kg' as const };
    expect(suggestedKg(press, base)).toBe(15);
    expect(suggestedKg(press, { ...base, weightScale: 0.7 })).toBe(10);
    expect(suggestedKg(press, { ...base, weightScale: 1.25 })).toBe(17.5);
  });
});
