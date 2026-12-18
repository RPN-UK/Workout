import { describe, expect, it } from 'vitest';
import type { SessionLog } from './db';
import { balance, suggestTile, usualLength } from './suggest';

const s = (startedAt: number, tile: SessionLog['tile'], length: SessionLog['length'] = 30, tiles?: SessionLog['tiles']): SessionLog => ({ workoutId: 'w', tile, tiles, length, startedAt, seconds: 1, moves: 1, completedSteps: 1 });

describe('suggested workout', () => {
  it('starts with chest when nothing is logged', () => {
    expect(suggestTile([])).toBe('chest');
  });
  it('picks the area left longest', () => {
    expect(suggestTile([s(1, 'chest'), s(2, 'back'), s(3, 'shoulders'), s(4, 'arms'), s(5, 'lower')])).toBe('core');
    expect(suggestTile([s(1, 'core'), s(2, 'chest'), s(3, 'back'), s(4, 'shoulders'), s(5, 'arms'), s(6, 'lower')])).toBe('core');
  });
  it('counts full body, upper body and combined sessions as covering their areas', () => {
    expect(suggestTile([s(1, 'full_body')])).toBe('chest');
    expect(suggestTile([s(1, 'core'), s(2, 'upper')])).toBe('lower');
    expect(suggestTile([s(1, 'lower', 30, ['lower', 'core']), s(2, 'upper')])).toBe('lower');
  });
  it('counts sessions per area in the window', () => {
    const now = 100 * 86_400_000;
    const b = balance([s(now - 86_400_000, 'upper'), s(now - 2 * 86_400_000, 'lower', 30, ['lower', 'core']), s(now - 40 * 86_400_000, 'chest')], now);
    expect(b.get('chest')).toBe(1);
    expect(b.get('lower')).toBe(1);
    expect(b.get('core')).toBe(1);
    expect(b.get('arms')).toBe(1);
  });
  it('uses the most common recent length', () => {
    expect(usualLength([])).toBe(30);
    expect(usualLength([s(1, 'chest', 15), s(2, 'back', 45), s(3, 'arms', 45)])).toBe(45);
  });
});
