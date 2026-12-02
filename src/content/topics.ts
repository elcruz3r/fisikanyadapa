import type { IconName } from '../core/icons';
import type { ShapeName } from '../core/shapes';

export type TopicId = 'rotasi' | 'keseimbangan' | 'elastisitas';
export type TopicKey = 'rot' | 'kes' | 'ela';

export interface TopicMeta {
  id: TopicId;
  key: TopicKey;
  no: string;
  name: string;
  /** Label pendek untuk navigasi. */
  short: string;
  alias: string;
  icon: IconName;
  shape: ShapeName;
  desc: string;
  /** Konten sudah dibangun (sebelum itu tampil halaman "segera hadir"). */
  ready?: boolean;
  /** Jumlah soal bank dan lab (untuk Beranda tanpa memuat konten; dicek di tests/links.test.ts). */
  soal: number;
  lab: number;
}

export const TOPICS: TopicMeta[] = [
  {
    id: 'rotasi',
    soal: 117,
    lab: 5,
    key: 'rot',
    no: '01',
    name: 'Dinamika Rotasi',
    short: 'Rotasi',
    alias: 'Torsi, momen inersia, menggelinding',
    icon: 'autorenew',
    shape: 'gear',
    ready: true,
    desc: 'Mengapa benda berputar, seberapa sulit diputar, dan bagaimana roda menggelinding. Dari kunci pas sampai penari es.',
  },
  {
    id: 'keseimbangan',
    soal: 98,
    lab: 5,
    key: 'kes',
    no: '02',
    name: 'Keseimbangan Benda Tegar',
    short: 'Seimbang',
    ready: true,
    alias: 'ΣF = 0, Στ = 0, titik berat',
    icon: 'balance',
    shape: 'clover4',
    desc: 'Syarat benda diam tidak bergeser dan tidak berputar: jungkat-jungkit, tangga bersandar, jembatan, dan titik berat.',
  },
  {
    id: 'elastisitas',
    soal: 91,
    lab: 5,
    key: 'ela',
    no: '03',
    name: 'Elastisitas',
    short: 'Elastisitas',
    ready: true,
    alias: 'Tegangan, regangan, hukum Hooke',
    icon: 'expand',
    shape: 'flower8',
    desc: 'Bagaimana kawat dan pegas memanjang saat ditarik, kapan kembali ke bentuk semula, dan kapan putus.',
  },
];

export const topicById = (id: string): TopicMeta | undefined => TOPICS.find((t) => t.id === id);

export const LEVELS: Record<1 | 2 | 3 | 4, string> = { 1: 'Dasar', 2: 'Menengah', 3: 'Lanjut', 4: 'HOTS' };
