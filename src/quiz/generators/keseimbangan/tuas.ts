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
      explain: r`Tuas jenis ${JENIS[j]}: ${SUSUN[j]}. Yang termasuk: ${ans.map((i) => ALAT[pick[i]].name).join(', ')}. Cari dulu titik tumpunya, lalu lihat unsur mana yang berada di tengah.`,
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
      params: { m1, m2 },
    };
  }),
];
