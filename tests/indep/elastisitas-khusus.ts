/** Rumus independen untuk generator elastisitas · khusus (lewat neraca gaya / kerangka acuan lift). */
import type { Indep } from './types';

const G = 10;

/** Arah percepatan tiap keadaan lift (urutan sama dengan daftar di generator), ditulis ulang di sini. */
const ARAH_KEADAAN = [0, 1, 0, -1, -1, 1, 0];

export const INDEP: Record<string, Indep> = {
  // posisi seimbang: cari Δx dengan iterasi gaya total → 0 (bisection), lalu tambah L0
  'ela-khusus-vertikal': (p) => {
    let lo = 0;
    let hi = 10;
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if (p.k * mid - p.m * G > 0) hi = mid;
      else lo = mid;
    }
    return p.L0 + ((lo + hi) / 2) * 100;
  },
  // berat diuraikan sebagai vektor; pegas menahan proyeksi berat pada arah bidang
  'ela-khusus-miring': (p) => {
    const cos = Math.sqrt(1 - p.sin * p.sin);
    const along: [number, number] = [cos, p.sin];
    const w: [number, number] = [0, -p.m * G];
    const proj = -(w[0] * along[0] + w[1] * along[1]);
    return (proj / p.k) * 100;
  },
  // kerangka lift: gravitasi efektif g_ef = g + a (a bertanda, ke atas +)
  'ela-khusus-lift': (p) => {
    const gef = G + p.s * p.a;
    return ((p.m * gef) / p.k) * 100;
  },
  'ela-khusus-neraca': (p) => p.m * G + p.m * p.s * p.a,
  'ela-khusus-lebih-berat': (p) =>
    [p.o0, p.o1, p.o2, p.o3, p.o4].map((o, j) => (ARAH_KEADAAN[o] === p.want ? j : -1)).filter((j) => j >= 0),
  // seri berbeban dua: setara pegas seri k_s untuk m₂, ditambah pegas 1 menahan m₁ saja
  'ela-khusus-dua-beban': (p) => {
    const ks = 1 / (1 / p.k1 + 1 / p.k2);
    return ((p.m2 * G) / ks + (p.m1 * G) / p.k1) * 100;
  },
};
