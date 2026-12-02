/**
 * Rumus independen untuk generator keseimbangan · tangga. Gaya pada tangga
 * diselesaikan dari sistem tiga persamaan (ΣFx, ΣFy, dan Στ terhadap ujung
 * ATAS tangga, bukan kaki) dengan eliminasi Gauss; posisi kritis dicari
 * dengan bagi dua (bisection), bukan dari rumus tertutup generator.
 */
import type { Indep } from './types';

const G = 10;

function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}

/**
 * Tangga: kaki A (0,0), ujung B (L cos, L sin) di dinding kanan (licin).
 * Beban: [jarak sepanjang tangga dari A, berat]. Tak diketahui [N_A, f, N_B]
 * dengan N_A ke atas, f ke +x (ke dinding), N_B ke −x.
 */
function ladder(L: number, sin: number, cos: number, loads: [number, number][]) {
  const B = [L * cos, L * sin];
  const W = loads.reduce((s, [, w]) => s + w, 0);
  // torsi z terhadap B dari gaya F di titik P: (P − B) × F
  const tz = (px: number, py: number, fx: number, fy: number) => (px - B[0]) * fy - (py - B[1]) * fx;
  let tLoads = 0;
  for (const [d, w] of loads) tLoads += tz(d * cos, d * sin, 0, -w);
  const [NA, f, NB] = solve(
    [
      [0, 1, -1], // ΣFx: f − N_B = 0
      [1, 0, 0], // ΣFy: N_A = W
      [tz(0, 0, 0, 1), tz(0, 0, 1, 0), tz(B[0], B[1], -1, 0)], // Στ_B
    ],
    [0, W, -tLoads],
  );
  return { NA, f, NB };
}

/** Bagi dua pada fungsi naik h(x) = 0 di [a, b]. */
function bisect(h: (x: number) => number, a: number, b: number): number {
  for (let i = 0; i < 200; i++) {
    const m = (a + b) / 2;
    if (h(a) * h(m) <= 0) b = m;
    else a = m;
  }
  return (a + b) / 2;
}

export const INDEP: Record<string, Indep> = {
  'kes-tangga-mu': (p) => {
    const s = ladder(p.L, p.sin, p.cos, [[p.L / 2, p.m * G]]);
    return s.f / s.NA;
  },
  'kes-tangga-sudut': (p) => {
    // cari sudut saat gesekan perlu = μ N_A (gesekan perlu turun bila sudut naik)
    const need = (th: number) => {
      const s = ladder(1, Math.sin(th), Math.cos(th), [[0.5, 1]]);
      return p.mu * s.NA - s.f;
    };
    return Math.tan(bisect(need, 0.01, Math.PI / 2 - 0.01));
  },
  'kes-tangga-orang': (p) => {
    const need = (x: number) => {
      const s = ladder(p.L, p.sin, p.cos, [
        [p.L / 2, p.mt * G],
        [x, p.mo * G],
      ]);
      return s.f - p.mu * s.NA;
    };
    return bisect(need, 0, p.L * 5);
  },
  'kes-tangga-dinding': (p) => ladder(2, p.sin, p.cos, [[1, p.m * G]]).NB,
  'kes-tangga-bs': (p) => {
    const s = ladder(3, p.sin, p.cos, [[1.5, p.m * G]]);
    return [true, Math.abs(p.X - s.f) < 1e-6 * s.f, false, s.f > 0];
  },
};
