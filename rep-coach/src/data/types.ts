export type Area = 'chest' | 'back' | 'shoulders' | 'arms' | 'lower' | 'core' | 'full_body';
export type Tier = 'H' | 'M' | 'L' | 'BW';
export type Level = 1 | 2 | 3;
export type Pattern =
  | 'push'
  | 'pull'
  | 'squat'
  | 'hinge'
  | 'lunge'
  | 'carry'
  | 'core'
  | 'conditioning';

export interface Exercise {
  id: string;
  name: string;
  area: Area;
  focus: string;
  secondary: string[];
  value: string;
  tier: Tier;
  level: Level;
  unilateral: boolean;
  highImpact: boolean;
  pattern: Pattern;
  cues: [string, string, string];
}
