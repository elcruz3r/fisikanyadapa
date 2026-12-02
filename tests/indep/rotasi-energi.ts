/** Rumus independen untuk generator subtopik energi (pembukuan energi, bukan rumus tertutup). */
import type { Indep } from './types';

const G = 10;

export const INDEP: Record<string, Indep> = {
  // EK = ½Iω² dihitung lewat momentum sudut: EK = L²/(2I)
  'rot-energi-ek-rot': (p) => {
    const I = p.k * p.M * p.R ** 2;
    const L = I * p.w;
    return (L * L) / (2 * I);
  },
  // energi: mgh dibagi ke translasi (porsi 1) dan rotasi (porsi k); ambil EK translasi per massa
  'rot-energi-miring': (p) => {
    const ePerMass = G * p.h;
    const eTrans = ePerMass / (1 + p.k);
    return Math.sqrt(2 * eTrans);
  },
  // P = W/t untuk satu putaran: W = τ·2π, t = 60/rpm
  'rot-energi-daya': (p) => (p.tau * 2 * Math.PI) / (60 / p.rpm),
  // pembukuan energi dengan R sembarang (R = 0,3 m): mgh = ½mv² + ½Iω²
  'rot-energi-katrol': (p) => {
    const R = 0.3;
    const I = 0.5 * p.M * R * R;
    // mgh = v²(½m + ½I/R²)
    return Math.sqrt((p.m * G * p.h) / (0.5 * p.m + (0.5 * I) / (R * R)));
  },
  // kelajuan terbesar ↔ percepatan a = g sinθ/(1 + k) terbesar
  'rot-energi-urut-v': (p) => {
    const idx = [0, 1, 2, 3, 4];
    const acc = idx.map((i) => 1 / (1 + p['k' + i]));
    return idx.sort((a, b) => acc[b] - acc[a]);
  },
};
