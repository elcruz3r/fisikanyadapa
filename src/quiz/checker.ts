/**
 * Pemeriksa jawaban kuis + helper untuk generator (opsi PG numerik dengan
 * pengecoh dari kesalahan umum, tanpa duplikat).
 */
import type { QuizItem } from '../content/types';
import { fmtTex, isClose, parseNum } from '../core/units';
import type { Rng } from './rng';

/** Jawaban siswa sesuai jenis soal. */
export type Response = string | number | number[] | boolean[] | null;

export function checkAnswer(item: QuizItem, res: Response): boolean {
  switch (item.kind) {
    case 'num':
      return typeof res === 'string' && isClose(parseNum(res), item.value, item.tol ?? 0.01);
    case 'mc':
      return res === item.ans;
    case 'multi': {
      if (!Array.isArray(res)) return false;
      const a = [...(res as number[])].sort((x, y) => x - y);
      const b = [...item.ans].sort((x, y) => x - y);
      return a.length === b.length && a.every((v, i) => v === b[i]);
    }
    case 'bs':
      return Array.isArray(res) && item.ans.every((v, i) => (res as boolean[])[i] === v);
    case 'order':
      return Array.isArray(res) && item.ans.every((v, i) => (res as number[])[i] === v);
  }
}

/** Dua nilai dianggap "sama" sebagai opsi bila selisih relatif < 2%. */
const near = (a: number, b: number) => Math.abs(a - b) <= 0.02 * Math.max(Math.abs(a), Math.abs(b), 1e-12);

/**
 * Opsi PG numerik: nilai benar + pengecoh (hasil kesalahan umum). Pengecoh yang
 * tidak valid/duplikat dibuang lalu diisi kelipatan nilai benar.
 */
export function numOptions(
  r: Rng,
  value: number,
  unit: string,
  distractors: number[],
  n = 4,
  sig = 3,
): { opts: string[]; ans: number; optVals: number[] } {
  const vals = [value];
  const tryAdd = (v: number) => {
    if (vals.length < n && Number.isFinite(v) && v !== 0 && !vals.some((x) => near(x, v))) vals.push(v);
  };
  distractors.forEach(tryAdd);
  for (const f of [2, 0.5, 1.5, 4, 0.25, 3, 1 / 3, 0.75, 1.25]) if (vals.length < n) tryAdd(value * f);
  const order = r.shuffle(vals.map((_, i) => i));
  const optVals = order.map((i) => vals[i]);
  const u = unit ? `\\un{${unit}}` : '';
  return {
    opts: optVals.map((v) => `$${fmtTex(v, { sig, trim: true })}${u}$`),
    ans: order.indexOf(0),
    optVals,
  };
}

/** Acak urutan opsi teks; kembalikan indeks jawaban yang baru. */
export function shuffleOpts(r: Rng, opts: string[], correct: number | number[]): { opts: string[]; ans: number[] } {
  const order = r.shuffle(opts.map((_, i) => i));
  const want = Array.isArray(correct) ? correct : [correct];
  return { opts: order.map((i) => opts[i]), ans: want.map((c) => order.indexOf(c)).sort((a, b) => a - b) };
}
