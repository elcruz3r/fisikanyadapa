/** Rumus independen untuk generator subtopik grafik (luas dihitung numerik dengan trapesium). */
import type { Indep } from './types';

const trap = (pts: [number, number][]) => {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += ((pts[i][0] - pts[i - 1][0]) * (pts[i][1] + pts[i - 1][1])) / 2;
  return s;
};

const ROLLER_K = [1, 0.5, 0.4, 2 / 3, 0];

export const INDEP: Record<string, Indep> = {
  'rot-grafik-luas-omega': (p) => {
    const a = p.t1;
    const b = a + p.t2;
    const c = b + p.t3;
    return trap([
      [0, 0],
      [a, p.w],
      [b, p.w],
      [c, 0],
    ]);
  },
  'rot-grafik-tau-t': (p) => {
    const a = p.t1;
    const b = a + p.t2;
    const c = b + p.t3;
    const dL = trap([
      [0, 0],
      [a, p.tau],
      [b, p.tau],
      [c, 0],
    ]);
    return dL / p.I;
  },
  'rot-grafik-urut-alpha': (p) => {
    const idx = [0, 1, 2, 3];
    return idx.sort((a, b) => 1 / p['k' + b] - 1 / p['k' + a]);
  },
  'rot-grafik-lebih-cepat': (p) => {
    const out: number[] = [];
    for (let i = 0; i < ROLLER_K.length - 1; i++) if (1 / (1 + p['k' + i]) > 1 / (1 + p.kref)) out.push(i);
    return out;
  },
  // selesaikan sistem θ = ω0 t + ½αt² dengan aturan Cramer
  'rot-grafik-theta': (p) => {
    const det = p.t1 * (p.t2 * p.t2) * 0.5 - p.t2 * (p.t1 * p.t1) * 0.5;
    return (p.t1 * p.th2 - p.t2 * p.th1) / det;
  },
};
