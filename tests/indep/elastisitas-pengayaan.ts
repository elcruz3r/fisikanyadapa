/** Rumus independen untuk generator elastisitas · pengayaan. */
import { B_AIR, bahan } from '../../src/content/elastisitas/bahan';
import type { Indep } from './types';

export const INDEP: Record<string, Indep> = {
  // G = F·h / (A·Δx), satuan SI lalu ke MPa
  'ela-pengayaan-geser': (p) => (p.F * (p.h * 1e-2)) / ((p.s * 1e-2) ** 2 * (p.dx * 1e-3)) / 1e6,
  // ΔV (mL) = V(mL) · ρgh / B
  'ela-pengayaan-bulk': (p) => (p.V * 1e3 * (1000 * 10 * p.d)) / B_AIR,
  // σ = E · (regangan termal αΔT), dalam MPa
  'ela-pengayaan-termal': (p) => p.E * (p.alpha * (p.T2 - p.T1)) * 1e-6,
  // Δd = ν · σ/E · d ; σ = 4mg/(πd²) → Δd = 4νmg/(πdE), dalam µm
  'ela-pengayaan-poisson': (p) => {
    const d = p.d * 1e-3;
    return ((4 * p.nu * p.m * 10) / (Math.PI * d * bahan('baja').E)) * 1e6;
  },
};
