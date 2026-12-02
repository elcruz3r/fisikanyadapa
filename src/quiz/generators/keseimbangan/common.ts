/** Helper bersama generator kuis Keseimbangan Benda Tegar. */
import type { Generator } from '../../../content/types';
import type { Make } from '../rotasi/common';

export { ANGLES, DEG, n, r, type Make } from '../rotasi/common';

export const gen = (sub: string, id: string, name: string, make: Make): Generator => ({
  id: 'kes-' + id,
  topic: 'keseimbangan',
  sub,
  name,
  make,
});
