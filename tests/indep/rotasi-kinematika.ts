/** Rumus independen untuk generator subtopik kinematika. */
import type { Indep } from './types';

export const INDEP: Record<string, Indep> = {
  'rot-kin-rpm': (p) => (p.dir === 0 ? (p.rpm / 60) * 2 * Math.PI : ((p.k * Math.PI) / (2 * Math.PI)) * 60),
  'rot-kin-gmbb': (p) => p.w0 + p.al * p.t,
  // θ = ω0²/(2|α|) dengan |α| = ω0/t, lalu dibagi 2π
  'rot-kin-putaran': (p) => {
    const w0 = (p.rpm * 2 * Math.PI) / 60;
    const alpha = w0 / p.t;
    return (w0 * w0) / (2 * alpha) / (2 * Math.PI);
  },
  // dari t = 2θ/(ω0 + ω) lalu α = (ω − ω0)/t
  'rot-kin-tanpa-waktu': (p) => (p.w - p.w0) / ((2 * p.th) / (p.w0 + p.w)),
  'rot-kin-rantai': (p) => ((p.wA * (p.rA / 100)) / (p.rB / 100)) * (p.rC / 100),
  'rot-kin-titik': (p) => [true, p.rA > p.rB, p.rA < p.rB, false],
  'rot-kin-a-total': (p) => p.R * Math.sqrt(p.al ** 2 + p.w ** 4),
};
