/** Helper bersama generator kuis Dinamika Rotasi. */
import type { Generator, GenItem, Level } from '../../../content/types';
import { fmtTex } from '../../../core/units';
import type { Rng } from '../../rng';

export const r = String.raw;
/** Angka → TeX dengan 4 angka penting (default). */
export const n = (x: number, sig = 4): string => fmtTex(x, { sig, trim: true });
export const DEG = Math.PI / 180;

/** Sudut "buku" dengan nilai sinus/kosinus yang dipakai di soal. */
export const ANGLES = [
  { deg: 30, sin: 0.5, cos: Math.sqrt(3) / 2, note: '' },
  { deg: 37, sin: 0.6, cos: 0.8, note: r` ($\sin 37^\circ = 0{,}6$)` },
  { deg: 45, sin: Math.SQRT1_2, cos: Math.SQRT1_2, note: '' },
  { deg: 53, sin: 0.8, cos: 0.6, note: r` ($\sin 53^\circ = 0{,}8$)` },
  { deg: 60, sin: Math.sqrt(3) / 2, cos: 0.5, note: '' },
] as const;

/** Faktor k pada I = kMR². */
export const BODIES = [
  { name: 'cincin tipis', k: 1, tex: '1' },
  { name: 'silinder pejal', k: 0.5, tex: r`\tfrac12` },
  { name: 'bola pejal', k: 0.4, tex: r`\tfrac25` },
  { name: 'bola berongga', k: 2 / 3, tex: r`\tfrac23` },
] as const;

export type Make = (r: Rng) => GenItem;
/** gen(subtopik, id, nama, level 1–4, pembuat soal) */
export const gen = (sub: string, id: string, name: string, lv: Level, make: Make): Generator => ({
  id: 'rot-' + id,
  topic: 'rotasi',
  sub,
  name,
  lv,
  make,
});
