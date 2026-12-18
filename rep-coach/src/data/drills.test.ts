import { describe, expect, it } from 'vitest';
import { cooldownFor, warmupFor } from './drills';

describe('drills by area', () => {
  it('uses the general lists for full body', () => {
    expect(warmupFor(['full_body']).length).toBe(6);
    expect(cooldownFor(['full_body']).length).toBe(4);
  });
  it('matches the area and never repeats', () => {
    for (const tiles of [['chest'], ['lower'], ['lower', 'core'], ['back', 'arms'], ['upper'], ['shoulders']]) {
      for (const list of [warmupFor(tiles), cooldownFor(tiles)]) {
        expect(list.length).toBeGreaterThanOrEqual(2);
        expect(new Set(list.map((d) => d.name)).size).toBe(list.length);
      }
    }
    expect(warmupFor(['lower']).some((d) => /lunge|squat/i.test(d.name))).toBe(true);
    expect(cooldownFor(['lower']).some((d) => /hamstring/i.test(d.name))).toBe(true);
    expect(cooldownFor(['chest']).some((d) => /chest/i.test(d.name))).toBe(true);
  });
  it('shares drills between combined areas', () => {
    const names = cooldownFor(['chest', 'lower']).map((d) => d.name).join();
    expect(names).toMatch(/chest/i);
    expect(names).toMatch(/hip|hamstring/i);
  });
});
