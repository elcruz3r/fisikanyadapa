/** Rumus independen untuk generator keseimbangan · syarat. */
import type { Indep } from './types';

export const INDEP: Record<string, Indep> = {
  'kes-syarat-bs': (p) => {
    const tr = p.F === 0;
    const rot = p.T === 0;
    return [tr, rot, tr && rot, tr, !tr];
  },
  // torsi terhadap ujung B (bukan A seperti di generator)
  'kes-syarat-penyeimbang': (p) => p.L - (p.F1 * (p.L - p.x1) + p.F2 * (p.L - p.x2)) / (p.F1 + p.F2),
  'kes-syarat-poros': (p) => {
    // torsi terhadap B memberi N_A, lalu ΣF = 0 memberi N_B
    const NA = (p.W * (p.L / 2) + p.P * (p.L - p.a)) / p.L;
    const NB = p.W + p.P - NA;
    return p.ask === 0 ? NB : NA;
  },
  'kes-syarat-pgk': (p) => {
    // torsi terhadap titik tengah C dan ΣF; Στ_A = Στ_C + 2ΣF, Στ_B = Στ_C − 2ΣF
    const sumF = p.F1 - p.F2 + p.F3;
    const half = p.L / 2;
    const tC = -half * p.F1 - (p.a - half) * p.F2 + half * p.F3;
    const tA = tC + half * sumF;
    const tB = tC - half * sumF;
    const z = (x: number) => Math.abs(x) < 1e-9;
    const ok = [z(sumF), z(tA), z(tB), z(sumF) && z(tA), !z(sumF)];
    return ok.flatMap((v, i) => (v ? [i] : []));
  },
  'kes-syarat-kopel': (p) => Math.abs(p.F * (p.x0 + p.d) - p.F * p.x0),
};
