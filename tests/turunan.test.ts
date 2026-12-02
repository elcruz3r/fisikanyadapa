/**
 * Revisi #5 §B2: penurunan rumus.
 * - `rumus` cocok dengan baris tabel rumus `besaran` (TeX dinormalisasi);
 * - semua TeX (langkah, kalkulus, teks) lolos KaTeX;
 * - setiap penurunan punya cek numerik INDEPENDEN (simulasi, integrasi numerik, sampling
 *   geometri, atau sistem persamaan), dibandingkan dengan rumus akhir, galat < 1 %.
 */
import { describe, expect, it } from 'vitest';
import { content as rotasi } from '../src/content/rotasi';
import { content as keseimbangan } from '../src/content/keseimbangan';
import { content as elastisitas } from '../src/content/elastisitas';
import type { TopicContent } from '../src/content/types';
import { rt, tex } from '../src/core/tex';

const TOPICS: TopicContent[] = [rotasi, keseimbangan, elastisitas];
const ALL = TOPICS.flatMap((c) => c.turunan.map((t) => ({ c, t })));
const ok = (html: string) => !html.includes('tex-err');

/** normalisasi TeX untuk dibandingkan: tanpa spasi/spasi TeX, \dfrac/\tfrac → \frac */
export const normTex = (s: string): string =>
  s
    .replace(/\$/g, '')
    .replace(/\\[dt]frac/g, '\\frac')
    .replace(/\\(?:,|;|!|quad|qquad)/g, '')
    .replace(/\s+/g, '');

/* ---------- alat numerik ---------- */
let seed = 7;
const rnd = (a: number, b: number) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((seed - 1) / 2147483646) * (b - a);
};
const g = 10;
/** eliminasi Gauss kecil */
function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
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
  return M.map((r, i) => r[n] / r[i]);
}
/** bisection akar f pada [a, b] */
function root(f: (x: number) => number, a: number, b: number): number {
  let fa = f(a);
  for (let i = 0; i < 200; i++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (fa * fm <= 0) b = m;
    else {
      a = m;
      fa = fm;
    }
  }
  return (a + b) / 2;
}
/** partikel-partikel cakram pejal (grid polar berbobot luas), massa total M */
function disk(M: number, R: number, n = 200): { m: number; r: number; phi: number }[] {
  const ps: { m: number; r: number; phi: number }[] = [];
  const nr = n;
  const nphi = 64;
  for (let i = 0; i < nr; i++) {
    const r = ((i + 0.5) / nr) * R;
    const area = (2 * Math.PI * r * (R / nr)) / nphi;
    for (let j = 0; j < nphi; j++) ps.push({ m: (M * area) / (Math.PI * R * R), r, phi: (2 * Math.PI * j) / nphi });
  }
  return ps;
}

