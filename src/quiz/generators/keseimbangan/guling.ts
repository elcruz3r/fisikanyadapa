/** Generator kuis keseimbangan · tergelincir vs terguling. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { gen, n, r } from './common';

const G = 10;

/** Roda & anak tangga dengan jarak bersih: [R, h, d = √(2Rh − h²), R − h] dalam satuan relatif. */
const STEPS = [
  [5, 1, 3, 4],
  [5, 2, 4, 3],
  [13, 1, 5, 12],
  [13, 8, 12, 5],
  [10, 2, 6, 8],
] as const;

export const GENS: Generator[] = [
  gen('guling', 'guling-tinggi', 'Tinggi titik dorong maksimum', 3, (g) => {
    const b = g.step(0.4, 1.2, 0.1);
    const mu = g.step(0.25, 0.8, 0.05);
    const m = g.step(20, 80, 10);
    const y = b / (2 * mu);
    const h = Math.ceil((y + 0.3) * 10) / 10;
    return {
      kind: 'num',
      q: r`Lemari homogen bermassa $${m}\un{kg}$ dengan lebar alas $${n(b * 100)}\un{cm}$ (searah dorongan) dan tinggi $${n(h)}\un{m}$ didorong mendatar di lantai dengan $\mu_s = ${n(mu)}$. Berapa tinggi titik dorong maksimum agar lemari bergeser tanpa terguling?`,
      value: y,
      unit: 'm',
      explain: r`Saat mulai bergeser $F = \mu_s mg$. Torsi terhadap tepi depan alas: $F\,y \le mg\dfrac{b}{2} \Rightarrow y_\text{maks} = \dfrac{b}{2\mu_s} = \dfrac{${n(b)}}{2(${n(mu)})} = ${n(y, 3)}\un{m}$. Massa tidak berpengaruh.`,
      params: { b, mu, m },
    };
  }),
  gen('guling', 'guling-bidang', 'Terguling atau tergelincir di bidang miring', 3, (g) => {
    let b = 20;
    let h = 40;
    let mu = 0.6;
    for (let i = 0; i < 200; i++) {
      b = g.step(10, 50, 5);
      h = g.step(20, 80, 5);
      mu = g.step(0.2, 1, 0.05);
      if (b !== h && Math.abs(b / h - mu) > 0.06) break;
    }
    const tipFirst = b / h < mu;
    const right = g.sign() > 0;
    const X = right ? b / h : h / b;
    return {
      kind: 'bs',
      q: r`Kotak homogen dengan lebar alas $${b}\un{cm}$ dan tinggi $${h}\un{cm}$ diletakkan di papan dengan $\mu_s = ${n(mu)}$. Papan dimiringkan perlahan. Tentukan benar atau salah.`,
      stmts: [
        r`Kotak terguling sebelum sempat tergelincir.`,
        r`Kotak mulai terguling saat $\tan\theta = ${n(X, 3)}$.`,
        r`Bila massa kotak dijadikan dua kali lipat, sudut saat kotak mulai tergelincir tidak berubah.`,
      ],
      ans: [tipFirst, right, true],
      explain: r`Terguling saat garis kerja berat melewati tepi alas: $\tan\theta_\text{guling} = \dfrac{b}{h} = ${n(b / h, 3)}$. Tergelincir saat $\tan\theta = \mu_s = ${n(mu)}$. ${tipFirst ? 'Karena $b/h < \\mu_s$, kotak terguling lebih dulu.' : 'Karena $\\mu_s < b/h$, kotak tergelincir lebih dulu.'} Kedua syarat tidak bergantung massa.`,
      params: { b, h, mu, X },
    };
  }),
  gen('guling', 'guling-gaya', 'Gaya minimum menggulingkan kotak', 3, (g) => {
    const m = g.step(20, 100, 10);
    const b = g.step(0.4, 1, 0.1);
    const h = g.step(Math.round(b * 10 + 2) / 10, 2, 0.2);
    const F = (m * G * b) / (2 * h);
    return {
      kind: 'num',
      q: r`Peti homogen bermassa $${m}\un{kg}$ (lebar alas $${n(b)}\un{m}$, tinggi $${n(h)}\un{m}$) didorong mendatar pada tepi atasnya. Lantai cukup kasar sehingga peti tidak bergeser. Berapa gaya minimum agar peti mulai terguling? ($g = 10\mss$)`,
      value: F,
      unit: 'N',
      explain: r`Torsi terhadap tepi bawah depan: $F\,h = mg\dfrac{b}{2} \Rightarrow F = \dfrac{(${n(m * G)})(${n(b)})}{2(${n(h)})} = ${n(F, 3)}\un{N}$.`,
      params: { m, b, h },
    };
  }),
  gen('guling', 'guling-roda', 'Roda menaiki anak tangga', 4, (g) => {
    const [R0, h0, d0, k0] = g.pick(STEPS);
    const s = g.pick([0.04, 0.05, 0.06, 0.08]);
    const R = R0 * s;
    const h = h0 * s;
    const m = g.step(10, 50, 5);
    const w = m * G;
    const F = (w * d0) / k0;
    const o = numOptions(g, F, 'N', [(w * d0) / R0, (w * k0) / d0, (w * h0) / R0, w], 4, 3);
    return {
      kind: 'mc',
      q: r`Roda bermassa $${m}\un{kg}$ berjari-jari $${n(R * 100)}\un{cm}$ didorong dengan gaya mendatar pada porosnya untuk menaiki anak tangga setinggi $${n(h * 100)}\un{cm}$. Gaya minimum agar roda mulai terangkat adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`Torsi terhadap tepi anak tangga P: lengan $F$ adalah $R - h = ${n((R - h) * 100)}\un{cm}$, lengan berat adalah $\sqrt{2Rh - h^2} = ${n(d0 * s * 100)}\un{cm}$. $F = \dfrac{w\sqrt{2Rh - h^2}}{R - h} = ${n(F, 3)}\un{N}$.`,
      params: { m, R, h },
    };
  }),
  gen('guling', 'guling-urut', 'Urutan kotak paling mudah terguling', 4, (g) => {
    const names = ['A', 'B', 'C', 'D'];
    let boxes: { b: number; h: number }[] = [];
    for (let t = 0; t < 300; t++) {
      boxes = names.map(() => ({ b: g.step(20, 60, 10), h: g.step(30, 90, 10) }));
      const q = boxes.map((x) => x.b / x.h).sort((a, c) => a - c);
      if (q.every((v, i) => i === 0 || v > q[i - 1] * 1.08)) break;
    }
    const ans = [0, 1, 2, 3].sort((i, j) => boxes[i].b / boxes[i].h - boxes[j].b / boxes[j].h);
    return {
      kind: 'order',
      q: r`Empat kotak homogen diletakkan di atas papan yang sangat kasar (tidak ada yang tergelincir), lalu papan dimiringkan perlahan. Urutkan kotak dari yang <b>paling dulu</b> terguling.`,
      items: boxes.map((x, i) => r`Kotak ${names[i]}: alas $${x.b}\un{cm}$, tinggi $${x.h}\un{cm}$`),
      ans,
      explain: r`Kotak terguling saat $\tan\theta = \dfrac{b}{h}$. Makin kecil $b/h$ (makin ramping), makin kecil sudutnya: ${ans.map((i) => `${names[i]} ($${n(boxes[i].b / boxes[i].h, 3)}$)`).join(' → ')}.`,
      params: Object.fromEntries(
        boxes.flatMap((x, i): [string, number][] => [
          [`b${i}`, x.b],
          [`h${i}`, x.h],
        ]),
      ),
    };
  }),
];
