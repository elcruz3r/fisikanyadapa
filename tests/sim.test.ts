import { describe, expect, it } from 'vitest';
import { eulerStep, integrate, rk4Step } from '../src/core/sim/integrators';
import { runHeadless } from '../src/core/sim/loop';
import { linreg, niceTicks, trapz } from '../src/core/plot/stats';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('integrator vs solusi analitik (galat < 1%)', () => {
  it('RK4: osilator harmonik x(t) = A cos ωt', () => {
    const k = 40;
    const m = 1.5;
    const w = Math.sqrt(k / m);
    const A = 0.2;
    const t = 3.7;
    const [x, v] = integrate((_, y) => [y[1], (-k / m) * y[0]], [A, 0], 0, t, 1 / 240);
    expect(Math.abs(x - A * Math.cos(w * t))).toBeLessThan(0.01 * A);
    expect(Math.abs(v + A * w * Math.sin(w * t))).toBeLessThan(0.01 * A * w);
  });

  it('RK4 satu langkah tepat untuk percepatan konstan', () => {
    const [x, v] = rk4Step((_, y) => [y[1], 2], 0, [0, 1], 0.5);
    expect(x).toBeCloseTo(1 * 0.5 + 0.5 * 2 * 0.25, 12);
    expect(v).toBeCloseTo(2, 12);
  });

  it('Euler semi-implisit: periode osilasi cocok dengan 2π√(m/k)', () => {
    const m = 0.8;
    const k = 25;
    const T = 2 * Math.PI * Math.sqrt(m / k);
    const res = runHeadless(
      {
        init: () => ({ x: 0.1, v: 0, crossings: [] as number[] }),
        step: (s, dt, t) => {
          const prev = s.x;
          [s.x, s.v] = eulerStep(s.x, s.v, (x) => (-k / m) * x, dt);
          if (prev < 0 && s.x >= 0) s.crossings.push(t + dt * (-prev / (s.x - prev)));
        },
        render: () => {},
      },
      5 * T + 0.1,
    );
    const c = res.state.crossings;
    const measured = (c[c.length - 1] - c[0]) / (c.length - 1);
    expect(rel(measured, T)).toBeLessThan(0.01);
  });

  it('Katrol bermassa (Atwood): a = (m2 − m1)g / (m1 + m2 + kM)', () => {
    const g = 10;
    const m1 = 2;
    const m2 = 3;
    const M = 2;
    const k = 0.5;
    const aTheory = ((m2 - m1) * g) / (m1 + m2 + k * M);
    const res = runHeadless(
      {
        init: () => ({ s: 0, v: 0 }),
        step: (st, dt) => {
          [st.s, st.v] = eulerStep(st.s, st.v, () => aTheory, dt);
          return st.s >= 1.5;
        },
        render: () => {},
      },
      10,
    );
    // waktu tempuh 1,5 m dari diam: t = √(2s/a)
    expect(rel(res.t, Math.sqrt((2 * 1.5) / aTheory))).toBeLessThan(0.01);
  });

  it('Menggelinding: silinder pejal di bidang miring, v = √(2gh/(1+k))', () => {
    const g = 10;
    const th = (30 * Math.PI) / 180;
    const L = 2;
    const k = 0.5;
    const a = (g * Math.sin(th)) / (1 + k);
    const res = runHeadless(
      {
        init: () => ({ s: 0, v: 0 }),
        step: (st, dt) => {
          [st.s, st.v] = eulerStep(st.s, st.v, () => a, dt);
          return st.s >= L;
        },
        render: () => {},
        dt: 1 / 240,
      },
      10,
    );
    const h = L * Math.sin(th);
    expect(rel(res.state.v, Math.sqrt((2 * g * h) / (1 + k)))).toBeLessThan(0.01);
  });
});

describe('statistik grafik', () => {
  it('regresi linear tepat untuk data sempurna', () => {
    const f = linreg([
      [0, 1],
      [1, 3],
      [2, 5],
      [3, 7],
    ]);
    expect(f.m).toBeCloseTo(2, 12);
    expect(f.b).toBeCloseTo(1, 12);
    expect(f.r2).toBeCloseTo(1, 12);
  });
  it('regresi melalui titik asal (k pegas)', () => {
    const f = linreg(
      [
        [0.01, 2],
        [0.02, 4],
        [0.03, 6],
      ],
      true,
    );
    expect(f.m).toBeCloseTo(200, 9);
    expect(f.b).toBe(0);
  });
  it('trapesium = luas segitiga/trapesium', () => {
    expect(
      trapz([
        [0, 2],
        [3, 8],
        [6, 8],
      ]),
    ).toBeCloseTo(15 + 24, 12);
  });
  it('tick sumbu bulat', () => {
    expect(niceTicks(0, 10)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(niceTicks(0, 0.07, 6)).toEqual([0, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07]);
    expect(niceTicks(-0.45, 0.45, 4)).toEqual([-0.4, -0.2, 0, 0.2, 0.4]);
  });
});
