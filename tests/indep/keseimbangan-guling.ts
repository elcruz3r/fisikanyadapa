/**
 * Rumus independen untuk generator keseimbangan · guling. Torsi dihitung
 * sebagai perkalian silang r × F terhadap titik guling dengan koordinat
 * eksplisit; sudut guling dicari dengan memutar titik berat kotak sampai
 * berada tepat di atas tepi alas (bagi dua), bukan dari tan θ = b/h.
 */
import type { Indep } from './types';

const G = 10;
type V = [number, number];
const cross = (r: V, F: V) => r[0] * F[1] - r[1] * F[0];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];

/** Bagi dua pada h(x) = 0 di [a, b] (tanda berbeda di ujung). */
function bisect(h: (x: number) => number, a: number, b: number): number {
  for (let i = 0; i < 200; i++) {
    const m = (a + b) / 2;
    if (h(a) * h(m) <= 0) b = m;
    else a = m;
  }
  return (a + b) / 2;
}

/**
 * Kotak b × h di bidang miring θ, alas mulai dari pojok bawah O (titik guling).
 * Posisi mendatar titik berat relatif terhadap O (positif = di sisi atas bidang).
 */
function cgOffset(b: number, h: number, th: number): number {
  // titik berat (b/2, h/2) di kerangka bidang, diputar θ
  const x = b / 2;
  const y = h / 2;
  return x * Math.cos(th) - y * Math.sin(th);
}
const tipAngle = (b: number, h: number) => bisect((th) => cgOffset(b, h, th), 0, Math.PI / 2);

export const INDEP: Record<string, Indep> = {
  'kes-guling-tinggi': (p) => {
    // tepi depan O = (b/2, 0); F = μmg ke +x di (−b/2, y); berat di (0, ·)
    const O: V = [p.b / 2, 0];
    const F: V = [p.mu * p.m * G, 0];
    const tw = cross(sub([0, 0.5], O), [0, -p.m * G]);
    // Στ_O = 0 → cross([−b/2 − O.x, y], F) + tw = 0, linear dalam y
    return bisect((y) => cross(sub([-p.b / 2, y], O), F) + tw, 0, 100);
  },
  'kes-guling-bidang': (p) => {
    const thTip = tipAngle(p.b, p.h);
    const thSlide = Math.atan(p.mu);
    return [thTip < thSlide, Math.abs(Math.tan(thTip) - p.X) < 1e-6, true];
  },
  'kes-guling-gaya': (p) => {
    const O: V = [p.b / 2, 0];
    const tw = cross(sub([0, p.h / 2], O), [0, -p.m * G]);
    // F mendatar di tepi atas belakang (−b/2, h): torsi per newton
    const perN = cross(sub([-p.b / 2, p.h], O), [1, 0]);
    return -tw / perN;
  },
  'kes-guling-roda': (p) => {
    // pusat roda O = (0, R); tepi anak tangga P di lingkaran dengan tinggi h
    const P: V = [Math.sqrt(p.R ** 2 - (p.R - p.h) ** 2), p.h];
    const O: V = [0, p.R];
    const tw = cross(sub(O, P), [0, -p.m * G]);
    const perN = cross(sub(O, P), [1, 0]);
    return -tw / perN;
  },
  'kes-guling-urut': (p) => {
    const th = [0, 1, 2, 3].map((i) => tipAngle(p[`b${i}`], p[`h${i}`]));
    return [0, 1, 2, 3].sort((i, j) => th[i] - th[j]);
  },
};
