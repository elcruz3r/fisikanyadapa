/** Semua generator kuis Elastisitas. */
import type { Generator } from '../../../content/types';
import { GENS as tegangan } from './tegangan';
import { GENS as kurva } from './kurva';
import { GENS as hooke } from './hooke';
import { GENS as susunan } from './susunan';
import { GENS as khusus } from './khusus';
import { GENS as energi } from './energi';
import { GENS as getaran } from './getaran';
import { GENS as pengayaan } from './pengayaan';
import { GENS as konteks } from './konteks';

export const GENS: Generator[] = [
  ...tegangan,
  ...kurva,
  ...hooke,
  ...susunan,
  ...khusus,
  ...energi,
  ...getaran,
  ...pengayaan,
  ...konteks,
];
