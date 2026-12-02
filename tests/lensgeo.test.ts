import { describe, expect, it } from 'vitest';
import { activeRect, clampLens, cloneToTrack, cloneTransform, visualBox } from '../src/core/lensmath';

/** Revisi #5 §A4: geometri lensa tunggal. */
describe('activeRect: item dicari berdasarkan id, tidak pernah indeks', () => {
  const items = [
    { id: 'beranda', rect: { left: 0, top: 0, width: 93, height: 48 } },
    { id: 'rotasi', rect: { left: 93, top: 0, width: 93, height: 48 } },
    { id: 'rumus', rect: { left: 467, top: 0, width: 93, height: 48 } },
  ];
  it('id ada → kotak item itu', () => {
    expect(activeRect(items, 'rumus')).toEqual(items[2].rect);
  });
  it('id tidak ada di bar ini (Glosarium/Tabel/Progres) → null (lensa disembunyikan)', () => {
    expect(activeRect(items, 'glosarium')).toBeNull();
    expect(activeRect(items, null)).toBeNull();
    expect(activeRect([{ id: 'tabel', rect: { left: 0, top: 0, width: 0, height: 0 } }], 'tabel')).toBeNull();
  });
});

describe('visualBox & clampLens: clamp pada kotak visual setelah scale', () => {
  it('scale di tengah: kotak visual simetris', () => {
    expect(visualBox(100, 80, 1)).toEqual([100, 180]);
    const [l, r] = visualBox(100, 80, 1.2);
    expect(l).toBeCloseTo(92);
    expect(r).toBeCloseTo(188);
  });
  it('lensa terangkat di item terakhir tetap di dalam kapsul (kasus gambar 01/02)', () => {
    // kapsul 560, inset 4; item Rumus [467, 560], lensa 85 di x 471 lalu terangkat 1,21
    const x = clampLens(471, 85, 1.21, 4, 556);
    const [l, r] = visualBox(x, 85, 1.21);
    expect(r).toBeLessThanOrEqual(556 + 1e-9);
    expect(l).toBeGreaterThanOrEqual(4);
  });
  it('item pertama terangkat tidak keluar kiri', () => {
    const x = clampLens(4, 85, 1.15, 4, 556);
    expect(visualBox(x, 85, 1.15)[0]).toBeCloseTo(4);
  });
  it('rubber-band: lewat ujung maksimal 12 px', () => {
    for (const px of [580, 700, 2000]) {
      const x = clampLens(px, 85, 1.15, 4, 556, 12);
      expect(visualBox(x, 85, 1.15)[1] - 556).toBeLessThanOrEqual(12);
      expect(visualBox(x, 85, 1.15)[1] - 556).toBeGreaterThan(0);
    }
  });
});

describe('cloneTransform: salinan tepat di bawah lensa', () => {
  const lens = { x: 280, y: 4, w: 85, h: 40, sx: 1.21, sy: 1.1 };
  it('pusat lensa pada salinan jatuh tepat di pusat lensa (galat < 0,5 px)', () => {
    const c = { x: lens.x + lens.w / 2, y: lens.y + lens.h / 2 };
    const p = cloneToTrack(c, lens, 1.15);
    expect(Math.abs(p.x - c.x)).toBeLessThan(0.5);
    expect(Math.abs(p.y - c.y)).toBeLessThan(0.5);
  });
  it('tanpa pembesaran (m = 1) salinan menumpuk persis di atas asli, berapa pun regang lensa', () => {
    for (const pt of [
      { x: 280, y: 10 },
      { x: 300, y: 30 },
      { x: 365, y: 44 },
    ]) {
      const q = cloneToTrack(pt, lens, 1);
      expect(Math.abs(q.x - pt.x)).toBeLessThan(0.5);
      expect(Math.abs(q.y - pt.y)).toBeLessThan(0.5);
    }
  });
  it('pembesaran hanya m (regang lensa dibatalkan)', () => {
    const c = cloneTransform(lens.x, lens.y, lens.w, lens.h, lens.sx, lens.sy, 1.15);
    expect(c.kx * lens.sx).toBeCloseTo(1.15);
    expect(c.ky * lens.sy).toBeCloseTo(1.15);
    const a = cloneToTrack({ x: 300, y: 24 }, lens, 1.15);
    const b = cloneToTrack({ x: 310, y: 24 }, lens, 1.15);
    expect(b.x - a.x).toBeCloseTo(11.5);
  });
});
