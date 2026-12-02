/** Generator kuis subtopik `energi`. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { BODIES, gen, n, r } from './common';

const G = 10;

/** Benda untuk soal urutan: empat benda menggelinding + balok licin (k = 0). */
const ROLLERS = [...BODIES.map((b) => ({ name: b.name, k: b.k })), { name: 'balok meluncur licin', k: 0 }];

export const GENS: Generator[] = [
  gen('energi', 'energi-ek-rot', 'Energi kinetik rotasi', 1, (g) => {
    const b = g.pick(BODIES);
    const M = g.step(1, 10, 0.5);
    const R = g.step(0.1, 0.6, 0.05);
    const w = g.step(5, 40, 1);
    const I = b.k * M * R * R;
    const E = 0.5 * I * w * w;
    return {
      kind: 'num',
      q: r`Sebuah ${b.name} bermassa $${n(M)}\un{kg}$ dan berjari-jari $${n(R)}\un{m}$ berputar pada sumbu pusatnya dengan kecepatan sudut $${n(w)}\rads$. Berapa energi kinetik rotasinya?`,
      value: E,
      unit: 'J',
      explain: r`$I = ${b.tex}MR^2 = ${n(I)}\kgm2$, lalu $E_{k,\text{rot}} = \tfrac12 I\omega^2 = \tfrac12(${n(I)})(${n(w)})^2 = ${n(E)}\J$.`,
      solution: {
        known: [
          [r`Benda`, r`${b.name}, $I = ${b.k === 1 ? '' : b.tex}MR^2$`],
          [r`Massa dan jari-jari`, r`$M = ${n(M)}\un{kg}$, $R = ${n(R)}\un{m}$`],
          [r`Kecepatan sudut $\omega$`, r`$${n(w)}\rads$`],
        ],
        asked: [r`Energi kinetik rotasi $E_{k,\text{rot}}$`],
        steps: [
          r`Hitung momen inersia: $I = ${b.k === 1 ? '' : b.tex}(${n(M)}\un{kg})(${n(R)}\un{m})^2 = ${n(I)}\kgm2$`,
          r`$E_{k,\text{rot}} = \tfrac12 I\omega^2 = \tfrac12(${n(I)}\kgm2)(${n(w)}\rads)^2 = ${n(E)}\J$`,
        ],
        answer: r`$E_{k,\text{rot}} = ${n(E)}\J$`,
        quick: r`Satuan $\kgm2 \cdot \un{rad^2/s^2} = \un{kg\,m^2/s^2} = \J$ ✓ (radian tak berdimensi). Bentuknya mirip $\tfrac12 mv^2$: $I$ menggantikan $m$, $\omega$ menggantikan $v$.`,
        mistakes: r`Lupa mengkuadratkan $\omega$ atau $R$, atau memakai $I = MR^2$ untuk semua benda.`,
      },
      params: { M, R, w, k: b.k },
    };
  }),
  gen('energi', 'energi-miring', 'Kelajuan di dasar bidang miring', 3, (g) => {
    const b = g.pick(BODIES);
    const h = g.step(0.5, 5, 0.1);
    const v = Math.sqrt((2 * G * h) / (1 + b.k));
    const o = numOptions(
      g,
      v,
      'm/s',
      [Math.sqrt(2 * G * h), Math.sqrt((G * h) / (1 + b.k)), Math.sqrt(2 * G * h * (1 + b.k))],
      4,
      3,
    );
    return {
      kind: 'mc',
      q: r`Sebuah ${b.name} dilepas dari keadaan diam di puncak bidang miring setinggi $${n(h)}\un{m}$ dan menggelinding tanpa slip. Kelajuannya di dasar bidang adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`$mgh = \tfrac12 mv^2(1 + k)$ dengan $k = ${b.tex}$, sehingga $v = \sqrt{\dfrac{2gh}{1 + k}} = ${n(v, 3)}\ms$. Jawaban $\sqrt{2gh}$ lupa energi rotasi.`,
      solution: {
        known: [
          [r`Benda`, r`${b.name}, $I = kmR^2$ dengan $k = ${b.tex}$`],
          [r`Tinggi $h$`, r`$${n(h)}\un{m}$, mula-mula diam`],
          [r`$g$`, r`$10\mss$, menggelinding tanpa slip`],
        ],
        asked: [r`Kelajuan $v$ di dasar bidang`],
        steps: [
          r`Gesek statis tidak melakukan usaha (titik kontak sesaat diam), jadi energi mekanik kekal: $mgh = \tfrac12 mv^2 + \tfrac12 I\omega^2$.`,
          r`Tanpa slip $\omega = v/R$, sehingga $\tfrac12 I\omega^2 = \tfrac12 (kmR^2)\dfrac{v^2}{R^2} = \tfrac12 kmv^2$ dan $mgh = \tfrac12(1 + k)mv^2$.`,
          r`$v = \sqrt{\dfrac{2gh}{1 + k}} = \sqrt{\dfrac{2(10)(${n(h)})}{1 + ${b.tex}}} = ${n(v, 3)}\ms$`,
        ],
        answer: r`$v = ${n(v, 3)}\ms$`,
        quick: r`Harus lebih kecil daripada kelajuan benda yang meluncur licin, $\sqrt{2gh} = ${n(Math.sqrt(2 * G * h), 3)}\ms$ ✓. Massa dan jari-jari tidak berpengaruh.`,
        mistakes: r`Memakai $v = \sqrt{2gh}$ dan melupakan energi kinetik rotasi.`,
      },
      params: { h, k: b.k },
    };
  }),
  gen('energi', 'energi-daya', 'Daya rotasi P = τω', 1, (g) => {
    const tau = g.step(2, 50, 1);
    const rpm = g.step(300, 3000, 100);
    const w = (rpm * 2 * Math.PI) / 60;
    const P = tau * w;
    return {
      kind: 'num',
      q: r`Poros sebuah motor memberikan torsi $${n(tau)}\Nm$ sambil berputar $${n(rpm)}\un{rpm}$. Berapa daya keluaran motor itu (dalam watt)?`,
      value: P,
      unit: 'W',
      explain: r`$\omega = \dfrac{${n(rpm)}\times2\pi}{60} = ${n(w)}\rads$, lalu $P = \tau\omega = (${n(tau)})(${n(w)}) = ${n(P)}\W$. Ubah rpm ke rad/s dulu.`,
      solution: {
        known: [
          [r`Torsi $\tau$`, r`$${n(tau)}\Nm$`],
          [r`Kecepatan putar`, r`$${n(rpm)}\un{rpm}$`],
        ],
        asked: [r`Daya keluaran $P$`],
        steps: [
          r`Ubah rpm ke rad/s: $\omega = \dfrac{${n(rpm)} \times 2\pi}{60\un{s}} = ${n(w)}\rads$`,
          r`Daya rotasi (analog $P = Fv$): $P = \tau\omega = (${n(tau)}\Nm)(${n(w)}\rads) = ${n(P)}\W$`,
        ],
        answer: r`$P = ${n(P)}\W$`,
        quick: r`Satuan $\Nm \cdot \un{rad/s} = \un{J/s} = \W$ ✓.`,
        mistakes: r`Mengalikan torsi langsung dengan rpm (mendapat $${n(tau * rpm)}$) tanpa mengubahnya ke rad/s.`,
      },
      params: { tau, rpm },
    };
  }),
  gen('energi', 'energi-katrol', 'Katrol bermassa: metode energi', 3, (g) => {
    const m = g.step(0.5, 5, 0.5);
    const M = g.step(1, 8, 0.5);
    const h = g.step(0.5, 3, 0.1);
    const v = Math.sqrt((2 * m * G * h) / (m + M / 2));
    return {
      kind: 'num',
      q: r`Beban $${n(m)}\un{kg}$ tergantung pada tali yang dililitkan pada katrol silinder pejal bermassa $${n(M)}\un{kg}$ (poros licin, tali tidak slip). Beban dilepas dari diam. Berapa kelajuan beban setelah turun $${n(h)}\un{m}$? ($g = 10\mss$)`,
      value: v,
      unit: 'm/s',
      explain: r`$mgh = \tfrac12 mv^2 + \tfrac12\left(\tfrac12 MR^2\right)\left(\tfrac{v}{R}\right)^2 = \tfrac12\left(m + \tfrac12 M\right)v^2$, jadi $v = \sqrt{\dfrac{2mgh}{m + M/2}} = ${n(v, 3)}\ms$. Jari-jari katrol tidak diperlukan.`,
      solution: {
        known: [
          [r`Massa beban $m$`, r`$${n(m)}\un{kg}$, mula-mula diam`],
          [r`Katrol`, r`silinder pejal, $M = ${n(M)}\un{kg}$, $I = \tfrac12 MR^2$`],
          [r`Jarak turun $h$`, r`$${n(h)}\un{m}$`],
          [r`$g$`, r`$10\mss$`],
        ],
        asked: [r`Kelajuan beban $v$ setelah turun $h$`],
        steps: [
          r`Poros licin dan tali tidak slip, jadi energi mekanik kekal: energi potensial beban berubah menjadi energi kinetik beban dan katrol, $mgh = \tfrac12 mv^2 + \tfrac12 I\omega^2$.`,
          r`Dengan $I = \tfrac12 MR^2$ dan $\omega = v/R$: $\tfrac12 I\omega^2 = \tfrac14 Mv^2$, sehingga $mgh = \tfrac12\left(m + \tfrac12 M\right)v^2$.`,
          r`$v = \sqrt{\dfrac{2mgh}{m + \tfrac12 M}} = \sqrt{\dfrac{2(${n(m)})(10)(${n(h)})}{${n(m)} + ${n(M / 2)}}} = ${n(v, 3)}\ms$`,
        ],
        answer: r`$v = ${n(v, 3)}\ms$`,
        quick: r`Bila katrol tak bermassa, beban jatuh bebas dengan $v = \sqrt{2gh} = ${n(Math.sqrt(2 * G * h), 3)}\ms$; katrol bermassa membuat $v$ lebih kecil ✓. Jari-jari katrol saling menghapus.`,
        mistakes: r`Melupakan energi kinetik katrol, atau memakai $I = MR^2$ untuk katrol silinder pejal.`,
      },
      params: { m, M, h },
    };
  }),
  gen('energi', 'energi-urut-v', 'Urutkan kelajuan di dasar bidang miring', 4, (g) => {
    const items = g.shuffle(ROLLERS);
    const p: Record<string, number> = {};
    items.forEach((it, i) => (p['k' + i] = it.k));
    const ans = items.map((_, i) => i).sort((a, b) => items[a].k - items[b].k);
    return {
      kind: 'order',
      q: r`Benda-benda berikut bermassa sama dan dilepas dari ketinggian yang sama pada bidang miring. Semua menggelinding tanpa slip, kecuali balok yang meluncur di permukaan licin. Urutkan kelajuannya di dasar bidang dari yang <b>terbesar</b>.`,
      items: items.map((it) => it.name),
      ans,
      explain: r`Kekekalan energi: $mgh = \tfrac12(1 + k)mv^2$, jadi $v = \sqrt{\dfrac{2gh}{1 + k}}$. Massa, jari-jari, dan sudut tidak berpengaruh; nilai $k$ menentukan berapa bagian energi yang tersimpan sebagai rotasi. Makin kecil $k$, makin besar $v$. Urutan $k$: balok $0$ (tanpa rotasi) &lt; bola pejal $\tfrac25$ &lt; silinder pejal $\tfrac12$ &lt; bola berongga $\tfrac23$ &lt; cincin $1$ (separuh energinya untuk berputar).`,
      params: p,
    };
  }),
];
