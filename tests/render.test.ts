import { describe, expect, it } from 'vitest';
import { plot } from '../src/core/plot';
import { scene, sceneLegend, type SceneItem } from '../src/core/scene';
import { footOnLine, inclineGeom, polyCentroid, distToLine } from '../src/core/scene/geom';

const ALL: SceneItem[] = [
  { t: 'rod', a: [0, 0], b: [4, 0], mass: true, label: 'L' },
  { t: 'pivot', p: [0, 0], kind: 'engsel' },
  { t: 'pivot', p: [2, 0], kind: 'tumpu' },
  { t: 'pivot', p: [1, 0], kind: 'poros' },
  { t: 'floor', y: -1, rough: true },
  { t: 'ceiling', y: 3 },
  { t: 'wall', x: -0.5 },
  { t: 'incline', a: [0, -1], base: 3, angle: 30, rough: true },
  { t: 'pulley', c: [3, 2], r: 0.4, kind: 'cincin', hang: [3, 3], label: 'M' },
  {
    t: 'rope',
    pts: [
      [3.4, 2],
      [3.4, 0.5],
    ],
  },
  { t: 'block', c: [3.4, 0.2], w: 0.5, h: 0.5, rot: 15, label: 'm' },
  { t: 'disk', c: [1, 1], r: 0.3, kind: 'bola' },
  { t: 'spring', a: [0, 2], b: [1.5, 2], coils: 8 },
  { t: 'force', at: [4, 0], vec: [0, -1], kind: 'F', label: '\\va{F}' },
  { t: 'force', at: [2, 0], vec: [0, 1], kind: 'N', label: 'N' },
  {
    t: 'moment-arm',
    pivot: [0, 0],
    line: [
      [4, 0],
      [5, 1],
    ],
    label: 'd',
  },
  { t: 'torque-arc', c: [0, 0], r: 0.5, dir: -1, label: '\\tau' },
  { t: 'angle', c: [4, 0], from: 0, to: [5, 1], label: '\\theta' },
  { t: 'dim', a: [0, 0], b: [4, 0], label: '4\\un{m}' },
  { t: 'cg', p: [2, 0] },
  {
    t: 'shape',
    pts: [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
  },
  { t: 'shape', circle: [[0.3, 0.3], 0.1], hole: true },
  { t: 'point', p: [1, 1], label: 'A' },
  { t: 'line', a: [0, 0], b: [1, 1], dash: true },
  { t: 'label', p: [2, 2], tex: 'x^2' },
  { t: 'person', p: [2, 0], h: 1.7 },
];

describe('scene renderer', () => {
  it('semua jenis item dirender tanpa NaN/undefined', () => {
    const svg = scene({ items: ALL, handles: [{ id: 'a', p: [1, 1], label: 'titik' }] });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    expect(svg).toContain('role="img"');
    expect(svg).toContain('class="fbd"');
    expect(svg).toContain('class="handle"');
    expect(svg).not.toContain('tex-err');
  });
  it('legenda hanya memuat jenis gaya yang dipakai', () => {
    const lg = sceneLegend({ items: ALL });
    expect(lg).toContain('Gaya normal');
    expect(lg).toContain('Lengan momen');
    expect(lg).toContain('Torsi');
    expect(lg).not.toContain('Gaya gesek');
  });
});

describe('plot renderer', () => {
  it('garis, area, data, regresi, region, anotasi', () => {
    const svg = plot({
      x: { label: 't', unit: 's' },
      y: { label: '\\omega', unit: 'rad/s' },
      series: [
        { kind: 'line', f: (t) => 2 * t, area: true, label: 'a' },
        {
          kind: 'scatter',
          pts: [
            [1, 2],
            [2, 4.1],
          ],
        },
        {
          kind: 'regression',
          pts: [
            [1, 2],
            [2, 4.1],
          ],
        },
      ],
      regions: [{ x0: 0, x1: 1, label: 'elastis' }],
      annots: [{ x: 1, y: 2, label: 'A' }],
      animate: true,
    });
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    expect(svg).toContain('elastis');
  });
});

describe('geometri', () => {
  it('kaki tegak lurus & lengan momen', () => {
    expect(footOnLine([0, 0], [1, -1], [1, 5])).toEqual([1, 0]);
    expect(distToLine([0, 0], [3, 0], [3, 4])).toBeCloseTo(3, 12);
  });
  it('titik berat segitiga = rata-rata titik sudut; persegi panjang di tengah', () => {
    const t = polyCentroid([
      [0, 0],
      [3, 0],
      [0, 3],
    ]);
    expect(t.c[0]).toBeCloseTo(1, 12);
    expect(t.c[1]).toBeCloseTo(1, 12);
    expect(t.area).toBeCloseTo(4.5, 12);
  });
  it('bidang miring: normal tegak lurus permukaan dan menghadap ke luar', () => {
    for (const flip of [false, true]) {
      const g = inclineGeom([0, 0], 4, 30, flip);
      expect(g.along[0] * g.normal[0] + g.along[1] * g.normal[1]).toBeCloseTo(0, 12);
      expect(g.normal[1]).toBeGreaterThan(0);
      expect(g.h).toBeCloseTo(4 * Math.tan(Math.PI / 6), 12);
    }
  });
});