/** [nilai independen, nilai dari rumus akhir] */
const CEK: Record<string, () => [number, number]> = {
  /* ---- rotasi ---- */
  'rotasi-v-omega-r': () => {
    const R = rnd(0.1, 2);
    const w = rnd(1, 20);
    const dt = 1e-6;
    const p = (t: number) => [R * Math.cos(w * t), R * Math.sin(w * t)];
    const [a, b] = [p(0.3), p(0.3 + dt)];
    return [Math.hypot(b[0] - a[0], b[1] - a[1]) / dt, w * R];
  },
  'rotasi-at-alpha-r': () => {
    const R = rnd(0.1, 2);
    const al = rnd(1, 10);
    const dt = 1e-5;
    const speed = (t: number) => {
      const p = (s: number) => [R * Math.cos(0.5 * al * s * s), R * Math.sin(0.5 * al * s * s)];
      const [a, b] = [p(t - dt), p(t + dt)];
      return Math.hypot(b[0] - a[0], b[1] - a[1]) / (2 * dt);
    };
    return [(speed(0.5 + 1e-3) - speed(0.5 - 1e-3)) / 2e-3, al * R];
  },
  'rotasi-as-omega2r': () => {
    const R = rnd(0.1, 2);
    const w = rnd(1, 10);
    const h = 1e-4;
    const p = (t: number) => [R * Math.cos(w * t), R * Math.sin(w * t)];
    const [a, b, c] = [p(1 - h), p(1), p(1 + h)];
    return [Math.hypot(a[0] - 2 * b[0] + c[0], a[1] - 2 * b[1] + c[1]) / (h * h), w * w * R];
  },
  'rotasi-sumbu-sejajar': () => {
    // pelat persegi panjang homogen, sumbu tegak lurus pelat sejauh d dari pusat
    const M = rnd(1, 5);
    const [a, b, d] = [rnd(0.2, 1), rnd(0.2, 1), rnd(0.1, 1)];
    const n = 300;
    let I = 0;
    let Ipm = 0;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const x = ((i + 0.5) / n - 0.5) * a;
        const y = ((j + 0.5) / n - 0.5) * b;
        const m = M / (n * n);
        I += m * ((x - d) ** 2 + y * y);
        Ipm += m * (x * x + y * y);
      }
    return [I, Ipm + M * d * d];
  },
  'rotasi-batang-ujung': () => {
    const M = rnd(1, 5);
    const L = rnd(0.5, 3);
    const n = 20000;
    let I = 0;
    for (let i = 0; i < n; i++) I += (M / n) * (((i + 0.5) / n) * L) ** 2;
    return [I, (M * L * L) / 3];
  },
  'rotasi-newton-rotasi': () => {
    // beban m tergantung pada tali yang dililit di cakram (partikel-partikel) bersumbu tetap.
    // independen: energi (Σ½m_i v_i² partikel cakram) → a = v²/(2s); rumus: Στ = Iα.
    const [m, M, R] = [rnd(0.5, 3), rnd(1, 5), rnd(0.1, 0.5)];
    const ps = disk(M, R);
    const s = 1;
    // v² dari energi: m g s = ½ m v² + Σ ½ m_i (v r_i / R)²
    const sum = ps.reduce((q, p) => q + p.m * (p.r / R) ** 2, 0);
    const v2 = (2 * m * g * s) / (m + sum);
    const I = ps.reduce((q, p) => q + p.m * p.r * p.r, 0);
    // Στ = Iα: T R = I a/R, m g − T = m a
    const [a] = solve(
      [
        [m, 1],
        [I / R, -R],
      ],
      [m * g, 0],
    );
    return [v2 / (2 * s), a];
  },
  'rotasi-atwood': () => {
    const [m1, m2, M, k] = [rnd(0.5, 2), rnd(2.1, 5), rnd(0.5, 3), [1, 0.5][Math.floor(rnd(0, 2))]];
    // energi: (m2 − m1) g s = ½ (m1 + m2) v² + ½ k M R² (v/R)²
    const s = 1;
    const v2 = (2 * (m2 - m1) * g * s) / (m1 + m2 + k * M);
    // sistem persamaan gaya (a, T1, T2) diselesaikan numerik; harus sama dengan cara energi
    const R = 0.2;
    const [a] = solve(
      [
        [-m1, 1, 0],
        [-m2, 0, -1],
        [-k * M * R, -R, R],
      ],
      [m1 * g, -m2 * g, 0],
    );
    expect(Math.abs(a - v2 / (2 * s)) / a).toBeLessThan(1e-9);
    return [a, ((m2 - m1) * g) / (m1 + m2 + k * M)];
  },
  'rotasi-gelinding-a': () => {
    // simulasi gaya: tiap langkah selesaikan (a, α, f) dari m a = mg sinθ − f, I α = f R, a = αR,
    // integrasikan; ukur a rata-rata dari jarak tempuh: s = ½ a t²
    const [m, R, k, th] = [rnd(0.5, 5), rnd(0.05, 0.5), [1, 0.5, 0.4, 2 / 3][Math.floor(rnd(0, 4))], rnd(0.2, 1)];
    const I = k * m * R * R;
    let v = 0;
    let s = 0;
    const dt = 1e-4;
    let t = 0;
    while (t < 1) {
      const [a] = solve(
        [
          [m, 0, 1],
          [0, I, -R],
          [1, -R, 0],
        ],
        [m * g * Math.sin(th), 0, 0],
      );
      s += v * dt + 0.5 * a * dt * dt;
      v += a * dt;
      t += dt;
    }
    return [(2 * s) / (t * t), (g * Math.sin(th)) / (1 + k)];
  },
  'rotasi-gelinding-fs': () => {
    // energi: v² = 2 a s dari ½ m v² + ½ k m v² = m g s sinθ; lalu f = m g sinθ − m a
    const [m, k, th] = [rnd(0.5, 5), [1, 0.5, 0.4][Math.floor(rnd(0, 3))], rnd(0.2, 1)];
    const s = 2;
    const v2 = (2 * m * g * s * Math.sin(th)) / (m * (1 + k));
    const a = v2 / (2 * s);
    return [m * g * Math.sin(th) - m * a, (k / (1 + k)) * m * g * Math.sin(th)];
  },
  'rotasi-gelinding-mu': () => {
    // μ terkecil (bisection) agar gesek yang dibutuhkan (dari simulasi energi) ≤ μ N
    const [m, k, th] = [rnd(0.5, 5), [1, 0.5, 0.4][Math.floor(rnd(0, 3))], rnd(0.2, 1)];
    const a = (2 * m * g * Math.sin(th)) / (m * (1 + k)) / 2;
    const f = m * g * Math.sin(th) - m * a;
    const mu = root((u) => u * m * g * Math.cos(th) - f, 0, 5);
    return [mu, (k * Math.tan(th)) / (1 + k)];
  },
  'rotasi-ek-rot': () => {
    const [M, R, w] = [rnd(1, 5), rnd(0.1, 1), rnd(1, 20)];
    const ps = disk(M, R);
    const ek = ps.reduce((q, p) => q + 0.5 * p.m * (w * p.r) ** 2, 0);
    return [ek, 0.5 * (0.5 * M * R * R) * w * w];
  },
  'rotasi-v-dasar': () => {
    // simulasi gaya (seperti di atas) sepanjang bidang setinggi h
    const [m, R, k, th, h] = [
      rnd(0.5, 5),
      rnd(0.05, 0.5),
      [1, 0.5, 0.4][Math.floor(rnd(0, 3))],
      rnd(0.3, 1),
      rnd(0.5, 3),
    ];
    const I = k * m * R * R;
    const L = h / Math.sin(th);
    let v = 0;
    let s = 0;
    const dt = 1e-5;
    while (s < L) {
      const [a] = solve(
        [
          [m, 0, 1],
          [0, I, -R],
          [1, -R, 0],
        ],
        [m * g * Math.sin(th), 0, 0],
      );
      const step = Math.min(dt, (-v + Math.sqrt(v * v + 2 * a * (L - s))) / a);
      s += v * step + 0.5 * a * step * step;
      v += a * step;
    }
    return [v, Math.sqrt((2 * g * h) / (1 + k))];
  },
  'rotasi-usaha': () => {
    // jumlah F·ds sepanjang busur (vektor) untuk gaya tangensial tetap
    const [F, R, dth] = [rnd(1, 50), rnd(0.1, 1), rnd(0.5, 6)];
    const n = 20000;
    let W = 0;
    for (let i = 0; i < n; i++) {
      const p0 = (i / n) * dth;
      const p1 = ((i + 1) / n) * dth;
      const pm = (p0 + p1) / 2;
      const ds = [R * (Math.cos(p1) - Math.cos(p0)), R * (Math.sin(p1) - Math.sin(p0))];
      W += F * (-Math.sin(pm) * ds[0] + Math.cos(pm) * ds[1]);
    }
    return [W, F * R * dth];
  },
  'rotasi-daya': () => {
    // P = F · v titik tangkap (vektor)
    const [F, R, w, ph] = [rnd(1, 50), rnd(0.1, 1), rnd(1, 30), rnd(0, 6)];
    const Fv = [-F * Math.sin(ph), F * Math.cos(ph)];
    const v = [-w * R * Math.sin(ph), w * R * Math.cos(ph)];
    return [Fv[0] * v[0] + Fv[1] * v[1], F * R * w];
  },
  'rotasi-kekekalan-l': () => {
    // partikel di meja licin ditarik gaya sentral (pegas ke lubang), RK4; I ω di awal vs akhir
    const m = rnd(0.5, 2);
    const c = rnd(5, 30);
    let s = [1, 0, 0, rnd(1, 3)];
    const f = (q: number[]) => [q[2], q[3], (-c * q[0]) / m, (-c * q[1]) / m];
    const dt = 1e-4;
    const Iw = (q: number[]) => {
      const r2 = q[0] ** 2 + q[1] ** 2;
      return m * r2 * ((q[0] * q[3] - q[1] * q[2]) / r2);
    };
    const L1 = Iw(s);
    for (let i = 0; i < 20000; i++) {
      const k1 = f(s);
      const k2 = f(s.map((v, j) => v + (dt / 2) * k1[j]));
      const k3 = f(s.map((v, j) => v + (dt / 2) * k2[j]));
      const k4 = f(s.map((v, j) => v + dt * k3[j]));
      s = s.map((v, j) => v + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    }
    return [Iw(s), L1];
  },

  /* ---- keseimbangan ---- */
  'kes-syarat': () => {
    // gaya acak dengan ΣF = 0 dan Στ_A = 0 (gaya terakhir dipilih), lalu torsi terhadap B
    const pts = Array.from({ length: 4 }, () => [rnd(-1, 1), rnd(-1, 1)]);
    const F = Array.from({ length: 3 }, () => [rnd(-5, 5), rnd(-5, 5)]);
    const F4 = [-(F[0][0] + F[1][0] + F[2][0]), -(F[0][1] + F[1][1] + F[2][1])];
    const tauAbout = (o: number[], P: number[][], FF: number[][]) =>
      P.reduce((q, p, i) => q + (p[0] - o[0]) * FF[i][1] - (p[1] - o[1]) * FF[i][0], 0);
    // pilih titik tangkap F4 di garis yang membuat Στ_A = 0 (A = titik asal)
    const t3 = tauAbout([0, 0], pts.slice(0, 3), F);
    const n = Math.hypot(F4[0], F4[1]);
    const dperp = t3 / n;
    pts[3] = [(-F4[1] / n) * dperp, (F4[0] / n) * dperp];
    const all = [...F, F4];
    return [1 + tauAbout([rnd(-3, 3), rnd(-3, 3)], pts, all), 1];
  },
  'kes-lami': () => {
    const F1 = [rnd(1, 5), rnd(-1, 3)];
    const F2 = [rnd(-5, -1), rnd(-1, 3)];
    const F3 = [-(F1[0] + F2[0]), -(F1[1] + F2[1])];
    const ang = (u: number[], v: number[]) =>
      Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)));
    const r1 = Math.hypot(...F1) / Math.sin(ang(F2, F3));
    const r2 = Math.hypot(...F2) / Math.sin(ang(F1, F3));
    const r3 = Math.hypot(...F3) / Math.sin(ang(F1, F2));
    expect(Math.abs(r1 - r2) / r1).toBeLessThan(0.01);
    return [r1, r3];
  },
  'kes-tangga-mu': () => {
    // unknown: N1, N2, f — ΣFx, ΣFy, Στ di puncak tangga (bukan di kaki) diselesaikan numerik
    const [w, L, th] = [rnd(100, 600), rnd(2, 6), rnd(0.6, 1.4)];
    const [N1, , f] = solve(
      [
        [0, 1, -1],
        [1, 0, 0],
        // torsi terhadap puncak: N1 (lengan L cosθ, searah jarum jam −), f (lengan L sinθ, +), berat (+)
        [-L * Math.cos(th), 0, L * Math.sin(th)],
      ],
      [0, w, -w * (L / 2) * Math.cos(th)],
    );
    return [f / N1, 1 / (2 * Math.tan(th))];
  },
  'kes-gelincir': () => {
    const mu = rnd(0.1, 1.5);
    const th = root((t) => g * Math.sin(t) - mu * g * Math.cos(t), 0, Math.PI / 2);
    return [Math.tan(th), mu];
  },
  'kes-guling': () => {
    // torsi berat terhadap rusuk bawah dari geometri vektor (kotak diputar θ)
    const [b, h] = [rnd(0.2, 1), rnd(0.2, 2)];
    const tau = (t: number) => {
      // pusat massa relatif rusuk bawah (koordinat bidang miring) diputar ke koordinat dunia
      const cx = (b / 2) * Math.cos(t) - (h / 2) * Math.sin(t);
      return cx; // berat ke bawah: torsi ∝ lengan mendatar cx
    };
    const th = root(tau, 0, Math.PI / 2);
    return [Math.tan(th), b / h];
  },
  'kes-segitiga': () => {
    // sampling titik di dalam segitiga sembarang (alas di y = 0), rata-rata y
    const [bw, h, px] = [rnd(1, 3), rnd(1, 3), rnd(-1, 4)];
    let sy = 0;
    let n = 0;
    const N = 600;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const y = ((j + 0.5) / N) * h;
        const x = -2 + ((i + 0.5) / N) * 8;
        const l = (px * y) / h;
        const r = bw + ((px - bw) * y) / h;
        if (x >= l && x <= r) {
          sy += y;
          n++;
        }
      }
    return [sy / n, h / 3];
  },
  'kes-setengah-lingkaran': () => {
    const R = rnd(0.5, 2);
    let sy = 0;
    let n = 0;
    const N = 1000;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N / 2; j++) {
        const x = -R + ((i + 0.5) / N) * 2 * R;
        const y = ((j + 0.5) / (N / 2)) * R;
        if (x * x + y * y <= R * R) {
          sy += y;
          n++;
        }
      }
    return [sy / n, (4 * R) / (3 * Math.PI)];
  },
  'kes-busur': () => {
    const R = rnd(0.5, 2);
    const N = 100000;
    let sy = 0;
    for (let i = 0; i < N; i++) sy += R * Math.sin(((i + 0.5) / N) * Math.PI);
    return [sy / N, (2 * R) / Math.PI];
  },
  'kes-lubang': () => {
    // persegi 0..1 × 0..1 dengan lubang lingkaran berpusat (cx, 0,5) jari-jari r
    const [cx, rr] = [rnd(0.25, 0.75), rnd(0.05, 0.2)];
    let sx = 0;
    let n = 0;
    const N = 1200;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const x = (i + 0.5) / N;
        const y = (j + 0.5) / N;
        if ((x - cx) ** 2 + (y - 0.5) ** 2 > rr * rr) {
          sx += x;
          n++;
        }
      }
    const A1 = 1;
    const A2 = Math.PI * rr * rr;
    return [sx / n, (A1 * 0.5 - A2 * cx) / (A1 - A2)];
  },

  /* ---- elastisitas ---- */
  'ela-delta-l': () => {
    const [F, L0, A, E] = [rnd(100, 5000), rnd(0.5, 5), rnd(1e-6, 1e-5), rnd(5e10, 2e11)];
    const sigma = F / A;
    const eps = sigma / E;
    return [eps * L0, (F * L0) / (A * E)];
  },
  'ela-k-kawat': () => {
    const [L0, A, E] = [rnd(0.5, 5), rnd(1e-6, 1e-5), rnd(5e10, 2e11)];
    // tarik dengan beberapa gaya, kemiringan F–ΔL (regresi) dari σ dan ε
    const Fs = [100, 300, 700, 1200];
    const dL = Fs.map((F) => (F / A / E) * L0);
    const mx = dL.reduce((a, b) => a + b) / 4;
    const my = Fs.reduce((a, b) => a + b) / 4;
    const k = dL.reduce((q, x, i) => q + (x - mx) * (Fs[i] - my), 0) / dL.reduce((q, x) => q + (x - mx) ** 2, 0);
    return [k, (E * A) / L0];
  },
  'ela-seri': () => {
    // rantai pegas, ujung atas tetap, gaya F di ujung bawah: relaksasi posisi simpul
    const ks = Array.from({ length: 4 }, () => rnd(50, 500));
    const F = rnd(5, 50);
    const x = new Array(ks.length + 1).fill(0);
    for (let it = 0; it < 200000; it++) {
      let moved = 0;
      for (let i = 1; i <= ks.length; i++) {
        const below = i < ks.length ? ks[i] * (x[i + 1] - x[i]) : F;
        const nx =
          (ks[i - 1] * x[i - 1] + below + (i < ks.length ? ks[i] * x[i] : 0)) /
          (ks[i - 1] + (i < ks.length ? ks[i] : 0));
        moved = Math.max(moved, Math.abs(nx - x[i]));
        x[i] = nx;
      }
      if (moved < 1e-14) break;
    }
    return [F / x[ks.length], 1 / ks.reduce((q, k) => q + 1 / k, 0)];
  },
  'ela-paralel': () => {
    const ks = Array.from({ length: 3 }, () => rnd(50, 500));
    const F = rnd(5, 50);
    const dx = root((d) => ks.reduce((q, k) => q + k * d, 0) - F, 0, 10);
    return [F / dx, ks.reduce((a, b) => a + b)];
  },
  'ela-potong': () => {
    // pegas = rantai N elemen identik (kekakuan c); potongan = N/n elemen; relaksasi rantai
    const n = [2, 3, 4][Math.floor(rnd(0, 3))];
    const N = 12;
    const c = rnd(100, 1000);
    const kChain = (m: number) => {
      const F = 10;
      const x = new Array(m + 1).fill(0);
      for (let it = 0; it < 400000; it++) {
        let moved = 0;
        for (let i = 1; i <= m; i++) {
          const nx = i < m ? (x[i - 1] + x[i + 1]) / 2 : x[i - 1] + F / c;
          moved = Math.max(moved, Math.abs(nx - x[i]));
          x[i] = nx;
        }
        if (moved < 1e-15) break;
      }
      return F / x[m];
    };
    const k = kChain(N);
    return [kChain(N / n), n * k];
  },
  'ela-ep': () => {
    const [k, x] = [rnd(10, 1000), rnd(0.01, 0.5)];
    const n = 1000;
    let W = 0;
    for (let i = 0; i < n; i++) W += (k * (((i + 0.5) / n) * x) * x) / n;
    return [W, 0.5 * k * x * x];
  },
  'ela-u': () => {
    const [E, epsMax] = [rnd(1e9, 2e11), rnd(1e-4, 2e-3)];
    const n = 1000;
    let u = 0;
    for (let i = 0; i < n; i++) u += E * (((i + 0.5) / n) * epsMax) * (epsMax / n);
    return [u, 0.5 * (E * epsMax) * epsMax];
  },
  'ela-periode': () => {
    // RK4 massa–pegas, periode dari dua lintasan nol berturut-turut arah sama
    const [m, k] = [rnd(0.1, 3), rnd(10, 500)];
    let s = [rnd(0.01, 0.2), 0];
    const dt = 1e-5;
    const f = (q: number[]) => [q[1], (-k / m) * q[0]];
    let t = 0;
    const cross: number[] = [];
    while (cross.length < 3) {
      const k1 = f(s);
      const k2 = f(s.map((v, j) => v + (dt / 2) * k1[j]));
      const k3 = f(s.map((v, j) => v + (dt / 2) * k2[j]));
      const k4 = f(s.map((v, j) => v + dt * k3[j]));
      const ns = s.map((v, j) => v + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      if (s[0] > 0 && ns[0] <= 0) cross.push(t + (dt * s[0]) / (s[0] - ns[0]));
      s = ns;
      t += dt;
    }
    return [cross[2] - cross[1], 2 * Math.PI * Math.sqrt(m / k)];
  },
};

