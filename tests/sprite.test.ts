/** Ikon dan bentuk M3 lewat sprite <use>: viewBox dan posisi <use> harus cocok dengan simbol. */
import { describe, expect, it } from 'vitest';
import { ICON_NAMES, icon } from '../src/core/icons';
import { SHAPES, shapeSVG, type ShapeName } from '../src/core/shapes';
import { spriteSvg } from '../src/core/sprite';

describe('sprite SVG', () => {
  it('<use> menempati seluruh viewBox simbol', () => {
    expect(spriteSvg('x', '0 -960 960 960', '<path d="M0 0"/>', 'o')).toBe(
      '<svg class="o" viewBox="0 -960 960 960" aria-hidden="true" focusable="false"><use href="#x" x="0" y="-960" width="960" height="960"/></svg>',
    );
  });

  it('setiap ikon punya versi garis dan isi, tanpa path tertanam', () => {
    for (const n of ICON_NAMES) {
      const s = icon(n);
      expect(s, n).toContain(`href="#i-${n}"`);
      expect(s, n).toContain(`href="#i-${n}-f"`);
      expect(s, n).not.toContain('<path');
      expect(s, n).toMatch(/viewBox="[-\d.]+ [-\d.]+ [\d.]+ [\d.]+"/);
    }
  });

  it('bentuk M3 memakai simbol per nama', () => {
    for (const n of Object.keys(SHAPES) as ShapeName[]) {
      const s = shapeSVG(n, 'shape');
      expect(s).toContain(`href="#s-${n}"`);
      expect(s).toContain('class="shape"');
      expect(s).toContain('viewBox="0 0 100 100"');
    }
  });
});
