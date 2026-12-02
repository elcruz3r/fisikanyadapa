/**
 * Status ringkas top bar / bottom bar (revisi UI #3 §3): fungsi posisi gulir tab aktif
 * saja, dengan histeresis supaya tidak berkedip di sekitar ambang.
 * - masuk ringkas saat menggulir ke bawah melewati ENTER px,
 * - kembali besar di bawah LEAVE px atau saat menggulir ke atas,
 * - `dir = 'none'` (hitung ulang setelah ganti tab / pulihkan gulir): murni dari posisi,
 *   di zona antara ambang status sebelumnya dipertahankan.
 * Hanya shell.ts yang memanggil ini; kode lain meminta hitung ulang lewat syncChrome().
 */
export const COMPACT_ENTER = 120;
export const COMPACT_LEAVE = 60;

export type ScrollDir = 'up' | 'down' | 'none';

export function nextCompact(prev: boolean, scrollY: number, dir: ScrollDir): boolean {
  if (scrollY < COMPACT_LEAVE) return false;
  if (dir === 'up') return false;
  return scrollY > COMPACT_ENTER ? true : prev;
}
