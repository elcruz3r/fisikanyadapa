/** Rumus independen untuk generator elastisitas · energi (integrasi numerik dan pencarian akar, bukan rumus tertutup). */
import type { Indep } from './types';

const G = 10;

/** Usaha melawan gaya pegas F = kx dari a ke b (aturan Simpson, eksak untuk polinomial derajat ≤ 3). */
const kerja = (k: number, a: number, b: number) => ((b - a) / 6) * (k * a + 4 * k * ((a + b) / 2) + k * b);

/** Akar positif f(x) = 0 di (0, hi] dengan bisection; f(0) < 0 dan f(hi) > 0. */
const akar = (f: (x: number) => number, hi = 100) => {
  let lo = 0;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
};

export const INDEP: Record<string, Indep> = {
  'ela-energi-ep': (p) => kerja(p.k, 0, p.x / 100),
  'ela-energi-usaha': (p) => kerja(p.k, p.x1 / 100, p.x2 / 100),
  // EK = usaha pegas → v
  'ela-energi-pelontar': (p) => Math.sqrt((2 * kerja(p.k, 0, p.x / 100)) / p.m),
  // energi pegas − penurunan EP gravitasi = 0 pada titik terendah
  'ela-energi-jatuh': (p) => akar((x) => kerja(p.k, 0, x) - p.m * G * (p.h + x)),
  // dua tahap: didorong pegas (gesek ikut bekerja), lalu meluncur sampai berhenti
  'ela-energi-kasar': (p) => {
    const f = p.mu * p.m * G;
    const ekLepas = kerja(p.k, 0, p.x) - f * p.x;
    return p.x + ekLepas / f;
  },
  // cari maksimum v²(x) = 2g(h + x) − kx²/m dengan pencarian ternary
  'ela-energi-vmaks': (p) => {
    const v2 = (x: number) => 2 * G * (p.h + x) - (2 * kerja(p.k, 0, x)) / p.m;
    let lo = 0;
    let hi = 10;
    for (let i = 0; i < 300; i++) {
      const a = lo + (hi - lo) / 3;
      const b = hi - (hi - lo) / 3;
      if (v2(a) < v2(b)) lo = a;
      else hi = b;
    }
    return Math.sqrt(v2((lo + hi) / 2));
  },
  'ela-energi-urut': (p) => {
    const E = [0, 1, 2, 3].map((i) => kerja(p['k' + i], 0, p['x' + i] / 100));
    return [0, 1, 2, 3].sort((a, b) => E[b] - E[a]);
  },
  // bandingkan langsung energi dan gaya sebelum/sesudah (x = 0,1 m, k = 100 N/m sembarang)
  'ela-energi-faktor': (p) => {
    const k = 100;
    const x = 0.1;
    const rE = kerja(k, 0, p.f * x) / kerja(k, 0, x);
    const rF = (k * p.f * x) / (k * x);
    return [Math.abs(rE - p.c1) < 1e-9, Math.abs(rF - p.c2) < 1e-9, true];
  },
};
