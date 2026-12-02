/** Integrator numerik. Hasilnya diuji terhadap solusi analitik di tests/sim.test.ts. */

export type Deriv = (t: number, y: number[]) => number[];

/** Satu langkah Runge–Kutta orde 4. */
export function rk4Step(f: Deriv, t: number, y: number[], h: number): number[] {
  const k1 = f(t, y);
  const y2 = y.map((v, i) => v + (h / 2) * k1[i]);
  const k2 = f(t + h / 2, y2);
  const y3 = y.map((v, i) => v + (h / 2) * k2[i]);
  const k3 = f(t + h / 2, y3);
  const y4 = y.map((v, i) => v + h * k3[i]);
  const k4 = f(t + h, y4);
  return y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/**
 * Euler semi-implisit (symplectic Euler): v diperbarui dulu, lalu x memakai v
 * yang baru. Stabil untuk osilasi dan murah.
 */
export function eulerStep(x: number, v: number, acc: (x: number, v: number) => number, h: number): [number, number] {
  const v1 = v + acc(x, v) * h;
  return [x + v1 * h, v1];
}

/** Integrasi dari t0 ke t1 dengan langkah h (langkah terakhir dipotong agar tepat di t1). */
export function integrate(f: Deriv, y0: number[], t0: number, t1: number, h: number): number[] {
  let y = y0.slice();
  let t = t0;
  while (t < t1 - 1e-12) {
    const step = Math.min(h, t1 - t);
    y = rk4Step(f, t, y, step);
    t += step;
  }
  return y;
}
