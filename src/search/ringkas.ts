/**
 * Ringkasan soal bank untuk indeks pencarian: hanya kolom yang dicari/ditampilkan,
 * tanpa pembahasan, gambar, dan opsi. Disimpan di soal.gen.ts (npm run search) agar
 * #/cari tidak perlu mengunduh isi lengkap ketiga materi.
 */
import type { Example } from '../content/types';

export type SoalRingkas = Pick<Example, 'id' | 'type' | 'q' | 'sub' | 'lv' | 'form' | 'tags' | 'src'>;

export function ringkas(e: Example): SoalRingkas {
  const r: SoalRingkas = { id: e.id, type: e.type, q: e.q, sub: e.sub, lv: e.lv, form: e.form };
  if (e.tags?.length) r.tags = e.tags;
  if (e.src) r.src = e.src;
  return r;
}
