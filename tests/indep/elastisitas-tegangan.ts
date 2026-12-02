/** Rumus independen untuk generator elastisitas · tegangan. */
import type { Indep } from './types';

const G = 10;
/** Luas lingkaran dari jari-jari (m). */
const circ = (radius: number) => Math.PI * radius * radius;

export const INDEP: Record<string, Indep> = {
  // σ = F/(πr²), r = d/2 (mm → m)
  'ela-tegangan-sigma': (p) => p.F / circ((p.d / 2) * 1e-3),
  // E = σ/ε (GPa)
  'ela-tegangan-modulus': (p) => p.F / (p.A * 1e-6) / ((p.dL * 1e-3) / p.L0) / 1e9,
  // ΔL = F/k dengan k = EA/L0 (mm)
  'ela-tegangan-dl': (p) => {
    const k = (p.E * 1e9 * circ((p.d / 2) * 1e-3)) / p.L0;
    return (p.F / k) * 1e3;
  },
  // A = F/σ_y = πr² → d = 2r (mm)
  'ela-tegangan-dmin': (p) => 2 * Math.sqrt(p.F / (p.sy * 1e6) / Math.PI) * 1e3,
  'ela-tegangan-bebanmaks': (p) => (p.sp * 1e6 * circ((p.d / 2) * 1e-3)) / G,
  // ΔL_A/ΔL_B dengan kawat acuan L = 1, d = 1, E = 1
  'ela-tegangan-rasio': (p) => {
    const dl = (L: number, d: number, E: number) => L / (d * d * E);
    return dl(1, 1, 1) / dl(p.nL, p.nd, p.nE);
  },
  // hitung ulang faktor ΔL, σ, ε dari rumus untuk kawat acuan, bandingkan dengan klaim
  'ela-tegangan-bs': (p) => {
    const base = { L: 1, d: 1, F: 1 };
    const ch = { ...base };
    if (p.v === 0) ch.L = p.k;
    else if (p.v === 1) ch.d = p.k;
    else ch.F = p.k;
    const dL = (w: typeof base) => (w.F * w.L) / (w.d * w.d);
    const sig = (w: typeof base) => w.F / (w.d * w.d);
    const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
    return [eq(p.c1, dL(ch) / dL(base)), eq(p.c2, sig(ch) / sig(base)), p.c3 === 1, eq(p.c4, sig(ch) / sig(base))];
  },
  'ela-tegangan-urut': (p) => {
    const dl = [0, 1, 2, 3].map((i) => p['L' + i] / (circ(p['d' + i] / 2) * p['E' + i]));
    return [0, 1, 2, 3].sort((a, b) => dl[b] - dl[a]);
  },
};
