import { describe, expect, it } from 'vitest';
import katex from 'katex';

// Uji asap Fase 0: memastikan KaTeX ter-bundle dan konvensi desimal koma
// Indonesia (`2{,}5`) dirender tanpa spasi tambahan.
describe('fondasi', () => {
  it('KaTeX merender rumus tanpa error', () => {
    const html = katex.renderToString('\\tau = rF\\sin\\theta', { throwOnError: true });
    expect(html).toContain('katex');
  });

  it('desimal koma 2{,}5 dirender sebagai satu angka', () => {
    const html = katex.renderToString('2{,}5', { throwOnError: true });
    // `{,}` membungkus koma dalam grup ordinary sehingga tidak diberi spasi tipis (mspace).
    expect(html).not.toContain('mspace');
    expect(html).toContain('<mn>2,5</mn>');
    // Pembanding: `2,5` tanpa kurung kurawal memang diberi spasi.
    expect(katex.renderToString('2,5')).toContain('mspace');
  });
});
