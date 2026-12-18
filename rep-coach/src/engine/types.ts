import type { Area, Level } from '../data/types';

export type Tile = Area | 'upper';
export type Length = 15 | 30 | 45 | 60;

export interface Timing {
  work: number;
  rest: number;
  blockRest: number;
  rounds: 1 | 2 | 3;
}

export type StepKind =
  | 'warmup'
  | 'work'
  | 'rest'
  | 'switch'
  | 'block_rest'
  | 'water'
  | 'cooldown';

export interface Step {
  kind: StepKind;
  seconds: number;
  exerciseId?: string;
  block: number;
  round: number;
  indexInBlock: number;
  finisher?: boolean;
  /** Set on the two halves of a one-sided move. */
  side?: 1 | 2;
}

export interface Options {
  lowImpact?: boolean;
  /** False leaves out moves that need a bench or chair. */
  bench?: boolean;
  /** Moves done recently. They are only picked when nothing fresher fits. */
  recent?: string[];
}

export type { Level };
