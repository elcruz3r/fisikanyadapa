/** Revisi UI #3 §0/§2: parameter pegas terpusat + fungsi murni gerak lensa. */
import { describe, expect, it } from 'vitest';
import { SPRINGS } from '../src/core/glass';
import { LIFT, MAGNIFY, project, SPRING, stretch, velocityTracker, zeta } from '../src/core/motion';

describe('SPRING', () => {
  it('nilai lensa sesuai spesifikasi', () => {
    expect(SPRING.lens).toEqual({ stiffness: 520, damping: 32, mass: 1 });
  });

  it('semua pegas memantul sedikit tapi tidak liar; penyerapan menu teredam kritis', () => {
    for (const [k, s] of Object.entries(SPRING)) {
      expect(zeta(s)).toBeGreaterThan(0.45);
      expect(zeta(s)).toBeLessThan(k === 'absorb' ? 1.01 : 1);
    }
    expect(zeta(SPRING.absorb)).toBeGreaterThan(0.99);
  });

  it('menu: overshoot ±3 % (ζ ≈ 0,75–0,8)', () => {
    const z = zeta(SPRING.menu);
    const over = Math.exp((-z * Math.PI) / Math.sqrt(1 - z * z));
    expect(over).toBeGreaterThan(0.01);
    expect(over).toBeLessThan(0.04);
  });

  it('pegas CSS (glass.ts) diturunkan dari motion.ts', () => {
    expect(SPRINGS.lens).toEqual([520, 32, 1]);
    expect(SPRINGS.press[0]).toBe(SPRING.press.stiffness);
  });

  it('angkat & magnifikasi dalam rentang', () => {
    expect(LIFT).toBeGreaterThanOrEqual(1.12);
    expect(LIFT).toBeLessThanOrEqual(1.18);
    expect(MAGNIFY).toBeGreaterThanOrEqual(1.12);
    expect(MAGNIFY).toBeLessThanOrEqual(1.2);
  });
});

describe('gerak lensa', () => {
  it('diam: tanpa regang', () => {
    expect(stretch(0)).toEqual({ sx: 1, sy: 1 });
  });

  it('regang dibatasi 0,35 dan luas tetap (sy = 1/√sx)', () => {
    const s = stretch(50);
    expect(s.sx).toBeCloseTo(1.35);
    expect(s.sy).toBeCloseTo(1 / Math.sqrt(1.35));
    expect(stretch(-50)).toEqual(s);
    expect(stretch(1).sx).toBeGreaterThan(1);
  });

  it('lemparan diproyeksikan v × 0,15 s', () => {
    expect(project(100, 2)).toBeCloseTo(400); // 2 px/ms × 150 ms
    expect(project(100, -1)).toBeCloseTo(-50);
  });

  it('pelacak kecepatan memakai sampel ≤ 80 ms terakhir', () => {
    const v = velocityTracker();
    expect(v.get()).toBe(0);
    v.add(0, 0);
    v.add(100, 200); // lama: dibuang
    v.add(110, 210);
    v.add(130, 230);
    expect(v.get()).toBeCloseTo(30 / 30);
  });
});
