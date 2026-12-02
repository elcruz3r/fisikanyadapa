/** Glosarium: id stabil dan unik, tautan valid, TeX bisa dirender, urutan alfabetis. */
import { describe, expect, it } from 'vitest';
import { loadTopic } from '../src/content';
import { GLOSARIUM } from '../src/content/glosarium';
import type { TopicId } from '../src/content/topics';
import { tex } from '../src/core/tex';

const TOPICS: TopicId[] = ['rotasi', 'keseimbangan', 'elastisitas'];
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Titik desimal gaya Inggris (2.5); pemisah ribuan 12.500 tetap boleh. */
const EN_DECIMAL = /(?<![\d.])\d+\.(?!\d{3}(?![\d]))\d/;
/** Potongan `$…$` di teks kaya (pola yang sama dengan `rt()`). */
const texParts = (s: string): string[] =>
  [...s.matchAll(/(^|[^\\])\$((?:\\\$|[^$])+?)\$/g)].map((m) => m[2].replace(/\\\$/g, '\\$'));

/** Semua potongan TeX satu istilah, diberi label untuk pesan galat. */
const allTex = (): [string, string][] =>
  GLOSARIUM.flatMap((g) => {
    const xs: [string, string][] = texParts(g.def).map((p) => [`${g.id} def`, p]);
    if (g.rumus) xs.push([`${g.id} rumus`, g.rumus]);
    if (g.sym) xs.push([`${g.id} sym`, g.sym]);
    if (g.satuan) xs.push([`${g.id} satuan`, g.satuan]);
    return xs;
  });

describe('glosarium', () => {
  it('minimal 80 istilah dan tiap materi minimal 20 istilah', () => {
    expect(GLOSARIUM.length).toBeGreaterThanOrEqual(80);
    for (const t of TOPICS) expect(GLOSARIUM.filter((g) => g.topic === t).length, t).toBeGreaterThanOrEqual(20);
  });

  it('id unik dan kebab-case; field wajib terisi', () => {
    const ids = GLOSARIUM.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const g of GLOSARIUM) {
      expect(g.id, g.id).toMatch(KEBAB);
      expect(g.id_term.trim(), g.id).not.toBe('');
      expect(g.en.trim(), g.id).not.toBe('');
      expect(g.def.trim(), g.id).not.toBe('');
    }
  });

  it('rujukan "lihat" mengarah ke istilah yang ada (bukan diri sendiri)', () => {
    const ids = new Set(GLOSARIUM.map((g) => g.id));
    for (const g of GLOSARIUM)
      for (const l of g.lihat ?? []) {
        expect(ids, `${g.id} → ${l}`).toContain(l);
        expect(l, `${g.id} merujuk dirinya sendiri`).not.toBe(g.id);
      }
  });

  it.each(TOPICS)('subs istilah %s merujuk subtopik yang ada', async (t) => {
    const { content } = await loadTopic(t);
    const subs = new Set(content.subs.map((s) => s.id));
    for (const g of GLOSARIUM.filter((x) => x.topic === t))
      for (const s of g.subs ?? []) expect(subs, `${g.id} → ${s}`).toContain(s);
  });

  it('istilah umum tidak memakai subs', () => {
    for (const g of GLOSARIUM.filter((x) => x.topic === 'umum')) expect(g.subs, g.id).toBeUndefined();
  });

  it('semua TeX dirender tanpa galat KaTeX', () => {
    for (const [where, src] of allTex()) expect(tex(src), `${where}: ${src}`).not.toContain('tex-err');
  });

  it('angka di TeX memakai desimal koma, bukan titik', () => {
    for (const [where, src] of allTex()) expect(src, `${where}: ${src}`).not.toMatch(EN_DECIMAL);
  });

  it('rumus, sym, dan satuan ditulis tanpa pembatas $', () => {
    for (const g of GLOSARIUM) for (const s of [g.rumus, g.sym, g.satuan]) if (s) expect(s, g.id).not.toContain('$');
  });

  it('terurut menurut id_term (kolasi Indonesia, tanpa beda huruf besar)', () => {
    for (let i = 1; i < GLOSARIUM.length; i++) {
      const a = GLOSARIUM[i - 1].id_term;
      const b = GLOSARIUM[i].id_term;
      expect(a.localeCompare(b, 'id', { sensitivity: 'base' }), `"${a}" harus sebelum "${b}"`).toBeLessThan(0);
    }
  });
});
