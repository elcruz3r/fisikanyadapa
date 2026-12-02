/** Rumus independen untuk generator keseimbangan · partikel. */
import type { Indep } from './types';

/** Selesaikan a11·x + a12·y = b1, a21·x + a22·y = b2 (aturan Cramer). */
function solve2(a11: number, a12: number, a21: number, a22: number, b1: number, b2: number): [number, number] {
  const det = a11 * a22 - a12 * a21;
  return [(b1 * a22 - a12 * b2) / det, (a11 * b2 - b1 * a21) / det];
}

export const INDEP: Record<string, Indep> = {
  // aturan Lami pada simpul: sudut di hadapan T = 180° − θv, di hadapan w = 2θv (θv dari vertikal)
  'kes-partikel-simetris': (p) => {
    const sv = p.ref === 0 ? p.sin : p.cos;
    const cv = p.ref === 0 ? p.cos : p.sin;
    return (p.w * sv) / (2 * sv * cv);
  },
  // komponen x–y diselesaikan sebagai sistem linear: tali miring (sinθ, cosθ), tali mendatar (−1, 0)
  'kes-partikel-horizontal': (p) => {
    const [Tm, Th] = solve2(p.sin, -1, p.cos, 0, 0, p.w);
    return p.ask === 0 ? Tm : Th;
  },
  // komponen x–y (bukan Lami): T1 ke kiri atas (−cos α, sin α), T2 ke kanan atas (cos β, sin β)
  'kes-partikel-lami': (p) => {
    const [T1, T2] = solve2(-p.ca, p.cb, p.sa, p.sb, 0, p.w);
    return p.ask === 0 ? T1 : T2;
  },
  // sumbu mendatar–tegak (generator memakai sumbu sejajar bidang)
  'kes-partikel-miring': (p) => {
    const tDir: [number, number] = p.mode === 0 ? [p.cos, p.sin] : [1, 0];
    const nDir: [number, number] = [-p.sin, p.cos];
    const [T, N] = solve2(tDir[0], nDir[0], tDir[1], nDir[1], 0, p.w);
    return p.ask === 0 ? T : N;
  },
  'kes-partikel-urut': (p) => {
    const d = [p.d0, p.d1, p.d2, p.d3];
    const T = d.map((x) => p.w / (2 * Math.cos((x * Math.PI) / 180)));
    return [0, 1, 2, 3].sort((i, j) => T[j] - T[i]);
  },
};
