/**
 * Skema data progres siswa (versi 2) beserta fungsi murni: data kosong,
 * migrasi dari kunci lama, validasi/normalisasi, pemotongan ukuran, dan
 * penggabungan (merge) dua data. Tidak menyentuh localStorage.
 *
 * Id soal bank dan id generator adalah kunci di sini: jangan diganti tanpa
 * menambahkan pemetaan id lama → baru di migrasi.
 *
 * Riwayat versi:
 *   1  bentuk awal (Fase 5B)
 *   2  ui.open: subtopik yang terbuka di accordion tab Materi, per materi (revisi UI #1)
 *   3  ui.sym: panel "Arti simbol" di bawah kotak rumus terbuka/tertutup (revisi #5)
 * Migrasi berjalan di normalize(): data versi lama dilengkapi nilai bawaan medan baru.
 */

export const VERSION = 3;

/** Batas ukuran (target total < 200 KB). */
export const LIMITS = { quizHistory: 30, days: 400, flags: 500, ids: 3000 } as const;

export interface AttemptStat {
  /** Jumlah percobaan. */
  n: number;
  /** Jumlah benar. */
  ok: number;
  /** Hasil percobaan terakhir. */
  last: boolean;
  /** Waktu terakhir (ms epoch). */
  t: number;
}

export interface GenStat {
  n: number;
  ok: number;
  /** Runtun benar berturut-turut saat ini. */
  streak: number;
  t: number;
}

export interface QuizRecord {
  t: number;
  /** Id materi atau 'campuran'. */
  key: string;
  pct: number;
  /** Jumlah soal. */
  n: number;
  /** Rincian per subtopik: "topik/sub" → [benar, jumlah]. */
  subs: Record<string, [number, number]>;
}

export interface UiState {
  /** Tab terakhir per materi. */
  tab: Record<string, 'materi' | 'latihan'>;
  /** Lab terakhir per materi. */
  lab: Record<string, string>;
  /** Filter terakhir bank soal per materi. */
  bank: Record<string, Record<string, unknown>>;
  /** Filter terakhir latihan acak per materi. */
  acak: Record<string, Record<string, unknown>>;
  /** Item accordion subtopik yang terbuka per materi (v2). */
  open: Record<string, string[]>;
  /** Panel "Arti simbol" di bawah kotak rumus dibuka (v3; bawaan tertutup). */
  sym: boolean;
  /** Tempat terakhir dibuka (hash), untuk tombol "Lanjutkan". */
  last?: string;
}

export interface ProgressData {
  v: typeof VERSION;
  studied: string[];
  attempts: Record<string, AttemptStat>;
  gen: Record<string, GenStat>;
  /** Soal ditandai "untuk diulang": id bank atau `genId/seed` → waktu ditandai. */
  flags: Record<string, number>;
  quizHistory: QuizRecord[];
  best: Record<string, number>;
  ui: UiState;
  /** Hari aktif (YYYY-MM-DD, zona lokal), terurut naik. */
  days: string[];
}

export const emptyProgress = (): ProgressData => ({
  v: VERSION,
  studied: [],
  attempts: {},
  gen: {},
  flags: {},
  quizHistory: [],
  best: {},
  ui: { tab: {}, lab: {}, bank: {}, acak: {}, open: {}, sym: false },
  days: [],
});

/** Tanggal lokal YYYY-MM-DD. */
export const dayKey = (d = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* ---------- validasi ---------- */

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown, d = 0): number => (typeof x === 'number' && Number.isFinite(x) ? x : d);
const nonneg = (x: unknown): number => Math.max(0, Math.floor(num(x)));
const strArr = (x: unknown): string[] => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);
const DAY = /^\d{4}-\d{2}-\d{2}$/;

function recordOf<T>(x: unknown, f: (v: unknown) => T | null): Record<string, T> {
  const out: Record<string, T> = {};
  if (!isObj(x)) return out;
  for (const [k, v] of Object.entries(x)) {
    const r = f(v);
    if (r !== null) out[k] = r;
  }
  return out;
}

const attemptOf = (v: unknown): AttemptStat | null => {
  if (!isObj(v)) return null;
  const n = nonneg(v.n);
  return { n, ok: Math.min(n, nonneg(v.ok)), last: v.last === true, t: num(v.t) };
};

const genOf = (v: unknown): GenStat | null => {
  if (!isObj(v)) return null;
  const n = nonneg(v.n);
  return { n, ok: Math.min(n, nonneg(v.ok)), streak: nonneg(v.streak), t: num(v.t) };
};

const quizOf = (v: unknown): QuizRecord | null => {
  if (!isObj(v) || typeof v.key !== 'string') return null;
  const subs = recordOf<[number, number]>(v.subs, (s) =>
    Array.isArray(s) && s.length === 2 ? [nonneg(s[0]), nonneg(s[1])] : null,
  );
  return { t: num(v.t), key: v.key, pct: Math.min(100, nonneg(v.pct)), n: nonneg(v.n), subs };
};

/**
 * Ubah data mentah (hasil JSON.parse) menjadi ProgressData yang valid.
 * Mengembalikan null bila bentuknya bukan data progres sama sekali.
 * Medan yang rusak diganti nilai kosong; medan tak dikenal dibuang.
 */
