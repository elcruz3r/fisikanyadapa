import { describe, expect, it } from 'vitest';
import { MACROS, rt, tex, texBlock } from '../src/core/tex';

/** Ambil isi MathML (tanpa anotasi) agar mudah diperiksa. */
const mml = (html: string) =>
  (html.match(/<math[\s\S]*?<\/math>/)?.[0] ?? '')
    .replace(/<annotation[\s\S]*?<\/annotation>/, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

describe('tex()', () => {
  it('semua macro dapat dirender tanpa error', () => {
    const samples: Record<string, string> = {
      '\\vb': '\\vb{F}',
      '\\va': '\\va{r}',
      '\\abs': '\\abs{x}',
      '\\dv': '\\dv{x}{t}',
      '\\un': '5\\un{m/s}',
      '\\Nm': '5\\Nm',
      '\\kgm': '2\\kgm2',
      '\\dec': '\\dec{2}{5}',
      '\\sci': '\\sci{2{,}5}{5}',
    };
    for (const name of Object.keys(MACROS)) {
      if (name.includes('@')) continue;
      const src = samples[name] ?? '1' + name;
      const html = tex(src);
      expect(html, name).not.toContain('tex-err');
    }
  });

  it('\\Nm = N m, \\Nm2 = N/m², \\kgm2 = kg m²', () => {
    expect(mml(tex('5\\Nm'))).toBe('5 N m');
    expect(mml(tex('5\\Nm2'))).toBe('5 N / m 2');
    expect(mml(tex('3\\kgm2'))).toBe('3 k g m 2');
    // angka 2 dimakan sebagai pangkat, tidak ikut tertulis lagi
    expect(mml(tex('3\\kgm2')).match(/2/g)?.length).toBe(1);
    expect(mml(tex('\\tau = 4\\Nm + 2'))).toContain('N m + 2');
  });

  it('desimal koma via \\dec sama dengan 2{,}5', () => {
    expect(mml(tex('\\dec{2}{5}'))).toBe(mml(tex('2{,}5')));
  });

  it('TeX rusak tidak melempar error, tampil sebagai teks merah', () => {
    const html = tex('\\frac{1}{');
    expect(html).toContain('tex-err');
    expect(html).toContain('\\frac{1}{');
  });

  it('cache mengembalikan hasil yang sama', () => {
    expect(tex('x^2')).toBe(tex('x^2'));
    expect(texBlock('x^2')).not.toBe(tex('x^2'));
  });
});

describe('rt() teks kaya', () => {
  it('mengganti $…$ dan $$…$$', () => {
    const h = rt('Gaya $F$ dan $$E = mc^2$$');
    expect(h).toContain('Gaya ');
    expect((h.match(/class="katex"/g) ?? []).length).toBe(2);
    expect(h).toContain('katex-display');
  });
  it('\\$ menjadi tanda dolar biasa', () => {
    expect(rt('harga \\$5')).toBe('harga $5');
  });
});
