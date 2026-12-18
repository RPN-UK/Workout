import { PHOTOS } from '../data/photos';
import type { Exercise } from '../data/types';
import { Figure } from './Figure';
import { PhotoDemo } from './PhotoDemo';

/** The moving demonstration: photos where we have them, otherwise the drawing. */
export function Demo(props: { move: Exercise; paused?: boolean; className?: string }) {
  return PHOTOS.has(props.move.id) ? <PhotoDemo {...props} /> : <Figure {...props} />;
}
