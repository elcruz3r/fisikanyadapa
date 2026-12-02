/** Generator kuis elastisitas · konteks (suspensi, kabel, ketapel, tali panjat, pilih bahan). */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { bahan, gen, n, r } from './common';

const g = 10;
/** Urutan opsi pada soal pilih bahan (rumus independen menulis ulang daftar ini). */
const PILIH_BAHAN = ['baja', 'besi', 'tembaga', 'kuningan', 'aluminium', 'kaca', 'nilon'] as const;

export const GENS: Generator[] = [
  gen('konteks', 'konteks-suspensi', 'Suspensi: turunnya badan kendaraan', 2, (r_) => {
    const N = r_.pick([2, 4] as const);
    const k = r_.step(5000, 30000, 1000);
    const m = r_.step(50, 300, 10);
    const dx = ((m * g) / (N * k)) * 100;
    return {
      kind: 'num',
      q: r`Badan kendaraan ditopang ${N} pegas suspensi identik, masing-masing $k = ${n(k)}\Npm$. Berapa sentimeter badan kendaraan turun bila muatan $${n(m)}\un{kg}$ dinaikkan? (Anggap berat muatan terbagi rata, $g = 10\mss$.)`,
      value: dx,
      unit: 'cm',
      explain: r`Pegas paralel: $k_p = ${N}(${n(k)}) = ${n(N * k)}\Npm$. $\Delta x = \dfrac{mg}{k_p} = \dfrac{${n(m * g)}}{${n(N * k)}} = ${n(dx / 100, 3)}\un{m} = ${n(dx, 3)}\un{cm}$.`,
      params: { N, k, m },
    };
  }),
  gen('konteks', 'konteks-kabel', 'Diameter minimum kabel dengan faktor keamanan', 3, (r_) => {
    const baja = bahan('baja');
    const m = r_.step(500, 2000, 100);
    const a = r_.step(0.5, 3, 0.5);
    const SF = r_.int(3, 8);
    const T = m * (g + a);
    const dmm = (T: number, sf: number) => Math.sqrt((4 * T * sf) / (Math.PI * baja.patah)) * 1000;
    const d = dmm(T, SF);
    const o = numOptions(r_, d, 'mm', [dmm(T, 1), d / 2, dmm(m * g, SF)], 4, 3);
    return {
      kind: 'mc',
      q: r`Lift bermassa total $${n(m)}\un{kg}$ digantung satu kabel baja ($\sigma_\text{patah} = 5\times10^8\Pa$, pendekatan). Percepatan naik terbesar $${n(a)}\mss$ dan faktor keamanan ${SF} (tegangan kerja $\le \tfrac{1}{${SF}}\sigma_\text{patah}$). Diameter minimum kabel adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`$T = m(g + a) = ${n(T)}\un{N}$; $\sigma_\text{izin} = ${n(baja.patah / SF, 3)}\Pa$; $A = T/\sigma_\text{izin} = ${n((T * SF) / baja.patah, 3)}\un{m^2}$; $d = \sqrt{4A/\pi} = ${n(d, 3)}\un{mm}$.`,
      params: { m, a, SF },
    };
  }),
  gen('konteks', 'konteks-ketapel', 'Ketapel: kecepatan batu dengan efisiensi karet', 3, (r_) => {
    const k = r_.step(100, 400, 50);
    const x = r_.step(0.1, 0.3, 0.05);
    const mg = r_.step(10, 50, 5); // gram
    const eta = r_.step(0.6, 0.9, 0.1);
    const v = Math.sqrt((eta * k * x * x) / (mg / 1000));
    return {
      kind: 'num',
      q: r`Karet ketapel dianggap pegas dengan $k = ${n(k)}\Npm$ (pendekatan) dan ditarik sejauh $${n(x * 100)}\un{cm}$. Karena histeresis, hanya $${n(eta * 100)}\%$ energi pegas yang berpindah ke batu bermassa $${n(mg)}\un{g}$. Berapa kecepatan batu saat lepas?`,
      value: v,
      unit: 'm/s',
      explain: r`$E_p = \tfrac12 kx^2 = ${n(0.5 * k * x * x, 3)}\J$; $E_k = ${n(eta)}E_p = ${n(0.5 * eta * k * x * x, 3)}\J$; $v = \sqrt{2E_k/m} = ${n(v, 3)}\ms$.`,
      params: { k, x, mg, eta },
    };
  }),
  gen('konteks', 'konteks-tali', 'Tali panjat: gaya maksimum saat menahan jatuh', 4, (r_) => {
    const m = r_.step(50, 100, 5);
    const h = r_.step(1, 6, 0.5);
    const k = r_.step(1000, 4000, 200);
    const w = m * g;
    const F = w + Math.sqrt(w * w + 2 * w * k * h);
    return {
      kind: 'num',
      q: r`Pemanjat bermassa $${n(m)}\un{kg}$ jatuh bebas $${n(h)}\un{m}$ sebelum tali menegang. Tali berperilaku seperti pegas dengan $k = ${n(k)}\Npm$. Berapa kilonewton gaya maksimum tali pada pemanjat? ($g = 10\mss$)`,
      value: F / 1000,
      unit: 'kN',
      explain: r`$mg(h + x) = \tfrac12 kx^2 \Rightarrow x = \dfrac{mg + \sqrt{(mg)^2 + 2mgkh}}{k} = ${n(F / k, 3)}\un{m}$. $F = kx = ${n(F, 3)}\un{N} = ${n(F / 1000, 3)}\un{kN}$.`,
      params: { m, h, k },
    };
  }),
  gen('konteks', 'konteks-bahan', 'Memilih bahan yang tidak putus (PG kompleks)', 4, (r_) => {
    const sig = r_.pick([60, 100, 150, 180, 210, 240, 300] as const); // MPa
    const A = r_.pick([10, 20, 25, 50] as const); // mm²
    const F = sig * A; // N (MPa × mm² = N)
    const list = PILIH_BAHAN.map((id) => bahan(id));
    const ans = list.flatMap((b, i) => (b.patah / 1e6 > sig ? [i] : []));
    return {
      kind: 'multi',
      q: r`Kawat berpenampang $${A}\un{mm^2}$ harus menahan gaya tarik $${n(F)}\un{N}$. Pilih <b>semua</b> bahan yang tidak akan putus (gunakan tegangan patah pada tabel bahan, nilai pendekatan).`,
      opts: list.map((b) => r`${b.nama} ($${n(b.patah / 1e6)}\un{MPa}$)`),
      ans,
      explain: r`$\sigma = \dfrac{F}{A} = \dfrac{${n(F)}\un{N}}{${A}\times10^{-6}\un{m^2}} = ${sig}\un{MPa}$. Bahan aman bila $\sigma_\text{patah} > ${sig}\un{MPa}$. Modulus Young tidak menentukan putus atau tidaknya.`,
      params: { sig, A },
    };
  }),
];
