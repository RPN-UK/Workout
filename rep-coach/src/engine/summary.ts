import { FORMATS } from './format';
import type { Length, Step } from './types';

export interface BlockView {
  block: number;
  rounds: number;
  finisher: boolean;
  moves: string[];
}

/** The workout as a list of blocks, for the preview screen. */
export function toBlocks(steps: Step[]): BlockView[] {
  const blocks = new Map<number, BlockView>();
  for (const s of steps) {
    if (s.kind !== 'work' || !s.exerciseId) continue;
    const view = blocks.get(s.block) ?? { block: s.block, rounds: 1, finisher: Boolean(s.finisher), moves: [] };
    view.rounds = Math.max(view.rounds, s.round);
    if (s.round === 1 && s.side !== 2) view.moves.push(s.exerciseId);
    blocks.set(s.block, view);
  }
  return [...blocks.values()];
}

export const totalSeconds = (steps: Step[]) => steps.reduce((s, x) => s + x.seconds, 0);

export const moveCount = (steps: Step[]) => toBlocks(steps).reduce((s, b) => s + b.moves.length, 0);

/** For example "4 giant sets x 2 rounds + finisher · 21 moves". */
export function summary(steps: Step[], length: Length): string {
  const blocks = toBlocks(steps);
  const main = blocks.filter((b) => !b.finisher);
  const name = { 2: 'superset', 3: 'bundle', 4: 'giant set' }[FORMATS[length].movesPerBlock] ?? 'block';
  const rounds = main.map((b) => b.rounds);
  const low = Math.min(...rounds);
  const high = Math.max(...rounds);
  const times = low === high ? `${low}` : `${low}-${high}`;
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const finisher = blocks.length > main.length ? ' + finisher' : '';
  return `${plural(main.length, name)} x ${times} ${high === 1 ? 'round' : 'rounds'}${finisher} · ${plural(moveCount(steps), 'move')}`;
}
