/** Generator kuis subtopik `momentum`. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { ANGLES, gen, n, r } from './common';

export const GENS: Generator[] = [
  gen('momentum', 'momentum-skater', 'Penari menarik lengan', 2, (g) => {
    const I2 = g.step(0.8, 3, 0.1);
    const f = g.pick([2, 2.5, 3, 4]);
    const I1 = Math.round(I2 * f * 100) / 100;
    const w1 = g.step(1, 6, 0.5);
    const w2 = (I1 * w1) / I2;
    return {
      kind: 'num',
      q: r`Seorang penari es berputar $${n(w1)}\rads$ dengan lengan terentang (momen inersia $${n(I1)}\kgm2$). Ia merapatkan lengannya sehingga momen inersianya menjadi $${n(I2)}\kgm2$. Gesekan diabaikan. Berapa kecepatan sudutnya sekarang?`,
      value: w2,
      unit: 'rad/s',
      explain: r`Torsi luar nol, jadi $I_1\omega_1 = I_2\omega_2 \Rightarrow \omega_2 = \dfrac{(${n(I1)})(${n(w1)})}{${n(I2)}} = ${n(w2)}\rads$. Energi kinetiknya justru naik (usaha otot).`,
      params: { I1, w1, I2 },
    };
  }),
  gen('momentum', 'momentum-kopling', 'Dua piringan digabung', 2, (g) => {
    const IA = g.step(0.1, 0.6, 0.05);
    const IB = g.step(0.1, 0.6, 0.05);
    const wA = g.step(10, 40, 2);
    let wB = g.int(0, 2) === 0 ? 0 : -g.step(4, 20, 2);
    if (IA * wA + IB * wB < 0.2 * IA * wA) wB = 0;
    const w = (IA * wA + IB * wB) / (IA + IB);
    const ds =
      wB === 0
        ? [Math.sqrt(IA / (IA + IB)) * wA, (IA * wA) / IB, wA / 2]
        : [(IA * wA - IB * wB) / (IA + IB), (wA + wB) / 2, (IA * wA) / (IA + IB)];
    const o = numOptions(g, w, 'rad/s', ds, 4, 3);
    const bTxt = wB === 0 ? 'mula-mula diam' : r`mula-mula berputar $${n(-wB)}\rads$ berlawanan arah dengan A`;
    return {
      kind: 'mc',
      q: r`Piringan A ($I_A = ${n(IA)}\kgm2$) berputar $${n(wA)}\rads$. Piringan B seporos ($I_B = ${n(IB)}\kgm2$) ${bTxt}. Keduanya lalu digabung sehingga berputar bersama. Kecepatan sudut bersamanya (searah putaran A) adalah …`,
      ...o,
      explain: r`Momentum sudut kekal (gaya antarpiringan adalah gaya dalam): $\omega = \dfrac{I_A\omega_A + I_B\omega_B}{I_A + I_B} = \dfrac{(${n(IA)})(${n(wA)}) + (${n(IB)})(${n(wB)})}{${n(IA + IB)}} = ${n(w, 3)}\rads$. Energi kinetik <b>tidak</b> kekal.`,
      params: { IA, wA, IB, wB },
    };
  }),
  gen('momentum', 'momentum-jatuh', 'Benda dijatuhkan ke piringan berputar', 3, (g) => {
    const I0 = g.step(0.1, 1, 0.05);
    const w0 = g.step(5, 30, 1);
    const m = g.step(0.1, 1, 0.1);
    const rr = g.step(0.1, 0.5, 0.05);
    const w = (I0 * w0) / (I0 + m * rr * rr);
    return {
      kind: 'num',
      q: r`Piringan horizontal ($I = ${n(I0)}\kgm2$) berputar bebas $${n(w0)}\rads$. Segumpal plastisin $${n(m)}\un{kg}$ dijatuhkan tegak dan menempel $${n(rr)}\un{m}$ dari sumbu. Berapa kecepatan sudut piringan sekarang?`,
      value: w,
      unit: 'rad/s',
      explain: r`$I\omega_0 = (I + mr^2)\omega \Rightarrow \omega = \dfrac{(${n(I0)})(${n(w0)})}{${n(I0)} + (${n(m)})(${n(rr)})^2} = ${n(w)}\rads$. Plastisin yang jatuh tegak tidak membawa momentum sudut terhadap sumbu vertikal.`,
      params: { I0, w0, m, r: rr },
    };
  }),
  gen('momentum', 'momentum-impuls', 'Impuls sudut: waktu berhenti', 2, (g) => {
    const I = g.step(0.01, 0.5, 0.01);
    const w0 = g.step(20, 300, 10);
    const tau = g.step(0.5, 5, 0.5);
    const t = (I * w0) / tau;
    return {
      kind: 'num',
      q: r`Roda dengan momen inersia $${n(I)}\kgm2$ berputar $${n(w0)}\rads$. Torsi gesek konstan $${n(tau)}\Nm$ memperlambatnya. Berapa sekon roda itu berhenti?`,
      value: t,
      unit: 's',
      explain: r`Impuls sudut: $\tau\,\Delta t = \Delta L = I\omega_0 \Rightarrow \Delta t = \dfrac{(${n(I)})(${n(w0)})}{${n(tau)}} = ${n(t)}\un{s}$.`,
      params: { I, w0, tau },
    };
  }),
  gen('momentum', 'momentum-partikel', 'Momentum sudut partikel', 1, (g) => {
    const m = g.step(0.1, 3, 0.1);
    const v = g.step(1, 20, 1);
    const rr = g.step(0.5, 5, 0.5);
    const a = g.pick(ANGLES);
    const L = m * v * rr * a.sin;
    const o = numOptions(g, L, r`kg\,m^2/s`, [m * v * rr * a.cos, m * v * rr, m * v * a.sin], 4, 3);
    return {
      kind: 'mc',
      q: r`Partikel bermassa $${n(m)}\un{kg}$ bergerak lurus dengan kelajuan $${n(v)}\ms$. Pada suatu saat jaraknya dari titik O adalah $${n(rr)}\un{m}$ dan vektor posisinya membentuk sudut $${a.deg}^\circ$ terhadap arah kecepatan${a.note}. Besar momentum sudut partikel terhadap O adalah …`,
      ...o,
      explain: r`$L = mvr\sin\theta = (${n(m)})(${n(v)})(${n(rr)})\sin ${a.deg}^\circ = ${n(L, 3)}\un{kg\,m^2/s}$. Yang dipakai adalah jarak tegak lurus $r\sin\theta$.`,
      params: { m, v, r: rr, sin: a.sin },
    };
  }),
  gen('momentum', 'momentum-bs', 'Kekekalan momentum sudut (benar–salah)', 2, (g) => {
    const pullIn = g.sign() > 0;
    return {
      kind: 'bs',
      q: r`Seorang penari yang berputar bebas (gesekan diabaikan) ${pullIn ? 'merapatkan' : 'merentangkan'} kedua lengannya. Tentukan benar atau salah.`,
      stmts: [
        r`Kecepatan sudutnya bertambah.`,
        r`Momentum sudutnya tetap.`,
        r`Energi kinetik rotasinya bertambah.`,
        r`Momen inersianya bertambah.`,
      ],
      ans: [pullIn, true, pullIn, !pullIn],
      explain: r`Torsi luar nol sehingga $L = I\omega$ tetap. ${pullIn ? 'Merapatkan' : 'Merentangkan'} lengan membuat $I$ ${pullIn ? 'mengecil' : 'membesar'}, jadi $\omega$ ${pullIn ? 'naik' : 'turun'}, dan $E_k = L^2/(2I)$ ${pullIn ? 'naik' : 'turun'}.`,
      params: { pullIn: pullIn ? 1 : 0 },
    };
  }),
];
