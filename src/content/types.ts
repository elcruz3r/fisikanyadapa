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
  plot?: PlotSpec;
  tips?: string;
  mistakes?: string;
  /** Cek cepat (dimensi, kasus batas). */
  quick?: string;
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
}

/** Baris tabel rumus: besaran, simbol, rumus, satuan SI, dimensi. */
export type RumusRow = [string, string, string, string, string];

export interface TopicContent {
  topic: TopicId;
  subs: Subtopic[];
  konsep: Konsep[];
  rumus: RumusRow[];
  examples: Example[];
}