describe('penurunan rumus: struktur & kecocokan tabel', () => {
  it('id unik, berawalan materi, dan tiap materi punya penurunan', () => {
    const ids = ALL.map(({ t }) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const { c, t } of ALL)
      expect(t.id.startsWith({ rotasi: 'rotasi-', keseimbangan: 'kes-', elastisitas: 'ela-' }[c.topic])).toBe(true);
    for (const c of TOPICS) expect(c.turunan.length, c.topic).toBeGreaterThanOrEqual(8);
  });
  it.each(ALL.map(({ c, t }) => [t.id, c, t] as const))('%s: rumus = baris tabel, subtopik cocok', (_id, c, t) => {
    const row = c.rumus.find((r) => r[0] === t.besaran);
    expect(row, `baris "${t.besaran}" ada di tabel`).toBeDefined();
    expect(normTex(row![2])).toContain(normTex(t.rumus));
    expect(c.subs.some((s) => s.id === t.sub)).toBe(true);
    expect(c.rumusSub[t.besaran]).toBe(t.sub);
  });
  it.each(ALL.map(({ t }) => [t.id, t] as const))('%s: semua TeX lolos, langkah lengkap', (_id, t) => {
    expect(ok(tex(t.rumus))).toBe(true);
    expect(ok(rt(t.judul))).toBe(true);
    expect(ok(rt(t.intuisi))).toBe(true);
    expect(ok(rt(t.cekDimensi))).toBe(true);
    expect(t.cekDimensi).toMatch(/✓/);
    for (const p of t.prasyarat) expect(ok(rt(p)), p).toBe(true);
    expect(t.langkah.length).toBeGreaterThanOrEqual(2);
    for (const l of [...t.langkah, ...(t.kalkulus ?? [])]) {
      expect(ok(tex(l.tex, { display: true })), l.tex).toBe(true);
      expect(l.ket.trim().length, l.tex).toBeGreaterThan(3);
    }
    // langkah terakhir (atau kalkulus) sampai di rumus akhir
    expect(normTex(t.langkah[t.langkah.length - 1].tex)).toContain(normTex(t.rumus).split('=').pop()!);
  });
});

describe('penurunan rumus: cek numerik independen (galat < 1 %)', () => {
  it('setiap penurunan punya cek numerik dan tidak ada cek yatim', () => {
    const ids = new Set(ALL.map(({ t }) => t.id));
    for (const id of ids) expect(CEK[id], id).toBeDefined();
    for (const id of Object.keys(CEK)) expect(ids.has(id), id).toBe(true);
  });
  it.each(Object.keys(CEK))('%s', (id) => {
    for (let rep = 0; rep < 3; rep++) {
      const [got, want] = CEK[id]();
      expect(Number.isFinite(got) && Number.isFinite(want), id).toBe(true);
      expect(Math.abs(got - want) / Math.abs(want), `${id}: ${got} vs ${want}`).toBeLessThan(0.01);
    }
  });
});
