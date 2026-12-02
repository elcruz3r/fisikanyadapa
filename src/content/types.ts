/** Skema konten: materi, konsep, rumus, dan contoh soal (lihat docs/outline-bank-soal.md). */
import type { IconName } from '../core/icons';
import type { PlotSpec } from '../core/plot';
import type { SceneSpec } from '../core/scene';
import type { TopicId } from './topics';

/** Kode format soal, sama dengan outline. */
export type Format = 'PG' | 'PGK' | 'BS' | 'JD' | 'IS' | 'UR' | 'SC' | 'GR' | 'DP' | 'KO' | 'PB' | 'RK';

export const FORMAT_NAME: Record<Format, string> = {
  PG: 'Pilihan ganda',
  PGK: 'PG kompleks',
  BS: 'Benar–Salah',
  JD: 'Menjodohkan',
  IS: 'Isian singkat',
  UR: 'Uraian',
  SC: 'Soal cerita',
  GR: 'Analisis grafik',
  DP: 'Data percobaan',
  KO: 'Konseptual',
  PB: 'Penurunan rumus',
  RK: 'Mengurutkan',
};

export type Level = 1 | 2 | 3 | 4;

export interface Check {
  /** Nilai yang dihitung ulang di test (biasanya rumus dari Diketahui). */
  value: number;
  /** Nilai yang tertulis di jawaban akhir. */
  expect: number;
  /** Toleransi relatif (default 0,01). */
  tol?: number;
  /** Keterangan besaran untuk pesan error test. */
  label?: string;
}

export interface Example {
  /** `rotasi-torsi-03`, dipakai di URL. */
  id: string;
  /** id subtopik, mis. `torsi`. */
  sub: string;
  lv: Level;
  form: Format;
  /** Judul bentuk soal. */
  type: string;
  /** Soal (HTML; rumus `$…$` diproses rt()). */
  q: string;
  opts?: string[];
  /** Indeks jawaban PG, beberapa indeks untuk PGK, atau array benar/salah (1/0) untuk B–S. */
  ans?: number | number[];
  /** Pasangan menjodohkan / urutan ranking (indeks). */
  pairs?: [string, string][];
  /** Diketahui: [besaran, nilai] — keduanya boleh berisi `$…$`. */
  known: [string, string][];
  asked: string[];
  steps: string[];
  answer: string;
  /** Jawaban numerik untuk mode "Coba dulu" (nilai + satuan). */
  numeric?: { value: number; unit?: string; tol?: number };
  check?: Check[];
  scene?: SceneSpec;
  /** Sembunyikan lapisan gaya (FBD) sampai pembahasan dibuka (FBD adalah bagian jawaban). */
  hideFbd?: boolean;
  plot?: PlotSpec;
  tips?: string;
  mistakes?: string;
  /** Cek cepat (dimensi, kasus batas). */
  quick?: string;
  /** Gaya sumber soal (outline): SNBT, OSN-K, AKM. Kosong = buku. */
  src?: 'SNBT' | 'OSN-K' | 'AKM';
  tags?: string[];
}

export interface Subtopic {
  id: string;
  name: string;
  icon?: IconName;
}

export interface Konsep {
  icon: IconName;
  title: string;
  html: string;
  /** Subtopik tempat kartu ini tampil (accordion subtopik di tab Materi). */
  sub: string;
  /** Simbol di kotak rumus (kunci kamus src/content/simbol.ts), eksplisit; wajib bila ada kotak rumus. */
  syms?: string[];
}

/** Baris tabel rumus: besaran, simbol, rumus, satuan SI, dimensi. */
export type RumusRow = [string, string, string, string, string];

