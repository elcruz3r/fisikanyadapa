/** Semua generator kuis Keseimbangan Benda Tegar. */
import type { Generator } from '../../../content/types';
import { GENS as syarat } from './syarat';
import { GENS as partikel } from './partikel';
import { GENS as batang } from './batang';
import { GENS as engsel } from './engsel';
import { GENS as tangga } from './tangga';
import { GENS as guling } from './guling';
import { GENS as tuas } from './tuas';
import { GENS as titikberat } from './titikberat';
import { GENS as jenis } from './jenis';

export const GENS: Generator[] = [
  ...syarat,
  ...partikel,
  ...batang,
  ...engsel,
  ...tangga,
  ...guling,
  ...tuas,
  ...titikberat,
  ...jenis,
];
