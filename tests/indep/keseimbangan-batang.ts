/** Rumus independen untuk generator keseimbangan · batang (poros/rute berbeda dari generator). */
import type { Indep } from './types';

const G = 10;

/** Gaya normal di A untuk papan homogen bertumpu di kedua ujung (torsi terhadap B). */
const normalA = (L: number, mp: number, m: number, x: number) => (mp * G * (L / 2) + m * G * (L - x)) / L;

export const INDEP: Record<string, Indep> = {
  'kes-batang-normal': (p) => {
    const NA = normalA(p.L, p.mp, p.mb, p.x);
    // N_B dari ΣF_y
    return p.which ? (p.mp + p.mb) * G - NA : NA;
  },
  // m1 x1 = m2 x2
  'kes-batang-jungkat': (p) => (p.m1 / p.m2) * p.x1,
  // torsi terhadap A saat N_A = 0: N_C = w_total, N_C·c = w_p L/2 + w_o x
  'kes-batang-berjalan': (p) => {
    const c = p.L - p.o;
    return ((p.mp + p.mo) * c - (p.mp * p.L) / 2) / p.mo;
  },
  // titik berat gabungan papan + orang tepat di atas tepi meja
  'kes-batang-menonjol': (p) => {
    const edge = p.L - p.a; // dari ujung kiri papan
    const xo = ((p.M + p.m) * edge - (p.M * p.L) / 2) / p.m;
    return xo - edge;
  },
  'kes-batang-pernyataan': (p) => {
    const NA = normalA(p.L, p.mp, p.mb, p.x);
    const NB = (p.mp + p.mb) * G - NA;
    return [NA > NB, true, Math.abs(p.shown - NB) < 1e-6, true];
  },
  'kes-batang-urut': (p) => {
    const vals = [0, 1, 2, 3].map((i) => (p['m' + i] * (p.L - p['x' + i])) / p.L); // w_p/2 sama untuk semua
    return [0, 1, 2, 3].sort((i, j) => vals[j] - vals[i]);
  },
};
