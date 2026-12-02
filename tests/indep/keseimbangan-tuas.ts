/**
 * Rumus independen untuk generator keseimbangan · tuas. Gaya kuasa dan katrol
 * dari prinsip usaha virtual (usaha masuk = usaha keluar), neraca dari bagi dua
 * pada persamaan dua penimbangan, dan jenis tuas dari susunan T–B–K tiap alat
 * (unsur yang di tengah), bukan dari tabel jenis di generator.
 */
import type { Indep } from './types';

const G = 10;

/** Susunan unsur di sepanjang tuas tiap alat (urutan sama dengan daftar ALAT di generator). */
const SUSUNAN = [
  'BTK', // gunting kertas
  'BTK', // linggis
  'BTK', // jungkat-jungkit
  'BTK', // tang
  'TBK', // pembuka tutup botol
  'TBK', // gerobak dorong
  'TBK', // pemecah kemiri
  'TBK', // stapler
  'TKB', // pinset
  'TKB', // sekop
  'TKB', // lengan bawah
  'TKB', // joran pancing
];
const jenisDari = (s: string) => ({ T: 1, B: 2, K: 3 })[s[1] as 'T' | 'B' | 'K'];

function bisect(h: (x: number) => number, a: number, b: number): number {
  for (let i = 0; i < 200; i++) {
    const m = (a + b) / 2;
    if (h(a) * h(m) <= 0) b = m;
    else a = m;
  }
  return (a + b) / 2;
}

export const INDEP: Record<string, Indep> = {
  'kes-tuas-kuasa': (p) => {
    // putar tuas sudut kecil δ: usaha kuasa F·l_k·δ = usaha beban w·l_b·δ
    const d = 1e-3;
    return (p.w * p.lb * d) / (p.lk * d);
  },
  'kes-tuas-jenis': (p) => {
    const tools = [p.a0, p.a1, p.a2, p.a3, p.a4, p.a5];
    return tools.map((t, i) => (jenisDari(SUSUNAN[t]) === p.j ? i : -1)).filter((i) => i >= 0);
  },
  'kes-tuas-katrol': (p) => {
    // beban naik Δh → setiap tali penahan memendek Δh → ujung tali ditarik k·Δh
    const dh = 0.5;
    return (p.w * dh) / (p.k * dh);
  },
  'kes-tuas-takal': (p) => {
    const dh = 2;
    return ((p.w + p.mb * G) * dh) / (p.k * dh);
  },
  'kes-tuas-neraca': (p) => {
    // nisbah lengan q = a/b dari penimbangan 1 (m q = m1) dan 2 (m2 q = m): q² = m1/m2 → cari m
    return bisect((m) => m * m - p.m1 * p.m2, 0, 100);
  },
};
