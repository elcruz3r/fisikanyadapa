/** Generator kuis keseimbangan · batang. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { gen, n, r } from './common';

const G = 10;

export const GENS: Generator[] = [
  gen('batang', 'batang-normal', 'Gaya normal dua penyangga', 2, (g) => {
    const L = g.int(3, 6);
    const mp = g.step(10, 40, 5);
    const mb = g.step(20, 80, 5);
    let x = g.step(0.5, L - 0.5, 0.5);
    if (x === L / 2) x = L / 2 + 0.5;
    const which = g.int(0, 1); // 0: tanya N_A, 1: tanya N_B
    const wp = mp * G;
    const wb = mb * G;
    const NB = (wp * (L / 2) + wb * x) / L;
    const NA = wp + wb - NB;
    const ask = which ? 'B' : 'A';
    const oth = which ? 'A' : 'B';
    const piv = oth;
    const arm = which ? x : L - x;
    const val = which ? NB : NA;
    return {
      kind: 'num',
      q: r`Papan homogen AB sepanjang $${L}\un{m}$ bermassa $${n(mp)}\un{kg}$ ditumpu pada kedua ujungnya. Beban $${n(mb)}\un{kg}$ diletakkan $${n(x)}\un{m}$ dari A. Berapa gaya normal penyangga ${ask}? ($g = 10\mss$)`,
      value: which ? NB : NA,
      unit: 'N',
      explain: which
        ? r`Poros di A: $N_B(${L}) = ${n(wp)}(${n(L / 2)}) + ${n(wb)}(${n(x)}) \Rightarrow N_B = ${n(NB)}\un{N}$.`
        : r`Poros di B: $N_A(${L}) = ${n(wp)}(${n(L / 2)}) + ${n(wb)}(${n(L - x)}) \Rightarrow N_A = ${n(NA)}\un{N}$. Penyangga yang lebih dekat ke beban menahan lebih banyak.`,
      solution: {
        known: [
          [r`Papan`, r`$L = ${L}\un{m}$, $m_p = ${n(mp)}\un{kg}$ → $w_p = ${n(wp)}\un{N}$ di tengah`],
          [r`Beban`, r`$m_b = ${n(mb)}\un{kg}$ → $w_b = ${n(wb)}\un{N}$, $${n(x)}\un{m}$ dari A`],
          [r`$g$`, r`$10\mss$`],
        ],
        asked: [r`Gaya normal $N_${ask}$`],
        steps: [
          r`Gaya pada papan: $w_p$ di tengah ($${n(L / 2)}\un{m}$ dari A), $w_b$ di $${n(x)}\un{m}$ dari A, serta $N_A$ dan $N_B$ ke atas di kedua ujung.`,
          r`Pilih poros di ${piv} agar $N_${oth}$ tidak muncul. Lengan beban terhadap ${piv}: $${n(arm)}\un{m}$. $\Sigma\tau_${piv} = 0$: $N_${ask}(${L}) = (${n(wp)})(${n(L / 2)}) + (${n(wb)})(${n(arm)})$`,
          r`$N_${ask} = \dfrac{${n(wp * (L / 2) + wb * arm)}\Nm}{${L}\un{m}} = ${n(val)}\un{N}$`,
        ],
        answer: r`$N_${ask} = ${n(val)}\un{N}$`,
        quick: r`$\Sigma F_y = 0$: $N_${oth} = ${n(wp + wb)} - ${n(val)} = ${n(wp + wb - val)}\un{N}$, positif ✓. Penyangga yang lebih dekat ke beban menahan lebih banyak.`,
        mistakes: which
          ? r`Lupa berat papan sendiri yang bekerja di tengah, atau membagi berat sama rata ke kedua penyangga.`
          : r`Poros di B, jadi lengan beban adalah $${n(L - x)}\un{m}$, bukan $${n(x)}\un{m}$. Kesalahan lain: lupa berat papan sendiri.`,
      },
      params: { L, mp, mb, x, which },
    };
  }),
  gen('batang', 'batang-jungkat', 'Posisi anak pada jungkat-jungkit', 1, (g) => {
    const m1 = g.step(20, 50, 5);
    let m2 = g.step(20, 60, 5);
    if (m2 === m1) m2 = m1 + 5;
    const x1 = g.step(0.75, 2, 0.25);
    const x2 = (m1 * x1) / m2;
    const o = numOptions(g, x2, 'm', [(m2 * x1) / m1, x1, (m1 * x1) / (m1 + m2)], 4, 3);
    return {
      kind: 'mc',
      q: r`Jungkat-jungkit ringan bertumpu di tengah. Anak bermassa $${n(m1)}\un{kg}$ duduk $${n(x1)}\un{m}$ di kiri tumpuan. Agar seimbang, anak bermassa $${n(m2)}\un{kg}$ harus duduk di kanan tumpuan pada jarak …`,
      ...o,
      explain: r`$\Sigma\tau = 0$: $m_1x_1 = m_2x_2 \Rightarrow x_2 = \dfrac{(${n(m1)})(${n(x1)})}{${n(m2)}} = ${n(x2, 3)}\un{m}$. Anak yang lebih berat duduk lebih dekat ke tumpuan.`,
      solution: {
        known: [
          [r`Anak 1`, r`$m_1 = ${n(m1)}\un{kg}$, $x_1 = ${n(x1)}\un{m}$ di kiri tumpuan`],
          [r`Anak 2`, r`$m_2 = ${n(m2)}\un{kg}$ di kanan tumpuan`],
        ],
        asked: [r`Jarak $x_2$ anak 2 dari tumpuan`],
        steps: [
          r`Tumpuan dijadikan poros. Berat anak 1 memutar berlawanan jarum jam, berat anak 2 searah jarum jam; papan ringan sehingga beratnya diabaikan.`,
          r`$\Sigma\tau = 0$: $m_1g\,x_1 = m_2g\,x_2$; $g$ saling coret sehingga $m_1x_1 = m_2x_2$.`,
          r`$x_2 = \dfrac{(${n(m1)}\un{kg})(${n(x1)}\un{m})}{${n(m2)}\un{kg}} = ${n(x2, 3)}\un{m}$`,
        ],
        answer: r`$x_2 = ${n(x2, 3)}\un{m}$`,
        quick:
          m2 > m1
            ? r`Anak kanan lebih berat, jadi harus duduk lebih dekat ke tumpuan: $${n(x2, 3)}\un{m} < ${n(x1)}\un{m}$ ✓.`
            : r`Anak kanan lebih ringan, jadi harus duduk lebih jauh dari tumpuan: $${n(x2, 3)}\un{m} > ${n(x1)}\un{m}$ ✓.`,
        mistakes: r`Membalik perbandingan menjadi $x_2 = m_2x_1/m_1$, sehingga anak yang lebih berat justru duduk lebih jauh.`,
      },
      params: { m1, m2, x1 },
    };
  }),
  gen('batang', 'batang-berjalan', 'Orang berjalan di papan: mulai terangkat', 3, (g) => {
    const draw = () => {
      const L = g.pick([4, 5, 6, 8]);
      const o = g.step(1, L / 2 - 0.5, 0.5);
      const mp = g.step(20, 60, 5);
      const mo = g.step(40, 80, 5);
      const d = (mp * (L / 2 - o)) / mo;
      return { L, o, mp, mo, d };
    };
    let s = draw();
    for (let t = 0; t < 100 && !(s.d > 0.05 && s.d < s.o - 0.05); t++) s = draw();
    if (!(s.d > 0.05 && s.d < s.o - 0.05)) s = { L: 6, o: 2, mp: 30, mo: 60, d: 0.5 };
    const { L, o, mp, mo, d } = s;
    const c = L - o;
    const x = c + d;
    return {
      kind: 'num',
      q: r`Papan homogen sepanjang $${L}\un{m}$ bermassa $${n(mp)}\un{kg}$ ditumpu di ujung kiri A dan di titik C yang berjarak $${n(c)}\un{m}$ dari A. Seorang anak bermassa $${n(mo)}\un{kg}$ berjalan dari A ke kanan. Sampai berapa meter dari A ia dapat berjalan sebelum papan mulai terangkat di A?`,
      value: x,
      unit: 'm',
      explain: r`Papan mulai terangkat saat $N_A = 0$. Torsi terhadap C: $m_o g\,d = m_p g\,(${n(c)} - ${n(L / 2)}) \Rightarrow d = ${n(d)}\un{m}$ melewati C, jadi $x = ${n(c)} + ${n(d)} = ${n(x)}\un{m}$ dari A.`,
      solution: {
        known: [
          [r`Papan`, r`$L = ${L}\un{m}$, $m_p = ${n(mp)}\un{kg}$, berat di tengah ($${n(L / 2)}\un{m}$ dari A)`],
          [r`Tumpuan`, r`A ($x = 0$) dan C ($x = ${n(c)}\un{m}$)`],
          [r`Anak`, r`$m_o = ${n(mo)}\un{kg}$`],
        ],
        asked: [r`Jarak terjauh $x$ dari A sebelum papan terangkat di A`],
        steps: [
          r`Saat papan tepat akan terangkat di A, $N_A = 0$ dan papan hanya bertumpu di C. Pilih poros di C.`,
          r`Berat papan bekerja $${n(c)} - ${n(L / 2)} = ${n(L / 2 - o)}\un{m}$ di kiri C, sedangkan anak berada $d$ di kanan C.`,
          r`$\Sigma\tau_C = 0$: $m_o g\,d = m_p g(${n(L / 2 - o)}) \Rightarrow d = \dfrac{(${n(mp)}\un{kg})(${n(L / 2 - o)}\un{m})}{${n(mo)}\un{kg}} = ${n(d)}\un{m}$`,
          r`Jarak dari A: $x = ${n(c)} + ${n(d)} = ${n(x)}\un{m}$`,
        ],
        answer: r`$x = ${n(x)}\un{m}$ dari A`,
        quick: r`$d = ${n(d)}\un{m}$ lebih kecil dari panjang papan di kanan C ($${n(o)}\un{m}$), jadi anak memang masih di atas papan saat papan mulai terangkat ✓.`,
        mistakes: r`Menjawab $d$ saja (jarak dari C) padahal yang ditanya jarak dari A, atau mengukur lengan berat papan dari A, bukan dari C.`,
      },
      params: { L, o, mp, mo },
    };
  }),
  gen('batang', 'batang-menonjol', 'Papan menonjol keluar meja', 3, (g) => {
    const draw = () => {
      const L = g.step(2, 5, 0.5);
      const a = g.step(0.5, L / 2 - 0.25, 0.25);
      const M = g.step(20, 60, 5);
      const m = g.step(40, 80, 5);
      const d = (M * (L / 2 - a)) / m;
      return { L, a, M, m, d };
    };
    let s = draw();
    for (let t = 0; t < 100 && !(s.d > 0.05 && s.d < s.a - 0.02); t++) s = draw();
    if (!(s.d > 0.05 && s.d < s.a - 0.02)) s = { L: 3, a: 1, M: 40, m: 50, d: 0.4 };
    const { L, a, M, m, d } = s;
    const o = numOptions(g, d, 'm', [(M * (L / 2)) / m, (M * (L / 2 - a)) / (M + m), (m * (L / 2 - a)) / M], 4, 3);
    return {
      kind: 'mc',
      q: r`Papan homogen sepanjang $${n(L)}\un{m}$ bermassa $${n(M)}\un{kg}$ diletakkan di atas meja dengan $${n(a)}\un{m}$ bagiannya menonjol keluar tepi meja. Orang bermassa $${n(m)}\un{kg}$ berjalan ke arah ujung yang menonjol. Seberapa jauh ia dapat melewati tepi meja sebelum papan terjungkit?`,
      ...o,
      explain: r`Saat akan terjungkit, papan hanya bertumpu di tepi meja. Titik berat papan berada $${n(L / 2)} - ${n(a)} = ${n(L / 2 - a)}\un{m}$ dari tepi: $m\,d = M(${n(L / 2 - a)}) \Rightarrow d = ${n(d, 3)}\un{m}$.`,
      solution: {
        known: [
          [r`Papan`, r`$L = ${n(L)}\un{m}$, $M = ${n(M)}\un{kg}$, berat di tengah`],
          [r`Bagian menonjol`, r`$a = ${n(a)}\un{m}$`],
          [r`Orang`, r`$m = ${n(m)}\un{kg}$`],
        ],
        asked: [r`Jarak $d$ orang melewati tepi meja saat papan tepat akan terjungkit`],
        steps: [
          r`Saat tepat akan terjungkit, papan hanya bertumpu di tepi meja. Tepi meja dijadikan poros.`,
          r`Titik berat papan berada $\tfrac{L}{2} - a = ${n(L / 2)} - ${n(a)} = ${n(L / 2 - a)}\un{m}$ dari tepi, di sisi meja.`,
          r`$\Sigma\tau_{\text{tepi}} = 0$: $mg\,d = Mg(${n(L / 2 - a)}) \Rightarrow d = \dfrac{(${n(M)}\un{kg})(${n(L / 2 - a)}\un{m})}{${n(m)}\un{kg}} = ${n(d, 3)}\un{m}$`,
        ],
        answer: r`$d = ${n(d, 3)}\un{m}$ dari tepi meja`,
        quick: r`$d = ${n(d, 3)}\un{m}$ lebih kecil dari $a = ${n(a)}\un{m}$, jadi papan terjungkit sebelum orang mencapai ujungnya ✓.`,
        mistakes: r`Mengukur lengan berat papan dari ujung papan ($\tfrac{L}{2}$) alih-alih dari tepi meja yang menjadi poros.`,
      },
      params: { L, a, M, m },
    };
  }),
  gen('batang', 'batang-pernyataan', 'Pernyataan gaya normal penyangga (B–S)', 2, (g) => {
    const L = g.int(3, 6);
    const mp = g.step(10, 40, 5);
    const mb = g.step(20, 80, 5);
    let x = g.step(0.5, L - 0.5, 0.5);
    if (x === L / 2) x = L / 2 - 0.5;
    const NB = (mp * G * (L / 2) + mb * G * x) / L;
    const fake = g.sign() > 0;
    // nilai yang ditampilkan: benar, atau salah (pembagian terbalik, kesalahan umum)
    const NBwrong = (mp * G * (L / 2) + mb * G * (L - x)) / L;
    const shown = fake ? NBwrong : NB;
    return {
      kind: 'bs',
      q: r`Papan homogen AB sepanjang $${L}\un{m}$ bermassa $${n(mp)}\un{kg}$ ditumpu pada kedua ujungnya. Beban $${n(mb)}\un{kg}$ diletakkan $${n(x)}\un{m}$ dari A. Tentukan benar atau salah. ($g = 10\mss$)`,
      stmts: [
        r`Gaya normal di A lebih besar daripada gaya normal di B.`,
        r`Jumlah kedua gaya normal sama dengan $${n((mp + mb) * G)}\un{N}$.`,
        r`Gaya normal di B besarnya $${n(shown)}\un{N}$.`,
        r`Bila beban dipindah tepat ke atas penyangga B, gaya normal di A tinggal setengah berat papan.`,
      ],
      ans: [x < L / 2, true, !fake, true],
      explain: r`(1) Penyangga yang lebih dekat ke beban menahan lebih banyak. Beban berada $${n(x)}\un{m}$ dari A, ${x < L / 2 ? 'lebih dekat ke A' : 'lebih dekat ke B'}, jadi pernyataan 1 ${x < L / 2 ? 'benar' : 'salah'}. (2) $\Sigma F_y = 0$: $N_A + N_B = w_p + w_b = ${n((mp + mb) * G)}\un{N}$, jadi pernyataan 2 benar. (3) Poros di A: $N_B = \dfrac{${n(mp * G)}(${n(L / 2)}) + ${n(mb * G)}(${n(x)})}{${L}} = ${n(NB)}\un{N}$, jadi pernyataan 3 ${fake ? 'salah (nilai yang ditampilkan berasal dari lengan beban yang tertukar)' : 'benar'}. (4) Bila beban tepat di atas B, lengannya terhadap B nol sehingga beban seluruhnya ditahan B, dan $N_A = \tfrac12 w_p = ${n((mp * G) / 2)}\un{N}$: benar.`,
      params: { L, mp, mb, x, shown },
    };
  }),
  gen('batang', 'batang-urut', 'Urutkan gaya normal untuk beberapa posisi beban', 3, (g) => {
    const L = g.int(4, 6);
    const mp = g.step(10, 30, 5);
    const draw = () => [0, 1, 2, 3].map(() => ({ m: g.step(20, 80, 10), x: g.step(0.5, L - 0.5, 0.5) }));
    const NA = (c: { m: number; x: number }) => (mp * G) / 2 + (c.m * G * (L - c.x)) / L;
    const distinct = (cs: { m: number; x: number }[]) =>
      cs.every((a, i) => cs.every((b, j) => i === j || Math.abs(NA(a) - NA(b)) > 5));
    let cs = draw();
    for (let t = 0; t < 200 && !distinct(cs); t++) cs = draw();
    if (!distinct(cs))
      cs = [
        { m: 20, x: 1 },
        { m: 40, x: 2 },
        { m: 60, x: 1 },
        { m: 80, x: 3 },
      ];
    const ans = cs.map((_, i) => i).sort((i, j) => NA(cs[j]) - NA(cs[i]));
    const p: Record<string, number> = { L, mp };
    cs.forEach((c, i) => {
      p['m' + i] = c.m;
      p['x' + i] = c.x;
    });
    return {
      kind: 'order',
      q: r`Papan homogen AB sepanjang $${L}\un{m}$ bermassa $${n(mp)}\un{kg}$ ditumpu di kedua ujungnya. Pada setiap keadaan berikut, satu beban diletakkan di atas papan. Urutkan gaya normal penyangga <b>A</b> dari yang <b>terbesar</b>.`,
      items: cs.map((c) => r`Beban $${n(c.m)}\un{kg}$ pada $${n(c.x)}\un{m}$ dari A`),
      ans,
      explain: r`Poros di B: $N_A L = w_p\tfrac{L}{2} + w(L - x)$, sehingga $N_A = \tfrac12 w_p + w\dfrac{L - x}{L}$. Suku pertama sama untuk semua keadaan, jadi yang menentukan adalah hasil kali berat beban dengan jaraknya ke B. Nilainya: ${cs.map((c) => r`$${n(NA(c))}\un{N}$`).join(', ')} (sesuai urutan pilihan), sehingga urutan dari terbesar: ${ans.map((i) => r`beban $${n(cs[i].m)}\un{kg}$ di $${n(cs[i].x)}\un{m}$`).join(' → ')}.`,
      params: p,
    };
  }),
];
