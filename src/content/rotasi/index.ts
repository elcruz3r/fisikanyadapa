import type { TopicContent } from '../types';
import { MIRIP } from './mirip';
import { TURUNAN } from './turunan';
import { INTRO, KONSEP, RUMUS, RUMUS_SUB, RUMUS_SYMS, SUBS } from './konsep';
import { SOAL as energi } from './soal/energi';
import { SOAL as gelinding } from './soal/gelinding';
import { SOAL as grafik } from './soal/grafik';
import { SOAL as inersia } from './soal/inersia';
import { SOAL as kinematika } from './soal/kinematika';
import { SOAL as momentum } from './soal/momentum';
import { SOAL as newton } from './soal/newton';
import { SOAL as torsi } from './soal/torsi';

export const content: TopicContent = {
  topic: 'rotasi',
  intro: INTRO,
  subs: SUBS,
  konsep: KONSEP,
  rumus: RUMUS,
  rumusSub: RUMUS_SUB,
  rumusSyms: RUMUS_SYMS,
  turunan: TURUNAN,
  mirip: MIRIP,
  examples: [...torsi, ...inersia, ...kinematika, ...newton, ...gelinding, ...energi, ...momentum, ...grafik],
};
