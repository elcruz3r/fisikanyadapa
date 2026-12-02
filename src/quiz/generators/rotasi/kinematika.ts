/** Generator kuis subtopik `kinematika`. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { gen, n, r } from './common';

export const GENS: Generator[] = [
  gen('kinematika', 'kin-rpm', 'Konversi rpm ↔ rad/s', 1, (g) => {
    const rpm = g.step(60, 3000, 60);
    const k = rpm / 30; // ω = kπ rad/s
    const dir = g.int(0, 1);
    if (dir === 0) {
      const w = (rpm * 2 * Math.PI) / 60;
      return {
        kind: 'num',
        q: r`Sebuah mesin berputar $${rpm}\un{rpm}$. Berapa kecepatan sudutnya dalam $\rads$?`,
        value: w,
        unit: r`rad/s`,
        explain: r`$\omega = ${rpm} \times \dfrac{2\pi}{60} = ${k}\pi \approx ${n(w)}\rads$. Satu putaran $= 2\pi\un{rad}$, satu menit $= 60\un{s}$.`,
        params: { dir, rpm, k },
      };
    }
    return {
      kind: 'num',
      q: r`Sebuah roda berputar dengan kecepatan sudut $${k}\pi\rads$. Berapa rpm (putaran per menit) kecepatan putarnya?`,
      value: rpm,
      unit: 'rpm',
      explain: r`$f = \dfrac{\omega}{2\pi} = \dfrac{${k}\pi}{2\pi} = ${n(k / 2)}\un{putaran/s}$, jadi $${n(k / 2)} \times 60 = ${rpm}\un{rpm}$.`,
      params: { dir, rpm, k },
    };
  }),
  gen('kinematika', 'kin-gmbb', 'GMBB: ω = ω₀ + αt', 1, (g) => {
    const t = g.int(1, 10);
    const a = g.step(0.5, 6, 0.5);
    const s = g.sign();
    const w0 = s > 0 ? g.step(0, 40, 2) : a * t + g.step(2, 20, 2);
    const al = s * a;
    const w = w0 + al * t;
    return {
      kind: 'num',
      q: r`Sebuah roda mula-mula berputar dengan kecepatan sudut $${n(w0)}\rads$, lalu ${s > 0 ? 'dipercepat' : 'diperlambat'} beraturan dengan ${s > 0 ? 'percepatan' : 'perlambatan'} sudut $${n(a)}\radss$ selama $${t}\un{s}$. Berapa kecepatan sudutnya kemudian?`,
      value: w,
      unit: r`rad/s`,
      explain: r`$\omega = \omega_0 + \alpha t = ${n(w0)} + (${n(al)})(${t}) = ${n(w)}\rads$. ${s > 0 ? '' : r`Perlambatan berarti $\alpha$ bertanda negatif.`}`,
      params: { w0, al, t },
    };
  }),
  gen('kinematika', 'kin-putaran', 'Jumlah putaran saat pengereman', 2, (g) => {
    const rpm = g.step(120, 1800, 60);
    const t = g.int(2, 12);
    const f0 = rpm / 60;
    const nRot = (f0 * t) / 2;
    const o = numOptions(g, nRot, 'putaran', [f0 * t, 2 * Math.PI * nRot, (rpm * t) / 2, nRot / 2], 4, 3);
    return {
      kind: 'mc',
      q: r`Sebuah roda yang berputar $${rpm}\un{rpm}$ direm beraturan hingga berhenti dalam $${t}\un{s}$. Berapa putaran yang ditempuh roda selama pengereman?`,
      ...o,
      explain: r`$f_0 = ${rpm}/60 = ${n(f0)}\un{putaran/s}$. Perlambatan beraturan, jadi kecepatan rata-rata $\tfrac12(${n(f0)} + 0) = ${n(f0 / 2)}\un{putaran/s}$. Jumlah putaran $= ${n(f0 / 2)} \times ${t} = ${n(nRot)}$.`,
      params: { rpm, t },
    };
  }),
  gen('kinematika', 'kin-tanpa-waktu', 'GMBB tanpa waktu: ω² = ω₀² + 2αθ', 2, (g) => {
    const w0 = g.step(0, 20, 2);
    const w = w0 + g.step(4, 30, 2);
    const th = g.step(10, 200, 10);
    const al = (w * w - w0 * w0) / (2 * th);
    return {
      kind: 'num',
      q: r`Kecepatan sudut sebuah piringan bertambah beraturan dari $${w0}\rads$ menjadi $${w}\rads$ selama piringan menempuh sudut $${th}\un{rad}$. Berapa percepatan sudutnya?`,
      value: al,
      unit: r`rad/s^2`,
      explain: r`$\omega^2 = \omega_0^2 + 2\alpha\theta \Rightarrow \alpha = \dfrac{${w}^2 - ${w0}^2}{2(${th})} = ${n(al)}\radss$.`,
      params: { w0, w, th },
    };
  }),
  gen('kinematika', 'kin-rantai', 'Roda dihubungkan sabuk dan roda seporos', 3, (g) => {
    const rA = g.step(5, 30, 5);
    let rB = g.step(5, 30, 5);
    if (rB === rA) rB = rA === 30 ? 10 : rA + 5;
    const rC = g.step(10, 60, 5);
    const wA = g.int(2, 20);
    const wB = (wA * rA) / rB;
    const vC = (wB * rC) / 100;
    return {
      kind: 'num',
      q: r`Roda A (jari-jari $${rA}\un{cm}$) dihubungkan dengan sabuk ke roda B (jari-jari $${rB}\un{cm}$). Roda C (jari-jari $${rC}\un{cm}$) seporos dengan roda B. Bila roda A berputar dengan kecepatan sudut $${wA}\rads$, berapa kelajuan linear titik di tepi roda C?`,
      value: vC,
      unit: r`m/s`,
      explain: r`Sabuk: $v_A = v_B$, jadi $\omega_B = \omega_A\dfrac{r_A}{r_B} = ${wA}\cdot\dfrac{${rA}}{${rB}} = ${n(wB)}\rads$. Seporos: $\omega_C = \omega_B$, jadi $v_C = \omega_C r_C = (${n(wB)})(${n(rC / 100)}) = ${n(vC)}\ms$.`,
      params: { rA, rB, rC, wA },
    };
  }),
  gen('kinematika', 'kin-titik', 'Dua titik pada benda berputar (benar–salah)', 2, (g) => {
    const rA = g.step(10, 60, 10);
    let rB = g.step(10, 60, 10);
    if (rB === rA) rB = rA === 60 ? 30 : rA + 10;
    return {
      kind: 'bs',
      q: r`Sebuah piringan berputar dengan kecepatan sudut tetap. Titik A berjarak $${rA}\un{cm}$ dan titik B berjarak $${rB}\un{cm}$ dari poros. Tentukan benar atau salah.`,
      stmts: [
        r`Kecepatan sudut A sama dengan kecepatan sudut B.`,
        r`Kelajuan linear A lebih besar daripada kelajuan linear B.`,
        r`Percepatan sentripetal A lebih kecil daripada percepatan sentripetal B.`,
        r`Dalam satu putaran piringan, A menempuh sudut yang lebih besar daripada B.`,
      ],
      ans: [true, rA > rB, rA < rB, false],
      explain: r`Semua titik benda tegar memiliki $\omega$ sama dan menempuh sudut sama ($2\pi$ per putaran). $v = \omega r$ dan $a_s = \omega^2 r$ sebanding dengan $r$, jadi titik yang lebih jauh (${rA > rB ? 'A' : 'B'}) memiliki $v$ dan $a_s$ lebih besar.`,
      params: { rA, rB },
    };
  }),
  gen('kinematika', 'kin-a-total', 'Percepatan total titik di tepi roda', 3, (g) => {
    const R = g.step(0.1, 1, 0.1);
    const w = g.step(1, 6, 0.5);
    const al = g.int(1, 10);
    const at = al * R;
    const as = w * w * R;
    const a = Math.hypot(at, as);
    return {
      kind: 'num',
      q: r`Pada suatu saat, roda berjari-jari $${n(R)}\un{m}$ berputar dengan kecepatan sudut $${n(w)}\rads$ dan percepatan sudut $${al}\radss$. Berapa besar percepatan total titik di tepi roda pada saat itu?`,
      value: a,
      unit: r`m/s^2`,
      explain: r`$a_t = \alpha R = ${n(at)}\mss$, $a_s = \omega^2 R = ${n(as)}\mss$. Keduanya tegak lurus: $a = \sqrt{a_t^2 + a_s^2} = ${n(a)}\mss$.`,
      params: { R, w, al },
    };
  }),
];
