/**
 * Rumus independen untuk generator elastisitas · susunan.
 * Konstanta pengganti dihitung dari keseimbangan gaya: beri beban uji F, cari
 * pertambahan panjang tiap pegas, lalu k = F / Δx_total (bukan rumus 1/k).
 */
import type { Indep } from './types';

const F = 100; // beban uji (N)

/** Tahap-tahap seri; tiap tahap berisi beberapa pegas identik paralel yang meregang sama. */
function kTahap(stages: number[][]): number {
  let dx = 0;
  for (const ks of stages) {
    // paralel: Δx sama, gaya terbagi → cari Δx dengan ΣkΔx = F
    const share = ks.reduce((s, k) => s + k, 0);
    dx += F / share;
  }
  return F / dx;
}

/** Struktur susunan pegas identik, sama urutannya dengan generator (jumlah pegas paralel per tahap seri). */
const STRUKTUR = [[1], [1, 1], [1, 1, 1], [1, 1, 1, 1], [2], [3], [4], [2, 1], [3, 1]];

export const INDEP: Record<string, Indep> = {
  'ela-susunan-seri': (p) => {
    // sambungan tak bermassa → gaya sama di kedua pegas, Δx dijumlahkan
    const dx = F / p.k1 + F / p.k2;
    return F / dx;
  },
  'ela-susunan-paralel': (p) => {
    // gaya terbagi sebanding k; Δx salah satu pegas (cm)
    const W = p.m * 10;
    const F1 = (W * p.k1) / (p.k1 + p.k2);
    return (F1 / p.k1) * 100;
  },
  'ela-susunan-campuran': (p) => kTahap([[p.k1, p.k2], [p.k3]]),
  'ela-susunan-potong': (p) => {
    // k ∝ 1/L₀: potongan 1/n panjang → n kali lebih kaku
    const kPotong = p.k * p.n;
    if (!p.par) return kPotong;
    return kTahap([Array.from({ length: p.n }, () => kPotong)]);
  },
  'ela-susunan-dx-seri': (p) => {
    const W = p.m * 10;
    // beban → k₂ menahan W → sambungan seimbang → k₁ juga menahan W
    const T1 = W;
    return (T1 / p.k1) * 100;
  },
  'ela-susunan-urut': (p) => {
    const vals = [p.c0, p.c1, p.c2, p.c3].map((id) => kTahap(STRUKTUR[id].map((m) => Array(m).fill(p.k))));
    return [0, 1, 2, 3].sort((i, j) => vals[j] - vals[i]);
  },
  'ela-susunan-multi': (p) => {
    const ks = kTahap([[p.k1], [p.k2]]);
    const shown = p.fake ? p.k1 + p.k2 : ks;
    const out = [0];
    if (p.k1 === p.k2) out.push(1);
    if (F / p.k1 > F / p.k2) out.push(2);
    if (Math.abs(shown - ks) < 1e-9) out.push(3);
    if (ks < Math.min(p.k1, p.k2)) out.push(4);
    return out;
  },
};
