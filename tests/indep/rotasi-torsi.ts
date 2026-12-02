/** Rumus independen untuk generator subtopik torsi. */
import type { Indep } from './types';

export const INDEP: Record<string, Indep> = {
  'rot-torsi-tegak': (p) => p.r * p.F,
  'rot-torsi-sudut': (p) => p.r * p.F * p.sin,
  'rot-torsi-resultan': (p) => p.s1 * p.x1 * p.F1 + p.s2 * p.L * p.F2,
  'rot-torsi-setimbang': (p) => (p.F1 * p.r1) / p.r2,
  'rot-torsi-arah': (p) => {
    const ccw = p.up === p.right;
    return [ccw, ccw, true];
  },
};
