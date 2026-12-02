/** Helper bersama generator kuis Elastisitas. */
import type { Generator } from '../../../content/types';
import type { Make } from '../rotasi/common';

export { DEG, n, r, type Make } from '../rotasi/common';
export { BAHAN, bahan } from '../../../content/elastisitas/bahan';

export const gen = (sub: string, id: string, name: string, make: Make): Generator => ({
  id: 'ela-' + id,
  topic: 'elastisitas',
  sub,
  name,
  make,
});
