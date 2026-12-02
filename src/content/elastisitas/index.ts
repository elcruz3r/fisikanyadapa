import type { TopicContent } from '../types';
import { MIRIP } from './mirip';
import { TURUNAN } from './turunan';
import { INTRO, KONSEP, KONSEP_NOTE, RUMUS, RUMUS_SUB, RUMUS_SYMS, SUBS } from './konsep';
import { SOAL as tegangan } from './soal/tegangan';
import { SOAL as kurva } from './soal/kurva';
import { SOAL as hooke } from './soal/hooke';
import { SOAL as susunan } from './soal/susunan';
import { SOAL as khusus } from './soal/khusus';
import { SOAL as energi } from './soal/energi';
import { SOAL as getaran } from './soal/getaran';
import { SOAL as pengayaan } from './soal/pengayaan';
import { SOAL as konteks } from './soal/konteks';

export const content: TopicContent = {
  topic: 'elastisitas',
  intro: INTRO,
  konsepNote: KONSEP_NOTE,
  subs: SUBS,
  konsep: KONSEP,
  rumus: RUMUS,
  rumusSub: RUMUS_SUB,
  rumusSyms: RUMUS_SYMS,
  turunan: TURUNAN,
  mirip: MIRIP,
  examples: [...tegangan, ...kurva, ...hooke, ...susunan, ...khusus, ...energi, ...getaran, ...pengayaan, ...konteks],
};
