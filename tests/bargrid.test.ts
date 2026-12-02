import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { gridIssues, type Box } from '../src/core/bargrid';

const box = (name: string, left: number, top: number, w: number, h = 44): Box => ({
  name,
  left,
  top,
  right: left + w,
  bottom: top + h,
});

describe('grid top bar HP 360 px (revisi #4 §1)', () => {
  // kotak terukur di peramban pada 360 × 760, mode besar
  const large = [
    box('kembali', 16, 8, 44),
    box('judul', 68, 8, 172),
    box('cari', 248, 8, 44),
    box('tema', 300, 8, 44),
    box('segmented', 16, 60, 328),
    box('link bagian', 16, 112, 328),
  ];

  it('mode besar: semua kontrol di dalam padding 16 px, tinggi 44 px, hero tidak tertutup', () => {
    expect(gridIssues(large, 360, 156, 170)).toEqual([]);
  });

  it('jarak antarbaris & antarkontrol 8 px', () => {
    expect(large[1].left - large[0].right).toBe(8);
    expect(large[3].left - large[2].right).toBe(8);
    expect(large[4].top - large[0].bottom).toBe(8);
    expect(large[5].top - large[4].bottom).toBe(8);
  });

  it('mendeteksi kontrol yang meluber, tinggi salah, dan hero tertutup', () => {
    const bad = gridIssues([box('link bagian', 12, 112, 340), box('cari', 248, 8, 44, 38)], 360, 156, 140);
    expect(bad).toHaveLength(4);
  });
});

describe('CSS top bar HP tanpa posisi manual', () => {
  const css = readFileSync('src/styles/components.css', 'utf8');
  const start = css.indexOf('/* HP (< 840 px, revisi UI #4)');
  const block = css.slice(start, css.indexOf('\n}\n', start));

  it('blok grid HP ada dan memakai kontrol 44 px, padding 16 px, jarak 8 px', () => {
    expect(start).toBeGreaterThan(0);
    expect(block).toContain('--ab-ctl: 44px');
    expect(block).toMatch(/calc\(16px \+ env\(safe-area-inset-right\)\)/);
    expect(block).toMatch(/gap: 8px/);
  });

  it('tanpa margin/translate manual di grid HP', () => {
    expect(block).not.toMatch(/\bmargin(-\w+)?:\s*(?!0\b)/);
    expect(block).not.toMatch(/translate\s*[:(]/);
  });
});
