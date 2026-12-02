import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Cek kontras WCAG dari src/styles/tokens.css untuk tema terang dan gelap:
 * - teks aksen (--c di atas --bg/--surf) dan teks container (--con di atas --cc) ≥ 4,5:1
 * - tombol fill (--bg di atas --c) ≥ 4,5:1
 * - warna gaya pada diagram (di atas --surf) ≥ 3:1 (objek grafis)
 */
const css = readFileSync(resolve(__dirname, '../src/styles/tokens.css'), 'utf8');

function block(selectorRe: RegExp): Record<string, string> {
  const m = css.match(selectorRe);
  if (!m) throw new Error('blok tidak ditemukan: ' + selectorRe);
  const out: Record<string, string> = {};
  for (const d of m[1].matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{6})/g)) out[d[1]] = d[2];
  return out;
}

const light = block(/:root\s*\{([\s\S]*?)\n\}/);
const darkMedia = block(/:root:not\(\[data-theme='light'\]\)\s*\{([\s\S]*?)\n {2}\}/);
const darkAttr = block(/:root\[data-theme='dark'\]\s*\{([\s\S]*?)\n\}/);
const dark = { ...light, ...darkAttr };

function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const l = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
}
function ratio(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Campur dua warna hex di ruang sRGB (pendekatan color-mix untuk cek kontras). */
function mix(a: string, b: string, wa: number): string {
  const ch = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(ch(a, i) * wa + ch(b, i) * (1 - wa))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

const PALETTES = ['home', 'rot', 'kes', 'ela', 'kuis', 'rum', 'glo', 'tab'];
const FORCES = ['fF', 'fW', 'fN', 'ff', 'fT', 'arm', 'fv', 'fa'];

describe('token tema', () => {
  it('blok gelap (media query) identik dengan [data-theme=dark]', () => {
    expect(darkMedia).toEqual(darkAttr);
  });
  it('tema gelap mendefinisikan ulang semua warna', () => {
    const missing = Object.keys(light).filter((k) => !(k in darkAttr));
    expect(missing).toEqual([]);
  });
});

for (const [name, T] of [
  ['terang', light],
  ['gelap', dark],
] as const) {
  describe(`kontras tema ${name}`, () => {
    for (const p of PALETTES) {
      it(`${p}: aksen, container, tombol fill ≥ 4,5`, () => {
        const c = T['--' + p];
        const cc = T['--' + p + 'c'];
        const con = T['--' + p + 'on'];
        expect(ratio(c, T['--bg']), `--${p} di --bg`).toBeGreaterThanOrEqual(4.5);
        expect(ratio(c, T['--surf']), `--${p} di --surf`).toBeGreaterThanOrEqual(4.5);
        expect(ratio(con, cc), `--${p}on di --${p}c`).toBeGreaterThanOrEqual(4.5);
        expect(ratio(T['--bg'], c), `--bg di --${p}`).toBeGreaterThanOrEqual(4.5);
      });
    }
    it('warna gaya di atas --surf ≥ 3', () => {
      for (const f of FORCES) expect(ratio(T['--' + f], T['--surf']), f).toBeGreaterThanOrEqual(3);
    });
    it('teks di atas kaca top bar ≥ 4,5 (kaca 55% di atas latar halaman dan hero tiap materi)', () => {
      // .glass: --surf 55% (bagian paling tipis gradien) di atas latar di belakangnya
      for (const under of ['--bg', ...PALETTES.map((p) => '--' + p + 'c')]) {
        const g = mix(T['--surf'], T[under], 0.55);
        expect(ratio(T['--on'], g), `--on di kaca atas ${under}`).toBeGreaterThanOrEqual(4.5);
        expect(ratio(T['--onv'], g), `--onv di kaca atas ${under}`).toBeGreaterThanOrEqual(4.5);
      }
    });
    it('teks utama dan sekunder ≥ 4,5', () => {
      expect(ratio(T['--on'], T['--bg'])).toBeGreaterThanOrEqual(4.5);
      expect(ratio(T['--onv'], T['--surf'])).toBeGreaterThanOrEqual(4.5);
      expect(ratio(T['--onv'], T['--s2'])).toBeGreaterThanOrEqual(4.5);
      expect(ratio(T['--ok'], T['--okc'])).toBeGreaterThanOrEqual(4.5);
      expect(ratio(T['--bad'], T['--badc'])).toBeGreaterThanOrEqual(4.5);
    });
  });
}
