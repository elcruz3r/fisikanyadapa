/** Rumus independen untuk generator keseimbangan · engsel (poros/rute berbeda dari generator). */
import type { Indep } from './types';

const G = 10;

/**
 * Batang mendatar panjang L berengsel di dinding, tali dari ujung ke dinding bersudut θ.
 * Rute lain: torsi terhadap titik ikat tali di dinding (tinggi L tan θ) memberi H, lalu T = H / cos θ;
 * torsi terhadap ujung batang memberi V.
 */
function hinge(L: number, mb: number, m: number, sin: number, cos: number) {
  const tan = sin / cos;
  const H = (mb * G * (L / 2) + m * G * L) / (L * tan);
  const V = (mb * G * (L / 2)) / L;
  return { H, V, T: H / cos };
}

export const INDEP: Record<string, Indep> = {
  'kes-engsel-tali': (p) => hinge(p.L, p.mb, p.m, p.sin, p.cos).T,
  'kes-engsel-gaya': (p) => {
    const { H, V } = hinge(p.L, p.mb, p.m, p.sin, p.cos);
    return Math.sqrt(H * H + V * V);
  },
  // torsi terhadap titik tempel bisep memberi gaya sendi R, lalu F = R + w_l + w_b
  'kes-engsel-bisep': (p) => {
    const R = (p.ml * G * (p.dl - p.dF) + p.mb * G * (p.db - p.dF)) / p.dF;
    return R + p.ml * G + p.mb * G;
  },
  // x dari keseimbangan torsi ditulis sebagai fraksi panjang batang
  'kes-engsel-tmax': (p) => p.L * ((p.Tm * p.sin) / (p.m * G) - (p.mb * G) / (2 * p.m * G)),
  // torsi terhadap engsel atas memberi gaya engsel bawah (sama besar)
  'kes-engsel-pintu': (p) => (p.m * G * p.b) / (2 * p.h),
  'kes-engsel-pernyataan': (p) => {
    const L = 1;
    const xT = p.half ? L / 2 : L;
    // torsi terhadap titik ikat tali pada batang: V·xT = w_b(xT − L/2) − w(L − xT)
    const wb = p.mb * G;
    const w = p.m * G;
    const V = (wb * (xT - L / 2) - w * (L - xT)) / xT;
    const T = (wb + w - V) / p.sin;
    return [Math.abs(V) < 1e-9, V < -1e-9, T > wb + w, true];
  },
  'kes-engsel-sudut-aman': (p) => {
    const sins = [0.5, 0.6, 0.8, Math.sqrt(3) / 2]; // 30°, 37°, 53°, 60°
    const tau = p.mb * G * 0.5 + p.m * G; // per satuan panjang batang
    return sins.map((s, i) => (tau / s <= p.Tmax ? i : -1)).filter((i) => i >= 0);
  },
};
