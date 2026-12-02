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
        solution: {
          known: [[r`Kecepatan putar`, r`$${rpm}\un{rpm}$ (putaran per menit)`]],
          asked: [r`Kecepatan sudut $\omega$ dalam $\rads$`],
          steps: [
            r`Satu putaran $= 2\pi\un{rad}$ dan satu menit $= 60\un{s}$.`,
            r`$\omega = ${rpm}\,\dfrac{\text{putaran}}{\text{menit}} \times \dfrac{2\pi\un{rad}}{1\,\text{putaran}} \times \dfrac{1\,\text{menit}}{60\un{s}}$`,
            r`$\omega = \dfrac{${rpm} \times 2\pi}{60}\rads = ${k}\pi\rads \approx ${n(w)}\rads$`,
          ],
          answer: r`$\omega = ${k}\pi\rads \approx ${n(w)}\rads$`,
          quick: r`Cara cepat: $\omega = \text{rpm} \times \dfrac{\pi}{30}$, jadi $${rpm} \times \dfrac{\pi}{30} = ${k}\pi$ ✓.`,
          mistakes: r`Hanya membagi 60 (mendapat $${n(rpm / 60)}$) dan lupa mengalikan $2\pi$. Itu frekuensi dalam putaran/s, bukan kecepatan sudut dalam rad/s.`,
        },
        params: { dir, rpm, k },
      };
    }
    return {
      kind: 'num',
      q: r`Sebuah roda berputar dengan kecepatan sudut $${k}\pi\rads$. Berapa rpm (putaran per menit) kecepatan putarnya?`,
      value: rpm,
      unit: 'rpm',
      explain: r`$f = \dfrac{\omega}{2\pi} = \dfrac{${k}\pi}{2\pi} = ${n(k / 2)}\un{putaran/s}$, jadi $${n(k / 2)} \times 60 = ${rpm}\un{rpm}$.`,
      solution: {
        known: [[r`Kecepatan sudut $\omega$`, r`$${k}\pi\rads$`]],
        asked: [r`Kecepatan putar dalam rpm`],
        steps: [
          r`Ubah ke frekuensi (putaran per sekon); satu putaran $= 2\pi\un{rad}$: $f = \dfrac{\omega}{2\pi} = \dfrac{${k}\pi}{2\pi} = ${n(k / 2)}\un{putaran/s}$`,
          r`Satu menit $= 60\un{s}$: $${n(k / 2)}\un{putaran/s} \times 60\un{s/menit} = ${rpm}\un{rpm}$`,
        ],
        answer: r`$${rpm}\un{rpm}$`,
        quick: r`Cek balik: $${rpm} \times \dfrac{2\pi}{60} = ${k}\pi\rads$ ✓.`,
        mistakes: r`Mengalikan $\omega$ dengan 60 tanpa membaginya dengan $2\pi$ dulu, sehingga hasilnya terlalu besar sekitar $6{,}3$ kali.`,
      },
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
      solution: {
        known: [
          [r`Kecepatan sudut awal $\omega_0$`, r`$${n(w0)}\rads$`],
          [r`Percepatan sudut $\alpha$`, s > 0 ? r`$${n(a)}\radss$ (dipercepat)` : r`$-${n(a)}\radss$ (diperlambat)`],
          [r`Waktu $t$`, r`$${t}\un{s}$`],
        ],
        asked: [r`Kecepatan sudut akhir $\omega$`],
        steps: [
          r`Percepatan sudut tetap, jadi berlaku GMBB: $\omega = \omega_0 + \alpha t$.${s > 0 ? '' : r` Karena diperlambat, $\alpha$ bertanda negatif.`}`,
          r`$\omega = ${n(w0)}\rads + (${n(al)}\radss)(${t}\un{s})$`,
          r`$\omega = ${n(w0)} ${s > 0 ? '+' : '-'} ${n(a * t)} = ${n(w)}\rads$`,
        ],
        answer: r`$\omega = ${n(w)}\rads$`,
        quick:
          s > 0
            ? r`Dipercepat, jadi $\omega \gt \omega_0$: $${n(w)} \gt ${n(w0)}$ ✓. Satuan $\radss \cdot \un{s} = \rads$ ✓.`
            : r`Diperlambat, jadi $\omega \lt \omega_0$ dan masih positif (roda belum berhenti) ✓.`,
        mistakes:
          s > 0
            ? r`Menjumlahkan $\omega_0 + \alpha$ tanpa mengalikan $\alpha$ dengan waktu.`
            : r`Memakai $\alpha$ positif untuk perlambatan sehingga mendapat $${n(w0 + a * t)}\rads$ (seolah roda makin cepat).`,
      },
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
      solution: {
        known: [
          [r`Kecepatan putar awal`, r`$${rpm}\un{rpm}$`],
          [r`Kecepatan akhir`, r`$0$ (berhenti)`],
          [r`Waktu pengereman $t$`, r`$${t}\un{s}$`],
        ],
        asked: [r`Jumlah putaran $N$ selama pengereman`],
        steps: [
          r`Ubah ke putaran per sekon: $f_0 = \dfrac{${rpm}}{60} = ${n(f0)}\un{putaran/s}$.`,
          r`Perlambatan beraturan, jadi kecepatan putar rata-ratanya $\bar f = \tfrac12(f_0 + 0) = ${n(f0 / 2)}\un{putaran/s}$.`,
          r`$N = \bar f\,t = (${n(f0 / 2)}\un{putaran/s})(${t}\un{s}) = ${n(nRot)}\un{putaran}$`,
        ],
        answer: r`$N = ${n(nRot)}\un{putaran}$`,
        quick: r`Bila tidak direm, roda berputar $f_0t = ${n(f0 * t)}$ putaran. Karena kecepatannya turun beraturan ke nol, hasilnya tepat separuhnya ✓.`,
        mistakes: r`Memakai $f_0t$ tanpa faktor $\tfrac12$ (seolah kecepatan tetap), atau mengalikan dengan $2\pi$ sehingga hasilnya dalam radian, bukan putaran.`,
      },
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
      solution: {
        known: [
          [r`Kecepatan sudut awal $\omega_0$`, r`$${w0}\rads$`],
          [r`Kecepatan sudut akhir $\omega$`, r`$${w}\rads$`],
          [r`Sudut tempuh $\theta$`, r`$${th}\un{rad}$`],
        ],
        asked: [r`Percepatan sudut $\alpha$`],
        steps: [
          r`Waktu tidak diketahui, jadi pakai persamaan GMBB tanpa $t$: $\omega^2 = \omega_0^2 + 2\alpha\theta$.`,
          r`$\alpha = \dfrac{\omega^2 - \omega_0^2}{2\theta} = \dfrac{(${w}\rads)^2 - (${w0}\rads)^2}{2(${th}\un{rad})}$`,
          r`$\alpha = \dfrac{${w * w - w0 * w0}}{${2 * th}} = ${n(al)}\radss$`,
        ],
        answer: r`$\alpha = ${n(al)}\radss$`,
        quick: r`Cek lewat waktu: $t = \dfrac{\omega - \omega_0}{\alpha} = ${n((w - w0) / al)}\un{s}$, lalu $\theta = \tfrac12(\omega_0 + \omega)t = ${n(0.5 * (w0 + w) * ((w - w0) / al))}\un{rad}$ ✓.`,
        mistakes: r`Memakai $(\omega - \omega_0)^2$ di pembilang. Ingat $\omega^2 - \omega_0^2 \ne (\omega - \omega_0)^2$.`,
      },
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
      solution: {
        known: [
          [
            r`Jari-jari roda`,
            r`$r_A = ${rA}\un{cm}$, $r_B = ${rB}\un{cm}$, $r_C = ${rC}\un{cm} = ${n(rC / 100)}\un{m}$`,
          ],
          [r`Kecepatan sudut A`, r`$\omega_A = ${wA}\rads$`],
          [r`Hubungan`, r`A–B dengan sabuk, B–C seporos`],
        ],
        asked: [r`Kelajuan linear tepi roda C, $v_C$`],
        steps: [
          r`Roda yang dihubungkan sabuk memiliki kelajuan linear tepi yang sama: $v_A = v_B \Rightarrow \omega_A r_A = \omega_B r_B$.`,
          r`$\omega_B = \omega_A\dfrac{r_A}{r_B} = (${wA}\rads)\dfrac{${rA}\un{cm}}{${rB}\un{cm}} = ${n(wB)}\rads$`,
          r`Roda seporos memiliki kecepatan sudut yang sama: $\omega_C = \omega_B = ${n(wB)}\rads$.`,
          r`$v_C = \omega_C r_C = (${n(wB)}\rads)(${n(rC / 100)}\un{m}) = ${n(vC)}\ms$`,
        ],
        answer: r`$v_C = ${n(vC)}\ms$`,
        quick: r`Perbandingan $r_A/r_B$ boleh dalam cm karena satuannya saling menghapus, tetapi $r_C$ harus dalam meter agar $\rads \cdot \un{m} = \ms$ ✓.`,
        mistakes: r`Tertukar aturan: roda bersabuk punya $v$ sama (bukan $\omega$), sedangkan roda seporos punya $\omega$ sama (bukan $v$).`,
      },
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
      explain: r`(1) Semua titik pada benda tegar berputar bersama, jadi $\omega_A = \omega_B$: benar. (2) $v = \omega r$, sehingga titik yang lebih jauh dari poros lebih cepat. Karena $r_A ${rA > rB ? r`\gt` : r`\lt`} r_B$, pernyataan 2 ${rA > rB ? 'benar' : 'salah'}. (3) $a_s = \omega^2 r$ juga sebanding dengan $r$, jadi $a_{s,A} ${rA < rB ? r`\lt` : r`\gt`} a_{s,B}$ dan pernyataan 3 ${rA < rB ? 'benar' : 'salah'}. (4) Dalam satu putaran setiap titik menempuh sudut yang sama, yaitu $2\pi\un{rad}$: salah.`,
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
      solution: {
        known: [
          [r`Jari-jari $R$`, r`$${n(R)}\un{m}$`],
          [r`Kecepatan sudut $\omega$`, r`$${n(w)}\rads$`],
          [r`Percepatan sudut $\alpha$`, r`$${al}\radss$`],
        ],
        asked: [r`Percepatan total $a$ titik di tepi roda`],
        steps: [
          r`Titik di tepi roda punya dua komponen percepatan yang saling tegak lurus: tangensial (karena $\omega$ berubah) dan sentripetal (karena lintasannya melingkar).`,
          r`$a_t = \alpha R = (${al}\radss)(${n(R)}\un{m}) = ${n(at)}\mss$`,
          r`$a_s = \omega^2 R = (${n(w)}\rads)^2(${n(R)}\un{m}) = ${n(as)}\mss$`,
          r`$a = \sqrt{a_t^2 + a_s^2} = \sqrt{(${n(at)})^2 + (${n(as)})^2} = ${n(a)}\mss$`,
        ],
        answer: r`$a = ${n(a)}\mss$`,
        quick: r`$a$ harus lebih besar daripada komponen terbesar ($${n(Math.max(at, as))}\mss$) tetapi lebih kecil daripada jumlah keduanya ($${n(at + as)}\mss$) ✓.`,
        mistakes: r`Menjumlahkan langsung $a_t + a_s = ${n(at + as)}\mss$. Kedua komponen saling tegak lurus, jadi digabung dengan teorema Pythagoras.`,
      },
      params: { R, w, al },
    };
  }),
];