export function normalize(raw: unknown): ProgressData | null {
  if (!isObj(raw) || typeof raw.v !== 'number') return null;
  if (raw.v > VERSION || raw.v < 1) return null;
  const ui = isObj(raw.ui) ? raw.ui : {};
  const d: ProgressData = {
    v: VERSION,
    studied: [...new Set(strArr(raw.studied))],
    attempts: recordOf(raw.attempts, attemptOf),
    gen: recordOf(raw.gen, genOf),
    flags: recordOf(raw.flags, (t) => (typeof t === 'number' && Number.isFinite(t) ? t : null)),
    quizHistory: Array.isArray(raw.quizHistory)
      ? raw.quizHistory.map(quizOf).filter((q): q is QuizRecord => q !== null)
      : [],
    best: recordOf(raw.best, (p) =>
      typeof p === 'number' && Number.isFinite(p) ? Math.min(100, Math.max(0, p)) : null,
    ),
    ui: {
      tab: recordOf(ui.tab, (t) => (t === 'materi' || t === 'latihan' ? t : null)),
      lab: recordOf(ui.lab, (l) => (typeof l === 'string' ? l : null)),
      bank: recordOf(ui.bank, (f) => (isObj(f) ? f : null)),
      acak: recordOf(ui.acak, (f) => (isObj(f) ? f : null)),
      // v1 → v2: medan belum ada → {}
      open: recordOf(ui.open, (o) => (Array.isArray(o) ? [...new Set(strArr(o))].slice(0, 40) : null)),
      // v2 → v3: medan belum ada → tertutup
      sym: ui.sym === true,
      ...(typeof ui.last === 'string' ? { last: ui.last } : {}),
    },
    days: [...new Set(strArr(raw.days).filter((s) => DAY.test(s)))].sort(),
  };
  return cap(d);
}

/** Potong data agar ukurannya terbatas (mengubah dan mengembalikan `d`). */
export function cap(d: ProgressData): ProgressData {
  d.quizHistory.sort((a, b) => a.t - b.t);
  if (d.quizHistory.length > LIMITS.quizHistory) d.quizHistory = d.quizHistory.slice(-LIMITS.quizHistory);
  if (d.days.length > LIMITS.days) d.days = d.days.slice(-LIMITS.days);
  const trimRec = <T>(r: Record<string, T>, max: number, time: (v: T) => number): Record<string, T> => {
    const e = Object.entries(r);
    if (e.length <= max) return r;
    return Object.fromEntries(e.sort((a, b) => time(b[1]) - time(a[1])).slice(0, max));
  };
  d.flags = trimRec(d.flags, LIMITS.flags, (t) => t);
  d.attempts = trimRec(d.attempts, LIMITS.ids, (a) => a.t);
  d.gen = trimRec(d.gen, LIMITS.ids, (g) => g.t);
  if (d.studied.length > LIMITS.ids) d.studied = d.studied.slice(-LIMITS.ids);
  return d;
}

/** Bangun data dari kunci lama `lf_studied` (array id) dan `lf_best` (objek skor). */
export function migrateLegacy(studiedRaw: string | null, bestRaw: string | null): ProgressData {
  const d = emptyProgress();
  const parse = (s: string | null): unknown => {
    if (s == null) return undefined;
    try {
      return JSON.parse(s);
    } catch {
      return undefined;
    }
  };
  d.studied = [...new Set(strArr(parse(studiedRaw)))];
  d.best = recordOf(parse(bestRaw), (p) =>
    typeof p === 'number' && Number.isFinite(p) ? Math.min(100, Math.max(0, p)) : null,
  );
  return d;
}

/**
 * Gabungkan `inc` (misalnya hasil impor) ke `base`, mengambil nilai terbaik
 * atau terbaru per entri. Tidak mengubah argumen. Status UI tetap milik `base`.
 */
export function merge(base: ProgressData, inc: ProgressData): ProgressData {
  const out = structuredClone(base);
  out.studied = [...new Set([...base.studied, ...inc.studied])];
  for (const [k, b] of Object.entries(inc.attempts)) {
    const a = out.attempts[k];
    if (!a) out.attempts[k] = { ...b };
    else {
      const newer = b.t > a.t ? b : a;
      out.attempts[k] = { n: Math.max(a.n, b.n), ok: Math.max(a.ok, b.ok), last: newer.last, t: newer.t };
    }
  }
  for (const [k, b] of Object.entries(inc.gen)) {
    const a = out.gen[k];
    if (!a) out.gen[k] = { ...b };
    else {
      const newer = b.t > a.t ? b : a;
      out.gen[k] = { n: Math.max(a.n, b.n), ok: Math.max(a.ok, b.ok), streak: newer.streak, t: newer.t };
    }
  }
  for (const [k, t] of Object.entries(inc.flags)) out.flags[k] = Math.max(out.flags[k] ?? 0, t);
  const seen = new Set(out.quizHistory.map((q) => q.t + '|' + q.key));
  for (const q of inc.quizHistory) if (!seen.has(q.t + '|' + q.key)) out.quizHistory.push(structuredClone(q));
  for (const [k, p] of Object.entries(inc.best)) out.best[k] = Math.max(out.best[k] ?? -1, p);
  out.days = [...new Set([...base.days, ...inc.days])].sort();
  return cap(out);
}
