import { describe, expect, it } from 'vitest';
import { newBests, lastWeights } from './lastTime';
import type { SessionLog } from './db';
import { thisWeek, weekOf, weeksInARow } from './week';

const DAY = 86_400_000;
// Wednesday 18 Nov 2026, local noon.
const NOW = new Date(2026, 10, 18, 12).getTime();
const monday = weekOf(NOW);
const at = (weeksAgo: number, day: number) => {
  const d = new Date(monday);
  d.setDate(d.getDate() - weeksAgo * 7 + day);
  return d.getTime();
};
const week = (weeksAgo: number, n: number) => Array.from({ length: n }, (_, i) => at(weeksAgo, i));

describe('weekly consistency', () => {
  it('starts weeks on Monday', () => {
    expect(new Date(monday).getDay()).toBe(1);
    expect(thisWeek([at(0, 0), at(0, 2), at(1, 6)], NOW)).toBe(2);
  });

  it('is zero with no sessions, and never negative', () => {
    expect(weeksInARow([], NOW, 3)).toBe(0);
  });

  it('counts this week once the goal is met and does not break while it is going', () => {
    expect(weeksInARow(week(0, 2), NOW, 3)).toBe(0);
    expect(weeksInARow([...week(0, 3)], NOW, 3)).toBe(1);
    expect(weeksInARow([...week(0, 1), ...week(1, 3), ...week(2, 3)], NOW, 3)).toBe(2);
  });

  it('forgives one lighter week in four', () => {
    expect(weeksInARow([...week(1, 3), ...week(2, 1), ...week(3, 3)], NOW, 3)).toBe(2);
    // Two light weeks close together break the run.
    expect(weeksInARow([...week(1, 3), ...week(2, 1), ...week(3, 1), ...week(4, 3)], NOW, 3)).toBe(1);
  });

  it('a week with nothing always breaks it', () => {
    expect(weeksInARow([...week(1, 3), ...week(3, 3)], NOW, 3)).toBe(1);
  });

  it('works across a clock change', () => {
    const springForward = new Date(2026, 2, 29, 12).getTime();
    expect(thisWeek([springForward - DAY, springForward], springForward)).toBe(2);
  });
});

const log = (startedAt: number, weights: Record<string, number>): SessionLog => ({ workoutId: 'w', tile: 'chest', length: 15, startedAt, seconds: 1, moves: 1, completedSteps: 1, weights });

describe('last time and new bests', () => {
  it('finds the most recent weight for each move', () => {
    const last = lastWeights([log(2, { squat: 15 }), log(1, { squat: 10, curl: 5 })]);
    expect(last.get('squat')).toBe(15);
    expect(last.get('curl')).toBe(5);
  });

  it('flags only moves lifted heavier than before', () => {
    const before = [log(1, { squat: 10, curl: 5 })];
    expect(newBests(before, log(2, { squat: 12.5, curl: 5, press: 8 }))).toEqual([{ id: 'squat', kg: 12.5 }]);
    expect(newBests([], log(2, { squat: 12.5 }))).toEqual([]);
  });
});
