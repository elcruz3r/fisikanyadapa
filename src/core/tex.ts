/**
 * Typesetting rumus dengan KaTeX (sinkron, di-cache).
 *
 * Macro global (dipakai di semua konten):
 *
 * | Macro            | Hasil                          | Catatan                                   |
 * | ---------------- | ------------------------------ | ----------------------------------------- |
 * | `\vb{F}`         | F tebal                        | vektor tebal                              |
 * | `\va{F}`         | F dengan panah                 | vektor panah                              |
 * | `\abs{x}`        | \|x\|                          |                                           |
 * | `\dv{x}{t}`      | dx/dt                          | d tegak                                   |
 * | `\un{m/s}`       | spasi tipis + satuan tegak     | satuan apa pun                            |
 * | `\Nm`            | N m                            | satuan torsi                              |
 * | `\Nm2`           | N/m²                           | `\Nm` yang diikuti angka 2 dibaca N/m²    |
 * | `\kgm2`          | kg m²                          | satuan momen inersia                      |
 * | `\rads` `\radss` | rad/s, rad/s²                  |                                           |
 * | `\ms` `\mss`     | m/s, m/s²                      |                                           |
 * | `\Npm`           | N/m                            | konstanta pegas                           |
 * | `\Pa` `\GPa`     | Pa, GPa                        |                                           |
 * | `\J` `\W` `\N`   | J, W, N                        |                                           |
 * | `\kg` `\m` `\s`  | kg, m, s                       | satuan dasar dengan spasi tipis           |
 * | `\dec{2}{5}`     | 2,5                            | desimal koma tanpa spasi (= `2{,}5`)      |
 * | `\sci{2{,}5}{5}` | 2,5 × 10⁵                      |                                           |
 * | `\derajat`       | °                              |                                           |
 *
 * Nama perintah TeX tidak boleh mengandung angka, jadi `\Nm2` dan `\kgm2`
 * dibuat dengan `\@ifnextchar2`: macro melihat apakah token berikutnya angka 2.
 * Untuk menulis "N m" lalu angka 2, pakai `\Nm{}2`.
 */
import katex from 'katex';

export const MACROS: Record<string, string> = {
  '\\vb': '\\boldsymbol{#1}',
  '\\va': '\\vec{#1}',
  '\\abs': '\\left|#1\\right|',
  '\\dv': '\\frac{\\mathrm{d}#1}{\\mathrm{d}#2}',
  '\\un': '\\,\\mathrm{#1}',
  '\\Nm': '\\@ifnextchar2{\\Nm@sq}{\\,\\mathrm{N\\,m}}',
  '\\Nm@sq': '\\,\\mathrm{N/m^{#1}}',
  '\\kgm': '\\@ifnextchar2{\\kgm@sq}{\\,\\mathrm{kg\\,m}}',
  '\\kgm@sq': '\\,\\mathrm{kg\\,m^{#1}}',
  '\\rads': '\\,\\mathrm{rad/s}',
  '\\radss': '\\,\\mathrm{rad/s^2}',
  '\\ms': '\\,\\mathrm{m/s}',
  '\\mss': '\\,\\mathrm{m/s^2}',
  '\\Npm': '\\,\\mathrm{N/m}',
  '\\Pa': '\\,\\mathrm{Pa}',
  '\\GPa': '\\,\\mathrm{GPa}',
  '\\J': '\\,\\mathrm{J}',
  '\\W': '\\,\\mathrm{W}',
  '\\N': '\\,\\mathrm{N}',
  '\\kg': '\\,\\mathrm{kg}',
  '\\m': '\\,\\mathrm{m}',
  '\\s': '\\,\\mathrm{s}',
  '\\dec': '#1{,}#2',
  '\\sci': '#1\\times10^{#2}',
  '\\derajat': '^{\\circ}',
};

const cache = new Map<string, string>();

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export interface TexOpts {
  display?: boolean;
}

/** Render TeX → HTML string. Error ditampilkan sebagai teks merah, tidak membuat halaman crash. */
export function tex(src: string, opts: TexOpts = {}): string {
  const key = (opts.display ? 'D:' : 'I:') + src;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  let html: string;
  try {
    html = katex.renderToString(src, {
      displayMode: !!opts.display,
      throwOnError: true,
      macros: { ...MACROS },
      strict: 'ignore',
      trust: false,
      output: 'htmlAndMathml',
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    html = `<span class="tex-err" role="note" title="${esc(msg)}">${esc(src)}</span>`;
    if (import.meta.env?.DEV) console.warn('[tex]', msg, src);
  }
  cache.set(key, html);
  return html;
}

/** Rumus blok (display). */
export const texBlock = (src: string): string => tex(src, { display: true });

/**
 * Teks kaya: ganti `$$…$$` dengan rumus blok dan `$…$` dengan rumus inline.
 * Tulis `\$` untuk tanda dolar biasa. HTML di luar rumus dibiarkan apa adanya.
 *
 *   rt('Gaya $F = 20\\N$ bekerja pada ujung batang.')
 */
export function rt(html: string): string {
  return html
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, s: string) => texBlock(s.trim()))
    .replace(/(^|[^\\])\$((?:\\\$|[^$])+?)\$/g, (_, pre: string, s: string) => pre + tex(s.replace(/\\\$/g, '\\$')))
    .replace(/\\\$/g, '$');
}

/** Hanya untuk test: kosongkan cache. */
export function _clearTexCache(): void {
  cache.clear();
}
