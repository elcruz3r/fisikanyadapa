/** Generator kuis elastisitas · kurva (grafik tegangan–regangan). */
import type { Generator } from '../../../content/types';
import { shuffleOpts } from '../../checker';
import { BAHAN, gen, n, r } from './common';

/** Indeks logam (di tabel BAHAN) yang punya batas elastis. */
const LOGAM = ['baja', 'tembaga', 'kuningan', 'aluminium'].map((id) => BAHAN.findIndex((b) => b.id === id));

/** Istilah pada grafik σ–ε dan cirinya. */
const ISTILAH: [string, string][] = [
  ['batas proporsional', r`ujung bagian lurus grafik; sampai titik ini $\sigma$ sebanding $\varepsilon$`],
  ['batas elastis', 'tegangan terbesar yang masih membuat bahan kembali ke panjang semula setelah beban dilepas'],
  ['titik luluh', 'regangan bertambah besar walaupun tegangan hampir tidak naik'],
  ['daerah plastis', 'daerah tempat bahan berubah panjang secara permanen'],
  ['tegangan maksimum (kekuatan tarik)', 'titik tertinggi grafik, tegangan terbesar yang dapat ditahan bahan'],
  ['titik patah', 'titik akhir grafik ketika bahan putus'],
];

/** Pernyataan konseptual: [versi benar, versi salah]. */
const PERNYATAAN: [string, string][] = [
  [
    r`Sebelum batas proporsional, tegangan sebanding dengan regangan.`,
    r`Di daerah plastis, tegangan sebanding dengan regangan.`,
  ],
  [
    r`Kemiringan bagian lurus grafik $\sigma$–$\varepsilon$ sama dengan modulus Young.`,
    r`Kemiringan grafik $\sigma$–$\varepsilon$ di daerah plastis sama dengan modulus Young.`,
  ],
  [
    r`Beban yang dilepas sebelum batas elastis tidak meninggalkan perubahan panjang permanen.`,
    r`Beban yang dilepas di daerah plastis tidak meninggalkan perubahan panjang permanen.`,
  ],
  [r`Bahan getas patah hampir tanpa daerah plastis.`, r`Bahan getas memiliki daerah plastis yang panjang.`],
  [
    r`Saat beban dilepas di daerah plastis, grafik turun sejajar bagian lurus awal.`,
    r`Saat beban dilepas di daerah plastis, grafik turun kembali melalui titik asal.`,
  ],
  [
    r`Pada logam ulet, tegangan saat patah dapat lebih kecil daripada tegangan maksimum.`,
    r`Pada logam ulet, tegangan maksimum selalu terjadi tepat di titik patah.`,
  ],
];

/** Alasan untuk setiap pasangan PERNYATAAN (indeks sama). */
const ALASAN: string[] = [
  r`Hukum Hooke $\sigma = E\varepsilon$ hanya berlaku sampai batas proporsional; di daerah plastis grafik melengkung sehingga tegangan tidak lagi sebanding regangan.`,
  r`Pada bagian lurus $E = \sigma/\varepsilon$, yaitu kemiringan grafik; di daerah plastis kemiringannya jauh lebih kecil dan berubah-ubah, sehingga bukan modulus Young.`,
  r`Di bawah batas elastis bahan kembali ke panjang semula; setelah masuk daerah plastis selalu tersisa perubahan panjang permanen.`,
  r`Bahan getas (misalnya kaca) patah segera setelah batas elastis, hampir tanpa daerah plastis; daerah plastis yang panjang adalah ciri bahan ulet.`,
  r`Saat beban dilepas hanya regangan elastis yang pulih, sehingga grafik turun sejajar bagian lurus awal dan memotong sumbu $\varepsilon$ pada regangan permanen, bukan di titik asal.`,
  r`Setelah tegangan maksimum, logam ulet menyempit (<i>necking</i>) sehingga gaya yang diperlukan turun; titik patah berada di bawah tegangan maksimum.`,
];

