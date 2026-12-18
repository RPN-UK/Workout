import type { PlayStep, Position } from './timeline';

export type Cue = 'tick' | 'work' | 'rest' | 'switch_sides' | 'announce' | 'halfway';

/** Which sounds are due when the position moves from `prev` to `now`. */
export function cuesFor(steps: PlayStep[], prev: Position | undefined, now: Position): Cue[] {
  const step = steps[now.index];
  if (!prev || prev.index !== now.index) {
    if (step.side === 2) return step.kind === 'work' ? ['work'] : ['switch_sides'];
    if (step.kind === 'work') return ['work'];
    // Say the next move during rest, but not between the two halves of a superset pair.
    const sound: Cue[] = step.kind === 'ready' ? [] : ['rest'];
    return [...sound, 'announce'];
  }
  if (now.left === prev.left) return [];
  if (now.left >= 1 && now.left <= 3) return ['tick'];
  // Long work steps get a spoken halfway mark.
  return step.kind === 'work' && step.seconds >= 30 && now.left === Math.floor(step.seconds / 2) ? ['halfway'] : [];
}
