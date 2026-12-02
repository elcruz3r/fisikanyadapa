/** Generator kuis keseimbangan · titikberat. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { gen, n, r } from './common';

/** Bangun ruang standar: tinggi titik berat = k × tinggi benda (dari alas yang di lantai). */
const RUANG = [
  { name: 'kerucut pejal (alas di lantai)', k: 1 / 4, tex: r`\tfrac14 h` },
  { name: 'selimut kerucut tanpa alas (bukaan di lantai)', k: 1 / 3, tex: r`\tfrac13 h` },
  { name: 'setengah bola pejal (bidang datar di lantai)', k: 3 / 8, tex: r`\tfrac38 R` },
  { name: 'kulit setengah bola (tepi bukaan di lantai)', k: 1 / 2, tex: r`\tfrac12 R` },
  { name: 'silinder pejal', k: 1 / 2, tex: r`\tfrac12 h` },
  { name: 'setengah bola pejal (sisi lengkung di lantai)', k: 5 / 8, tex: r`\tfrac58 R` },
] as const;

export const GENS: Generator[] = [
  gen('titikberat', 'titikberat-partikel', 'Titik berat sistem partikel', 1, (g) => {
    let m = [1, 1, 1];
    let x = [0, 0, 0];
    let y = [0, 0, 0];
    let axis = 0;
    let v = 0;
    // ulangi sampai jawabannya tidak nol dan tidak sama dengan koordinat partikel mana pun
    for (let t = 0; t < 100; t++) {
      m = [g.int(1, 6), g.int(1, 6), g.int(1, 6)];
      x = [g.int(0, 6), g.int(0, 6), g.int(0, 6)];
      y = [g.int(0, 6), g.int(0, 6), g.int(0, 6)];
      axis = g.int(0, 1);
      const cc = axis ? y : x;
      v = (m[0] * cc[0] + m[1] * cc[1] + m[2] * cc[2]) / (m[0] + m[1] + m[2]);
      if (v > 0 && new Set(cc).size === 3) break;
    }
    const c = axis ? y : x;
    const s = axis ? 'y' : 'x';
    const M = m[0] + m[1] + m[2];
    return {
      kind: 'num',
      q: r`Tiga partikel terletak pada bidang $xy$: $${m[0]}\un{kg}$ di $(${x[0]}; ${y[0]})$, $${m[1]}\un{kg}$ di $(${x[1]}; ${y[1]})$, dan $${m[2]}\un{kg}$ di $(${x[2]}; ${y[2]})$ (koordinat dalam meter). Tentukan koordinat $${s}$ titik berat sistem.`,
      value: v,
      unit: 'm',
      explain: r`$${s}_0 = \dfrac{\sum m_i${s}_i}{\sum m_i} = \dfrac{(${m[0]})(${c[0]}) + (${m[1]})(${c[1]}) + (${m[2]})(${c[2]})}{${M}} = ${n(v, 3)}\un{m}$. Bagi dengan jumlah massa, bukan jumlah partikel.`,
      params: { m0: m[0], m1: m[1], m2: m[2], x0: x[0], x1: x[1], x2: x[2], y0: y[0], y1: y[1], y2: y[2], axis },
    };
  }),
  gen('titikberat', 'titikberat-kawat', 'Titik berat rangka kawat L atau U', 2, (g) => {
    const U = g.int(0, 1);
    if (!U) {
      // kawat L: a cm sepanjang sumbu x, b cm sepanjang sumbu y, sudut di O; tanya x0
      const a = g.int(4, 20);
      let b = g.int(3, 16);
      if (b === a) b += 1;
      const v = (a * a) / 2 / (a + b);
      return {
        kind: 'num',
        q: r`Kawat homogen dibengkokkan menjadi huruf L: $${a}\un{cm}$ berimpit dengan sumbu $x$ dan $${b}\un{cm}$ berimpit dengan sumbu $y$, sudutnya di titik asal. Tentukan koordinat $x$ titik berat kawat.`,
        value: v,
        unit: 'cm',
        explain: r`Bobot kawat = panjang. $x_0 = \dfrac{(${a})(${n(a / 2)}) + (${b})(0)}{${a} + ${b}} = ${n(v, 3)}\un{cm}$.`,
        params: { U, a, b },
      };
    }
    // kawat U: dasar b cm di sumbu x, dua kaki tegak masing-masing a cm; tanya y0
    const a = g.int(3, 16);
    const b = g.int(4, 16);
    const v = (2 * a * (a / 2)) / (2 * a + b);
    return {
      kind: 'num',
      q: r`Kawat homogen dibentuk menjadi huruf U: dasar sepanjang $${b}\un{cm}$ berimpit dengan sumbu $x$, dan di kedua ujungnya ada kaki tegak masing-masing $${a}\un{cm}$. Berapa tinggi titik berat kawat dari dasar?`,
      value: v,
      unit: 'cm',
      explain: r`$y_0 = \dfrac{2(${a})(${n(a / 2)}) + (${b})(0)}{2(${a}) + ${b}} = ${n(v, 3)}\un{cm}$. Bobot kawat = panjang; dasar berada di $y = 0$.`,
      params: { U, a, b },
    };
  }),
  gen('titikberat', 'titikberat-bidang-lt', 'Bidang gabungan bentuk L atau T', 2, (g) => {
    const T = g.int(0, 1);
    if (!T) {
      // L: batang tegak a × H (x 0..a), kaki a..W × 0..b; tanya x0 atau y0
      const a = g.int(2, 4);
      const b = g.int(2, 4);
      const H = g.int(8, 14);
      const W = g.int(a + 4, 14);
      const axis = g.int(0, 1);
      const A1 = a * H;
      const A2 = (W - a) * b;
      const c1 = axis ? H / 2 : a / 2;
      const c2 = axis ? b / 2 : (a + W) / 2;
      const v = (A1 * c1 + A2 * c2) / (A1 + A2);
      const s = axis ? 'y' : 'x';
      const o = numOptions(g, v, 'cm', [(c1 + c2) / 2, (axis ? H : W) - v, (axis ? H : W) / 2], 4, 3);
      return {
        kind: 'mc',
        q: r`Bidang homogen berbentuk huruf L tersusun dari batang tegak $${a}\un{cm} \times ${H}\un{cm}$ (dari $x = 0$ sampai $x = ${a}$) dan kaki mendatar dari $x = ${a}$ sampai $x = ${W}\un{cm}$ setinggi $${b}\un{cm}$. Pojok kiri bawah di titik asal. Koordinat $${s}$ titik beratnya adalah …`,
        ...o,
        explain: r`Bagian tegak: $A_1 = ${A1}\un{cm^2}$, $${s}_1 = ${n(c1)}$. Kaki: $A_2 = ${A2}\un{cm^2}$, $${s}_2 = ${n(c2)}$. $${s}_0 = \dfrac{(${A1})(${n(c1)}) + (${A2})(${n(c2)})}{${A1 + A2}} = ${n(v, 3)}\un{cm}$. Rata-rata tanpa bobot luas atau mengukur dari sisi seberang memberi pengecoh.`,
        params: { T, a, b, H, W, axis },
      };
    }
    // T: bagian atas W × b di atas tiang a × H yang di tengah; tanya y0 dari dasar tiang
    const W = 2 * g.int(4, 7);
    const b = g.int(2, 4);
    const a = 2 * g.int(1, 2);
    const H = g.int(6, 12);
    const axis = 1;
    const A1 = W * b;
    const A2 = a * H;
    const c1 = H + b / 2;
    const c2 = H / 2;
    const v = (A1 * c1 + A2 * c2) / (A1 + A2);
    const o = numOptions(g, v, 'cm', [(c1 + c2) / 2, H + b - v, (H + b) / 2], 4, 3);
    return {
      kind: 'mc',
      q: r`Bidang homogen berbentuk huruf T: bagian atas $${W}\un{cm} \times ${b}\un{cm}$ dan tiang $${a}\un{cm} \times ${H}\un{cm}$ tepat di tengahnya. Tinggi titik berat dari dasar tiang adalah …`,
      ...o,
      explain: r`Atas: $A_1 = ${A1}\un{cm^2}$ di $y_1 = ${H} + ${n(b / 2)} = ${n(c1)}$. Tiang: $A_2 = ${A2}\un{cm^2}$ di $y_2 = ${n(c2)}$. $y_0 = \dfrac{(${A1})(${n(c1)}) + (${A2})(${n(c2)})}{${A1 + A2}} = ${n(v, 3)}\un{cm}$.`,
      params: { T, a, b, H, W, axis },
    };
  }),
  gen('titikberat', 'titikberat-berlubang', 'Bidang berlubang', 3, (g) => {
    const S = 2 * g.int(4, 8);
    const a = g.int(2, Math.floor(S / 3));
    const circ = g.int(0, 1);
    const axis = g.int(0, 1);
    let px = 0;
    let py = 0;
    // pusat lubang di grid setengah sentimeter, tidak di tengah pada sumbu yang ditanya
    for (let t = 0; t < 100; t++) {
      px = g.int(1, S - a - 1) + a / 2;
      py = g.int(1, S - a - 1) + a / 2;
      if ((axis ? py : px) !== S / 2) break;
    }
    if ((axis ? py : px) === S / 2) {
      if (axis) py = 1 + a / 2;
      else px = 1 + a / 2;
    }
    const A = S * S;
    const h = circ ? (Math.PI * a * a) / 4 : a * a;
    const p = axis ? py : px;
    const v = (A * (S / 2) - h * p) / (A - h);
    const s = axis ? 'y' : 'x';
    const o = numOptions(g, v, 'cm', [(A * (S / 2) + h * p) / (A + h), (A * (S / 2) - h * p) / A, S / 2], 4, 3);
    const hole = circ ? r`lingkaran berdiameter $${a}\un{cm}$` : r`persegi bersisi $${a}\un{cm}$`;
    return {
      kind: 'mc',
      q: r`Pelat persegi homogen bersisi $${S}\un{cm}$ (pojok kiri bawah di titik asal) dilubangi berbentuk ${hole} yang pusatnya di $(${n(px)}; ${n(py)})$. Koordinat $${s}$ titik berat pelat berlubang adalah …`,
      ...o,
      explain: r`Lubang = luas negatif. $A_\text{lubang} = ${circ ? r`\tfrac14\pi(${a})^2` : r`${a}^2`} = ${n(h, 4)}\un{cm^2}$. $${s}_0 = \dfrac{(${A})(${n(S / 2)}) - (${n(h, 4)})(${n(p)})}{${A} - ${n(h, 4)}} = ${n(v, 3)}\un{cm}$. Luas lubang dikurangkan di pembilang <b>dan</b> penyebut.`,
      params: { S, a, circ, axis, px, py },
    };
  }),
  gen('titikberat', 'titikberat-rumah', 'Persegi dengan segitiga atau setengah lingkaran di atasnya', 3, (g) => {
    const s = 2 * g.int(3, 10);
    const semi = g.int(0, 1);
    const t = semi ? s / 2 : g.int(2, 15);
    const A1 = s * s;
    const A2 = semi ? (Math.PI * t * t) / 2 : (s * t) / 2;
    const y2 = s + (semi ? (4 * t) / (3 * Math.PI) : t / 3);
    const v = (A1 * (s / 2) + A2 * y2) / (A1 + A2);
    const top = semi ? r`setengah lingkaran berdiameter $${s}\un{cm}$` : r`segitiga sama kaki setinggi $${t}\un{cm}$`;
    return {
      kind: 'num',
      q: r`Pelat homogen terdiri atas persegi bersisi $${s}\un{cm}$ dan ${top} yang alasnya berimpit dengan sisi atas persegi. Berapa tinggi titik berat pelat dari sisi bawah persegi?`,
      value: v,
      unit: 'cm',
      explain: semi
        ? r`$A_1 = ${A1}$, $y_1 = ${n(s / 2)}$; $A_2 = \tfrac12\pi(${n(t)})^2 = ${n(A2, 4)}$, $y_2 = ${s} + \tfrac{4(${n(t)})}{3\pi} = ${n(y2, 4)}$. $y_0 = \dfrac{\sum A_iy_i}{\sum A_i} = ${n(v, 3)}\un{cm}$.`
        : r`$A_1 = ${A1}$, $y_1 = ${n(s / 2)}$; $A_2 = \tfrac12(${s})(${t}) = ${n(A2)}$, $y_2 = ${s} + \tfrac13(${t}) = ${n(y2, 4)}$. $y_0 = \dfrac{\sum A_iy_i}{\sum A_i} = ${n(v, 3)}\un{cm}$. Ingat menambah tinggi persegi pada $y_2$.`,
      params: { s, semi, t },
    };
  }),
  gen('titikberat', 'titikberat-ruang', 'Bangun ruang gabungan', 3, (g) => {
    // 0: silinder + kerucut di atas, 1: silinder + setengah bola di atas, 2: setengah bola di bawah + silinder di atas
    const type = g.int(0, 2);
    const R = g.int(2, 8);
    const H = g.int(4, 20);
    const h = type === 0 ? g.int(3, 18) : R;
    const pi = Math.PI;
    const cylV = pi * R * R * H;
    const hemiV = (2 / 3) * pi * R ** 3;
    // [V1, y1, V2, y2, soal]
    const [V1, y1, V2, y2, q] =
      type === 0
        ? ([
            cylV,
            H / 2,
            (pi * R * R * h) / 3,
            H + h / 4,
            r`Benda pejal homogen terdiri atas silinder (jari-jari $${R}\un{cm}$, tinggi $${H}\un{cm}$) dan kerucut berjari-jari sama setinggi $${h}\un{cm}$ yang menempel di atas silinder. Berapa tinggi titik beratnya dari alas silinder?`,
          ] as const)
        : type === 1
          ? ([
              cylV,
              H / 2,
              hemiV,
              H + (3 * R) / 8,
              r`Benda pejal homogen terdiri atas silinder (jari-jari $${R}\un{cm}$, tinggi $${H}\un{cm}$) dan setengah bola berjari-jari sama yang menempel di atas silinder (seperti peluru). Berapa tinggi titik beratnya dari alas silinder?`,
            ] as const)
          : ([
              hemiV,
              R - (3 * R) / 8,
              cylV,
              R + H / 2,
              r`Mainan pejal homogen terdiri atas setengah bola berjari-jari $${R}\un{cm}$ di bawah dan silinder berjari-jari sama setinggi $${H}\un{cm}$ di atasnya. Berapa tinggi titik beratnya dari titik terendah mainan?`,
            ] as const);
    const v = (V1 * y1 + V2 * y2) / (V1 + V2);
    return {
      kind: 'num',
      q,
      value: v,
      unit: 'cm',
      explain: r`Bobot = volume ($\pi$ saling meniadakan). $V_1 = ${n(V1 / pi, 4)}\pi$ di $y_1 = ${n(y1, 4)}$; $V_2 = ${n(V2 / pi, 4)}\pi$ di $y_2 = ${n(y2, 4)}$ (kerucut $\tfrac14 h$, setengah bola $\tfrac38 R$ dari bidang datarnya). $y_0 = \dfrac{V_1y_1 + V_2y_2}{V_1 + V_2} = ${n(v, 3)}\un{cm}$.`,
      params: { type, R, H, h },
    };
  }),
  gen('titikberat', 'titikberat-urut', 'Urutkan tinggi titik berat bangun ruang', 4, (g) => {
    let ts: number[] = [];
    let hs: number[] = [];
    let ys: number[] = [];
    // ulangi sampai keempat tinggi titik berat berbeda lebih dari 10%
    for (let t = 0; t < 200; t++) {
      ts = g.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4);
      hs = ts.map(() => g.step(6, 30, 2));
      ys = ts.map((k, i) => RUANG[k].k * hs[i]);
      const srt = [...ys].sort((p, q) => p - q);
      if (srt.every((v, i) => i === 0 || v > srt[i - 1] * 1.1)) break;
    }
    const items = ts.map(
      (k, i) => r`${RUANG[k].name}, ${k === 2 || k === 3 || k === 5 ? 'R' : 'h'} $= ${hs[i]}\un{cm}$`,
    );
    const ans = [0, 1, 2, 3].sort((i, j) => ys[j] - ys[i]);
    return {
      kind: 'order',
      q: r`Empat benda homogen diletakkan di lantai. Urutkan tinggi titik beratnya dari lantai, dari yang <b>tertinggi</b>.`,
      items,
      ans,
      explain: ts.map((k, i) => r`$${RUANG[k].tex} = ${n(ys[i], 3)}\un{cm}$`).join('; ') + '.',
      params: { t0: ts[0], t1: ts[1], t2: ts[2], t3: ts[3], h0: hs[0], h1: hs[1], h2: hs[2], h3: hs[3] },
    };
  }),
];
