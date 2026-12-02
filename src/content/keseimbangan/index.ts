import type { TopicContent } from '../types';
import { MIRIP } from './mirip';
import { INTRO, KONSEP, KONSEP_NOTE, RUMUS, SUBS } from './konsep';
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
  mirip: MIRIP,
  examples: [...syarat, ...partikel, ...batang, ...engsel, ...tangga, ...guling, ...tuas, ...titikberat, ...jenis],
};
