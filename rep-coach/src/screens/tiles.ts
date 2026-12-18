import type { Tile } from '../engine/types';

/** `art` is the move whose figure stands for the tile. */
export const TILES: { tile: Tile; label: string; art: string }[] = [
  { tile: 'full_body', label: 'Full body', art: 'thruster' },
  { tile: 'upper', label: 'Upper body', art: 'standing-overhead-press' },
  { tile: 'lower', label: 'Lower body', art: 'goblet-squat' },
  { tile: 'chest', label: 'Chest', art: 'incline-dumbbell-press' },
  { tile: 'back', label: 'Back', art: 'bent-over-row-two-arms' },
  { tile: 'shoulders', label: 'Shoulders', art: 'lateral-raise' },
  { tile: 'arms', label: 'Arms', art: 'bicep-curl' },
  { tile: 'core', label: 'Core', art: 'russian-twist' },
];

export const tileLabel = (tile: Tile) => TILES.find((t) => t.tile === tile)?.label ?? tile;
export const tileArt = (tile: Tile) => TILES.find((t) => t.tile === tile)?.art ?? '';

/** "Chest", "Chest + Back" or "Chest, Back + Arms". */
export function focusLabel(tiles: Tile[]): string {
  const names = tiles.map(tileLabel);
  const last = names.pop() ?? '';
  return names.length ? `${names.join(', ')} + ${last}` : last;
}