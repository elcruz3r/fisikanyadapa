/**
 * Penyimpan progres: memuat (dengan migrasi dan penanganan JSON rusak),
 * menulis dengan debounce, sinkron antartab, dan memberi tahu pelanggan saat
 * data berubah. Storage disuntikkan agar bisa diuji tanpa browser; bila
 * storage tidak tersedia, data hanya disimpan di memori.
 */
import {
  cap,
  dayKey,
  emptyProgress,
  merge,
  migrateLegacy,
  normalize,
  VERSION,
  type ProgressData,
  type QuizRecord,
} from './schema';

export const KEY = 'lf_progress';
export const KEY_CORRUPT = 'lf_progress_corrupt';
export const LEGACY = { studied: 'lf_studied', best: 'lf_best' } as const;

/** Bagian Storage yang dipakai (cocok dengan window.localStorage). */
export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface ProgressOpts {
  /** Jeda debounce penulisan (ms). */
  debounce?: number;
  /** Jam (untuk test). */
  now?: () => number;
  /** Dipanggil sekali saat penulisan pertama kali gagal (mis. kuota penuh). */
  onFail?: () => void;
}

export type ImportMode = 'merge' | 'replace';
export type ImportResult = { ok: true; data: ProgressData } | { ok: false; error: string };

/** Uji apakah storage benar-benar bisa ditulis (mode privat bisa melempar). */
export function probe(s: StorageLike | null): StorageLike | null {
  if (!s) return null;
  try {
    const k = 'lf__probe';
    s.setItem(k, '1');
    s.removeItem(k);
    return s;
  } catch {
    return null;
  }
}

/** Baca file/teks ekspor menjadi data progres yang valid. */
export function parseExport(text: string): ImportResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'File bukan JSON yang valid.' };
  }
  const body =
    typeof raw === 'object' && raw !== null && 'progress' in raw ? (raw as { progress: unknown }).progress : raw;
  if (typeof body === 'object' && body !== null && typeof (body as { v?: unknown }).v === 'number') {
    const v = (body as { v: number }).v;
    if (v > VERSION)
      return { ok: false, error: `Versi data (${v}) lebih baru dari aplikasi ini. Perbarui halaman dulu.` };
  }
  const d = normalize(body);
  return d ? { ok: true, data: d } : { ok: false, error: 'Isi file bukan data progres Lab Fisika.' };
}

