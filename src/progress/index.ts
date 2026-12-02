/**
 * Progres siswa untuk aplikasi (satu instans, memakai localStorage).
 * Semua baca/tulis data siswa lewat modul ini; jangan akses localStorage
 * langsung. Data hanya tersimpan di browser ini (tanpa server, tanpa login).
 */
import { toast } from '../core/dom';
import { createProgress, KEY, type StorageLike } from './core';

export { parseExport, type ImportMode, type ImportResult, type Progress } from './core';
export { dayKey, type ProgressData, type QuizRecord, type GenStat, type AttemptStat } from './schema';

const ls = ((): StorageLike | null => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
})();

export const progress = createProgress(ls, {
  onFail: () => toast('Progres tidak bisa disimpan di browser ini.'),
});

if (typeof window !== 'undefined') {
  // tab lain mengubah progres → muat ulang
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) progress.reload();
  });
  // jangan kehilangan tulisan yang masih menunggu debounce
  window.addEventListener('pagehide', () => progress.flush());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') progress.flush();
  });
}
