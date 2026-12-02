/** Statistik turunan dari data progres (murni, tanpa DOM). */
import { dayKey } from './schema';

const DAY = 86_400_000;

/** Tanggal lokal dari kunci 'YYYY-MM-DD'. */
function fromKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Jumlah hari kalender antara dua kunci tanggal (b − a). */
function diffDays(a: string, b: string): number {
  return Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / DAY);
}

export interface Streak {
  /** Runtun hari aktif berturut-turut yang masih berjalan (berakhir hari ini atau kemarin). */
  current: number;
  /** Runtun terpanjang. */
  best: number;
  /** Jumlah hari aktif tercatat. */
  total: number;
  /** Sudah aktif hari ini? */
  today: boolean;
}

export function streakOf(days: readonly string[], now: Date): Streak {
  const ds = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  for (let i = 0; i < ds.length; i++) {
    run = i > 0 && diffDays(ds[i - 1], ds[i]) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  const todayKey = dayKey(now);
  const last = ds[ds.length - 1];
  const gap = last ? diffDays(last, todayKey) : Infinity;
  return { current: gap <= 1 ? run : 0, best, total: ds.length, today: last === todayKey };
}

/** Kunci tanggal `n` hari terakhir (lama → baru), untuk kalender kecil. */
export function lastDays(now: Date, n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
  return out;
}
