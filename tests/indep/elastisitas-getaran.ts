/** Rumus independen untuk generator elastisitas · getaran (lewat ω = √(k/m)). */
import type { Indep } from './types';

const omega = (k: number, m: number) => Math.sqrt(k / m);

export const INDEP: Record<string, Indep> = {
  'ela-getaran-periode': (p) => {
    const f = omega(p.k, p.m) / (2 * Math.PI);
    return p.askF ? f : 1 / f;
  },
  'ela-getaran-susunan': (p) => {
    // seri: kelenturan (1/k) dijumlahkan; paralel: kekakuan dijumlahkan
    const k = p.seri ? 1 / (1 / p.k1 + 1 / p.k2) : p.k1 + p.k2;
    return (2 * Math.PI) / omega(k, p.m);
  },
  // T'/T = ω/ω' dengan ω ∝ √(k/m)
  'ela-getaran-rasio': (p) => omega(1, 1) / omega(p.fk, p.fm),
  'ela-getaran-potong': (p) => {
    // ambil m = 1 kg: k awal dari T0, lalu kekakuan baru
    const k0 = (2 * Math.PI) ** 2 / p.T0 ** 2;
    const kPiece = p.N * k0;
    const k = p.par ? p.N * kPiece : kPiece;
    return (2 * Math.PI) / omega(k, 1);
  },
  'ela-getaran-konsep': (p) => [false, true, p.wrongMass === 0, true],
};
