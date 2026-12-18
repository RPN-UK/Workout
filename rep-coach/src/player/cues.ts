import type { PlayStep, Position } from './timeline';

export type Cue = 'tick' | 'work' | 'rest' | 'switch_sides' | 'announce';

/** Which sounds are due when the position moves from `prev` to `now`. */
export function cuesFor(steps: PlayStep[], prev: Position | undefined, now: Position): Cue[] {
  const step = steps[now.index];
  if (!prev || prev.index !== now.index) {
    if (step.side === 2) return ['switch_sides'];
    if (step.kind === 'work') return ['work'];
    // Say the next move during rest, but not between the two halves of a superset pair.
    const sound: Cue[] = step.kind === 'ready' ? [] : ['rest'];
    return [...sound, 'announce'];
  }
  return now.left !== prev.left && now.left >= 1 && now.left <= 3 ? ['tick'] : [];
}
