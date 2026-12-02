/** Pemilihan generator Latihan Acak: tidak berulang berturut-turut, mode Pintar condong ke yang lemah. */
import { describe, expect, it } from 'vitest';
import type { Generator } from '../src/content/types';
import type { GenStat } from '../src/progress/schema';
import { genWeight, pickGen } from '../src/quiz/pick';
import { rng } from '../src/quiz/rng';

const G = (id: string): Generator => ({
  id,
  topic: 'rotasi',
  sub: 's',
  name: id,
  lv: 1,
  make: () => ({ kind: 'num', q: '', explain: '', value: 1, params: {} }),
});
const NOW = Date.UTC(2026, 11, 2);
const pool = ['lemah', 'kuat', 'sedang', 'baru'].map(G);
const stats: Record<string, GenStat> = {
  lemah: { n: 10, ok: 1, streak: 0, t: NOW },
  kuat: { n: 10, ok: 10, streak: 10, t: NOW },
  sedang: { n: 10, ok: 6, streak: 1, t: NOW },
};

const count = (mode: 'acak' | 'pintar', N = 20_000) => {
  const r = rng(12345);
  const c: Record<string, number> = {};
  let last: string | undefined;
  for (let i = 0; i < N; i++) {
    const g = pickGen(pool, r, { mode, stats, now: NOW, last });
    expect(g.id).not.toBe(last);
    c[g.id] = (c[g.id] ?? 0) + 1;
    last = g.id;
  }
  return c;
};

describe('pickGen', () => {
  it('tidak pernah memilih generator yang sama dua kali berturut-turut', () => {
    count('acak', 2000);
    count('pintar', 2000);
  });

  it('satu-satunya generator tetap boleh terulang', () => {
    const one = [G('x')];
    expect(pickGen(one, rng(1), { mode: 'pintar', stats, now: NOW, last: 'x' }).id).toBe('x');
  });

  it('mode Acak kira-kira seragam', () => {
    const c = count('acak');
    for (const g of pool) expect(c[g.id] / 20_000).toBeGreaterThan(0.2);
  });

  it('mode Pintar condong ke akurasi rendah dan yang belum pernah dilatih', () => {
    const c = count('pintar');
    expect(c.lemah).toBeGreaterThan(2.5 * c.kuat);
    expect(c.sedang).toBeGreaterThan(c.kuat);
    expect(c.baru).toBeGreaterThan(c.kuat);
  });

  it('bobot naik bila lama tidak dilatih', () => {
    const st: GenStat = { n: 10, ok: 9, streak: 3, t: NOW };
    expect(genWeight({ ...st, t: NOW - 30 * 86_400_000 }, NOW)).toBeGreaterThan(genWeight(st, NOW));
  });
});
