/** Revisi #5 §B1: kamus simbol & `syms` eksplisit di setiap rumus/konsep. */
import { describe, expect, it } from 'vitest';
import { content as rotasi } from '../src/content/rotasi';
import { content as keseimbangan } from '../src/content/keseimbangan';
import { content as elastisitas } from '../src/content/elastisitas';
import { OVERRIDE, SIMBOL, simbol } from '../src/content/simbol';
import type { TopicContent } from '../src/content/types';
import { rt, tex } from '../src/core/tex';

const r = String.raw;

const TOPICS: TopicContent[] = [rotasi, keseimbangan, elastisitas];
const ok = (html: string) => !html.includes('tex-err');

describe('kamus simbol', () => {
  it('setiap simbol punya tex & nama; tex, nama, satuan, catatan lolos KaTeX', () => {
    for (const [key, s] of Object.entries(SIMBOL)) {
      expect(s.nama.trim(), key).not.toBe('');
      expect(ok(tex(s.tex)), `${key}: tex`).toBe(true);
      expect(ok(rt(s.nama)), `${key}: nama`).toBe(true);
      if (s.satuan) expect(ok(tex(s.satuan)), `${key}: satuan ${s.satuan}`).toBe(true);
      if (s.catatan) expect(ok(rt(s.catatan)), `${key}: catatan`).toBe(true);
    }
  });
  it('override hanya untuk kunci yang ada; satuan override lolos KaTeX', () => {
    for (const [t, m] of Object.entries(OVERRIDE)) {
      for (const [key, o] of Object.entries(m!)) {
        expect(SIMBOL[key], `${t}.${key}`).toBeDefined();
        if (o.satuan) expect(ok(tex(o.satuan)), `${t}.${key}`).toBe(true);
      }
    }
  });
  it('arti sesuai konteks: E & k', () => {
    expect(simbol('E', 'elastisitas')!.nama).toMatch(/modulus Young/);
    expect(simbol('E', 'rotasi')!.nama).toBe('energi');
    expect(simbol('k', 'rotasi')!.nama).toMatch(/momen inersia/);
    expect(simbol('k', 'rotasi')!.satuan).toBeUndefined();
    expect(simbol('k', 'elastisitas')!.nama).toMatch(/pegas/);
  });
});

describe.each(TOPICS.map((c) => [c.topic, c] as const))('%s: syms', (topic, c) => {
  it('setiap konsep yang punya kotak rumus punya syms tidak kosong, semuanya ada di kamus', () => {
    for (const k of c.konsep) {
      const box = k.html.includes('class="formula"');
      if (box) expect(k.syms?.length, k.title).toBeGreaterThan(0);
      for (const s of k.syms ?? []) expect(simbol(s, topic), `${k.title}: ${s}`).toBeDefined();
    }
  });
  it('setiap baris tabel rumus punya syms tidak kosong, semuanya ada di kamus', () => {
    for (const r of c.rumus) {
      const syms = c.rumusSyms[r[0]];
      expect(syms?.length, r[0]).toBeGreaterThan(0);
      for (const s of syms) expect(simbol(s, topic), `${r[0]}: ${s}`).toBeDefined();
    }
    // tidak ada kunci yatim
    for (const b of Object.keys(c.rumusSyms))
      expect(
        c.rumus.some((r) => r[0] === b),
        b,
      ).toBe(true);
  });
});

describe('legenda pembahasan', () => {
  it('mengambil simbol yang dipakai di Jawab tetapi belum ada di Diketahui', async () => {
    const { legendKeys } = await import('../src/views/simbol');
    const p = {
      known: [[r`$m$`, r`$2\kg$`]] as [string, string][],
      steps: [r`$a = \dfrac{g\sin\theta}{1+k} = \alpha R$, lalu $m a$`],
    };
    const keys = legendKeys(p, ['a', 'g', 'm', 'k', 'alpha', 'a_s', 'theta_miring', 'omega'], 'rotasi');
    expect(keys).toEqual(['a', 'g', 'k', 'alpha', 'theta_miring']);
  });
});
