/** Rumus independen untuk generator elastisitas · konteks. */
import { bahan } from '../../src/content/elastisitas/bahan';
import type { Indep } from './types';

const g = 10;
const PILIH = ['baja', 'besi', 'tembaga', 'kuningan', 'aluminium', 'kaca', 'nilon'];

export const INDEP: Record<string, Indep> = {
  // tiap pegas menahan mg/N
  'ela-konteks-suspensi': (p) => ((p.m * g) / p.N / p.k) * 100,
  // d = 2r, πr² = T·SF/σ_patah
  'ela-konteks-kabel': (p) => {
    const T = p.m * g + p.m * p.a;
    const rad = Math.sqrt((T * p.SF) / bahan('baja').patah / Math.PI);
    return 2 * rad * 1000;
  },
  // v = x·√(ηk/m)
  'ela-konteks-ketapel': (p) => p.x * Math.sqrt((p.eta * p.k) / (p.mg * 1e-3)),
  // akar positif ½kx² − mgx − mgh = 0 (rumus abc), F = kx
  'ela-konteks-tali': (p) => {
    const a = p.k / 2;
    const b = -p.m * g;
    const c = -p.m * g * p.h;
    const x = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
    return (p.k * x) / 1000;
  },
  // gaya patah tiap bahan dibandingkan dengan gaya yang ditahan
  'ela-konteks-bahan': (p) => {
    const F = p.sig * 1e6 * p.A * 1e-6;
    return PILIH.map((id, i) => [i, bahan(id).patah * p.A * 1e-6] as const)
      .filter(([, Fp]) => Fp > F)
      .map(([i]) => i);
  },
};
