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
      solution: {
        known: [
          [r`Keadaan awal`, r`$I_1 = ${n(I1)}\kgm2$, $\omega_1 = ${n(w1)}\rads$`],
          [r`Keadaan akhir`, r`$I_2 = ${n(I2)}\kgm2$`],
        ],
        asked: [r`Kecepatan sudut akhir $\omega_2$`],
        steps: [
          r`Gesekan diabaikan, jadi tidak ada torsi luar dan momentum sudut kekal: $I_1\omega_1 = I_2\omega_2$.`,
          r`$\omega_2 = \dfrac{I_1\omega_1}{I_2} = \dfrac{(${n(I1)}\kgm2)(${n(w1)}\rads)}{${n(I2)}\kgm2} = ${n(w2)}\rads$`,
        ],
        answer: r`$\omega_2 = ${n(w2)}\rads$`,
        quick: r`Momen inersia mengecil $${n(I1 / I2, 3)}$ kali, jadi kecepatan sudut membesar dengan faktor yang sama ✓.`,
        mistakes: r`Mengira energi kinetik rotasi kekal sehingga memakai $I_1\omega_1^2 = I_2\omega_2^2$. Yang kekal adalah momentum sudut $I\omega$; energi kinetiknya bertambah karena otot melakukan usaha.`,
      },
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
      solution: {
        known: [
          [r`Piringan A`, r`$I_A = ${n(IA)}\kgm2$, $\omega_A = ${n(wA)}\rads$`],
          [
            r`Piringan B`,
            wB === 0 ? r`$I_B = ${n(IB)}\kgm2$, diam` : r`$I_B = ${n(IB)}\kgm2$, $${n(-wB)}\rads$ berlawanan arah A`,
          ],
        ],
        asked: [r`Kecepatan sudut bersama $\omega$`],
        steps: [
          r`Gaya antarpiringan adalah gaya dalam, jadi momentum sudut total kekal. Ambil arah putar A positif${wB === 0 ? '' : r`, sehingga $\omega_B = ${n(wB)}\rads$`}.`,
          r`$I_A\omega_A + I_B\omega_B = (I_A + I_B)\omega$`,
          r`$\omega = \dfrac{(${n(IA)})(${n(wA)}) + (${n(IB)})(${n(wB)})}{${n(IA)} + ${n(IB)}} = \dfrac{${n(IA * wA + IB * wB)}}{${n(IA + IB)}} = ${n(w, 3)}\rads$`,
        ],
        answer: r`$\omega = ${n(w, 3)}\rads$`,
        quick:
          wB === 0
            ? r`$\omega$ harus lebih kecil daripada $\omega_A = ${n(wA)}\rads$ karena momentum sudut yang sama kini dimiliki inersia yang lebih besar ✓.`
            : r`Hasil positif berarti gabungan berputar searah A, karena $I_A\omega_A = ${n(IA * wA)}$ lebih besar daripada $|I_B\omega_B| = ${n(-IB * wB)}$ ✓.`,
        mistakes:
          wB === 0
            ? r`Mengira energi kinetik kekal. Penggabungan ini seperti tumbukan tidak lenting: momentum sudut tetap, energi kinetik berkurang.`
            : r`Lupa memberi tanda negatif pada $\omega_B$ yang berlawanan arah, sehingga kedua momentum sudut dijumlahkan.`,
      },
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
      solution: {
        known: [
          [r`Piringan`, r`$I = ${n(I0)}\kgm2$, $\omega_0 = ${n(w0)}\rads$`],
          [r`Plastisin`, r`$m = ${n(m)}\un{kg}$, menempel pada $r = ${n(rr)}\un{m}$ dari sumbu`],
        ],
        asked: [r`Kecepatan sudut akhir $\omega$`],
        steps: [
          r`Plastisin jatuh tegak sehingga tidak membawa momentum sudut terhadap sumbu vertikal, dan tidak ada torsi luar terhadap sumbu itu. Momentum sudut kekal.`,
          r`Setelah menempel, momen inersia bertambah $mr^2 = (${n(m)}\un{kg})(${n(rr)}\un{m})^2 = ${n(m * rr * rr)}\kgm2$.`,
          r`$I\omega_0 = (I + mr^2)\omega \Rightarrow \omega = \dfrac{(${n(I0)})(${n(w0)})}{${n(I0)} + ${n(m * rr * rr)}} = ${n(w)}\rads$`,
        ],
        answer: r`$\omega = ${n(w)}\rads$`,
        quick: r`$\omega$ lebih kecil daripada $\omega_0 = ${n(w0)}\rads$ karena momen inersia bertambah, sedangkan $I\omega$ tetap ✓.`,
        mistakes: r`Lupa mengkuadratkan $r$ pada $mr^2$, atau menganggap $\omega$ tidak berubah karena plastisin "hanya diletakkan".`,
      },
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
      solution: {
        known: [
          [r`Momen inersia $I$`, r`$${n(I)}\kgm2$`],
          [r`Kecepatan sudut awal $\omega_0$`, r`$${n(w0)}\rads$, akhir $0$`],
          [r`Torsi gesek $\tau$`, r`$${n(tau)}\Nm$ (konstan)`],
        ],
        asked: [r`Waktu sampai berhenti $\Delta t$`],
        steps: [
          r`Impuls sudut sama dengan perubahan momentum sudut: $\tau\,\Delta t = \Delta L$.`,
          r`Momentum sudut awal $L_0 = I\omega_0 = (${n(I)}\kgm2)(${n(w0)}\rads) = ${n(I * w0)}\un{kg\,m^2/s}$, akhirnya $0$.`,
          r`$\Delta t = \dfrac{L_0}{\tau} = \dfrac{${n(I * w0)}\un{kg\,m^2/s}}{${n(tau)}\Nm} = ${n(t)}\un{s}$`,
        ],
        answer: r`$\Delta t = ${n(t)}\un{s}$`,
        quick: r`Satuan $\dfrac{\un{kg\,m^2/s}}{\un{N\,m}} = \un{s}$ ✓, karena $\un{N} = \un{kg\,m/s^2}$.`,
        mistakes: r`Membagi $\omega_0$ dengan $\tau$ tanpa mengalikan $I$ (itu mencampur kecepatan sudut dengan momentum sudut).`,
      },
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
      solution: {
        known: [
          [r`Massa dan kelajuan`, r`$m = ${n(m)}\un{kg}$, $v = ${n(v)}\ms$`],
          [r`Jarak ke O`, r`$r = ${n(rr)}\un{m}$`],
          [r`Sudut $\vb{r}$–$\vb{v}$`, r`$\theta = ${a.deg}^\circ$, $\sin\theta = ${n(a.sin, 3)}$`],
        ],
        asked: [r`Besar momentum sudut $L$ terhadap O`],
        steps: [
          r`Momentum sudut partikel: $L = rp\sin\theta = mvr\sin\theta$. Faktor $r\sin\theta$ adalah jarak tegak lurus dari O ke garis gerak.`,
          r`$L = (${n(m)}\un{kg})(${n(v)}\ms)(${n(rr)}\un{m})(${n(a.sin, 3)})$`,
          r`$L = ${n(L, 3)}\un{kg\,m^2/s}$`,
        ],
        answer: r`$L = ${n(L, 3)}\un{kg\,m^2/s}$`,
        quick: r`$L$ harus lebih kecil daripada $mvr = ${n(m * v * rr, 3)}\un{kg\,m^2/s}$ (nilai saat $\theta = 90^\circ$) ✓.`,
        mistakes: r`Memakai $\cos\theta$, atau langsung $mvr$ tanpa memperhitungkan sudut antara $\vb{r}$ dan $\vb{v}$.`,
      },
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
      explain: r`Gesekan diabaikan, jadi torsi luar nol dan $L = I\omega$ tetap. ${pullIn ? 'Merapatkan' : 'Merentangkan'} lengan membuat massa ${pullIn ? 'lebih dekat ke' : 'lebih jauh dari'} sumbu sehingga $I$ ${pullIn ? 'mengecil' : 'membesar'}. (1) Karena $I\omega$ tetap, $\omega$ ${pullIn ? 'naik: benar' : 'turun: salah'}. (2) Momentum sudut tetap: benar. (3) $E_k = \dfrac{L^2}{2I}$ dengan $L$ tetap, jadi $E_k$ ${pullIn ? 'naik (tambahan energinya berasal dari usaha otot lengan): benar' : 'turun: salah'}. (4) $I$ ${pullIn ? 'mengecil, jadi pernyataan 4 salah' : 'membesar, jadi pernyataan 4 benar'}.`,
      params: { pullIn: pullIn ? 1 : 0 },
    };
  }),
];
