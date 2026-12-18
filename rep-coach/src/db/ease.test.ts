import { describe, expect, it } from 'vitest';
import type { SessionLog } from './db';
import { easeReason } from './ease';

const DAY = 86_400_000;
const s = (daysAgo: number, rating?: SessionLog['rating']): SessionLog => ({ workoutId: 'w', tile: 'chest', length: 30, startedAt: 1000 * DAY - daysAgo * DAY, seconds: 1, moves: 1, completedSteps: 1, rating });
const NOW = 1000 * DAY;

describe('easing back in', () => {
  it('offers nothing with no history or a recent session', () => {
    expect(easeReason([], NOW)).toBeUndefined();
    expect(easeReason([s(2, 'right')], NOW)).toBeUndefined();
  });
  it('offers after ten days away', () => {
    expect(easeReason([s(9)], NOW)).toBeUndefined();
    expect(easeReason([s(10)], NOW)).toBe('away');
  });
  it('offers after three hard sessions in a row', () => {
    expect(easeReason([s(6, 'hard'), s(4, 'hard'), s(2, 'hard')], NOW)).toBe('hard');
    expect(easeReason([s(6, 'hard'), s(4, 'right'), s(2, 'hard')], NOW)).toBeUndefined();
  });
});
