/**
 * Pemilihan generator untuk Latihan Acak.
 *   Acak   : seragam di antara generator yang lolos filter.
 *   Pintar : bobot lebih besar untuk generator yang akurasinya rendah atau
 *            lama tidak dilatih (atau belum pernah).
 * Generator yang sama tidak muncul dua kali berturut-turut (bila ada pilihan lain).
 */
import type { Generator } from '../content/types';
import type { GenStat } from '../progress/schema';
import type { Rng } from './rng';

export type AcakMode = 'acak' | 'pintar';

const DAY = 86_400_000;

/** Bobot mode Pintar. Akurasi diperhalus (Laplace) agar 1 soal tidak terlalu menentukan. */
export function genWeight(st: GenStat | undefined, now: number): number {
  const n = st?.n ?? 0;
  const ok = st?.ok ?? 0;
  const acc = (ok + 1) / (n + 2);
  const days = st ? Math.max(0, now - st.t) / DAY : 7;
  const stale = Math.min(1, days / 7);
  return 0.5 + 4 * (1 - acc) + 1.5 * stale;
}

export interface PickOpts {
  mode: AcakMode;
  stats: Readonly<Record<string, GenStat>>;
  now: number;
  /** Generator soal sebelumnya (tidak dipilih lagi bila ada pilihan lain). */
  last?: string;
}

export function pickGen(pool: readonly Generator[], r: Rng, o: PickOpts): Generator {
  if (!pool.length) throw new Error('pool kosong');
  const cand = pool.length > 1 && o.last ? pool.filter((g) => g.id !== o.last) : pool;
  if (o.mode === 'acak') return r.pick(cand);
  const w = cand.map((g) => genWeight(o.stats[g.id], o.now));
  let x = r.next() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < cand.length; i++) {
    x -= w[i];
    if (x < 0) return cand[i];
  }
  return cand[cand.length - 1];
}
