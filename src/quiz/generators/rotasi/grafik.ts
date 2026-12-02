/** Generator kuis subtopik `grafik`. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { BODIES, gen, n, r } from './common';

const ROLLERS = [...BODIES.map((b) => ({ name: b.name, k: b.k })), { name: 'balok meluncur licin', k: 0 }];

export const GENS: Generator[] = [
  gen('grafik', 'grafik-luas-omega', 'Grafik ω–t: sudut = luas', 2, (g) => {
    const w = g.step(4, 20, 2);
    const t1 = g.int(1, 5);
    const t2 = g.int(2, 8);
    const t3 = g.int(1, 6);
    const th = 0.5 * t1 * w + t2 * w + 0.5 * t3 * w;
    return {
      kind: 'num',
      q: r`Grafik $\omega$–$t$ sebuah roda: dari diam, $\omega$ naik linear sampai $${n(w)}\rads$ dalam $${t1}\un{s}$, tetap selama $${t2}\un{s}$, lalu turun linear sampai berhenti dalam $${t3}\un{s}$. Berapa radian sudut total yang ditempuh roda?`,
      value: th,
      unit: 'rad',
      explain: r`Sudut = luas di bawah grafik: $\tfrac12(${t1})(${n(w)}) + (${t2})(${n(w)}) + \tfrac12(${t3})(${n(w)}) = ${n(th)}\un{rad}$.`,
      params: { w, t1, t2, t3 },
    };
  }),
  gen('grafik', 'grafik-tau-t', 'Grafik τ–t: luas = ΔL', 2, (g) => {
    const tau = g.step(2, 12, 1);
    const t1 = g.int(1, 4);
    const t2 = g.int(1, 6);
    const t3 = g.int(1, 4);
    const I = g.step(0.5, 5, 0.5);
    const dL = 0.5 * tau * t1 + tau * t2 + 0.5 * tau * t3;
    const w = dL / I;
    return {
      kind: 'num',
      q: r`Roda diam dengan momen inersia $${n(I)}\kgm2$ diberi torsi yang naik linear dari $0$ ke $${n(tau)}\Nm$ dalam $${t1}\un{s}$, tetap selama $${t2}\un{s}$, lalu turun linear ke $0$ dalam $${t3}\un{s}$. Berapa kecepatan sudut akhir roda?`,
      value: w,
      unit: 'rad/s',
      explain: r`Luas grafik $\tau$–$t$ $= \Delta L = \tfrac12(${t1})(${n(tau)}) + (${t2})(${n(tau)}) + \tfrac12(${t3})(${n(tau)}) = ${n(dL)}\un{kg\,m^2/s}$, lalu $\omega = \Delta L/I = ${n(w)}\rads$.`,
      params: { tau, t1, t2, t3, I },
    };
  }),
  gen('grafik', 'grafik-urut-alpha', 'Urutkan α untuk torsi sama', 3, (g) => {
    const items = g.shuffle(BODIES);
    const p: Record<string, number> = {};
    items.forEach((it, i) => (p['k' + i] = it.k));
    const ans = items.map((_, i) => i).sort((a, b) => items[a].k - items[b].k);
    return {
      kind: 'order',
      q: r`Benda-benda berikut bermassa $M$ dan berjari-jari $R$ yang sama, masing-masing diberi torsi yang sama terhadap sumbu pusatnya. Urutkan percepatan sudutnya dari yang <b>terbesar</b>.`,
      items: items.map((it) => it.name),
      ans,
      explain: r`$\alpha = \tau/I$ dengan $I = kMR^2$: makin kecil $k$, makin besar $\alpha$. Urutan $k$: bola pejal $\tfrac25$ &lt; silinder pejal $\tfrac12$ &lt; bola berongga $\tfrac23$ &lt; cincin $1$.`,
      params: p,
    };
  }),
  gen('grafik', 'grafik-lebih-cepat', 'Benda yang tiba lebih dulu', 4, (g) => {
    const ref = g.pick(BODIES.filter((b) => b.k >= 0.5));
    const opts = g.shuffle(ROLLERS.filter((b) => b.name !== ref.name));
    const p: Record<string, number> = { kref: ref.k };
    opts.forEach((o, i) => (p['k' + i] = o.k));
    const ans = opts.map((o, i) => (o.k < ref.k ? i : -1)).filter((i) => i >= 0);
    return {
      kind: 'multi',
      q: r`Semua benda dilepas bersamaan dari keadaan diam di puncak bidang miring yang sama. Benda berbentuk bulat menggelinding tanpa slip, balok meluncur di permukaan licin. Pilih <b>semua</b> benda yang tiba di dasar <b>lebih dulu</b> daripada ${ref.name}.`,
      opts: opts.map((o) => o.name),
      ans,
      explain: r`Percepatan pusat massa $a = \dfrac{g\sin\theta}{1 + k}$ tidak bergantung pada massa dan jari-jari. Benda dengan $k$ lebih kecil dari ${ref.name} ($k = ${ref.k === 1 ? '1' : ref.k === 0.5 ? r`\tfrac12` : r`\tfrac23`}$) tiba lebih dulu.`,
      params: p,
    };
  }),
  gen('grafik', 'grafik-theta', 'Grafik θ–t parabola: menentukan α', 3, (g) => {
    const w0 = g.int(0, 6);
    const a = g.int(1, 6);
    const t1 = g.int(1, 3);
    const t2 = t1 + g.int(1, 3);
    const th1 = w0 * t1 + 0.5 * a * t1 * t1;
    const th2 = w0 * t2 + 0.5 * a * t2 * t2;
    const o = numOptions(g, a, r`rad/s^2`, [a / 2, 2 * a, (th2 - th1) / (t2 - t1)], 4, 3);
    return {
      kind: 'mc',
      q: r`Grafik $\theta$–$t$ sebuah piringan yang dipercepat beraturan berbentuk parabola melalui titik asal, titik $(${t1}\un{s};\ ${n(th1)}\un{rad})$, dan titik $(${t2}\un{s};\ ${n(th2)}\un{rad})$. Percepatan sudutnya adalah …`,
      ...o,
      explain: r`Dari $\theta = \omega_0 t + \tfrac12\alpha t^2$: $\dfrac{\theta}{t} = \omega_0 + \tfrac12\alpha t$. Maka $\tfrac12\alpha = \dfrac{${n(th2)}/${t2} - ${n(th1)}/${t1}}{${t2} - ${t1}}$, sehingga $\alpha = ${a}\radss$ dan $\omega_0 = ${w0}\rads$.`,
      params: { w0, a, t1, t2, th1, th2 },
    };
  }),
];
