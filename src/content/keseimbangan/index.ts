import type { TopicContent } from '../types';
import { MIRIP } from './mirip';
import { TURUNAN } from './turunan';
import { INTRO, KONSEP, KONSEP_NOTE, RUMUS, RUMUS_SUB, RUMUS_SYMS, SUBS } from './konsep';
import { SOAL as syarat } from './soal/syarat';
import { SOAL as partikel } from './soal/partikel';
import { SOAL as batang } from './soal/batang';
import { SOAL as engsel } from './soal/engsel';
import { SOAL as tangga } from './soal/tangga';
import { SOAL as guling } from './soal/guling';
import { SOAL as tuas } from './soal/tuas';
import { SOAL as titikberat } from './soal/titikberat';
import { SOAL as jenis } from './soal/jenis';

export const content: TopicContent = {
  topic: 'keseimbangan',
  intro: INTRO,
  konsepNote: KONSEP_NOTE,
  subs: SUBS,
  konsep: KONSEP,
  rumus: RUMUS,
  rumusSub: RUMUS_SUB,
  rumusSyms: RUMUS_SYMS,
  turunan: TURUNAN,
  mirip: MIRIP,
  examples: [...syarat, ...partikel, ...batang, ...engsel, ...tangga, ...guling, ...tuas, ...titikberat, ...jenis],
};
