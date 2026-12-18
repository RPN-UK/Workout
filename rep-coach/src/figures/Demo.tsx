import type { Exercise } from '../data/types';
import { Figure } from './Figure';

/** The moving demonstration. Always the drawing, so every move looks the same; photos are in the form guide. */
export function Demo(props: { move: Exercise; paused?: boolean; className?: string }) {
  return <Figure {...props} />;
}
