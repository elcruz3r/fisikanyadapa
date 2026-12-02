/** Generator kuis subtopik `inersia`. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { BODIES, gen, n, r } from './common';

/** Benda untuk soal pilih/urut; koefisien c pada I = c·MR² (batang sepanjang 2R, sumbu di pusat → 1/3). */
const OBJ = [
  { name: 'cincin tipis (sumbu simetri)', k: 1 },
  { name: 'silinder pejal (sumbu simetri)', k: 0.5 },
  { name: 'bola pejal (sumbu diameter)', k: 0.4 },
  { name: 'bola berongga tipis (sumbu diameter)', k: 2 / 3 },
  { name: r`batang tipis sepanjang $2R$ (sumbu tegak lurus di pusat)`, k: 1 / 3 },
] as const;

export const GENS: Generator[] = [
  gen('inersia', 'inersia-partikel', 'Momen inersia sistem partikel', 1, (g) => {
    const L = g.int(2, 5);
    const m1 = g.step(0.5, 4, 0.5);
    const m2 = g.step(0.5, 4, 0.5);
    const m3 = g.step(0.5, 4, 0.5);
    const x2 = g.step(0.5, L - 0.5, 0.5);
    const xs = g.step(0, L, 0.5);
    const I = m1 * xs ** 2 + m2 * (x2 - xs) ** 2 + m3 * (L - xs) ** 2;
    const where = xs === 0 ? 'ujung A' : xs === L ? 'ujung B' : r`titik yang berjarak $${n(xs)}\un{m}$ dari A`;
    return {
      kind: 'num',
      q: r`Batang ringan AB sepanjang $${L}\un{m}$ memuat tiga partikel: $${n(m1)}\un{kg}$ di A, $${n(m2)}\un{kg}$ pada jarak $${n(x2)}\un{m}$ dari A, dan $${n(m3)}\un{kg}$ di B. Hitung momen inersia sistem terhadap sumbu yang tegak lurus batang dan melalui ${where}.`,
      value: I,
      unit: r`kg\,m^2`,
      explain: r`Jarak ke sumbu: $${n(xs)}$, $${n(Math.abs(x2 - xs))}$, dan $${n(L - xs)}\un{m}$. $I = \Sigma mr^2 = (${n(m1)})(${n(xs)})^2 + (${n(m2)})(${n(Math.abs(x2 - xs))})^2 + (${n(m3)})(${n(L - xs)})^2 = ${n(I)}\kgm2$.`,
      params: { L, m1, m2, m3, x2, xs },
    };
  }),
  gen('inersia', 'inersia-benda', 'Momen inersia benda tegar standar', 1, (g) => {
    const body = g.int(0, BODIES.length - 1);
    const b = BODIES[body];
    const M = g.step(0.5, 10, 0.5);
    const Rcm = g.step(5, 50, 5);
    const R = Rcm / 100;
    const I = b.k * M * R * R;
    const o = numOptions(g, I, r`kg\,m^2`, [M * R * R, 0.5 * M * R * R, b.k * M * R, 0.4 * M * R * R], 4, 3);
    return {
      kind: 'mc',
      q: r`Sebuah ${b.name} homogen bermassa $${n(M)}\un{kg}$ dan berjari-jari $${n(Rcm)}\un{cm}$ diputar pada sumbu yang melalui pusatnya (${body >= 2 ? 'diameter' : 'sumbu simetri'}). Momen inersianya adalah …`,
      ...o,
      explain: r`Untuk ${b.name}: $I = ${b.tex}MR^2 = ${b.tex}(${n(M)})(${n(R)})^2 = ${n(I, 3)}\kgm2$. Ubah cm ke m dan jangan lupa mengkuadratkan $R$.`,
      params: { body, M, R },
    };
  }),
  gen('inersia', 'inersia-sejajar', 'Teorema sumbu sejajar pada batang', 2, (g) => {
    const L = g.step(0.4, 2, 0.2);
    const M = g.step(0.5, 5, 0.5);
    const x = g.step(0, L, 0.1);
    const d = Math.abs(x - L / 2);
    const I = (M * L * L) / 12 + M * d * d;
    return {
      kind: 'num',
      q: r`Batang homogen bermassa $${n(M)}\un{kg}$ dan panjang $${n(L)}\un{m}$ diputar pada sumbu yang tegak lurus batang dan melalui titik berjarak $${n(x)}\un{m}$ dari salah satu ujungnya. Berapa momen inersianya?`,
      value: I,
      unit: r`kg\,m^2`,
      explain: r`Jarak sumbu ke pusat massa $d = |${n(x)} - ${n(L / 2)}| = ${n(d)}\un{m}$. $I = \tfrac1{12}ML^2 + Md^2 = \tfrac1{12}(${n(M)})(${n(L)})^2 + (${n(M)})(${n(d)})^2 = ${n(I)}\kgm2$.`,
      params: { M, L, x },
    };
  }),
  gen('inersia', 'inersia-girasi', 'Jari-jari girasi', 2, (g) => {
    const k = g.step(0.1, 0.9, 0.05);
    const M = g.int(2, 20);
    const I = M * k * k;
    return {
      kind: 'num',
      q: r`Sebuah benda tegar bermassa $${M}\un{kg}$ memiliki momen inersia $${n(I, 6)}\kgm2$ terhadap porosnya. Berapa jari-jari girasinya?`,
      value: k,
      unit: 'm',
      explain: r`$I = Mk^2 \Rightarrow k = \sqrt{I/M} = \sqrt{${n(I, 6)}/${M}} = ${n(k)}\un{m}$.`,
      params: { I, M },
    };
  }),
  gen('inersia', 'inersia-banding', 'Membandingkan I dua benda (benar–salah)', 2, (g) => {
    const ia = g.int(0, 3);
    let ib = g.int(0, 2);
    if (ib >= ia) ib++;
    const a = BODIES[ia];
    const b = BODIES[ib];
    const f = g.int(2, 3);
    const sw = g.int(0, 1);
    const ratio = sw ? r`${b.tex} : ${a.tex}` : r`${a.tex} : ${b.tex}`;
    return {
      kind: 'bs',
      q: r`Sebuah ${a.name} dan sebuah ${b.name} homogen mempunyai massa $M$ dan jari-jari $R$ yang sama, masing-masing diputar pada sumbu melalui pusatnya. Tentukan benar atau salah.`,
      stmts: [
        r`Momen inersia ${a.name} lebih besar daripada ${b.name}.`,
        r`Bila jari-jari ${a.name} diperbesar ${f} kali (massa tetap), momen inersianya menjadi ${f * f} kali semula.`,
        r`Bila ${b.name} diputar lebih cepat, momen inersianya bertambah.`,
        r`Perbandingan momen inersia ${a.name} terhadap ${b.name} adalah $${ratio}$.`,
      ],
      ans: [a.k > b.k, true, false, sw === 0],
      explain: r`${a.name}: $I = ${a.tex}MR^2$; ${b.name}: $I = ${b.tex}MR^2$, jadi perbandingannya $${a.tex} : ${b.tex}$. $I \propto R^2$, sehingga $R$ diperbesar ${f} kali membuat $I$ menjadi ${f * f} kali. $I$ hanya bergantung pada massa, bentuk, dan letak sumbu, tidak pada kecepatan putar.`,
      params: { ia, ib, f, sw },
    };
  }),
  gen('inersia', 'inersia-pilih', 'Pilih benda dengan I di atas batas', 3, (g) => {
    const c = g.pick([0.35, 0.45, 0.6, 0.75] as const);
    const order = g.shuffle([0, 1, 2, 3, 4]);
    const opts = order.map((i) => OBJ[i].name);
    const ans = order.flatMap((i, pos) => (OBJ[i].k > c ? [pos] : []));
    return {
      kind: 'multi',
      q: r`Setiap benda homogen berikut bermassa $M$ dan berukuran $R$. Pilih <b>semua</b> benda yang momen inersianya lebih besar daripada $${n(c)}\,MR^2$.`,
      opts,
      ans,
      explain: r`Koefisien $I/(MR^2)$: cincin $1$, bola berongga $\tfrac23 \approx 0{,}67$, silinder pejal $0{,}5$, bola pejal $0{,}4$, batang sepanjang $2R$: $\tfrac1{12}(2R)^2 = \tfrac13 MR^2 \approx 0{,}33$. Pilih yang koefisiennya lebih dari $${n(c)}$.`,
      params: { c, p0: order[0], p1: order[1], p2: order[2], p3: order[3], p4: order[4] },
    };
  }),
  gen('inersia', 'inersia-urut', 'Urutkan momen inersia', 3, (g) => {
    let bs: number[] = [];
    let Ms: number[] = [];
    let Rs: number[] = [];
    let Is: number[] = [];
    // ulangi sampai keempat nilai I cukup berbeda (selisih > 10%)
    for (let tries = 0; tries < 200; tries++) {
      bs = [0, 1, 2, 3].map(() => g.int(0, 3));
      Ms = [0, 1, 2, 3].map(() => g.int(1, 6));
      Rs = [0, 1, 2, 3].map(() => g.step(0.1, 0.5, 0.1));
      Is = bs.map((b, i) => BODIES[b].k * Ms[i] * Rs[i] ** 2);
      const s = [...Is].sort((x, y) => x - y);
      if (s.every((v, i) => i === 0 || v > s[i - 1] * 1.1)) break;
    }
    const items = bs.map((b, i) => r`${BODIES[b].name}, $M = ${Ms[i]}\un{kg}$, $R = ${n(Rs[i] * 100)}\un{cm}$`);
    const ans = [0, 1, 2, 3].sort((i, j) => Is[j] - Is[i]);
    return {
      kind: 'order',
      q: r`Empat benda homogen diputar pada sumbu yang melalui pusatnya. Urutkan momen inersianya dari yang <b>terbesar</b>.`,
      items,
      ans,
      explain: r`$I = kMR^2$: ${bs.map((b, i) => r`$${BODIES[b].tex}(${Ms[i]})(${n(Rs[i])})^2 = ${n(Is[i], 3)}$`).join('; ')} (dalam $\kgm2$).`,
      params: {
        b0: bs[0],
        b1: bs[1],
        b2: bs[2],
        b3: bs[3],
        M0: Ms[0],
        M1: Ms[1],
        M2: Ms[2],
        M3: Ms[3],
        R0: Rs[0],
        R1: Rs[1],
        R2: Rs[2],
        R3: Rs[3],
      },
    };
  }),
];
