/** Helper bersama generator kuis Elastisitas. */
import type { Generator, Level } from '../../../content/types';
import type { Make } from '../rotasi/common';

export { DEG, n, r, type Make } from '../rotasi/common';
export { BAHAN, bahan } from '../../../content/elastisitas/bahan';

/** gen(subtopik, id, nama, level 1–4, pembuat soal) */
export const gen = (sub: string, id: string, name: string, lv: Level, make: Make): Generator => ({
  id: 'ela-' + id,
  topic: 'elastisitas',
  sub,
  name,
  lv,
  make,
});
