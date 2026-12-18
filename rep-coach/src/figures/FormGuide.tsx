import { PHOTOS, photoUrl } from '../data/photos';
import type { Exercise } from '../data/types';
import { Figure } from './Figure';
import { frameBox } from './kinematics';
import { motionFor } from './motionFor';

/** Still pictures of each position, so you can set your stance before you start. */
export function FormGuide({ move }: { move: Exercise }) {
  if (PHOTOS.has(move.id)) {
    return (
      <ol className="flex flex-col gap-2">
        {([0, 1] as const).map((i) => (
          <li key={i} className="flex flex-col items-center gap-1">
            <span className="label">{i ? 'Finish' : 'Start'}</span>
            <img src={photoUrl(move.id, i)} alt={`${move.name}, ${i ? 'finish' : 'start'} position`} className="w-full rounded-2xl" />
          </li>
        ))}
      </ol>
    );
  }
  const motion = motionFor(move);
  const count = motion.frames.length;
  const box = frameBox(motion);
  // Long, low poses such as presses on the floor get a full row each.
  const wide = box.width > box.height * 1.3;

  return (
    <ol className={`grid gap-2 ${wide ? 'grid-cols-1' : count > 2 ? 'grid-cols-3' : 'grid-cols-2'}`}>
      {motion.frames.map((_, i) => (
        <li key={i} className="flex flex-col items-center rounded-2xl bg-slate-950/70 p-2">
          <span className="label">{count > 2 ? `Step ${i + 1}` : i === 0 ? 'Start' : 'Finish'}</span>
          <Figure move={move} frame={i} className={wide ? 'h-28 w-full' : 'h-36 w-full'} />
        </li>
      ))}
    </ol>
  );
}
