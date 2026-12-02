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
      solution: {
        known: [
          [r`Panjang batang AB`, r`$${L}\un{m}$ (massa batang diabaikan)`],
          [
            r`Partikel`,
            r`$m_1 = ${n(m1)}\un{kg}$ di A, $m_2 = ${n(m2)}\un{kg}$ pada $${n(x2)}\un{m}$ dari A, $m_3 = ${n(m3)}\un{kg}$ di B`,
          ],
          [r`Sumbu putar`, r`tegak lurus batang, $${n(xs)}\un{m}$ dari A`],
        ],
        asked: [r`Momen inersia sistem $I$ terhadap sumbu`],
        steps: [
          r`Momen inersia sistem partikel adalah jumlah $mr^2$, dengan $r$ jarak tiap partikel ke <b>sumbu putar</b> (bukan ke ujung A).`,
          r`$r_1 = ${n(xs)}\un{m}$, $r_2 = |${n(x2)} - ${n(xs)}|\un{m} = ${n(Math.abs(x2 - xs))}\un{m}$, $r_3 = ${L} - ${n(xs)} = ${n(L - xs)}\un{m}$`,
          r`$I = m_1r_1^2 + m_2r_2^2 + m_3r_3^2 = (${n(m1)})(${n(xs)})^2 + (${n(m2)})(${n(Math.abs(x2 - xs))})^2 + (${n(m3)})(${n(L - xs)})^2$`,
          r`$I = ${n(m1 * xs ** 2)} + ${n(m2 * (x2 - xs) ** 2)} + ${n(m3 * (L - xs) ** 2)} = ${n(I)}\kgm2$`,
        ],
        answer: r`$I = ${n(I)}\kgm2$`,
        quick: r`$I$ tidak mungkin melebihi $(\Sigma m)\,r_{\max}^2 = (${n(m1 + m2 + m3)})(${n(Math.max(xs, L - xs))})^2 = ${n((m1 + m2 + m3) * Math.max(xs, L - xs) ** 2)}\kgm2$ ✓. Partikel yang tepat berada di sumbu tidak menyumbang $I$.`,
        mistakes: r`Memakai jarak partikel dari ujung A, padahal yang dipakai jarak ke sumbu putar; atau lupa mengkuadratkan $r$.`,
      },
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
      solution: {
        known: [
          [r`Benda`, r`${b.name} homogen, sumbu melalui pusat`],
          [r`Massa $M$`, r`$${n(M)}\un{kg}$`],
          [r`Jari-jari $R$`, r`$${n(Rcm)}\un{cm} = ${n(R)}\un{m}$`],
        ],
        asked: [r`Momen inersia $I$`],
        steps: [
          r`Untuk ${b.name} terhadap sumbu yang melalui pusatnya berlaku $I = ${b.k === 1 ? '' : b.tex}MR^2$.`,
          r`$I = ${b.k === 1 ? '' : b.tex}(${n(M)}\un{kg})(${n(R)}\un{m})^2 = ${b.k === 1 ? '' : b.tex}(${n(M)})(${n(R * R)})$`,
          r`$I = ${n(I, 3)}\kgm2$`,
        ],
        answer: r`$I = ${n(I, 3)}\kgm2$`,
        answerValue: I,
        quick: r`Satuan $\un{kg}\cdot\un{m^2} = \kgm2$ ✓. Nilainya ${b.k === 1 ? 'sama dengan' : 'lebih kecil daripada'} $MR^2 = ${n(M * R * R, 3)}\kgm2$, karena ${b.k === 1 ? 'seluruh massa cincin berada pada jarak $R$' : 'sebagian massa berada lebih dekat ke sumbu'}.`,
        mistakes: r`Memakai $R = ${n(Rcm)}$ (cm) langsung, lupa mengkuadratkan $R$, atau memakai koefisien benda lain.`,
      },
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
      solution: {
        known: [
          [r`Massa batang $M$`, r`$${n(M)}\un{kg}$`],
          [r`Panjang batang $L$`, r`$${n(L)}\un{m}$`],
          [r`Letak sumbu`, r`tegak lurus batang, $${n(x)}\un{m}$ dari salah satu ujung`],
        ],
        asked: [r`Momen inersia $I$ terhadap sumbu tersebut`],
        steps: [
          r`Rumus $\tfrac1{12}ML^2$ hanya berlaku untuk sumbu melalui pusat massa (tengah batang). Sumbu ini bergeser sejauh $d$ dari pusat massa, jadi pakai teorema sumbu sejajar $I = I_\text{pm} + Md^2$.`,
          r`$d = |${n(x)} - ${n(L / 2)}|\un{m} = ${n(d)}\un{m}$`,
          r`$I_\text{pm} = \tfrac1{12}ML^2 = \tfrac1{12}(${n(M)}\un{kg})(${n(L)}\un{m})^2 = ${n((M * L * L) / 12)}\kgm2$`,
          r`$I = ${n((M * L * L) / 12)} + (${n(M)})(${n(d)})^2 = ${n(I)}\kgm2$`,
        ],
        answer: r`$I = ${n(I)}\kgm2$`,
        quick: r`Nilai $I$ harus di antara $\tfrac1{12}ML^2 = ${n((M * L * L) / 12)}\kgm2$ (sumbu di tengah) dan $\tfrac13 ML^2 = ${n((M * L * L) / 3)}\kgm2$ (sumbu di ujung) ✓.`,
        mistakes: r`Memakai $x = ${n(x)}\un{m}$ (jarak dari ujung) sebagai $d$. Pada teorema sumbu sejajar, $d$ adalah jarak sumbu ke pusat massa.`,
      },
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
      solution: {
        known: [
          [r`Massa $M$`, r`$${M}\un{kg}$`],
          [r`Momen inersia $I$`, r`$${n(I, 6)}\kgm2$`],
        ],
        asked: [r`Jari-jari girasi $k$`],
        steps: [
          r`Jari-jari girasi adalah jarak dari sumbu tempat seluruh massa benda dapat dianggap terkumpul, sehingga $I = Mk^2$.`,
          r`$k^2 = \dfrac{I}{M} = \dfrac{${n(I, 6)}\kgm2}{${M}\un{kg}} = ${n(k * k)}\un{m^2}$`,
          r`$k = \sqrt{${n(k * k)}\un{m^2}} = ${n(k)}\un{m}$`,
        ],
        answer: r`$k = ${n(k)}\un{m}$`,
        quick: r`Cek balik: $Mk^2 = (${M})(${n(k)})^2 = ${n(M * k * k, 6)}\kgm2$, sama dengan $I$ ✓. Satuan $\sqrt{\un{kg\,m^2}/\un{kg}} = \un{m}$ ✓.`,
        mistakes: r`Lupa mengakarkan sehingga menjawab $${n(k * k)}$. Hasil $I/M$ adalah $k^2$, bukan $k$.`,
      },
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
      explain: r`(1) Untuk ${a.name} $I = ${a.tex}MR^2$, sedangkan untuk ${b.name} $I = ${b.tex}MR^2$. Dengan $M$ dan $R$ sama, koefisien ${a.name} ${a.k > b.k ? 'lebih besar' : 'lebih kecil'}, jadi pernyataan 1 ${a.k > b.k ? 'benar' : 'salah'}. (2) $I \propto R^2$, sehingga $R$ diperbesar ${f} kali membuat $I$ menjadi $${f}^2 = ${f * f}$ kali: benar. (3) $I$ hanya bergantung pada massa, bentuk (sebaran massa), dan letak sumbu, tidak pada kecepatan putar: salah. (4) Perbandingan ${a.name} terhadap ${b.name} adalah $${a.tex} : ${b.tex}$, jadi pernyataan 4 ${sw === 0 ? 'benar' : 'salah (urutannya terbalik)'}.`,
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
      explain: r`Bandingkan koefisien $I/(MR^2)$ tiap benda: cincin $1$, bola berongga $\tfrac23 \approx 0{,}67$, silinder pejal $\tfrac12 = 0{,}5$, bola pejal $\tfrac25 = 0{,}4$, dan batang sepanjang $2R$: $\tfrac1{12}M(2R)^2 = \tfrac13 MR^2 \approx 0{,}33$. Makin banyak massa yang jauh dari sumbu, makin besar koefisiennya. Yang koefisiennya lebih dari $${n(c)}$: ${OBJ.filter(
        (o) => o.k > c,
      )
        .map((o) => o.name)
        .join('; ')}.`,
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
      explain: r`Hitung $I = kMR^2$ untuk tiap benda dengan $R$ dalam meter: ${bs.map((b, i) => r`${BODIES[b].name} $${BODIES[b].tex}(${Ms[i]})(${n(Rs[i])})^2 = ${n(Is[i], 3)}\kgm2$`).join('; ')}. Urutan dari yang terbesar: $${ans.map((i) => n(Is[i], 3)).join(r` \gt `)}\kgm2$. Karena $R$ dikuadratkan, jari-jari lebih berpengaruh daripada massa.`,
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
