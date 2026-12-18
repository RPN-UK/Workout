import type { Exercise } from '../data/types';

/** The parts of the stick figure that can light up. */
export type Part = 'chest' | 'abs' | 'shoulders' | 'upperArms' | 'forearms' | 'glutes' | 'thighs' | 'shins';

export function targets(move: Pick<Exercise, 'area' | 'focus'>): Set<Part> {
  const focus = move.focus.toLowerCase();
  const parts = new Set<Part>();
  const add = (...p: Part[]) => p.forEach((x) => parts.add(x));

  // The figure is flat, so back and chest share the upper torso.
  if (/chest|back|lats|traps/.test(focus)) add('chest');
  if (/lower\)?$|back \(lower\)/.test(focus) && move.area === 'back') add('abs');
  if (/shoulders|delts|traps/.test(focus)) add('shoulders');
  if (/biceps|triceps/.test(focus)) add('upperArms');
  if (/forearms/.test(focus)) add('forearms');
  if (/glutes/.test(focus)) add('glutes');
  if (/quads|thigh|hamstrings|hams|^legs$|^lower body$|\(legs\)/.test(focus)) add('thighs');
  if (/calves/.test(focus)) add('shins');
  if (/core/.test(focus)) add('abs');
  if (focus === 'full body') add('chest', 'abs', 'shoulders', 'thighs', 'glutes');
  return parts;
}
