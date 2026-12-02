/**
 * Bilangan acak berbenih (mulberry32) supaya soal kuis bisa diulang dan diuji.
 * Semua helper menghasilkan angka "bersih" (kelipatan langkah tertentu).
 */
export interface Rng {
  /** 0 ≤ x < 1 */
  next(): number;
  /** Bilangan bulat a..b (inklusif). */
  int(a: number, b: number): number;
  /** Kelipatan `step` di antara a..b (inklusif), dibulatkan agar bebas galat floating point. */
  step(a: number, b: number, step: number): number;
  pick<T>(arr: readonly T[]): T;
  shuffle<T>(arr: readonly T[]): T[];
  /** Tanda acak ±1. */
  sign(): 1 | -1;
}

export function rng(seed: number): Rng {
  let s = seed >>> 0 || 0x9e3779b9;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (a: number, b: number) => a + Math.floor(next() * (b - a + 1));
  const round = (x: number) => Math.round(x * 1e9) / 1e9;
  return {
    next,
    int,
    step: (a, b, st) => round(a + int(0, Math.round((b - a) / st)) * st),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle: (arr) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    sign: () => (next() < 0.5 ? -1 : 1),
  };
}

export const randomSeed = (): number => Math.floor(Math.random() * 2 ** 32);
