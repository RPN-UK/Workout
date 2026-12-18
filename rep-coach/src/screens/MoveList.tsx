import { useState } from 'react';
import { toBlocks } from '../engine/summary';
import { useApp } from '../store/useApp';
import { MoveRow } from './MoveRow';

export function MoveList() {
  const workout = useApp((s) => s.workout)!;
  const [openId, setOpenId] = useState<string>();

  return (
    <>
      {toBlocks(workout.steps).map((b) => (
        <section key={b.block} className="flex flex-col gap-2">
          <h2 className="label px-2 pt-2">
            {b.finisher ? 'Finisher' : `Block ${b.block} · ${b.rounds} ${b.rounds === 1 ? 'round' : 'rounds'}`}
          </h2>
          {b.moves.map((id) => (
            <MoveRow key={id} id={id} open={openId === id} onToggle={() => setOpenId(openId === id ? undefined : id)} />
          ))}
        </section>
      ))}
    </>
  );
}
