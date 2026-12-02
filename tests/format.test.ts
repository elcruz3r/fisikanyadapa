import { describe, expect, it } from 'vitest';
import { countSig, fmt, fmtTex, isClose, parseNum, qtyTex, toSup } from '../src/core/units';

describe('fmt (teks biasa, gaya Indonesia)', () => {
  it.each([
    [2.5, '2,5'],
    [-3, '−3'],
    [0, '0'],
    [-0, '0'],
    [1250, '1.250'],
    [12345.678, '12.346'],
    [9.80665, '9,807'],
    [1 / 3, '0,3333'],
    [0.00456, '0,00456'],
    [250000, '2,5 × 10⁵'],
    [2e11, '2 × 10¹¹'],
    [-0.0002, '−2 × 10⁻⁴'],
    [99999, '99.999'],
    [100000, '1 × 10⁵'],
  ])('fmt(%s) = %s', (n, s) => expect(fmt(n)).toBe(s));

  it('angka penting mempertahankan nol di belakang', () => {
    expect(fmt(2.5, { sig: 3 })).toBe('2,50');
    expect(fmt(0.012345, { sig: 2 })).toBe('0,012');
    expect(fmt(2.0e11, { sig: 2 })).toBe('2,0 × 10¹¹');
    expect(fmt(9.996, { sig: 3 })).toBe('10,0');
  });

  it('desimal tetap', () => {
    expect(fmt(3.14159, { dec: 2 })).toBe('3,14');
    expect(fmt(2, { dec: 1 })).toBe('2,0');
    expect(fmt(-0.004, { dec: 2, sci: 'never' })).toBe('0,00');
  });

  it('pembulatan mantisa yang melompat ke 10', () => {
    expect(fmt(9.9996e5, { sig: 3 })).toBe('1,00 × 10⁶');
  });

  it('nilai tidak hingga', () => {
    expect(fmt(NaN)).toBe('—');
    expect(fmt(Infinity)).toBe('—');
  });

  it('opsi notasi ilmiah', () => {
    expect(fmt(1500, { sci: 'always' })).toBe('1,5 × 10³');
    expect(fmt(250000, { sci: 'never' })).toBe('250.000');
  });
});

describe('fmtTex', () => {
  it('memakai {,} dan \\times10^{}', () => {
    expect(fmtTex(2.5)).toBe('2{,}5');
    expect(fmtTex(-3)).toBe('-3');
    expect(fmtTex(2e11, { sig: 2 })).toBe('2{,}0\\times10^{11}');
    expect(fmtTex(1250)).toBe('1.250');
    expect(qtyTex(9.8, 'm/s^2')).toBe('9{,}8\\un{m/s^2}');
  });
});

describe('toSup', () => {
  it('superskrip', () => {
    expect(toSup(11)).toBe('¹¹');
    expect(toSup(-3)).toBe('⁻³');
  });
});

describe('parseNum (jawaban siswa)', () => {
  it.each([
    ['2,5', 2.5],
    ['2.5', 2.5],
    ['  -3 ', -3],
    ['−3', -3],
    ['3/4', 0.75],
    ['-1/2', -0.5],
    ['2,5×10^5', 250000],
    ['2,5 x 10^-3', 0.0025],
    ['2,5 · 10⁵', 250000],
    ['2.5e5', 250000],
    ['2,5E-3', 0.0025],
    ['10^3', 1000],
    ['1.250,5', 1250.5],
    ['0,125', 0.125],
    ['.5', 0.5],
    ['100', 100],
    ['105', 105],
    ['-10', -10],
    ['1.23e+3', 1230],
  ])('parseNum(%j) = %s', (s, n) => expect(parseNum(s)).toBeCloseTo(n, 12));

  it.each(['', 'abc', '2,5,3', '1/0', '2..5', '5 m'])('tidak valid: %j', (s) => expect(parseNum(s)).toBeNaN());
});

describe('isClose', () => {
  it('toleransi relatif 1%', () => {
    expect(isClose(9.9, 10)).toBe(true);
    expect(isClose(10.1, 10)).toBe(true);
    expect(isClose(10.2, 10)).toBe(false);
    expect(isClose(0, 0)).toBe(true);
    expect(isClose(0.001, 0)).toBe(false);
    expect(isClose(NaN, 1)).toBe(false);
    expect(isClose(-5, 5)).toBe(false);
  });
});

describe('countSig (angka penting)', () => {
  it.each([
    ['2,50', 3],
    ['0,0045', 2],
    ['1200', 2],
    ['1200,', 4],
    ['100,0', 4],
    ['7', 1],
    ['2,0×10^11', 2],
  ])('countSig(%j) = %i', (s, n) => expect(countSig(s)).toBe(n));
});
