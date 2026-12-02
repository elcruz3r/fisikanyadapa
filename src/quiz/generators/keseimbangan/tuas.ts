/** Generator kuis keseimbangan · tuas dan pesawat sederhana. */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { gen, n, r } from './common';

const G = 10;

/** Alat sehari-hari dan jenis tuasnya (1, 2, 3). */
export const ALAT = [
  { name: 'gunting kertas', j: 1 },
  { name: 'linggis', j: 1 },
  { name: 'jungkat-jungkit', j: 1 },
  { name: 'tang', j: 1 },
  { name: 'pembuka tutup botol', j: 2 },
  { name: 'gerobak dorong', j: 2 },
  { name: 'pemecah kemiri', j: 2 },
  { name: 'stapler (saat menjepit kertas)', j: 2 },
  { name: 'pinset', j: 3 },
  { name: 'sekop (menyendok pasir)', j: 3 },
  { name: 'lengan bawah mengangkat beban', j: 3 },
  { name: 'joran pancing', j: 3 },
] as const;

const JENIS = ['', 'I', 'II', 'III'];
const SUSUN = [
  '',
  'titik tumpu di antara beban dan kuasa',
  'beban di antara titik tumpu dan kuasa',
  'kuasa di antara titik tumpu dan beban',
];

export const GENS: Generator[] = [
  gen('tuas', 'tuas-kuasa', 'Gaya kuasa pada tuas', 1, (g) => {
    const j = g.int(1, 3);
    const w = g.step(100, 1000, 50);
    let lb: number;
    let lk: number;
    if (j === 3) {
      lk = g.step(5, 20, 5);
      lb = g.step(lk + 15, 60, 5);
    } else {
      lb = g.step(10, j === 1 ? 40 : 60, 5);
      lk = g.step(lb + 20, 150, 10);
    }
    const F = (w * lb) / lk;
    const desc =
      j === 1
        ? r`Titik tumpu berjarak $${lb}\un{cm}$ dari beban dan $${lk}\un{cm}$ dari titik kuasa`
        : j === 2
          ? r`Beban berjarak $${lb}\un{cm}$ dari titik tumpu, sedangkan kuasa bekerja $${lk}\un{cm}$ dari titik tumpu`
          : r`Kuasa bekerja $${lk}\un{cm}$ dari titik tumpu, sedangkan beban berada $${lb}\un{cm}$ dari titik tumpu`;
    return {
      kind: 'num',
      q: r`Tuas jenis ${JENIS[j]} dipakai menahan beban $${w}\un{N}$. ${desc}. Berapa gaya kuasa yang diperlukan agar tuas setimbang (massa tuas diabaikan)?`,
      value: F,
      unit: 'N',
      explain: r`Torsi terhadap titik tumpu: $F\,l_k = w\,l_b \Rightarrow F = \dfrac{(${w})(${lb})}{${lk}} = ${n(F, 3)}\un{N}$ (satuan cm boleh dipakai karena saling menghapus). $KM = ${n(lk / lb, 3)}$.`,
      solution: {
        known: [
          [r`Jenis tuas`, r`jenis ${JENIS[j]} (${SUSUN[j]})`],
          [r`Beban $w$`, r`$${n(w)}\un{N}$`],
          [r`Lengan beban $l_b$`, r`$${lb}\un{cm}$`],
          [r`Lengan kuasa $l_k$`, r`$${lk}\un{cm}$`],
        ],
        asked: [r`Gaya kuasa $F$`],
        steps: [
          r`Titik tumpu dijadikan poros sehingga gaya tumpu tidak muncul. Kedua lengan diukur dari titik tumpu.`,
          r`$\Sigma\tau = 0$: $F\,l_k = w\,l_b$. Lengan dalam cm boleh dipakai karena satuannya saling coret.`,
          r`$F = \dfrac{(${n(w)}\un{N})(${lb}\un{cm})}{${lk}\un{cm}} = ${n(F, 3)}\un{N}$`,
        ],
        answer: r`$F = ${n(F, 3)}\un{N}$`,
        quick:
          j === 3
            ? r`Pada tuas jenis III lengan kuasa lebih pendek, jadi $F > w$ dan $KM = \dfrac{l_k}{l_b} = ${n(lk / lb, 3)} < 1$ ✓. Tuas ini menguntungkan gerak, bukan gaya.`
            : r`Lengan kuasa lebih panjang dari lengan beban, jadi $F < w$ dengan $KM = \dfrac{l_k}{l_b} = ${n(lk / lb, 3)}$ ✓.`,
        mistakes: r`Membalik perbandingan menjadi $F = w\,l_k/l_b$, atau mengukur lengan dari beban, bukan dari titik tumpu.`,
      },
      params: { w, lb, lk },
    };
  }),
  gen('tuas', 'tuas-jenis', 'Jenis tuas alat sehari-hari', 1, (g) => {
    let pick: number[] = [];
    let j = 1;
    for (let t = 0; t < 100; t++) {
      j = g.int(1, 3);
      pick = g.shuffle(ALAT.map((_, i) => i)).slice(0, 6);
      const k = pick.filter((i) => ALAT[i].j === j).length;
      if (k >= 1 && k <= 4) break;
    }
    const ans = pick.map((a, i) => (ALAT[a].j === j ? i : -1)).filter((i) => i >= 0);
    return {
      kind: 'multi',
      q: r`Pilih <b>semua</b> alat yang bekerja sebagai tuas jenis ${JENIS[j]} (${SUSUN[j]}).`,
      opts: pick.map((i) => ALAT[i].name),
      ans,
      explain: r`Tuas jenis ${JENIS[j]}: ${SUSUN[j]}. Cari dulu titik tumpunya, lalu lihat unsur mana (tumpu, beban, atau kuasa) yang berada di tengah. Jenis tiap alat: ${pick.map((i) => `${ALAT[i].name} (jenis ${JENIS[ALAT[i].j]})`).join('; ')}. Jadi yang termasuk jenis ${JENIS[j]}: ${ans.map((i) => ALAT[pick[i]].name).join(', ')}.`,
      params: { j, a0: pick[0], a1: pick[1], a2: pick[2], a3: pick[3], a4: pick[4], a5: pick[5] },
    };
  }),
  gen('tuas', 'tuas-katrol', 'Gaya pada sistem katrol', 2, (g) => {
    const w = g.step(120, 1200, 60);
    const sys = g.pick([
      { k: 1, d: 'sebuah katrol tetap' },
      { k: 2, d: 'sebuah katrol bebas (ujung tali yang lain terikat di langit-langit)' },
      { k: 3, d: 'takal dengan $3$ bagian tali yang menahan blok bawah' },
      { k: 4, d: 'takal dengan $4$ bagian tali yang menahan blok bawah' },
      { k: 6, d: 'takal dengan $6$ bagian tali yang menahan blok bawah' },
    ]);
    const F = w / sys.k;
    const o = numOptions(g, F, 'N', [w, w * sys.k, w / (2 * sys.k), sys.k > 1 ? w / (sys.k - 1) : w / 2], 4, 3);
    return {
      kind: 'mc',
      q: r`Beban $${w}\un{N}$ diangkat perlahan dengan ${sys.d}. Massa katrol, massa tali, dan gesekan diabaikan. Gaya tarik minimum yang diperlukan adalah …`,
      ...o,
      explain: r`Tegangan tali sama di seluruh tali. Beban ditahan $${sys.k}$ bagian tali, jadi $${sys.k}F = ${w} \Rightarrow F = ${n(F, 3)}\un{N}$ ($KM = ${sys.k}$). Katrol tetap hanya membelokkan arah gaya.`,
      solution: {
        known: [
          [r`Beban $w$`, r`$${n(w)}\un{N}$`],
          [r`Sistem`, sys.d],
          [r`Bagian tali penahan beban`, r`$${sys.k}$`],
        ],
        asked: [r`Gaya tarik minimum $F$`],
        steps: [
          r`Tali ringan dan tanpa gesekan, jadi tegangan sama di seluruh tali dan besarnya sama dengan gaya tarik $F$.`,
          sys.k === 1
            ? r`Katrol tetap tidak ikut bergerak; beban hanya ditahan $1$ bagian tali. Katrol ini hanya membelokkan arah gaya.`
            : r`Tinjau beban beserta katrol yang ikut bergerak: ada $${sys.k}$ bagian tali yang menariknya ke atas, masing-masing dengan tegangan $F$.`,
          r`$\Sigma F_y = 0$ (diangkat perlahan): $${sys.k}F = ${n(w)}\un{N} \Rightarrow F = ${n(F, 3)}\un{N}$`,
        ],
        answer: r`$F = ${n(F, 3)}\un{N}$`,
        quick: r`$KM = \dfrac{w}{F} = ${sys.k}$, sama dengan jumlah bagian tali yang menahan beban ✓. ${sys.k > 1 ? r`Sebagai gantinya, tali harus ditarik $${sys.k}$ kali lebih panjang dari kenaikan beban.` : 'Gaya tidak berkurang, tetapi arah tarik lebih nyaman.'}`,
        mistakes:
          sys.k === 1
            ? r`Mengira katrol tetap mengurangi gaya; katrol tetap hanya mengubah arah tarikan ($KM = 1$).`
            : r`Ikut menghitung bagian tali yang tidak menahan blok bergerak (misalnya ujung yang ditarik ke bawah dari katrol atas).`,
      },
      params: { w, k: sys.k },
    };
  }),
  gen('tuas', 'tuas-takal', 'Takal dengan blok bawah bermassa', 3, (g) => {
    const k = g.pick([2, 3, 4, 5, 6]);
    const w = g.step(200, 1500, 50);
    const mb = g.int(1, 8);
    const F = (w + mb * G) / k;
    return {
      kind: 'num',
      q: r`Beban $${w}\un{N}$ digantung pada blok katrol bawah bermassa $${mb}\un{kg}$ sebuah takal. Blok bawah ditahan $${k}$ bagian tali. Gesekan dan massa tali diabaikan. Berapa gaya tarik untuk mengangkat beban dengan kecepatan tetap? ($g = 10\mss$)`,
      value: F,
      unit: 'N',
      explain: r`Blok bawah dan beban setimbang: $${k}F = ${w} + ${mb * G} \Rightarrow F = ${n(F, 4)}\un{N}$. Jangan lupa berat blok bawah ikut terangkat.`,
      solution: {
        known: [
          [r`Beban $w$`, r`$${n(w)}\un{N}$`],
          [r`Blok bawah`, r`$${mb}\un{kg}$ → $${n(mb * G)}\un{N}$`],
          [r`Bagian tali penahan blok bawah`, r`$${k}$`],
        ],
        asked: [r`Gaya tarik $F$ untuk kecepatan tetap`],
        steps: [
          r`Tinjau beban beserta blok bawah sebagai satu sistem. Kecepatan tetap berarti percepatan nol, jadi $\Sigma F = 0$.`,
          r`Gaya ke bawah: beban $${n(w)}\un{N}$ dan berat blok $${n(mb * G)}\un{N}$. Gaya ke atas: $${k}$ bagian tali, masing-masing $F$.`,
          r`$${k}F = ${n(w)} + ${n(mb * G)} = ${n(w + mb * G)}\un{N} \Rightarrow F = ${n(F, 4)}\un{N}$`,
        ],
        answer: r`$F = ${n(F, 4)}\un{N}$`,
        quick: r`Tanpa blok bawah, $F$ akan $${n(w / k, 4)}\un{N}$; berat blok menambah $${n((mb * G) / k, 4)}\un{N}$ ✓.`,
        mistakes: r`Lupa berat blok bawah yang ikut terangkat, atau mengira kecepatan tetap memerlukan gaya tambahan.`,
      },
      params: { w, mb, k },
    };
  }),
  gen('tuas', 'tuas-neraca', 'Neraca lengan tak sama: √(m₁m₂)', 4, (g) => {
    const m = g.step(0.5, 5, 0.1);
    const q = g.pick([0.9, 0.94, 0.95, 0.96, 1.04, 1.05, 1.1]);
    const m1 = Math.round(m * q * 1000) / 1000;
    const m2 = Math.round((m / q) * 1000) / 1000;
    const val = Math.sqrt(m1 * m2);
    return {
      kind: 'num',
      q: r`Lengan neraca tidak sama panjang, tetapi neraca setimbang saat kosong. Benda ditimbang di piring kiri dan setimbang dengan $${n(m1)}\un{kg}$ anak timbangan. Di piring kanan, benda yang sama setimbang dengan $${n(m2)}\un{kg}$. Berapa massa benda sebenarnya?`,
      value: val,
      unit: 'kg',
      explain: r`$m\,a = m_1 b$ dan $m_2 a = m\,b$. Bagi kedua persamaan: $m^2 = m_1m_2 \Rightarrow m = \sqrt{(${n(m1)})(${n(m2)})} = ${n(val, 4)}\un{kg}$.`,
      solution: {
        known: [
          [r`Benda di piring kiri`, r`setimbang dengan $m_1 = ${n(m1)}\un{kg}$`],
          [r`Benda di piring kanan`, r`setimbang dengan $m_2 = ${n(m2)}\un{kg}$`],
          [r`Neraca`, r`lengan tak sama, setimbang saat kosong`],
        ],
        asked: [r`Massa benda sebenarnya $m$`],
        steps: [
          r`Misalkan lengan kiri $a$ dan lengan kanan $b$. Neraca setimbang saat kosong, jadi hanya torsi benda dan anak timbangan yang diperhitungkan (poros di titik tumpu neraca).`,
          r`Benda di kiri: $mg\,a = m_1g\,b$. Benda di kanan: $m_2g\,a = mg\,b$.`,
          r`Bagi persamaan pertama dengan kedua: $\dfrac{m}{m_2} = \dfrac{m_1}{m} \Rightarrow m^2 = m_1m_2$`,
          r`$m = \sqrt{(${n(m1)}\un{kg})(${n(m2)}\un{kg})} = ${n(val, 4)}\un{kg}$`,
        ],
        answer: r`$m = ${n(val, 4)}\un{kg}$`,
        quick: r`Hasil berada di antara kedua bacaan dan sedikit lebih kecil dari rata-rata biasanya ($${n((m1 + m2) / 2, 4)}\un{kg}$), sesuai sifat rata-rata geometri ✓.`,
        mistakes: r`Mengambil rata-rata biasa $\tfrac12(m_1 + m_2)$. Untuk lengan tak sama, yang benar rata-rata geometri $\sqrt{m_1m_2}$.`,
      },
      params: { m1, m2 },
    };
  }),
];
