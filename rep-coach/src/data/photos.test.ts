/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { exercises } from './exercises';
import { PHOTOS } from './photos';

const files = Object.keys(import.meta.glob('/public/photos/*.jpg'));

describe('photos', () => {
  it('belongs to real moves, with a start and a finish for each', () => {
    const ids = new Set(exercises.map((e) => e.id));
    for (const id of PHOTOS) {
      expect(ids.has(id), id).toBe(true);
      for (const i of [0, 1]) expect(files, id).toContain(`/public/photos/${id}-${i}.jpg`);
    }
    expect(files).toHaveLength(PHOTOS.size * 2);
  });
});
