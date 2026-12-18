import type { PlayStep } from './timeline';

export interface Tone {
  /** Wash behind the top of the screen. */
  wash: string;
  /** Timer ring colour. */
  ring: string;
  /** Word shown under the progress bar so colour is never the only signal. */
  word: string;
}

const TONES = {
  work: { wash: 'from-lime-400/20', ring: 'stroke-lime-400', word: 'Work' },
  finisher: { wash: 'from-orange-500/25', ring: 'stroke-orange-400', word: 'Finisher' },
  rest: { wash: 'from-sky-400/15', ring: 'stroke-sky-400', word: 'Rest' },
  switch: { wash: 'from-violet-400/20', ring: 'stroke-violet-400', word: 'Change moves' },
  water: { wash: 'from-cyan-400/20', ring: 'stroke-cyan-300', word: 'Water' },
  warm: { wash: 'from-amber-400/15', ring: 'stroke-amber-300', word: 'Warm up' },
  ready: { wash: 'from-amber-400/15', ring: 'stroke-amber-300', word: 'Get ready' },
  cool: { wash: 'from-teal-400/15', ring: 'stroke-teal-300', word: 'Cool down' },
} satisfies Record<string, Tone>;

export function toneFor(kind: PlayStep['kind'], finisher: boolean): Tone {
  if (kind === 'work') return finisher ? TONES.finisher : TONES.work;
  if (kind === 'warmup') return TONES.warm;
  if (kind === 'ready') return TONES.ready;
  if (kind === 'cooldown') return TONES.cool;
  if (kind === 'switch') return TONES.switch;
  if (kind === 'water') return TONES.water;
  return TONES.rest;
}
