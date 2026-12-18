import { describe, expect, it } from 'vitest';
import { defaultTiming } from '../engine/format';
import { generate } from '../engine/generate';
import { cuesFor } from './cues';
import { elapsed, locate, nextWorkIndex, pause, result, resume, seek, skipIndex, startOf, upcoming, withReady } from './timeline';

const steps = withReady(generate('back', 45, 2, defaultTiming(45), 3));
const firstWork = steps.findIndex((s) => s.kind === 'work');
// A two-handed move that is followed by rest.
const plain = steps.findIndex((s, i) => s.kind === 'work' && !s.side && steps[i + 1].kind === 'rest');
const end = startOf(steps, steps.length);
const totalSeconds = (list: typeof steps) => list.reduce((sum, s) => sum + s.seconds, 0);

describe('timeline', () => {
  it('adds a 10s count-in before the workout', () => {
    expect(steps[0]).toMatchObject({ kind: 'ready', seconds: 10 });
    expect(end).toBe((totalSeconds(steps.slice(1)) + 10) * 1000);
  });

  it('finds the step from elapsed time, however long the gap', () => {
    expect(locate(steps, 0)).toMatchObject({ index: 0, left: 10, finished: false });
    expect(locate(steps, 9001)).toMatchObject({ index: 0, left: 1 });
    expect(locate(steps, 10000).index).toBe(1);
    expect(locate(steps, startOf(steps, 20) + 500).index).toBe(20);
    expect(locate(steps, end).finished).toBe(true);
  });

  it('freezes while paused and carries on from the same spot', () => {
    let clock = { anchor: 1000 };
    const paused = pause(clock, 6000);
    expect(elapsed(paused, 60000)).toBe(5000);
    clock = resume(paused, 60000);
    expect(elapsed(clock, 62000)).toBe(7000);
    expect(elapsed(seek(clock, 62000, 100), 62000)).toBe(100);
    expect(elapsed(seek(paused, 90000, 100), 95000)).toBe(100);
  });

  it('skips to the next work step', () => {
    expect(nextWorkIndex(steps, 0)).toBe(firstWork);
    expect(steps[nextWorkIndex(steps, firstWork)].kind).toBe('work');
    expect(nextWorkIndex(steps, steps.length - 1)).toBe(steps.length);
  });

  it('never skips past the cool-down', () => {
    const last = steps.length - 1;
    expect(skipIndex(steps, 0)).toBe(firstWork);
    expect(skipIndex(steps, last - 2)).toBe(last - 1);
    expect(skipIndex(steps, last - 1)).toBe(last);
    expect(skipIndex(steps, last)).toBe(last);
  });

  it('counts only the steps that ran to the end', () => {
    const all = new Set(steps.map((_, i) => i));
    expect(result(steps, all)).toMatchObject({ seconds: totalSeconds(steps.slice(1)), moves: 21 });
    expect(result(steps, new Set([0]))).toEqual({ completedSteps: 0, seconds: 0, moves: 0, exerciseIds: [] });
    expect(result(steps, new Set([0, firstWork])).moves).toBe(1);
  });

  it('looks past the second side for the next move', () => {
    const second = steps.findIndex((s) => s.side === 2);
    expect(upcoming(steps, second - 2)?.side).not.toBe(2);
  });
});

describe('cues', () => {
  const at = (index: number, left: number) => ({ index, left, remaining: 1, finished: false });

  it('beeps 3-2-1 once each', () => {
    expect(cuesFor(steps, at(firstWork, 5), at(firstWork, 4))).toEqual([]);
    expect(cuesFor(steps, at(firstWork, 4), at(firstWork, 3))).toEqual(['tick']);
    expect(cuesFor(steps, at(firstWork, 3), at(firstWork, 3))).toEqual([]);
  });

  it('marks the start of work, rest and the switch of sides', () => {
    const second = steps.findIndex((s) => s.side === 2);
    expect(cuesFor(steps, at(firstWork - 1, 1), at(firstWork, 45))).toEqual(['work']);
    expect(cuesFor(steps, at(plain, 1), at(plain + 1, 15))).toEqual(['rest', 'announce']);
    expect(cuesFor(steps, at(second - 1, 1), at(second, 25))).toEqual(['switch_sides']);
    expect(cuesFor(steps, undefined, at(0, 10))).toEqual(['announce']);
  });

  it('says halfway once in a long work step', () => {
    const step = steps[firstWork];
    const half = Math.floor(step.seconds / 2);
    expect(cuesFor(steps, at(firstWork, half + 1), at(firstWork, half))).toEqual(['halfway']);
    expect(cuesFor(steps, at(firstWork, half), at(firstWork, half))).toEqual([]);
  });
});