export const GENS: Generator[] = [
  gen('kurva', 'kurva-modulus', 'Modulus Young dari kemiringan grafik', 2, (g) => {
    const i = g.pick(LOGAM);
    const b = BAHAN[i];
    const EG = b.E / 1e9; // MPa per 10⁻³
    const emax = Math.max(0.2, Math.floor(((0.9 * b.luluh!) / 1e6 / EG) * 10) / 10);
    const eps = g.step(0.2, emax, 0.1); // ×10⁻³
    const sig = Math.round(EG * eps * 1000) / 1000; // MPa
    return {
      kind: 'num',
      q: r`Bagian lurus grafik tegangan–regangan sebuah kawat logam melalui titik asal dan titik $\varepsilon = ${n(eps)}\times10^{-3}$, $\sigma = ${n(sig)}\un{MPa}$. Berapa modulus Young kawat dalam GPa?`,
      value: sig / eps,
      unit: 'GPa',
      explain: r`$E = \dfrac{\sigma}{\varepsilon} = \dfrac{${n(sig)}\times10^{6}}{${n(eps)}\times10^{-3}} = ${n((sig / eps) * 1e9, 3)}\Pa = ${n(sig / eps, 3)}\GPa$, cocok dengan nilai pendekatan ${b.nama.toLowerCase()}. Ingat $\un{MPa} = 10^{6}\Pa$.`,
      solution: {
        known: [
          [r`Regangan pada titik grafik $\varepsilon$`, r`$${n(eps)}\times10^{-3}$`],
          [r`Tegangan pada titik grafik $\sigma$`, r`$${n(sig)}\un{MPa} = ${n(sig)}\times10^{6}\Pa$`],
        ],
        asked: [r`Modulus Young $E$ (dalam GPa)`],
        steps: [
          r`Pada bagian lurus berlaku hukum Hooke $\sigma = E\varepsilon$, jadi $E$ adalah kemiringan garis. Garis melalui titik asal, sehingga cukup $E = \sigma/\varepsilon$.`,
          r`$E = \dfrac{${n(sig)}\times10^{6}\Pa}{${n(eps)}\times10^{-3}} = ${n((sig / eps) * 1e9, 3)}\Pa$`,
          r`$E = ${n(sig / eps, 3)}\GPa$ (ingat $1\GPa = 10^{9}\Pa$)`,
        ],
        answer: r`$E \approx ${n(sig / eps, 3)}\GPa$`,
        quick: r`Regangan tak bersatuan, jadi $E$ bersatuan sama dengan $\sigma$ (Pa) ✓. Hasilnya cocok dengan nilai pendekatan ${b.nama.toLowerCase()}, $${n(EG)}\GPa$.`,
        mistakes: r`Melupakan faktor $10^{-3}$ pada regangan atau $10^{6}$ pada MPa, atau membalik menjadi $\varepsilon/\sigma$.`,
      },
      params: { i, eps, sig },
    };
  }),
  gen('kurva', 'kurva-istilah', 'Istilah pada grafik tegangan–regangan', 1, (g) => {
    const k = g.int(0, ISTILAH.length - 1);
    const others = g.shuffle(ISTILAH.map((_, j) => j).filter((j) => j !== k)).slice(0, 3);
    const idx = [k, ...others];
    const o = shuffleOpts(
      g,
      idx.map((j) => ISTILAH[j][0]),
      0,
    );
    return {
      kind: 'mc',
      q: r`Pada grafik tegangan–regangan hasil uji tarik, bagian yang bercirikan "${ISTILAH[k][1]}" disebut …`,
      opts: o.opts,
      ans: o.ans[0],
      explain: r`Ciri tersebut adalah ciri <b>${ISTILAH[k][0]}</b>. Pilihan lain punya ciri berbeda: ${others.map((j) => `${ISTILAH[j][0]}: ${ISTILAH[j][1]}`).join('; ')}. Urutan pada logam ulet: batas proporsional → batas elastis → titik luluh → daerah plastis → tegangan maksimum → titik patah.`,
      params: { k, ans: o.ans[0] },
    };
  }),
  gen('kurva', 'kurva-plastis', 'Perpanjangan permanen setelah beban dilepas', 3, (g) => {
    const i = g.pick(LOGAM);
    const b = BAHAN[i];
    const EG = b.E / 1e9;
    const sy = b.luluh! / 1e6;
    const sp = b.patah / 1e6;
    const sig = g.step(Math.ceil(sy / 5) * 5 + 5, Math.floor((0.95 * sp) / 5) * 5, 5); // MPa, di daerah plastis
    const eps = Math.ceil((sig / EG) * 2) / 2 + g.step(2, 20, 1); // ×10⁻³ (regangan plastis 0,2–2%)
    const L0 = g.pick([1, 1.5, 2, 2.5]);
    const perm = L0 * (eps - sig / EG); // mm
    return {
      kind: 'num',
      q: r`Kawat ${b.nama.toLowerCase()} ($E = ${n(EG)}\GPa$, nilai pendekatan) sepanjang $${n(L0)}\un{m}$ ditarik sampai tegangan $${n(sig)}\un{MPa}$ dan regangan $${n(eps)}\times10^{-3}$ (daerah plastis), lalu bebannya dilepas. Berapa pertambahan panjang permanen kawat dalam mm?`,
      value: perm,
      unit: 'mm',
      explain: r`Saat beban dilepas, grafik turun sejajar bagian lurus (kemiringan $E$). Regangan yang pulih $\sigma/E = ${n(sig / EG, 3)}\times10^{-3}$, sehingga regangan sisa $= ${n(eps)} - ${n(sig / EG, 3)} = ${n(eps - sig / EG, 3)}\times10^{-3}$ dan $\Delta L_\text{permanen} = ${n(eps - sig / EG, 3)}\times10^{-3}\times${n(L0)}\un{m} = ${n(perm, 3)}\un{mm}$.`,
      solution: {
        known: [
          [r`Modulus Young $E$`, r`$${n(EG)}\GPa = ${n(EG)}\times10^{9}\Pa$ (pendekatan)`],
          [r`Panjang awal $L_0$`, r`$${n(L0)}\un{m}$`],
          [r`Tegangan saat beban dilepas $\sigma$`, r`$${n(sig)}\un{MPa} = ${n(sig)}\times10^{6}\Pa$`],
          [r`Regangan total $\varepsilon$`, r`$${n(eps)}\times10^{-3}$`],
        ],
        asked: [r`Pertambahan panjang permanen $\Delta L_\text{permanen}$ (dalam mm)`],
        steps: [
          r`Saat beban dilepas, grafik turun sejajar bagian lurus (kemiringan $E$). Yang pulih hanya regangan elastis $\varepsilon_\text{el} = \sigma/E$; sisanya permanen.`,
          r`$\varepsilon_\text{el} = \dfrac{${n(sig)}\times10^{6}\Pa}{${n(EG)}\times10^{9}\Pa} = ${n(sig / EG, 3)}\times10^{-3}$`,
          r`$\varepsilon_\text{sisa} = \varepsilon - \varepsilon_\text{el} = (${n(eps)} - ${n(sig / EG, 3)})\times10^{-3} = ${n(eps - sig / EG, 3)}\times10^{-3}$`,
          r`$\Delta L_\text{permanen} = \varepsilon_\text{sisa}L_0 = (${n(eps - sig / EG, 3)}\times10^{-3})(${n(L0)}\un{m}) = ${n(perm / 1000, 3)}\un{m} = ${n(perm, 3)}\un{mm}$`,
        ],
        answer: r`$\Delta L_\text{permanen} = ${n(perm, 3)}\un{mm}$`,
        quick: r`Hasil lebih kecil daripada pertambahan panjang saat masih ditarik, $\varepsilon L_0 = ${n(L0 * eps, 3)}\un{mm}$ ✓, karena sebagian regangan pulih.`,
        mistakes: r`Menganggap seluruh regangan permanen ($\varepsilon L_0$), atau mengira grafik turun kembali melalui titik asal.`,
      },
      params: { L0, eps, sig, E: EG },
    };
  }),
  gen('kurva', 'kurva-bs', 'Pernyataan tentang grafik σ–ε (benar–salah)', 2, (g) => {
    const pick = g.shuffle(PERNYATAAN.map((_, j) => j)).slice(0, 4);
    let ver = pick.map(() => (g.sign() > 0 ? 0 : 1));
    // campuran benar dan salah
    while (ver.every((v) => v === ver[0])) ver = pick.map(() => (g.sign() > 0 ? 0 : 1));
    return {
      kind: 'bs',
      q: r`Tentukan benar atau salah setiap pernyataan tentang grafik tegangan–regangan berikut.`,
      stmts: pick.map((j, t) => PERNYATAAN[j][ver[t]]),
      ans: ver.map((v) => v === 0),
      explain: pick
        .map((j, t) => `(${t + 1}) ${ALASAN[j]} Jadi pernyataan ${t + 1} ${ver[t] === 0 ? 'benar' : 'salah'}.`)
        .join(' '),
      params: Object.fromEntries(
        pick.flatMap((j, t) => [
          ['s' + t, j],
          ['v' + t, ver[t]],
        ]),
      ),
    };
  }),
  gen('kurva', 'kurva-bandingkan', 'Membandingkan bahan dari grafik (PG kompleks)', 3, (g) => {
    const draw = () =>
      [0, 1, 2].map(() => ({
        E: g.step(20, 200, 10), // GPa (kemiringan)
        s: g.step(100, 600, 25), // MPa (titik tertinggi)
        e: g.step(0.5, 30, 0.5), // % (regangan saat patah)
      }));
    type M = ReturnType<typeof draw>;
    const uniq = (m: M) => (['E', 's', 'e'] as const).every((key) => new Set(m.map((x) => x[key])).size === 3);
    const truth = (m: M) => [
      m[0].E > m[1].E && m[0].E > m[2].E,
      m[1].s > m[0].s && m[1].s > m[2].s,
      m[2].e > m[0].e && m[2].e > m[1].e,
      m[0].E > m[2].E,
      m[1].e > m[0].e,
    ];
    let m = draw();
    for (let t = 0; t < 300 && !(uniq(m) && truth(m).some(Boolean)); t++) m = draw();
    if (!(uniq(m) && truth(m).some(Boolean)))
      m = [
        { E: 200, s: 400, e: 2 },
        { E: 100, s: 500, e: 20 },
        { E: 70, s: 200, e: 25 },
      ];
    const names = ['P', 'Q', 'R'];
    const ans = truth(m)
      .map((v, i) => (v ? i : -1))
      .filter((i) => i >= 0);
    return {
      kind: 'multi',
      q: r`Dari grafik tegangan–regangan tiga bahan terbaca: ${m.map((x, i) => r`${names[i]}: modulus Young $${x.E}\GPa$, tegangan maksimum $${x.s}\un{MPa}$, regangan saat patah $${n(x.e)}\%$`).join('; ')}. Pilih <b>semua</b> pernyataan yang benar.`,
      opts: [
        'P paling kaku.',
        'Q paling kuat.',
        'R paling ulet.',
        'P lebih kaku daripada R.',
        'Q lebih ulet daripada P.',
      ],
      ans,
      explain: (() => {
        const t = truth(m);
        const bs = (ok: boolean) => (ok ? 'benar' : 'salah');
        const list = (key: 'E' | 's' | 'e', u: string) => m.map((x, i) => r`${names[i]} $${n(x[key])}${u}$`).join(', ');
        return r`Kaku ↔ modulus Young (kemiringan awal) besar; kuat ↔ tegangan maksimum besar; ulet ↔ regangan saat patah besar. Modulus Young: ${list('E', r`\GPa`)}. Tegangan maksimum: ${list('s', r`\un{MPa}`)}. Regangan saat patah: ${list('e', r`\%`)}. (1) P paling kaku: ${bs(t[0])}. (2) Q paling kuat: ${bs(t[1])}. (3) R paling ulet: ${bs(t[2])}. (4) $E_P ${m[0].E > m[2].E ? '>' : '<'} E_R$, jadi "P lebih kaku daripada R" ${bs(t[3])}. (5) Regangan patah Q ${m[1].e > m[0].e ? 'lebih besar' : 'lebih kecil'} daripada P, jadi "Q lebih ulet daripada P" ${bs(t[4])}.`;
      })(),
      params: Object.fromEntries(
        m.flatMap((x, i) => [
          ['E' + i, x.E],
          ['s' + i, x.s],
          ['e' + i, x.e],
        ]),
      ),
    };
  }),
  gen('kurva', 'kurva-fdl', 'Modulus Young dari grafik F–ΔL', 3, (g) => {
    const i = g.pick(LOGAM);
    const b = BAHAN[i];
    const A = g.pick([1, 2, 4]); // mm²
    const L0 = g.pick([1, 2, 2.5]);
    const dmax = Math.max(0.1, Math.floor(((0.9 * b.luluh!) / b.E) * L0 * 1e3 * 10) / 10); // mm
    const dL = g.step(0.1, dmax, 0.1);
    const F = (b.E * A * 1e-6 * dL * 1e-3) / L0; // N (desimal berhingga karena L0 ∈ {1; 2; 2,5})
    const E = (F * L0) / (A * 1e-6 * dL * 1e-3);
    return {
      kind: 'num',
      q: r`Grafik gaya $F$ terhadap pertambahan panjang $\Delta L$ sebuah kawat ($L_0 = ${n(L0)}\un{m}$, $A = ${n(A)}\un{mm^2}$) berupa garis lurus dari titik asal melalui titik $(${n(dL)}\un{mm};\ ${n(F, 5)}\un{N})$. Berapa modulus Young kawat dalam GPa?`,
      value: E / 1e9,
      unit: 'GPa',
      explain: r`Kemiringan $k = \dfrac{F}{\Delta L} = \dfrac{${n(F)}}{${n(dL)}\times10^{-3}} = ${n(F / (dL * 1e-3), 3)}\Npm$ dan $k = \dfrac{EA}{L_0}$, jadi $E = \dfrac{kL_0}{A} = ${n(E, 3)}\Pa \approx ${n(E / 1e9, 3)}\GPa$ (${b.nama.toLowerCase()}).`,
      solution: {
        known: [
          [r`Panjang awal $L_0$`, r`$${n(L0)}\un{m}$`],
          [r`Luas penampang $A$`, r`$${n(A)}\un{mm^2} = ${n(A)}\times10^{-6}\un{m^2}$`],
          [r`Titik pada grafik`, r`$\Delta L = ${n(dL)}\un{mm} = ${n(dL)}\times10^{-3}\un{m}$, $F = ${n(F, 5)}\un{N}$`],
        ],
        asked: [r`Modulus Young $E$ (dalam GPa)`],
        steps: [
          r`Kemiringan grafik $F$–$\Delta L$ adalah konstanta kawat: $k = \dfrac{F}{\Delta L} = \dfrac{${n(F, 5)}\un{N}}{${n(dL)}\times10^{-3}\un{m}} = ${n(F / (dL * 1e-3), 3)}\Npm$.`,
          r`Kawat berperilaku seperti pegas dengan $k = \dfrac{EA}{L_0}$, sehingga $E = \dfrac{kL_0}{A}$.`,
          r`$E = \dfrac{(${n(F / (dL * 1e-3), 3)}\Npm)(${n(L0)}\un{m})}{${n(A)}\times10^{-6}\un{m^2}} = ${n(E, 3)}\Pa = ${n(E / 1e9, 3)}\GPa$`,
        ],
        answer: r`$E \approx ${n(E / 1e9, 3)}\GPa$`,
        quick: r`Hasilnya cocok dengan nilai pendekatan ${b.nama.toLowerCase()}, $${n(b.E / 1e9)}\GPa$ ✓.`,
        mistakes: r`Mengira kemiringan grafik $F$–$\Delta L$ langsung sama dengan $E$. Kemiringan itu masih harus dikali $L_0/A$; jangan lupa juga $\un{mm} \to \un{m}$ dan $\un{mm^2} \to \un{m^2}$.`,
      },
      params: { i, F, dL, L0, A },
    };
  }),
];
