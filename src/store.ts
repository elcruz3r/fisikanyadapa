/**
 * Penyimpanan preferensi tampilan (mis. tema) di localStorage, dibungkus
 * try/catch. Data belajar siswa TIDAK disimpan di sini, melainkan di
 * src/progress/. `studied` dan `bestScore` dipertahankan sebagai API lama
 * yang kini meneruskan ke modul progres.
 */
import { progress } from './progress';

const PREFIX = 'lf_';

export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const v = localStorage.getItem(PREFIX + key);
      return v == null ? fallback : (JSON.parse(v) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* penyimpanan tidak tersedia */
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* abaikan */
    }
  },
};

/** Soal yang sudah ditandai "sudah dipelajari" (API lama → progres). */
export const studied = {
  all: (): Set<string> => new Set(progress.data.studied),
  has: (id: string): boolean => progress.isStudied(id),
  toggle: (id: string): boolean => progress.toggleStudied(id),
};

/** Skor kuis terbaik per materi, 0–100 (API lama → progres). */
export const bestScore = {
  get: (topic: string): number | null => progress.bestScore(topic),
  /** Hanya memperbarui skor terbaik; kuis memakai progress.addQuiz agar riwayat ikut tersimpan. */
  submit(topic: string, pct: number): boolean {
    const record = pct > (progress.bestScore(topic) ?? -1);
    if (record) progress.update((d) => void (d.best[topic] = pct));
    return record;
  },
};
