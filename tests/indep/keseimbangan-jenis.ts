/** Rumus independen untuk generator keseimbangan · jenis. */
import type { Indep } from './types';

const DEG = Math.PI / 180;

/** Titik berat (dari pusat sambungan, ke atas +) setengah bola + benda dengan massa mTop dan titik berat yTop. */
const cgFrom = (R: number, mTop: number, yTop: number) => {
  const mHemi = (2 / 3) * Math.PI * R ** 3;
  return ((mHemi * (-3 * R)) / 8 + mTop * yTop) / (mHemi + mTop);
};

export const INDEP: Record<string, Indep> = {
  // kode: 1 stabil, 2 labil, 3 netral, dari perubahan tinggi titik berat
  'kes-jenis-pg': (p) => (p.dh > 0 ? 1 : p.dh < 0 ? 2 : 3),
  // lewat sinus: sin θ = (b/2)/√((b/2)² + h²)
  'kes-jenis-sudut': (p) => {
    const half = p.b / 2;
    const h = p.H / 2;
    return Math.asin(half / Math.hypot(half, h)) / DEG;
  },
  // bagi dua numerik pada y_G(h) = 0
  'kes-jenis-kerucut': (p) => {
    const y = (h: number) =>
      p.body === 0 ? cgFrom(p.R, (Math.PI * p.R ** 2 * h) / 3, h / 4) : cgFrom(p.R, Math.PI * p.R ** 2 * h, h / 2);
    let lo = 1e-9;
    let hi = 10 * p.R;
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if (y(mid) < 0) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  },
  'kes-jenis-urut': (p) => {
    const th = [0, 1, 2, 3].map((i) => Math.atan2(p['b' + i] / 2, p['h' + i]));
    return [0, 1, 2, 3].sort((i, j) => th[j] - th[i]);
  },
  'kes-jenis-bs': (p) => {
    const stable = p.h < Math.sqrt(3) * p.R;
    const yCone = cgFrom(p.R, (Math.PI * p.R ** 2 * p.h) / 3, p.h / 4);
    const yCyl = cgFrom(p.R, Math.PI * p.R ** 2 * p.h, p.h / 2);
    return [stable, !stable, true, yCyl < yCone];
  },
};
