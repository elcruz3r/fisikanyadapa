/**
 * Rumus independen untuk generator subtopik gelinding. Gerak menggelinding
 * diselesaikan dari sistem persamaan (translasi pusat massa, Στ = Iα terhadap
 * pusat, a = αR) dengan eliminasi Gauss, atau dari kekekalan energi dan
 * penjumlahan vektor kecepatan, bukan dari rumus tertutup generator.
 */
import type { Indep } from './types';

const G = 10;

/** Selesaikan A·x = b (eliminasi Gauss dengan pivot parsial). */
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
 * Benda (I = k m R²) di bidang miring, gesek statis f ke atas bidang.
 * Tidak diketahui [a, f, α]: m a + f = m g sinθ;  f R − I α = 0;  a − α R = 0.
 */
function incline(k: number, sin: number, m = 1, R = 0.2): { a: number; f: number } {
  const I = k * m * R * R;
  const [a, f] = solve(
    [
      [m, 1, 0],
      [0, R, -I],
      [1, 0, -R],
    ],
    [m * G * sin, 0, 0],
  );
  return { a, f };
}

/** k untuk BODIES (cincin, silinder pejal, bola pejal, bola berongga) dan balok licin. */
const K = [1, 1 / 2, 2 / 5, 2 / 3, 0];

export const INDEP: Record<string, Indep> = {
  'rot-gelinding-a': (p) => incline(p.k, p.sin).a,
  'rot-gelinding-f': (p) => incline(p.k, p.sin, p.m).f,
  'rot-gelinding-mu': (p) => {
    const m = 2;
    return incline(p.k, p.sin, m).f / (m * G * p.cos);
  },
  'rot-gelinding-waktu': (p) => {
    // energi: m g (L sinθ) = ½ m v² (1 + k); kecepatan rata-rata GLBB = v/2
    const v = Math.sqrt((2 * G * p.L * p.sin) / (1 + p.k));
    return p.L / (v / 2);
  },
  'rot-gelinding-tarik': (p) => {
    // gesekan f ke depan (+). Tidak diketahui [a, f, α]; gaya F setinggi y di atas pusat
    const R = 0.3;
    const y = p.top ? R : 0;
    const I = p.k * p.m * R * R;
    const [a] = solve(
      [
        [p.m, -1, 0], // F + f = m a
        [0, R, I], // torsi searah jarum jam: F·y − f·R = I α
        [1, 0, -R], // a = α R
      ],
      [p.F, p.F * y, 0],
    );
    return a;
  },
  'rot-gelinding-titik': (p) => {
    const w = p.v / p.R;
    // v_titik = v_pm + ω × r, roda berputar searah jarum jam (ω = −w k̂)
    const vel = (rx: number, ry: number): number => Math.hypot(p.v + w * ry, -w * rx);
    const same = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, b);
    return [same(p.sW, w), same(p.sTop, vel(0, p.R)), vel(0, -p.R) < 1e-9, same(p.sFront, vel(p.R, 0))];
  },
  'rot-gelinding-balapan': (p) => {
    const types = [p.p0, p.p1, p.p2, p.p3, p.p4];
    const t = types.map((i) => Math.sqrt((2 * p.L) / incline(K[i], p.sin).a));
    return [0, 1, 2, 3, 4].sort((i, j) => t[i] - t[j]);
  },
  'rot-gelinding-slip': (p) => {
    const m = 1;
    const N = m * G * p.cos;
    return [0, 1, 2, 3].filter((i) => incline(K[i], p.sin, m).f <= p.mu * N + 1e-12);
  },
};
