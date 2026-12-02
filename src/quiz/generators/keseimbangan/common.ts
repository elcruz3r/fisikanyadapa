/** Helper bersama generator kuis Keseimbangan Benda Tegar. */
import type { Generator, Level } from '../../../content/types';
import type { Make } from '../rotasi/common';

export { ANGLES, DEG, n, r, type Make } from '../rotasi/common';

/** gen(subtopik, id, nama, level 1–4, pembuat soal) */
export const gen = (sub: string, id: string, name: string, lv: Level, make: Make): Generator => ({
  id: 'kes-' + id,
  topic: 'keseimbangan',
  sub,
  name,
  lv,
  make,
});