export interface TopicContent {
  topic: TopicId;
  /** Ringkasan pendek di hero. */
  intro: string;
  /** Subjudul bagian konsep (opsional). */
  konsepNote?: string;
  subs: Subtopic[];
  konsep: Konsep[];
  rumus: RumusRow[];
  /** Subtopik tiap baris rumus, berkunci kolom besaran. */
  rumusSub: Record<string, string>;
  /** Simbol tiap baris tabel rumus, berkunci kolom besaran (revisi #5 §B1). */
  rumusSyms: Record<string, string[]>;
  /** Penurunan rumus kunci (src/content/<materi>/turunan.ts). */
  turunan: Turunan[];
  examples: Example[];
  /** Soal bank → id generator dengan bentuk serupa (tombol "Coba soal mirip"). */
  mirip?: Record<string, string>;
}

/* ---------- penurunan rumus (revisi #5 §B2) ---------- */

/** Satu langkah penurunan: rumus (TeX, tanpa $) + alasan satu kalimat. */
export interface Langkah {
  tex: string;
  ket: string;
}

export interface Turunan {
  /** `rotasi-gelinding-a`, dipakai di URL #/<materi>/turunan/<id>. */
  id: string;
  /** Subtopik (accordion tempat panel tampil). */
  sub: string;
  /** Baris tabel rumus yang dihasilkan (kolom besaran); rumus akhirnya dicek test. */
  besaran: string;
  /** TeX hasil akhir; harus sama (setelah dinormalisasi) dengan rumus di baris tabel. */
  rumus: string;
  judul: string;
  /** Bekal yang dipakai (teks, boleh berisi `$…$`). */
  prasyarat: string[];
  gambar?: SceneSpec;
  langkah: Langkah[];
  /** "Artinya…" dalam bahasa sehari-hari (HTML, `$…$`). */
  intuisi: string;
  /** Versi kalkulus (pengayaan), opsional. */
  kalkulus?: Langkah[];
  /** Cek satuan/dimensi hasil akhir (HTML, `$…$`). */
  cekDimensi: string;
}

/* ---------- lab ---------- */

export interface LabModule {
  /** Pasang lab; kembalikan fungsi pembersih (hentikan simulasi, listener). */
  mount(host: HTMLElement): (() => void) | void;
}

export interface LabDef {
  id: string;
  title: string;
  icon: IconName;
  desc: string;
  /** Subtopik yang bisa dicoba di lab ini (untuk tombol "Buka di lab"). */
  subs?: string[];
  load: () => Promise<LabModule>;
}

/* ---------- kuis ---------- */

/** Pembahasan lengkap gaya buku untuk soal generator (komponen sama dengan bank soal). */
export interface GenSolution {
  known: [string, string][];
  asked: string[];
  steps: string[];
  /** Jawaban akhir; angka di sini dicek test terhadap `value`/`optVals[ans]`. */
  answer: string;
  /** Angka jawaban akhir bila tidak bisa dibaca dari `answer` (mis. ditulis sebagai pecahan). */
  answerValue?: number;
  quick?: string;
  mistakes?: string;
  tips?: string;
  /** Gambar pembahasan (opsional). */
  scene?: SceneSpec;
}

interface QuizBase {
  /** Soal (HTML dengan `$…$`). */
  q: string;
  /** Pembahasan singkat (HTML dengan `$…$`). */
  explain: string;
  /** Pembahasan lengkap; wajib untuk soal berhitung (isian angka dan PG berhitung). */
  solution?: GenSolution;
}

export type QuizItem = QuizBase &
  (
    | { kind: 'num'; value: number; unit?: string; tol?: number }
    | { kind: 'mc'; opts: string[]; ans: number; optVals?: number[] }
    | { kind: 'multi'; opts: string[]; ans: number[] }
    | { kind: 'bs'; stmts: string[]; ans: boolean[] }
    | { kind: 'order'; items: string[]; ans: number[] }
  );

/** Hasil generator: soal + parameter acak untuk diuji ulang dengan rumus independen. */
export type GenItem = QuizItem & { params: Record<string, number> };

export interface Generator {
  id: string;
  /** Materi dan subtopik (untuk rekomendasi). */
  topic: TopicId;
  sub: string;
  name: string;
  /** Level: 1 Dasar, 2 Menengah, 3 Lanjut, 4 HOTS (filter latihan acak). */
  lv: Level;
  make(r: import('../quiz/rng').Rng): GenItem;
}
