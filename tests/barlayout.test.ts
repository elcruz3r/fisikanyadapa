import { describe, expect, it } from 'vitest';
import { barPhases, barProgress, barStep, pillLayout, snapTarget } from '../src/core/barlayout';

describe('barProgress & fase', () => {
  it('0 di atas rentang, 1 di bawahnya, linear di antaranya', () => {
    expect(barProgress(0)).toBe(0);
    expect(barProgress(40)).toBe(0);
    expect(barProgress(90)).toBe(0.5);
    expect(barProgress(140)).toBe(1);
    expect(barProgress(900)).toBe(1);
  });
  it('teks hilang dulu sebelum lebar menyusut; baris 3 naik paling akhir', () => {
    const a = barPhases(0.3);
    expect(a.t).toBeCloseTo(0.75);
    expect(a.w).toBe(0);
    expect(barPhases(0.4).t).toBe(1);
    expect(barPhases(0.75).r).toBe(0);
    expect(barPhases(1)).toEqual({ t: 1, w: 1, r: 1 });
  });
});

describe('snapTarget', () => {
  it('mengikuti arah gulir terakhir, atau terdekat', () => {
    expect(snapTarget(0.3, 'down')).toBe(1);
    expect(snapTarget(0.1, 'down')).toBe(0);
    expect(snapTarget(0.7, 'up')).toBe(0);
    expect(snapTarget(0.9, 'up')).toBe(1);
    expect(snapTarget(0.6, 'none')).toBe(1);
    expect(snapTarget(0.4, 'none')).toBe(0);
  });
});

describe('barStep', () => {
  it('mengikuti jari di dalam rentang', () => {
    expect(barStep(0, 90, 40, true).p).toBe(0.5);
    expect(barStep(0, 60, 0, true).p).toBeCloseTo(0.2);
  });
  it('setelah snap ke 1 di tengah rentang, gulir sedikit tidak meloncat balik', () => {
    expect(barStep(1, 85, 90, false).p).toBeCloseTo(0.95);
  });
  it('di bawah rentang: histeresis nextCompact dicapai dengan pegas', () => {
    expect(barStep(0, 2000, 1990, true)).toEqual({ p: 0, spring: 1 });
    expect(barStep(1, 1990, 2000, false)).toEqual({ p: 1, spring: 0 });
    expect(barStep(1, 2000, 1990, true)).toEqual({ p: 1 });
  });
  it('kembali ke atas rentang = besar', () => {
    expect(barStep(0.2, 10, 50, false)).toEqual({ p: 0.2, spring: 0 });
    expect(barStep(0, 10, 20, false)).toEqual({ p: 0 });
  });
});

describe('pillLayout', () => {
  const items = [{ tw: 52 }, { tw: 66 }, { tw: 30 }, { tw: 28 }];
  it('tanpa bagian aktif: semua lingkaran 44 px', () => {
    const l = pillLayout(items, -1, 228);
    expect(l.widths).toEqual([44, 44, 44, 44]);
    expect(l.total).toBe(180);
  });
  it('aktif melebar jadi pil ikon + teks', () => {
    const l = pillLayout(items.slice(0, 3), 1, 228);
    expect(l.text[1]).toBe(66);
    expect(l.widths[1]).toBe(44 + 4 + 66);
    expect(l.total).toBeLessThanOrEqual(228);
  });
  it('ruang 360 px tidak cukup: teks dipotong, total tidak melewati ruang', () => {
    const l = pillLayout(items, 1, 210);
    expect(l.total).toBeLessThanOrEqual(210);
    expect(l.text[1]).toBeLessThan(66);
  });
  it('teks pil maksimal 110 px', () => {
    expect(pillLayout([{ tw: 300 }], 0, 1000).text[0]).toBe(110);
  });
});
