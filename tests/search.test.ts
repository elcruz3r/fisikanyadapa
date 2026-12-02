/** Pencarian global: indeks memuat semua isi dan menemukan hal yang diharapkan. */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadSearch, loadTopic } from '../src/content';
import { GLOSARIUM } from '../src/content/glosarium';
import type { TopicId } from '../src/content/topics';
import { buildIndex, search, type Entry } from '../src/search';
import { SOAL } from '../src/search/soal.gen';

const TOPICS: TopicId[] = ['rotasi', 'keseimbangan', 'elastisitas'];
let index: Entry[] = [];
let nSoal = 0;

beforeAll(async () => {
  const src = await Promise.all(
    TOPICS.map(async (id) => {
      const { content, labs } = await loadTopic(id);
      nSoal += content.examples.length;
      return { id, content, labs };
    }),
  );
  index = buildIndex(src, GLOSARIUM);
});

describe('pencarian global', () => {
  it('indeks dari ringkasan (soal.gen.ts) sama dengan indeks dari isi lengkap', async () => {
    const light = await Promise.all(
      TOPICS.map(async (id) => {
        const { content, labs } = await loadSearch(id);
        return { id, content: { ...content, examples: SOAL[id] }, labs };
      }),
    );
    // Gagal? Soal bank berubah: jalankan `npm run search` lalu commit src/search/soal.gen.ts.
    expect(buildIndex(light, GLOSARIUM)).toEqual(index);
  });

  it('semua soal bank, istilah, dan lab terindeks dengan tautan unik', () => {
    expect(index.filter((e) => e.kind === 'soal').length).toBe(nSoal);
    expect(index.filter((e) => e.kind === 'istilah').length).toBe(GLOSARIUM.length);
    const soalHref = index.filter((e) => e.kind === 'soal').map((e) => e.href);
    expect(new Set(soalHref).size).toBe(soalHref.length);
    for (const e of index) expect(e.href, e.title).toMatch(/^#\/[a-z]/);
  });

  it('menemukan isi yang diharapkan dan menaruh judul cocok di atas', () => {
    const yoyo = search(index, 'yo-yo');
    expect(yoyo.length).toBeGreaterThan(0);
    const torsi = search(index, 'momen gaya');
    expect(torsi[0].e.nt).toContain('momen gaya');
    const young = search(index, 'modulus young');
    expect(young.some((h) => h.e.kind === 'rumus')).toBe(true);
    expect(young.some((h) => h.e.kind === 'istilah')).toBe(true);
    // pencarian tanpa aksen dan tanpa peka huruf besar
    expect(search(index, 'TANGGA').some((h) => h.e.kind === 'lab')).toBe(true);
  });

  it('semua kata harus cocok; kata terlalu pendek diabaikan', () => {
    expect(search(index, 'x')).toEqual([]);
    expect(search(index, 'katrol zzzzqqq')).toEqual([]);
  });
});
