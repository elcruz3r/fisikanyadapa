/**
 * Rumus independen untuk generator subtopik newton. Setiap soal katrol
 * diselesaikan dari sistem persamaan gaya/torsi (ΣF = ma per beban,
 * Στ = Iα untuk katrol, a = αR) dengan eliminasi Gauss, bukan rumus tertutup.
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
 * Atwood dengan katrol bermassa, jari-jari R (bebas). Tidak diketahui: [a, T1, T2, α].
 * m1 naik: T1 − m1g = m1a; m2 turun: m2g − T2 = m2a; katrol: (T2 − T1)R = Iα; a = αR.
 */
function atwood(m1: number, m2: number, I: number, R: number): { a: number; T1: number; T2: number } {
  const [a, T1, T2] = solve(
    [
      [m1, -1, 0, 0],
      [m2, 0, 1, 0],
      [0, -R, R, -I],
      [1, 0, 0, -R],
    ],
    [-m1 * G, m2 * G, 0, 0],
  );
  return { a, T1, T2 };
}

/** Momen inersia batang terhadap ujung, dihitung numerik Σ m_i r_i² (titik tengah). */
function rodEndInertia(m: number, L: number): number {
  const N = 4000;
  const dm = m / N;
  let I = 0;
  for (let i = 0; i < N; i++) I += dm * (((i + 0.5) * L) / N) ** 2;
  return I;
}

const URUT_KM = [0, 0.5, 1, 1.5];

export const INDEP: Record<string, Indep> = {
  'rot-newton-alpha': (p) => p.tau / (p.k * p.M * p.R ** 2),
  'rot-newton-katrol': (p) => {
    // tidak diketahui [a, T]: m a + T = m g;  T R = (kMR²)(a/R) → kM a − T = 0
    const [a] = solve(
      [
        [p.m, 1],
        [p.k * p.M, -1],
      ],
      [p.m * G, 0],
    );
    return a;
  },
  'rot-newton-atwood': (p) => atwood(p.m1, p.m2, p.k * p.M * 0.3 ** 2, 0.3).a,
  'rot-newton-tegangan': (p) => {
    const s = atwood(p.m1, p.m2, p.k * p.M * 0.2 ** 2, 0.2);
    return p.which === 1 ? s.T1 : s.T2;
  },
  'rot-newton-meja': (p) => {
    // tidak diketahui [a, T1, T2, α]; R = 0,25 m
    const R = 0.25;
    const I = 0.5 * p.M * R * R;
    const [a] = solve(
      [
        [p.m1, -1, 0, 0], // T1 − μ m1 g = m1 a
        [p.m2, 0, 1, 0], // m2 g − T2 = m2 a
        [0, -R, R, -I], // (T2 − T1)R = Iα
        [1, 0, 0, -R], // a = αR
      ],
      [-p.mu * p.m1 * G, p.m2 * G, 0, 0],
    );
    return a;
  },
  'rot-newton-batang': (p) => {
    const alpha = (p.m * G * (p.L / 2)) / rodEndInertia(p.m, p.L);
    return p.ask === 0 ? alpha : alpha * p.L;
  },
  'rot-newton-bs': (p) => {
    const R = 0.15;
    const s = atwood(p.m1, p.m2, p.k * p.M * R * R, R);
    const s2 = atwood(p.m1, p.m2, p.k2 * p.M * R * R, R);
    const sBig = atwood(p.m1, p.m2, p.k * p.M * (2 * R) ** 2, 2 * R);
    return [Math.abs(p.aShown - s.a) < 1e-9 * Math.max(1, s.a), s.T2 > s.T1, s2.a > s.a + 1e-9, sBig.a < s.a - 1e-9];
  },
  'rot-newton-urut': (p) => {
    const types = [p.p0, p.p1, p.p2, p.p3];
    const acc = types.map((t) => atwood(p.m1, p.m2, URUT_KM[t] * p.M * 0.1 ** 2, 0.1).a);
    return [0, 1, 2, 3].sort((i, j) => acc[j] - acc[i]);
  },
};
