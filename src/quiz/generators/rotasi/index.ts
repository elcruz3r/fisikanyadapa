/** Semua generator kuis Dinamika Rotasi. */
import type { Generator } from '../../../content/types';
import { GENS as torsi } from './torsi';
import { GENS as inersia } from './inersia';
import { GENS as kinematika } from './kinematika';
import { GENS as newton } from './newton';
import { GENS as gelinding } from './gelinding';
import { GENS as energi } from './energi';
import { GENS as momentum } from './momentum';
import { GENS as grafik } from './grafik';

export const GENS: Generator[] = [
  ...torsi,
  ...inersia,
  ...kinematika,
  ...newton,
  ...gelinding,
  ...energi,
  ...momentum,
  ...grafik,
];
