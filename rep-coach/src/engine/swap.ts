import { avoided } from '../data/stresses';
import { needsMore, seatFor } from '../data/equipment';
import { exercises } from '../data/exercises';
import type { Exercise } from '../data/types';
import { toBlocks } from './summary';
import type { Level, Options, Step } from './types';

const byId = new Map(exercises.map((e) => [e.id, e]));

const muscle = (e: Exercise) => (e.area !== 'arms' ? '' : /triceps/i.test(e.focus) ? 'triceps' : /biceps/i.test(e.focus) ? 'biceps' : 'forearms');

/**
 * Moves that can stand in for `id` without breaking a rule: same area (and arm muscle),
 * allowed level, not already used, and the same one-sidedness so the timing is unchanged.
 */
export function swapOptions(steps: Step[], id: string, level: Level, options: Options = {}): Exercise[] {
  const current = byId.get(id);
  const blocks = toBlocks(steps);
  const home = blocks.find((b) => b.moves.includes(id));
  if (!current || !home) return [];

  const used = new Set(blocks.flatMap((b) => b.moves));
  const mainBlocks = blocks.filter((b) => !b.finisher);
  const early = !home.finisher && mainBlocks.indexOf(home) < Math.ceil(mainBlocks.length / 2);
  const maxLevel = home.finisher ? Math.max(level, 2) : level;

  const allowed = exercises.filter(
    (e) =>
      !used.has(e.id) &&
      e.area === current.area &&
      muscle(e) === muscle(current) &&
      e.unilateral === current.unilateral &&
      e.level <= maxLevel &&
      !(early && e.level === 3) &&
      !(options.lowImpact && e.highImpact) &&
      !needsMore(e.id, seatFor(options)) &&
      !avoided(e.id, options.avoid),
  );
  // Closest first: the same movement pattern as the move being replaced.
  return allowed.sort((a, b) => Number(b.pattern === current.pattern) - Number(a.pattern === current.pattern));
}

export const swapMove = (steps: Step[], from: string, to: string): Step[] =>
  steps.map((s) => (s.exerciseId === from ? { ...s, exerciseId: to } : s));
