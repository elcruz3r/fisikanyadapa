/** Rumus independen untuk generator subtopik inersia. */
import type { Indep } from './types';

/** I/(MR²) untuk cincin, silinder pejal, bola pejal, bola berongga (urutan BODIES). */
const K4 = [1, 1 / 2, 2 / 5, 2 / 3];
/** Urutan OBJ di generator: cincin, silinder pejal, bola pejal, bola berongga, batang 2R. */
const K5 = [1, 1 / 2, 2 / 5, 2 / 3, 1 / 3];

export const INDEP: Record<string, Indep> = {
  'rot-inersia-partikel': (p) => {
    const pos = [0, p.x2, p.L];
    const m = [p.m1, p.m2, p.m3];
    return pos.reduce((s, x, i) => s + m[i] * (x - p.xs) * (x - p.xs), 0);
  },
  'rot-inersia-benda': (p) => K4[p.body] * p.M * p.R * p.R,
  // integral langsung ∫ x² (M/L) dx dari -x sampai L - x (sumbu di x)
  'rot-inersia-sejajar': (p) => (p.M / p.L) * (((p.L - p.x) ** 3 + p.x ** 3) / 3),
  'rot-inersia-girasi': (p) => Math.sqrt(p.I / p.M),
  'rot-inersia-banding': (p) => [K4[p.ia] > K4[p.ib], true, false, p.sw === 0],
  'rot-inersia-pilih': (p) =>
    [p.p0, p.p1, p.p2, p.p3, p.p4].map((o, pos) => (K5[o] > p.c ? pos : -1)).filter((x) => x >= 0),
  'rot-inersia-urut': (p) => {
    const I = [0, 1, 2, 3].map((i) => K4[p['b' + i]] * p['M' + i] * p['R' + i] ** 2);
    return [0, 1, 2, 3].sort((a, b) => I[b] - I[a]);
  },
};
