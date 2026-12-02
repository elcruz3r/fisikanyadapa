/**
 * Penyimpanan lokal (localStorage) yang aman: semua akses dibungkus try/catch
 * sehingga aplikasi tetap jalan di mode privat atau bila penyimpanan diblokir.
 */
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

/** Soal yang sudah ditandai "sudah dipelajari". */
export const studied = {
  all(): Set<string> {
    return new Set(store.get<string[]>('studied', []));
  },
  has(id: string): boolean {
    return this.all().has(id);
  },
  toggle(id: string): boolean {
    const s = this.all();
    const on = !s.has(id);
    if (on) s.add(id);
    else s.delete(id);
    store.set('studied', [...s]);
    return on;
  },
};

/** Skor kuis terbaik per materi (0–100). */
export const bestScore = {
  get(topic: string): number | null {
    return store.get<Record<string, number>>('best', {})[topic] ?? null;
  },
  submit(topic: string, pct: number): boolean {
    const all = store.get<Record<string, number>>('best', {});
    if (pct > (all[topic] ?? -1)) {
      all[topic] = pct;
      store.set('best', all);
      return true;
    }
    return false;
  },
};
