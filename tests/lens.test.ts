/**
 * Revisi UI #3 §1: lensa tidak boleh keluar dari bar. Geometri murni + pengukuran dengan
 * rect tiruan (track & item palsu, seperti bottom bar HP dan top bar ringkas).
 */
import { describe, expect, it } from 'vitest';
import {
  clamp,
  clampWithRubberBand,
  lensRect,
  nearestIndex,
  relRect,
  type Rect,
  type TrackLike,
} from '../src/core/lensmath';

const row = (n: number, w: number, start: number, h = 44): Rect[] =>
  Array.from({ length: n }, (_, i) => ({ left: start + i * w, top: 6, width: w, height: h }));

describe('lensRect', () => {
  it('mengikuti kotak item aktif', () => {
    expect(lensRect(row(6, 54, 6), 2, 336, 6)).toEqual({ x: 114, y: 6, w: 54, h: 44 });
  });

  it('item terakhir yang melewati tepi tetap di dalam padding track', () => {
    // item terakhir 10 px lebih lebar dari sisa ruang (mis. label lebih panjang)
    const items = row(6, 54, 6);
    items[5] = { ...items[5], width: 64 };
    const r = lensRect(items, 5, 336, 6)!;
    expect(r.x).toBeGreaterThanOrEqual(6);
    expect(r.x + r.w).toBeLessThanOrEqual(336 - 6);
  });

  it('lebar lensa tidak melebihi isi track', () => {
    const r = lensRect([{ left: -20, top: 0, width: 500, height: 40 }], 0, 300, 4)!;
    expect(r).toEqual({ x: 4, y: 0, w: 292, h: 40 });
  });

  it('track vertikal (nav rail) juga dijepit', () => {
    const r = lensRect([{ left: 20, top: 590, width: 56, height: 32 }], 0, 96, 0, 600, 8)!;
    expect(r.y + r.h).toBeLessThanOrEqual(600 - 8);
  });

  it('item tersembunyi / indeks salah → null', () => {
    expect(lensRect([{ left: 0, top: 0, width: 0, height: 0 }], 0, 100, 0)).toBeNull();
    expect(lensRect(row(2, 50, 0), 5, 100, 0)).toBeNull();
  });
});

describe('clamp & karet', () => {
  it('clamp biasa, rentang terbalik memakai batas bawah', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(5, 8, 4)).toBe(8);
  });

  it('lewat batas bergerak 25 % dari kelebihan', () => {
    expect(clampWithRubberBand(50, 0, 100)).toBe(50);
    expect(clampWithRubberBand(140, 0, 100)).toBe(110);
    expect(clampWithRubberBand(-40, 0, 100)).toBe(-10);
    expect(clampWithRubberBand(140, 0, 100, 0.5)).toBe(120);
  });

  it('item terdekat dari posisi jari', () => {
    const items = row(4, 50, 0);
    expect(nearestIndex(items, 10)).toBe(0);
    expect(nearestIndex(items, 130)).toBe(2);
    expect(nearestIndex(items, 999)).toBe(3);
  });
});

describe('pengukuran dengan rect tiruan', () => {
  const fake = (left: number, top: number, width: number, height: number) => ({
    getBoundingClientRect: () => ({ left, top, width, height }),
  });
  /** bottom bar HP 360 px: kapsul 336 px di x = 12, padding 6, enam item. */
  const track: TrackLike = { ...fake(12, 700, 336, 66), clientLeft: 0, clientTop: 0, scrollLeft: 0, scrollTop: 0 };

  it('relRect relatif terhadap track', () => {
    expect(relRect(track, fake(72, 706, 54, 54))).toEqual({ left: 60, top: 6, width: 54, height: 54 });
  });

  it('item terakhir tidak pernah keluar, apa pun posisi DOM-nya', () => {
    // label terakhir memanjang/bergeser (font belum dimuat, mode ringkas, dll.)
    for (const shift of [0, 8, 20, 60]) {
      const items = Array.from({ length: 6 }, (_, i) =>
        relRect(track, fake(18 + i * 54 + (i === 5 ? shift : 0), 706, 54, 54)),
      );
      const r = lensRect(items, 5, 336, 6, 66, 6)!;
      expect(r.x).toBeGreaterThanOrEqual(6);
      expect(r.x + r.w).toBeLessThanOrEqual(330);
    }
  });

  it('top bar ringkas: lensa di ikon terakhir tetap di dalam kapsul', () => {
    const cap: TrackLike = { ...fake(100, 60, 220, 46), clientLeft: 0, clientTop: 0, scrollLeft: 0, scrollTop: 0 };
    // ikon Lab terukur sebelum label disembunyikan: lebih lebar & di luar kapsul
    const items = [fake(104, 64, 80, 38), fake(184, 64, 40, 38), fake(224, 64, 40, 38), fake(264, 64, 90, 38)].map(
      (f) => relRect(cap, f),
    );
    const r = lensRect(items, 3, 220, 4, 46, 4)!;
    expect(r.x + r.w).toBeLessThanOrEqual(216);
  });
});

/**
 * Revisi #4 §3c: lensa tidak dipotong overflow; seluruh kotak lensa diam berada di dalam
 * kapsul dengan jarak ≥ 3 px di semua sisi, khususnya item pertama & terakhir.
 */
describe('lensa diam di dalam kapsul (inset)', () => {
  const fake = (left: number, top: number, width: number, height: number) => ({
    getBoundingClientRect: () => ({ left, top, width, height }),
  });
  const inside = (r: { x: number; y: number; w: number; h: number }, W: number, H: number, k: number) => {
    expect(r.x).toBeGreaterThanOrEqual(k);
    expect(r.y).toBeGreaterThanOrEqual(k);
    expect(r.x + r.w).toBeLessThanOrEqual(W - k);
    expect(r.y + r.h).toBeLessThanOrEqual(H - k);
  };

  it('segmented HP 360 px: track = kapsul (tanpa padding), item mengisi penuh', () => {
    // kapsul 328 × 44 di x = 16; dua tombol 164 × 44 menempel tepi
    const cap: TrackLike = { ...fake(16, 60, 328, 44), clientLeft: 0, clientTop: 0, scrollLeft: 0, scrollTop: 0 };
    const items = [fake(16, 60, 164, 44), fake(180, 60, 164, 44)].map((f) => relRect(cap, f));
    for (const i of [0, 1]) inside(lensRect(items, i, 328, 0, 44, 0, 3)!, 328, 44, 3);
    expect(lensRect(items, 0, 328, 0, 44, 0, 3)).toEqual({ x: 3, y: 3, w: 158, h: 38 });
  });

  it('bottom bar: item pertama & terakhir (yang meluber) tetap ≥ 3 px dari tepi', () => {
    const bar: TrackLike = { ...fake(12, 700, 336, 66), clientLeft: 0, clientTop: 0, scrollLeft: 0, scrollTop: 0 };
    const items = Array.from({ length: 6 }, (_, i) => relRect(bar, fake(12 + i * 56 + (i === 5 ? 6 : 0), 700, 56, 66)));
    for (const i of [0, 5]) inside(lensRect(items, i, 336, 0, 66, 0, 3)!, 336, 66, 3);
  });

  it('padding track lebih besar dari inset: padding yang dipakai', () => {
    const r = lensRect([{ left: 0, top: 0, width: 60, height: 40 }], 0, 200, 6, 52, 6, 3)!;
    expect(r.x).toBe(6);
    expect(r.y).toBe(6);
  });
});
