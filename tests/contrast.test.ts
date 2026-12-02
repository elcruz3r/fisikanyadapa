import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { backdropTone, mixRGB, worstContrast, type RGB } from '../src/core/glass';

/**
 * Cek kontras WCAG dari src/styles/tokens.css untuk tema terang dan gelap:
 * - teks aksen (--c di atas --bg/--surf) dan teks container (--con di atas --cc) ≥ 4,5:1
 * - tombol fill (--bg di atas --c) ≥ 4,5:1
 * - warna gaya pada diagram (di atas --surf) ≥ 3:1 (objek grafis)
 * - teks di atas Liquid Glass (styles/glass.css): tint --lg-a di atas permukaan netral dan
 *   tint pekat --lg-a-thick di atas latar terburuk, termasuk efek saturate/brightness backdrop
 */
const css = readFileSync(resolve(__dirname, '../src/styles/tokens.css'), 'utf8');

function block(selectorRe: RegExp): Record<string, string> {
  const m = css.match(selectorRe);
  if (!m) throw new Error('blok tidak ditemukan: ' + selectorRe);
  const out: Record<string, string> = {};
  for (const d of m[1].matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{6}|\d+(?:\.\d+)?%)/g)) out[d[1]] = d[2];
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

const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const pct = (v: string): number => parseFloat(v) / 100;

describe('model backdrop kaca', () => {
  it('saturate tidak mengubah abu-abu; brightness menerangkan sedikit; hitam/putih tetap', () => {
    expect(backdropTone([0, 0, 0])).toEqual([0, 0, 0]);
    expect(backdropTone([255, 255, 255])).toEqual([255, 255, 255]);
    const g = backdropTone([100, 100, 100]);
    expect(g[0]).toBe(g[1]);
    expect(g[0]).toBe(105);
    // warna jenuh menjadi lebih jenuh
    const o = backdropTone([200, 120, 80]);
    expect(o[0] - o[2]).toBeGreaterThan(200 - 80);
  });
});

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
    // Liquid Glass: tint = --surf dicampur sedikit --c (--lg-c), alfa --lg-a / --lg-a-thick,
    // di atas latar yang sudah difilter backdrop (saturate 180% + brightness 1,05).
    const texts = [rgb(T['--on']), rgb(T['--onv'])];
    const tintOf = (p: string): RGB => mixRGB(rgb(T['--' + p]), rgb(T['--surf']), pct(T['--lg-c']));
    it('kaca bening (--lg-a) di atas permukaan netral ≥ 4,5 untuk --on dan --onv', () => {
      const unders = ['--bg', '--surf', '--s1', '--s2', '--s3', '--s4'].map((k) => rgb(T[k]));
      for (const p of PALETTES) {
        const c = worstContrast(texts, unders, tintOf(p), pct(T['--lg-a']));
        expect(c, `kaca ${p}`).toBeGreaterThanOrEqual(4.5);
      }
    });
    it('kaca pekat (--lg-a-thick: menu, sheet, .lg-dense) ≥ 4,5 di atas latar terburuk', () => {
      // semua aksen & container materi, warna gaya diagram, putih, dan hitam
      const unders = [
        ...PALETTES.flatMap((p) => ['--' + p, '--' + p + 'c', '--' + p + 'on'].map((k) => rgb(T[k]))),
        ...FORCES.map((f) => rgb(T['--' + f])),
        [255, 255, 255] as RGB,
        [0, 0, 0] as RGB,
      ];
      for (const p of PALETTES) {
        const c = worstContrast(texts, unders, tintOf(p), pct(T['--lg-a-thick']));
        expect(c, `kaca pekat ${p}`).toBeGreaterThanOrEqual(4.5);
      }
    });
    it('kaca bening lebih tembus pandang dari kaca pekat (tint dalam rentang revisi UI #2)', () => {
      const a = pct(T['--lg-a']);
      expect(a).toBeLessThan(pct(T['--lg-a-thick']));
      // terang 40–55 %, gelap 20–35 %
      if (name === 'terang') expect(a).toBeGreaterThanOrEqual(0.4);
      if (name === 'terang') expect(a).toBeLessThanOrEqual(0.55);
      if (name === 'gelap') expect(a).toBeGreaterThanOrEqual(0.2);
      if (name === 'gelap') expect(a).toBeLessThanOrEqual(0.35);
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
