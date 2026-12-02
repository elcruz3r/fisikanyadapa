/**
 * Format angka gaya Indonesia, notasi ilmiah, angka penting, dan pembacaan
 * jawaban siswa.
 *
 * - Desimal koma: 2,5 (di TeX ditulis `2{,}5` supaya tidak diberi spasi).
 * - Ribuan titik: 12.500 (hanya untuk bagian bulat ≥ 1000).
 * - Minus asli (−) pada teks biasa; di TeX cukup `-` karena KaTeX
 *   merendernya sebagai minus.
 * - Notasi ilmiah otomatis untuk |n| ≥ 10⁵ atau 0 < |n| < 10⁻³.
 */

export interface FmtOpts {
  /** Jumlah angka penting (trailing zero dipertahankan, mis. 2,50). */
  sig?: number;
  /** Jumlah desimal tetap. */
  dec?: number;
  /** `auto` (default), `always`, atau `never`. */
  sci?: 'auto' | 'always' | 'never';
  /** Buang nol di belakang koma. Default: true jika sig/dec tidak diisi. */
  trim?: boolean;
  /** Pemisah ribuan titik. Default true. */
  group?: boolean;
}

interface Parts {
  neg: boolean;
  int: string;
  frac: string;
  exp: number | null;
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Ubah bilangan bulat ke angka superskrip Unicode: -3 → ⁻³. */
export function toSup(n: number): string {
  return (
    (n < 0 ? '⁻' : '') +
    String(Math.abs(n))
      .split('')
      .map((d) => SUP[+d])
      .join('')
  );
}

function roundStr(m: number, o: FmtOpts): string {
  if (o.dec !== undefined) return m.toFixed(o.dec);
  if (m === 0) return o.sig !== undefined ? (0).toFixed(Math.max(0, o.sig - 1)) : '0';
  if (o.sig !== undefined) {
    const r = Number(m.toPrecision(o.sig));
    const e = Math.floor(Math.log10(r));
    return r.toFixed(Math.max(0, o.sig - 1 - e));
  }
  // Default: 4 angka penting, tetapi bagian bulat tidak pernah dipotong.
  const digits = Math.max(4, Math.floor(Math.log10(m)) + 1);
  const r = Number(m.toPrecision(Math.min(digits, 21)));
  const e = Math.floor(Math.log10(r));
  return r.toFixed(Math.max(0, 3 - e));
}

function parts(n: number, o: FmtOpts): Parts {
  const a = Math.abs(n);
  const sci = o.sci ?? 'auto';
  const useSci = a !== 0 && (sci === 'always' || (sci === 'auto' && (a >= 1e5 || a < 1e-3)));
  let exp: number | null = null;
  let s: string;
  if (useSci) {
    exp = Math.floor(Math.log10(a));
    s = roundStr(a / 10 ** exp, o);
    if (parseFloat(s) >= 10) {
      exp += 1;
      s = roundStr(a / 10 ** exp, o);
    }
  } else {
    s = roundStr(a, o);
  }
  const trim = o.trim ?? (o.sig === undefined && o.dec === undefined);
  let [int, frac = ''] = s.split('.');
  if (trim) frac = frac.replace(/0+$/, '');
  if (o.group ?? true) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const neg = n < 0 && /[1-9]/.test(int + frac);
  return { neg, int, frac, exp };
}

/** Angka → teks biasa: `2,5`, `−3`, `1.250`, `2,5 × 10⁵`. */
export function fmt(n: number, o: FmtOpts = {}): string {
  if (!Number.isFinite(n)) return '—';
  const p = parts(n, o);
  let s = (p.neg ? '−' : '') + p.int + (p.frac ? ',' + p.frac : '');
  if (p.exp !== null) s += ' × 10' + toSup(p.exp);
  return s;
}

/** Angka → sumber TeX: `2{,}5`, `-3`, `2{,}5\times10^{5}`. */
export function fmtTex(n: number, o: FmtOpts = {}): string {
  if (!Number.isFinite(n)) return '\\text{—}';
  const p = parts(n, o);
  let s = (p.neg ? '-' : '') + p.int + (p.frac ? '{,}' + p.frac : '');
  if (p.exp !== null) s += '\\times10^{' + p.exp + '}';
  return s;
}

/** Besaran bersatuan dalam TeX: `qtyTex(2.5, 'm/s')` → `2{,}5\un{m/s}`. */
export function qtyTex(n: number, unit: string, o: FmtOpts = {}): string {
  return fmtTex(n, o) + (unit ? '\\un{' + unit + '}' : '');
}

function plainNum(x: string): number {
  if (!x) return NaN;
  let t = x;
  if (t.includes('.') && t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else t = t.replace(',', '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return NaN;
  return Number(t);
}

/**
 * Baca jawaban siswa. Menerima: koma/titik desimal, pecahan `3/4`,
 * notasi ilmiah `2,5×10^5`, `2,5 x 10^-3`, `2,5·10⁵`, `2.5e5`, `10^3`,
 * minus Unicode, dan pemisah ribuan titik bila ada koma desimal (`1.250,5`).
 */
export function parseNum(input: string): number {
  let t = String(input).trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
  if (!t) return NaN;
  t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '^' + [...m].map((c) => (c === '⁻' ? '-' : String(SUP.indexOf(c)))).join(''));
  const sci = t.match(/^(?:(.+?)[x×*·])?10\^?\{?\(?([+-]?\d+)\)?\}?$/i);
  if (sci) {
    const mant = sci[1] === undefined ? 1 : sci[1] === '-' ? -1 : plainNum(sci[1]);
    return mant * 10 ** Number(sci[2]);
  }
  const fr = t.match(/^([+-]?[\d.,]+)\/([+-]?[\d.,]+)$/);
  if (fr) {
    const b = plainNum(fr[2]);
    return b === 0 ? NaN : plainNum(fr[1]) / b;
  }
  return plainNum(t);
}

/** Cocokkan jawaban dengan toleransi relatif (default ±1%). */
export function isClose(given: number, expect: number, tol = 0.01): boolean {
  if (!Number.isFinite(given) || !Number.isFinite(expect)) return false;
  if (expect === 0) return Math.abs(given) < 1e-9;
  return Math.abs(given - expect) / Math.abs(expect) <= tol + 1e-12;
}

/** Hitung angka penting dari teks angka (aturan buku SMA). */
export function countSig(input: string): number {
  let t = input.trim().replace(/[−-]/, '').replace(',', '.');
  t = t.replace(/[eE].*$/, '').replace(/[x×·].*$/, '');
  if (!/^\d*\.?\d*$/.test(t) || !/\d/.test(t)) return NaN;
  const hasDot = t.includes('.');
  let digits = t.replace('.', '').replace(/^0+/, '');
  if (!hasDot) digits = digits.replace(/0+$/, '');
  return Math.max(digits.length, 1);
}

/** Konversi praktis yang sering muncul di soal. */
export const conv = {
  rpmToRad: (rpm: number) => (rpm * 2 * Math.PI) / 60,
  radToRpm: (w: number) => (w * 60) / (2 * Math.PI),
  degToRad: (d: number) => (d * Math.PI) / 180,
  radToDeg: (r: number) => (r * 180) / Math.PI,
  mm2ToM2: (a: number) => a * 1e-6,
  cmToM: (x: number) => x / 100,
  diameterToArea: (dMeter: number) => (Math.PI * dMeter * dMeter) / 4,
};
