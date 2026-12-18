import { exercises } from '../data/exercises';
import { Figure } from '../figures/Figure';

/** A still stick figure used as artwork. */
export function MoveArt({ id, className = 'size-16' }: { id: string; className?: string }) {
  const move = exercises.find((e) => e.id === id);
  return move ? <Figure move={move} frame={1} className={`shrink-0 ${className}`} /> : null;
}
