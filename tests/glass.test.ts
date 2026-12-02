/** Liquid Glass (src/core/glass.ts): pegas, peta refraksi, dan kontras di atas kaca. */
import { describe, expect, it } from 'vitest';
import {
  contrast,
  displacementMap,
  glassOver,
  parseColor,
  spring,
  springCurve,
  SPRINGS,
  worstContrast,
} from '../src/core/glass';

const pts = (easing: string) =>
  easing
    .replace(/^linear\(|\)$/g, '')
    .split(',')
    .map(Number);

describe('spring()', () => {
  it('menghasilkan linear(...) dari 0 sampai tepat 1', () => {
    const s = spring(...SPRINGS.press);
    expect(s.easing).toMatch(/^linear\(0, [\d., ]+, 1\)$/);
    const p = pts(s.easing);
    expect(p[0]).toBe(0);
    expect(p[p.length - 1]).toBe(1);
    expect(p.length).toBeGreaterThanOrEqual(17);
    expect(p.length).toBeLessThanOrEqual(65);
  });

  it('teredam kurang (ζ < 1) memantul melewati 1, teredam kritis tidak', () => {
    expect(Math.max(...pts(spring(600, 26).easing))).toBeGreaterThan(1.05);
    // ζ = c / (2√k) = 1 → tanpa lewatan
    expect(Math.max(...springCurve(400, 40))).toBeLessThanOrEqual(1.0005);
  });

  it('lama animasi sesuai fisika: makin kaku makin cepat mengendap', () => {
    const soft = spring(150, 20).duration;
    const stiff = spring(600, 40).duration;
    expect(stiff).toBeLessThan(soft);
    for (const [k, c] of Object.values(SPRINGS)) {
      const d = spring(k, c).duration;
      expect(d, `pegas ${k}/${c}`).toBeGreaterThan(200);
      expect(d, `pegas ${k}/${c}`).toBeLessThan(900);
    }
  });

  it('kurva mengendap di 1', () => {
    const xs = springCurve(...SPRINGS.morph);
    expect(Math.abs(xs[xs.length - 1] - 1)).toBeLessThan(1e-3);
  });
});

describe('displacementMap()', () => {
  const W = 120;
  const H = 40;
  const m = displacementMap(W, H, 20, 12);
  const at = (i: number, j: number) => [...m.slice((j * W + i) * 4, (j * W + i) * 4 + 4)];

  it('tengah kaca jernih (128 = tanpa perpindahan), alfa penuh', () => {
    expect(at(60, 20)).toEqual([128, 128, 128, 255]);
    expect(at(40, 15)).toEqual([128, 128, 128, 255]);
  });

  it('di pita tepi, latar ditarik dari dalam', () => {
    const [rl] = at(0, 20); // tepi kiri → cuplik ke kanan
    const [rr] = at(W - 1, 20); // tepi kanan → cuplik ke kiri
    const [, gt] = at(60, 0); // tepi atas → cuplik ke bawah
    const [, gb] = at(60, H - 1);
    expect(rl).toBeGreaterThan(200);
    expect(rr).toBeLessThan(56);
    expect(gt).toBeGreaterThan(200);
    expect(gb).toBeLessThan(56);
  });

  it('menguat ke arah tepi dan hilang di luar pita', () => {
    const r = [0, 3, 6, 9, 12, 20].map((i) => at(i, 20)[0]);
    for (let i = 1; i < r.length; i++) expect(r[i]).toBeLessThanOrEqual(r[i - 1]);
    expect(r[r.length - 1]).toBe(128);
  });

  it('pojok di luar lengkung tidak berpindah; faktor sumbu mengecilkan komponen', () => {
    expect(at(0, 0).slice(0, 2)).toEqual([128, 128]);
    const k = displacementMap(W, H, 20, 12, 0.5, 1);
    expect(k[20 * W * 4] - 128).toBeCloseTo((at(0, 20)[0] - 128) / 2, -0.5);
  });
});

describe('kontras di atas kaca', () => {
  it('kaca 100% sama dengan warna tint; kaca 0% sama dengan latar terfilter', () => {
    expect(glassOver([10, 20, 30], [200, 200, 200], 1)).toEqual([200, 200, 200]);
    expect(glassOver([128, 128, 128], [0, 0, 0], 0)[0]).toBe(134);
  });

  it('worstContrast memilih pasangan terburuk', () => {
    const white: [number, number, number] = [255, 255, 255];
    const black: [number, number, number] = [0, 0, 0];
    const c = worstContrast([black], [white, black], white, 0.5);
    expect(c).toBeCloseTo(contrast(black, glassOver(black, white, 0.5)), 6);
    expect(c).toBeLessThan(contrast(black, glassOver(white, white, 0.5)));
  });

  it('parseColor membaca hex dan rgb()/rgba() hasil getComputedStyle', () => {
    expect(parseColor('#fff')).toEqual([255, 255, 255, 1]);
    expect(parseColor('#1b1b21')).toEqual([27, 27, 33, 1]);
    expect(parseColor('rgba(0, 0, 0, 0)')).toEqual([0, 0, 0, 0]);
    expect(parseColor('rgb(10 20 30 / 50%)')).toEqual([10, 20, 30, 0.5]);
    expect(parseColor('')).toBeNull();
  });
});