export function createProgress(storage: StorageLike | null, opts: ProgressOpts = {}) {
  const now = opts.now ?? Date.now;
  const wait = opts.debounce ?? 300;
  const st = probe(storage);
  let failed = !st;
  let data = load();
  let timer: ReturnType<typeof setTimeout> | null = null;
  const subs = new Set<(d: ProgressData) => void>();

  function load(): ProgressData {
    if (!st) return emptyProgress();
    let raw: string | null;
    try {
      raw = st.getItem(KEY);
    } catch {
      return emptyProgress();
    }
    let cur: ProgressData | null = null;
    if (raw != null) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = undefined;
      }
      cur = parsed === undefined ? null : normalize(parsed);
      if (!cur) {
        // rusak: cadangkan isi lama, lalu mulai dari kunci lama (bila ada) atau kosong
        try {
          st.setItem(KEY_CORRUPT, raw);
        } catch {
          /* abaikan */
        }
      }
    }
    let s: string | null = null;
    let b: string | null = null;
    try {
      s = st.getItem(LEGACY.studied);
      b = st.getItem(LEGACY.best);
    } catch {
      /* abaikan */
    }
    const legacy = s != null || b != null;
    if (cur && !legacy) return cur;
    // kunci lama yang masih ada selalu digabung (mis. tab versi lama masih terbuka)
    const old = migrateLegacy(s, b);
    const d = cur ? merge(cur, old) : old;
    if (legacy || raw != null) {
      // tulis segera agar migrasi tidak bergantung pada debounce
      if (writeNow(d)) {
        try {
          st.removeItem(LEGACY.studied);
          st.removeItem(LEGACY.best);
        } catch {
          /* abaikan */
        }
      }
    }
    return d;
  }

  function writeNow(d: ProgressData): boolean {
    if (!st) return false;
    try {
      st.setItem(KEY, JSON.stringify(d));
      return true;
    } catch {
      if (!failed) opts.onFail?.();
      failed = true;
      return false;
    }
  }

  /** Tulis perubahan yang masih menunggu debounce (tidak menulis bila tidak ada). */
  function flush(): void {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    writeNow(data);
  }

  function emit(): void {
    for (const f of subs) {
      try {
        f(data);
      } catch (e) {
        console.error(e);
      }
    }
  }

  /** Ubah data lewat fungsi; tulis (debounce) dan beri tahu pelanggan. */
  function update(fn: (d: ProgressData) => void, active = false): void {
    fn(data);
    if (active) touchDay();
    cap(data);
    if (st) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(flush, wait);
    }
    emit();
  }

  function touchDay(): void {
    const k = dayKey(new Date(now()));
    if (data.days[data.days.length - 1] !== k && !data.days.includes(k)) {
      data.days.push(k);
      data.days.sort();
    }
  }

  /** Muat ulang dari storage (dipakai saat tab lain mengubah data). */
  function reload(): void {
    if (!st) return;
    try {
      const raw = st.getItem(KEY);
      const d = raw == null ? emptyProgress() : normalize(JSON.parse(raw));
      if (d) {
        data = d;
        emit();
      }
    } catch {
      /* abaikan: data lama tetap dipakai */
    }
  }

  const api = {
    /** Data saat ini (jangan diubah langsung; pakai update()). */
    get data(): Readonly<ProgressData> {
      return data;
    },
    /** false bila storage tidak tersedia atau penulisan pernah gagal. */
    get persistent(): boolean {
      return !failed;
    },
    update,
    flush,
    reload,
    on(_ev: 'change', f: (d: ProgressData) => void): () => void {
      subs.add(f);
      return () => subs.delete(f);
    },

    /* ----- soal bank ----- */
    isStudied: (id: string) => data.studied.includes(id),
    toggleStudied(id: string): boolean {
      const on = !data.studied.includes(id);
      update((d) => {
        d.studied = on ? [...d.studied, id] : d.studied.filter((x) => x !== id);
      }, on);
      return on;
    },
    recordAttempt(id: string, ok: boolean): void {
      update((d) => {
        const a = d.attempts[id] ?? { n: 0, ok: 0, last: false, t: 0 };
        d.attempts[id] = { n: a.n + 1, ok: a.ok + (ok ? 1 : 0), last: ok, t: now() };
      }, true);
    },

    /* ----- generator (latihan acak & kuis) ----- */
    recordGen(genId: string, ok: boolean): void {
      update((d) => {
        const g = d.gen[genId] ?? { n: 0, ok: 0, streak: 0, t: 0 };
        d.gen[genId] = { n: g.n + 1, ok: g.ok + (ok ? 1 : 0), streak: ok ? g.streak + 1 : 0, t: now() };
      }, true);
    },

    /* ----- tanda "untuk diulang" ----- */
    isFlagged: (key: string) => key in data.flags,
    toggleFlag(key: string): boolean {
      const on = !(key in data.flags);
      update((d) => {
        if (on) d.flags[key] = now();
        else delete d.flags[key];
      });
      return on;
    },

    /* ----- kuis ----- */
    bestScore: (key: string): number | null => data.best[key] ?? null,
    /** Simpan hasil kuis; kembalikan true bila skor terbaik baru. */
    addQuiz(rec: Omit<QuizRecord, 't'>): boolean {
      const record = rec.pct > (data.best[rec.key] ?? -1);
      update((d) => {
        d.quizHistory.push({ ...rec, t: now() });
        if (record) d.best[rec.key] = rec.pct;
      }, true);
      return record;
    },

    /* ----- cadangan ----- */
    exportJson(): string {
      return JSON.stringify({ app: 'lab-fisika', exportedAt: new Date(now()).toISOString(), progress: data }, null, 1);
    },
    importData(inc: ProgressData, mode: ImportMode): void {
      update((d) => {
        const next = mode === 'replace' ? { ...structuredClone(inc), ui: d.ui } : merge(d, inc);
        Object.assign(d, next);
      });
      flush();
    },
    clearAll(): void {
      data = emptyProgress();
      if (timer) clearTimeout(timer);
      timer = null;
      if (st) {
        try {
          st.removeItem(KEY);
          st.removeItem(LEGACY.studied);
          st.removeItem(LEGACY.best);
        } catch {
          /* abaikan */
        }
      }
      emit();
    },
  };
  return api;
}

export type Progress = ReturnType<typeof createProgress>;
