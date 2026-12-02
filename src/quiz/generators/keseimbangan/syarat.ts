/** Generator kuis keseimbangan · syarat. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { gen, n, r } from './common';

const NEQ = r`\neq`;

export const GENS: Generator[] = [
  gen('syarat', 'syarat-bs', 'Syarat keseimbangan (benar–salah)', 1, (g) => {
    // 0: ΣF = 0, Στ = 0 · 1: hanya ΣF = 0 · 2: hanya Στ = 0 · 3: keduanya tidak nol
    const mode = g.int(0, 3);
    const zF = mode <= 1;
    const zT = mode === 0 || mode === 2;
    const F = zF ? 0 : g.step(5, 60, 5);
    const T = zT ? 0 : g.step(2, 40, 2);
    return {
      kind: 'bs',
      q: r`Pada sebuah benda tegar yang mula-mula diam bekerja beberapa gaya. Resultan gayanya $\Sigma F = ${n(F)}\un{N}$ dan torsi resultan terhadap pusat massanya $\Sigma\tau = ${n(T)}\Nm$. Tentukan benar atau salah.`,
      stmts: [
        r`Benda berada dalam keseimbangan translasi.`,
        r`Benda berada dalam keseimbangan rotasi.`,
        r`Benda tetap diam (keseimbangan statis).`,
        r`Torsi resultan terhadap titik lain mana pun juga bernilai $${n(T)}\Nm$.`,
        r`Pusat massa benda mengalami percepatan.`,
      ],
      ans: [zF, zT, zF && zT, zF, !zF],
      explain: r`Di sini $\Sigma F ${zF ? '=' : NEQ} 0$ dan $\Sigma\tau ${zT ? '=' : NEQ} 0$. (1) Keseimbangan translasi berarti $\Sigma F = 0$, jadi pernyataan 1 ${zF ? 'benar' : 'salah'}. (2) Keseimbangan rotasi berarti $\Sigma\tau = 0$, jadi pernyataan 2 ${zT ? 'benar' : 'salah'}. (3) Benda yang mula-mula diam tetap diam hanya bila kedua syarat terpenuhi sekaligus, jadi pernyataan 3 ${zF && zT ? 'benar' : 'salah'}. (4) Torsi resultan bernilai sama terhadap semua titik hanya bila $\Sigma F = 0$ (gaya-gayanya setara kopel); bila $\Sigma F \neq 0$, nilainya bergantung pada titik acuan. Jadi pernyataan 4 ${zF ? 'benar' : 'salah'}. (5) Menurut hukum II Newton $a_{pm} = \Sigma F/m$, sehingga pusat massa dipercepat tepat bila $\Sigma F \neq 0$. Jadi pernyataan 5 ${zF ? 'salah' : 'benar'}.`,
      params: { F, T },
    };
  }),
  gen('syarat', 'syarat-penyeimbang', 'Letak gaya penyeimbang pada batang', 2, (g) => {
    const L = g.int(4, 10);
    const x1 = g.int(0, L - 2);
    const x2 = g.int(x1 + 1, L);
    const F1 = g.step(10, 120, 10);
    const F2 = g.step(10, 120, 10);
    const F = F1 + F2;
    const x = (F1 * x1 + F2 * x2) / F;
    return {
      kind: 'num',
      q: r`Batang ringan AB panjangnya $${L}\un{m}$. Gaya $${n(F1)}\un{N}$ ke bawah bekerja $${x1}\un{m}$ dari A dan gaya $${n(F2)}\un{N}$ ke bawah bekerja $${x2}\un{m}$ dari A. Satu gaya tegak ke atas akan dipasang agar batang seimbang. Pada jarak berapa dari A gaya itu harus bekerja?`,
      value: x,
      unit: 'm',
      explain: r`$\Sigma F = 0 \Rightarrow F = ${n(F1)} + ${n(F2)} = ${n(F)}\un{N}$. $\Sigma\tau_A = 0 \Rightarrow F\,x = (${n(F1)})(${x1}) + (${n(F2)})(${x2}) \Rightarrow x = \dfrac{${n(F1 * x1 + F2 * x2)}}{${n(F)}} = ${n(x)}\un{m}$.`,
      solution: {
        known: [
          [r`$F_1$`, r`$${n(F1)}\un{N}$ ke bawah, $x_1 = ${x1}\un{m}$ dari A`],
          [r`$F_2$`, r`$${n(F2)}\un{N}$ ke bawah, $x_2 = ${x2}\un{m}$ dari A`],
          [r`Batang`, r`ringan, panjang $${L}\un{m}$`],
        ],
        asked: [r`Jarak $x$ gaya penyeimbang $F$ (ke atas) dari A`],
        steps: [
          r`Gaya penyeimbang harus menahan kedua gaya ke bawah sekaligus meniadakan torsinya. Mulai dari $\Sigma F_y = 0$: $F = F_1 + F_2 = ${n(F1)} + ${n(F2)} = ${n(F)}\un{N}$.`,
          r`Pilih poros di A, lalu $\Sigma\tau_A = 0$: $F\,x = F_1x_1 + F_2x_2 = (${n(F1)})(${x1}) + (${n(F2)})(${x2}) = ${n(F1 * x1 + F2 * x2)}\Nm$`,
          r`$x = \dfrac{${n(F1 * x1 + F2 * x2)}\Nm}{${n(F)}\un{N}} = ${n(x)}\un{m}$`,
        ],
        answer: r`$x = ${n(x)}\un{m}$ dari A`,
        quick: r`Cek torsi terhadap titik $x$: $F_1(x - x_1) = ${n(F1 * (x - x1))}\Nm$ dan $F_2(x_2 - x) = ${n(F2 * (x2 - x))}\Nm$, sama besar ✓. Titiknya juga berada di antara kedua gaya.`,
        mistakes: r`Lupa bahwa besar gaya penyeimbang harus $F_1 + F_2$, atau langsung menaruhnya di tengah batang tanpa menghitung torsi.`,
      },
      params: { L, x1, x2, F1, F2 },
    };
  }),
  gen('syarat', 'syarat-poros', 'Memilih poros: gaya normal penyangga', 2, (g) => {
    const L = g.int(3, 8);
    let a = g.int(1, L - 1);
    if (2 * a === L) a = a + 1 < L ? a + 1 : a - 1;
    const W = g.step(50, 300, 50);
    const P = g.step(100, 600, 50);
    const ask = g.int(0, 1); // 0: N_B (poros A), 1: N_A (poros B)
    const NB = (W * (L / 2) + P * a) / L;
    const NA = W + P - NB;
    const val = ask === 0 ? NB : NA;
    const other = ask === 0 ? NA : NB;
    const forget = ask === 0 ? (P * a) / L : (P * (L - a)) / L;
    const o = numOptions(g, val, 'N', [other, (W + P) / 2, forget], 4, 3);
    const [ask1, ask2, piv] = ask === 0 ? ['N_B', 'N_A', 'A'] : ['N_A', 'N_B', 'B'];
    const armP = ask === 0 ? a : L - a;
    return {
      kind: 'mc',
      q: r`Papan homogen seberat $${n(W)}\un{N}$ dan panjang $${L}\un{m}$ ditopang di kedua ujungnya, A dan B. Beban $${n(P)}\un{N}$ diletakkan $${a}\un{m}$ dari A. Agar $${ask2}$ tidak muncul di persamaan torsi, poros dipilih di ${piv}. Berapa $${ask1}$?`,
      ...o,
      explain: r`$\Sigma\tau_${piv} = 0$: $${ask1}(${L}) = (${n(W)})(${n(L / 2)}) + (${n(P)})(${armP}) \Rightarrow ${ask1} = ${n(val, 4)}\un{N}$. Lengan diukur dari ${piv}; berat papan bekerja di tengah.`,
      solution: {
        known: [
          [
            r`Papan`,
            r`$w = ${n(W)}\un{N}$, $L = ${L}\un{m}$, berat bekerja di tengah ($${n(L / 2)}\un{m}$ dari ${piv})`,
          ],
          [r`Beban $P$`, r`$${n(P)}\un{N}$, $${a}\un{m}$ dari A (lengan $${armP}\un{m}$ terhadap ${piv})`],
        ],
        asked: [r`Gaya tumpu $${ask1}$`],
        steps: [
          r`Poros di ${piv}: gaya $${ask2}$ bekerja tepat di poros sehingga lengannya nol dan tidak muncul di persamaan torsi.`,
          r`$\Sigma\tau_${piv} = 0$: $${ask1}(${L}) = (${n(W)})(${n(L / 2)}) + (${n(P)})(${armP})$`,
          r`$${ask1} = \dfrac{${n(W * (L / 2) + P * armP)}\Nm}{${L}\un{m}} = ${n(val, 4)}\un{N}$`,
        ],
        answer: r`$${ask1} = ${n(val, 4)}\un{N}$`,
        quick: r`Dari $\Sigma F_y = 0$: $${ask2} = ${n(W + P)} - ${n(val, 4)} = ${n(other, 4)}\un{N}$. Jumlah kedua gaya tumpu sama dengan $w + P = ${n(W + P)}\un{N}$ ✓.`,
        mistakes:
          ask === 0
            ? r`Lupa memasukkan berat papan sendiri sehingga diperoleh $${n(forget, 3)}\un{N}$, atau membagi beban sama rata ke kedua tumpuan.`
            : r`Mengukur lengan beban dari A ($${a}\un{m}$) padahal poros di B; lengan yang benar $${L - a}\un{m}$. Lupa berat papan memberi $${n(forget, 3)}\un{N}$.`,
      },
      params: { L, a, W, P, ask },
    };
  }),
  gen('syarat', 'syarat-pgk', 'Memeriksa ΣF dan Στ pada batang (PG kompleks)', 3, (g) => {
    const L = 4;
    const a = g.int(1, 3);
    const F2 = g.step(40, 200, 40);
    const mode = g.int(0, 3);
    let F1: number;
    let F3: number;
    if (mode === 0) {
      F3 = (F2 * a) / L;
      F1 = F2 - F3;
    } else if (mode === 1) {
      // ΣF = 0 tetapi Στ ≠ 0
      F3 = a === 2 ? F2 / 4 : (F2 * (L - a)) / L;
      F1 = F2 - F3;
    } else if (mode === 2) {
      // Στ_A = 0 tetapi ΣF ≠ 0
      F3 = (F2 * a) / L;
      F1 = F2 - F3 + g.step(10, 40, 10);
    } else {
      // Στ_B = 0 tetapi ΣF ≠ 0
      F1 = (F2 * (L - a)) / L;
      F3 = (F2 * a) / L + g.step(10, 40, 10);
    }
    const sumF = F1 + F3 - F2;
    const tA = L * F3 - a * F2;
    const tB = -L * F1 + (L - a) * F2;
    const ok = [sumF === 0, tA === 0, tB === 0, sumF === 0 && tA === 0, sumF !== 0];
    const ans = ok.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
    return {
      kind: 'multi',
      q: r`Batang AB sepanjang $${L}\un{m}$ mula-mula diam (berat batang diabaikan). Gaya-gaya tegak lurus batang: $F_1 = ${n(F1)}\un{N}$ ke atas di A, $F_2 = ${n(F2)}\un{N}$ ke bawah $${a}\un{m}$ dari A, dan $F_3 = ${n(F3)}\un{N}$ ke atas di B. Pilih semua pernyataan yang benar.`,
      opts: [
        r`$\Sigma F = 0$`,
        r`Torsi resultan terhadap A nol.`,
        r`Torsi resultan terhadap B nol.`,
        r`Batang berada dalam keseimbangan statis.`,
        r`Pusat massa batang mengalami percepatan.`,
      ],
      ans,
      explain: r`(1) $\Sigma F = F_1 + F_3 - F_2 = ${n(F1)} + ${n(F3)} - ${n(F2)} = ${n(sumF)}\un{N}$, jadi pernyataan 1 ${ok[0] ? 'benar' : 'salah'}. (2) Terhadap A, $F_1$ tidak punya lengan: $\Sigma\tau_A = (${L})(${n(F3)}) - (${a})(${n(F2)}) = ${n(tA)}\Nm$ (berlawanan jarum jam positif), jadi pernyataan 2 ${ok[1] ? 'benar' : 'salah'}. (3) Terhadap B, $F_3$ tidak punya lengan: $\Sigma\tau_B = -(${L})(${n(F1)}) + (${L - a})(${n(F2)}) = ${n(tB)}\Nm$, jadi pernyataan 3 ${ok[2] ? 'benar' : 'salah'}. (4) Keseimbangan statis butuh $\Sigma F = 0$ dan $\Sigma\tau = 0$ sekaligus, jadi pernyataan 4 ${ok[3] ? 'benar' : 'salah'}. (5) Pusat massa dipercepat bila $\Sigma F \neq 0$ (hukum II Newton), jadi pernyataan 5 ${ok[4] ? 'benar' : 'salah'}.`,
      params: { L, a, F1, F2, F3 },
    };
  }),
  gen('syarat', 'syarat-kopel', 'Momen kopel terhadap titik sembarang', 3, (g) => {
    const F = g.step(10, 100, 5);
    const d = g.step(0.2, 2, 0.1);
    const x0 = g.step(0.1, 1.5, 0.1);
    const M = F * d;
    return {
      kind: 'num',
      q: r`Dua gaya sejajar berlawanan arah, masing-masing $${n(F)}\un{N}$, bekerja tegak lurus pada sebuah batang dengan jarak antargaris kerja $${n(d)}\un{m}$. Berapa besar torsi resultan terhadap titik pada batang yang berjarak $${n(x0)}\un{m}$ di luar (di kiri) gaya pertama?`,
      value: M,
      unit: r`N\,m`,
      explain: r`Kedua gaya membentuk kopel ($\Sigma F = 0$), sehingga torsinya sama terhadap titik mana pun: $M = Fd = (${n(F)})(${n(d)}) = ${n(M)}\Nm$. Jarak $${n(x0)}\un{m}$ tidak berpengaruh: $${n(F)}(${n(x0 + d)}) - ${n(F)}(${n(x0)}) = ${n(M)}$.`,
      solution: {
        known: [
          [r`Pasangan gaya`, r`$F = ${n(F)}\un{N}$, sejajar dan berlawanan arah`],
          [r`Jarak garis kerja $d$`, r`$${n(d)}\un{m}$`],
          [r`Titik acuan`, r`$${n(x0)}\un{m}$ di kiri gaya pertama`],
        ],
        asked: [r`Torsi resultan terhadap titik acuan`],
        steps: [
          r`Dua gaya sama besar, sejajar, dan berlawanan arah membentuk kopel: $\Sigma F = 0$, sehingga torsinya sama terhadap titik mana pun.`,
          r`Bukti terhadap titik acuan: lengan gaya pertama $${n(x0)}\un{m}$, lengan gaya kedua $${n(x0)} + ${n(d)} = ${n(x0 + d)}\un{m}$, dan keduanya memutar berlawanan arah.`,
          r`$\Sigma\tau = (${n(F)})(${n(x0 + d)}) - (${n(F)})(${n(x0)}) = ${n(M)}\Nm$`,
          r`Hasilnya sama dengan $M = Fd = (${n(F)}\un{N})(${n(d)}\un{m}) = ${n(M)}\Nm$.`,
        ],
        answer: r`$M = ${n(M)}\Nm$`,
        quick: r`Jarak $${n(x0)}\un{m}$ hilang dari hasil akhir: titik acuan mana pun memberi $M = Fd$ ✓. Satuan $\un{N}\cdot\un{m} = \Nm$.`,
        mistakes: r`Menjumlahkan kedua torsi seolah searah sehingga diperoleh $F(2x_0 + d)$, atau memakai jarak $${n(x0)}\un{m}$ ke titik acuan sebagai lengan kopel.`,
      },
      params: { F, d, x0 },
    };
  }),
];
