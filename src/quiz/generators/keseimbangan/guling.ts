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
      solution: {
        known: [
          [r`Lebar alas $b$`, r`$${n(b * 100)}\un{cm} = ${n(b)}\un{m}$`],
          [r`Tinggi lemari`, r`$${n(h)}\un{m}$`],
          [r`Massa`, r`$${m}\un{kg}$`],
          [r`$\mu_s$`, r`$${n(mu)}$`],
        ],
        asked: [r`Tinggi titik dorong maksimum $y_\text{maks}$`],
        steps: [
          r`Lemari mulai bergeser saat dorongan sama dengan gesekan statis maksimum: $F = \mu_s mg$.`,
          r`Bila didorong terlalu tinggi, lemari berputar terhadap tepi depan alasnya. Terhadap tepi itu, dorongan berlengan $y$ dan berat berlengan $\tfrac{b}{2}$ (gaya normal dan gesekan bekerja di tepi itu).`,
          r`Tidak terguling bila $F\,y \le mg\tfrac{b}{2}$: $\mu_s mg\,y \le mg\tfrac{b}{2} \Rightarrow y_\text{maks} = \dfrac{b}{2\mu_s}$`,
          r`$y_\text{maks} = \dfrac{${n(b)}\un{m}}{2(${n(mu)})} = ${n(y, 3)}\un{m}$`,
        ],
        answer: r`$y_\text{maks} = ${n(y, 3)}\un{m}$`,
        quick: r`$y_\text{maks} = ${n(y, 3)}\un{m}$ lebih rendah dari tinggi lemari ($${n(h)}\un{m}$), jadi dorongan di atas titik ini akan menggulingkan lemari ✓. Massa saling coret.`,
        mistakes: r`Memakai lebar penuh $b$ sebagai lengan berat (seharusnya $\tfrac{b}{2}$), atau lupa mengubah cm ke m.`,
      },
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
        r`Seandainya papan cukup kasar sehingga kotak tidak tergelincir, kotak mulai terguling saat $\tan\theta = ${n(X, 3)}$.`,
        r`Bila massa kotak dijadikan dua kali lipat, sudut saat kotak mulai tergelincir tidak berubah.`,
      ],
      ans: [tipFirst, right, true],
      explain: r`(1) Kotak terguling saat garis kerja berat melewati tepi bawah alas, yaitu saat $\tan\theta_\text{guling} = \dfrac{b}{h} = ${n(b / h, 3)}$; kotak tergelincir saat $\tan\theta = \mu_s = ${n(mu)}$. ${tipFirst ? r`Karena $b/h < \mu_s$, sudut guling tercapai lebih dulu, jadi pernyataan 1 benar.` : r`Karena $\mu_s < b/h$, kotak tergelincir lebih dulu, jadi pernyataan 1 salah.`} (2) Syarat terguling memakai $b/h$, bukan $h/b$, jadi pernyataan 2 ${right ? 'benar' : r`salah ($${n(X, 3)}$ adalah nilai $h/b$)`}. (3) Syarat tergelincir $\tan\theta = \mu_s$ tidak memuat massa (berat saling coret), jadi pernyataan 3 benar.`,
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
      solution: {
        known: [
          [r`Massa`, r`$${m}\un{kg}$ → $w = ${n(m * G)}\un{N}$`],
          [r`Lebar alas $b$`, r`$${n(b)}\un{m}$`],
          [r`Tinggi $h$`, r`$${n(h)}\un{m}$ (titik dorong di tepi atas)`],
        ],
        asked: [r`Gaya dorong minimum $F$ agar peti mulai terguling`],
        steps: [
          r`Saat mulai terguling, peti hanya bertumpu pada tepi bawah depannya; gaya normal dan gesekan bekerja di titik itu. Jadikan tepi itu poros.`,
          r`Lengan dorongan $F$ adalah tinggi peti $h$; lengan berat adalah setengah lebar alas $\tfrac{b}{2}$.`,
          r`$\Sigma\tau = 0$: $F\,h = mg\tfrac{b}{2} \Rightarrow F = \dfrac{(${n(m * G)}\un{N})(${n(b)}\un{m})}{2(${n(h)}\un{m})} = ${n(F, 3)}\un{N}$`,
        ],
        answer: r`$F = ${n(F, 3)}\un{N}$`,
        quick: r`Peti lebih tinggi daripada lebarnya, jadi $F$ lebih kecil dari $\tfrac12 w = ${n((m * G) / 2)}\un{N}$ ✓. Mendorong lebih tinggi memperpanjang lengan sehingga lebih mudah menggulingkan.`,
        mistakes: r`Memakai lebar penuh $b$ sebagai lengan berat, atau memilih poros di tepi belakang alas.`,
      },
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
      solution: {
        known: [
          [r`Roda`, r`$${m}\un{kg}$ → $w = ${n(w)}\un{N}$, $R = ${n(R * 100)}\un{cm}$`],
          [r`Tinggi anak tangga $h$`, r`$${n(h * 100)}\un{cm}$`],
          [r`Gaya dorong`, r`mendatar, bekerja di poros roda`],
        ],
        asked: [r`Gaya minimum $F$ agar roda mulai terangkat`],
        steps: [
          r`Saat roda tepat mulai terangkat, gaya normal lantai nol dan roda hanya menyentuh tepi anak tangga P. Jadikan P poros.`,
          r`Lengan $F$ (mendatar) adalah jarak tegak dari P ke poros roda: $R - h = ${n((R - h) * 100)}\un{cm}$.`,
          r`Lengan berat adalah jarak mendatar dari P ke poros: $\sqrt{R^2 - (R - h)^2} = \sqrt{2Rh - h^2} = ${n(d0 * s * 100)}\un{cm}$.`,
          r`$F(R - h) = w\sqrt{2Rh - h^2} \Rightarrow F = \dfrac{(${n(w)}\un{N})(${n(d0 * s * 100)}\un{cm})}{${n((R - h) * 100)}\un{cm}} = ${n(F, 3)}\un{N}$`,
        ],
        answer: r`$F = ${n(F, 3)}\un{N}$`,
        quick: r`Satuan cm pada kedua lengan saling coret ✓. Makin tinggi anak tangga (mendekati $R$), makin kecil $R - h$ sehingga gaya yang diperlukan membesar tajam.`,
        mistakes: r`Memakai $R$ sebagai lengan gaya atau lengan berat. Kedua lengan harus diukur dari tepi anak tangga P, bukan dari titik sentuh di lantai.`,
      },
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
      explain: r`Pada papan miring, kotak terguling saat garis kerja beratnya melewati tepi bawah alas, yaitu saat $\tan\theta = \dfrac{b}{h}$. Papan sangat kasar sehingga tidak ada kotak yang tergelincir lebih dulu. Makin kecil $b/h$ (kotak makin ramping), makin kecil sudut gulingnya, jadi makin dulu terguling. Urutan nilai $b/h$: ${ans.map((i) => `${names[i]} ($${n(boxes[i].b / boxes[i].h, 3)}$)`).join(' → ')}.`,
      params: Object.fromEntries(
        boxes.flatMap((x, i): [string, number][] => [
          [`b${i}`, x.b],
          [`h${i}`, x.h],
        ]),
      ),
    };
  }),
];
