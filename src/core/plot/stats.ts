/** Statistik untuk analisis data percobaan. */
export type Pt = [number, number];

export interface LinFit {
  /** kemiringan */
  m: number;
  /** titik potong sumbu y */
  b: number;
  /** koefisien determinasi */
  r2: number;
}

/** Regresi linear kuadrat terkecil y = mx + b. Dengan `through0`, b dipaksa 0. */
export function linreg(pts: Pt[], through0 = false): LinFit {
  const n = pts.length;
  if (n === 0) return { m: NaN, b: NaN, r2: NaN };
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (const [x, y] of pts) {
    sx += x;
    sy += y;
    sxx += x * x;
    sxy += x * y;
  }
  let m: number;
  let b: number;
  if (through0) {
    m = sxx === 0 ? NaN : sxy / sxx;
    b = 0;
  } else {
    const d = n * sxx - sx * sx;
    if (n < 2 || d === 0) return { m: NaN, b: NaN, r2: NaN };
    m = (n * sxy - sx * sy) / d;
    b = (sy - m * sx) / n;
  }
  const ybar = sy / n;
  let ssr = 0;
  let sst = 0;
  for (const [x, y] of pts) {
    ssr += (y - (m * x + b)) ** 2;
    sst += (y - ybar) ** 2;
  }
  const r2 = sst === 0 ? 1 : 1 - ssr / sst;
  return { m, b, r2 };
}

export const mean = (xs: number[]): number => xs.reduce((s, x) => s + x, 0) / (xs.length || NaN);

/** Luas di bawah kurva data (aturan trapesium). */
export function trapz(pts: Pt[]): number {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += ((pts[i][0] - pts[i - 1][0]) * (pts[i][1] + pts[i - 1][1])) / 2;
  return s;
}

/** Tick "bagus" (1, 2, 5 × 10ⁿ) untuk sumbu. */
export function niceTicks(min: number, max: number, target = 6): number[] {
  if (!(max > min)) return [min];
  const raw = (max - min) / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  const step = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
  const out: number[] = [];
  const start = Math.ceil(min / step - 1e-9) * step;
  for (let v = start; v <= max + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : +v.toPrecision(12));
  return out;
}
