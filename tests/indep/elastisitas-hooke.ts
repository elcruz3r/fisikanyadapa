/** Rumus independen untuk generator elastisitas · hooke. */
import type { Indep } from './types';

export const INDEP: Record<string, Indep> = {
  // Δx (cm): regangan yang membuat gaya pegas sama dengan gaya tarik, ditulis per sentimeter
  'ela-hooke-dx': (p) => p.F / (p.k / 100),
  // k dari dua titik (0, 0) dan (Δx, F) dalam SI
  'ela-hooke-grafik': (p) => (p.F - 0) / ((p.dx - 0) * 0.01),
  // k = EA/L₀ lewat modulus: F untuk regangan 1 m dibagi 1000 (kN/m)
  'ela-hooke-kawat': (p) => {
    const A = p.A / 1e6;
    const strainPerMetre = 1 / p.L;
    return (p.E * strainPerMetre * A) / 1000;
  },
  // panjang akhir (cm) = panjang awal + berat/k, dihitung dalam meter lalu dikonversi
  'ela-hooke-panjang': (p) => (p.L0 / 100 + (p.m * 10) / p.k) * 100,
  // F = k Δx dengan k tetap dalam N/cm dan Δx dalam cm
  'ela-hooke-konversi': (p) => p.kc * (p.dmm / 10),
  'ela-hooke-bs': (p) => {
    const kA = p.FA / p.dxA;
    const kB = p.FB / p.dxB;
    const a = kA > kB;
    return [a, !a, false, a];
  },
};
