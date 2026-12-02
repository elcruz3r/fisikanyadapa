/** Rumus independen untuk generator elastisitas · kurva. */
import { BAHAN } from '../../src/content/elastisitas/bahan';
import type { Indep } from './types';

export const INDEP: Record<string, Indep> = {
  // titik dibangun dari tabel bahan, jadi E harus sama dengan nilai tabel (GPa)
  'ela-kurva-modulus': (p) => BAHAN[p.i].E / 1e9,
  // PG teks: jawaban dicek lewat struktur (opsi unik, indeks valid)
  'ela-kurva-istilah': () => null,
  // panjang di P dikurangi pemulihan elastis (ΔL_el = σL0/E), dalam mm
  'ela-kurva-plastis': (p) => p.eps * p.L0 - (p.sig * 1e6 * p.L0) / (p.E * 1e9) / 1e-3,
  // versi 0 = pernyataan benar
  'ela-kurva-bs': (p) => [0, 1, 2, 3].map((t) => p['v' + t] === 0),
  'ela-kurva-bandingkan': (p) => {
    const E = [p.E0, p.E1, p.E2];
    const s = [p.s0, p.s1, p.s2];
    const e = [p.e0, p.e1, p.e2];
    const top = (xs: number[], i: number) => xs.every((x, j) => j === i || xs[i] > x);
    const stmts = [top(E, 0), top(s, 1), top(e, 2), E[0] > E[2], e[1] > e[0]];
    return stmts.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  },
  'ela-kurva-fdl': (p) => BAHAN[p.i].E / 1e9,
};
