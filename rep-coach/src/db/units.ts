import type { Settings } from './db';

const LB_PER_KG = 2.2046226;
const round = (n: number) => Math.round(n * 10) / 10;

export const fromKg = (kg: number, units: Settings['units']) => round(units === 'kg' ? kg : kg * LB_PER_KG);
export const toKg = (n: number, units: Settings['units']) => (units === 'kg' ? n : n / LB_PER_KG);


