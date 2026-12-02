/** Generator kuis keseimbangan · jenis. */
import type { Generator } from '../../../content/types';
import { DEG, gen, n, r } from './common';

/** Keadaan benda dan perubahan tinggi titik berat saat diganggu sedikit (+ naik, − turun, 0 tetap). */
const CASES: { dh: 1 | -1 | 0; text: string }[] = [
  { dh: 1, text: 'Bola kecil diam di dasar mangkuk' },
  { dh: 1, text: 'Kerucut berdiri tegak di atas alasnya' },
  { dh: 1, text: 'Bandul yang tergantung diam di titik terendahnya' },
  { dh: 1, text: 'Mainan setengah bola berpemberat yang berdiri tegak' },
  { dh: -1, text: 'Bola kecil di puncak mangkuk terbalik' },
  { dh: -1, text: 'Kerucut berdiri di ujung lancipnya' },
  { dh: -1, text: 'Pensil berdiri tegak di ujung runcingnya' },
  { dh: -1, text: 'Batang berdiri tegak di atas engsel pada ujung bawahnya' },
  { dh: 0, text: 'Bola di atas lantai datar' },
  { dh: 0, text: 'Silinder rebah di atas lantai datar' },
  { dh: 0, text: 'Piringan homogen yang berporos tepat di pusatnya' },
  { dh: 0, text: 'Kerucut rebah pada selimutnya di lantai datar' },
];
const KIND = ['Stabil', 'Labil', 'Netral'];

/** Titik berat setengah bola pejal + benda di atasnya (volume vol·R²h, titik berat cgf·h di atas O). */
const yHemi = (R: number, h: number, vol: number, cgf: number) =>
  ((2 / 3) * R ** 3 * (-3 / 8) * R + vol * R ** 2 * h * cgf * h) / ((2 / 3) * R ** 3 + vol * R ** 2 * h);

export const GENS: Generator[] = [
  gen('jenis', 'jenis-pg', 'Jenis keseimbangan (PG)', 1, (g) => {
    const idx = g.int(0, CASES.length - 1);
    const c = CASES[idx];
    const code = c.dh > 0 ? 1 : c.dh < 0 ? 2 : 3;
    return {
      kind: 'mc',
      q: r`${c.text}. Jenis keseimbangan benda itu adalah …`,
      opts: KIND,
      ans: code - 1,
      optVals: [1, 2, 3],
      explain: r`Bila diganggu sedikit, titik berat benda ${c.dh > 0 ? 'naik, sehingga benda kembali: <b>stabil</b>' : c.dh < 0 ? 'turun, sehingga benda makin menjauh: <b>labil</b>' : 'tetap setinggi semula, sehingga benda diam di posisi baru: <b>netral</b>'}.`,
      params: { dh: c.dh, idx },
    };
  }),
  gen('jenis', 'jenis-sudut', 'Sudut kemiringan maksimum sebelum terguling', 3, (g) => {
    const shape = g.int(0, 1); // 0: kotak (lebar b), 1: tabung (diameter b)
    const b = g.step(0.4, 2, 0.2);
    const H = g.step(0.6, 3, 0.2);
    const h = H / 2;
    const th = Math.atan(b / 2 / h) / DEG;
    return {
      kind: 'num',
      q: r`${shape === 0 ? `Kotak homogen dengan lebar alas $${n(b)}\\un{m}$` : `Tabung pejal homogen berdiameter $${n(b)}\\un{m}$`} dan tinggi $${n(H)}\un{m}$ dimiringkan dengan bertumpu pada tepi alasnya. Berapa sudut kemiringan maksimum (dalam derajat) agar benda masih kembali tegak bila dilepas?`,
      value: th,
      unit: r`^\circ`,
      explain: r`Batas terguling: titik berat tepat di atas tepi tumpu. $\tan\theta = \dfrac{b/2}{h_\text{tb}} = \dfrac{${n(b / 2)}}{${n(h)}} = ${n(b / 2 / h, 3)} \Rightarrow \theta \approx ${n(th, 3)}^\circ$. Titik berat benda homogen berada di setengah tinggi.`,
      params: { b, H },
    };
  }),
  gen('jenis', 'jenis-kerucut', 'Syarat stabil setengah bola + kerucut/silinder', 4, (g) => {
    const body = g.int(0, 1); // 0: kerucut, 1: silinder
    const R = g.int(2, 20);
    const hmax = body === 0 ? Math.sqrt(3) * R : R / Math.SQRT2;
    return {
      kind: 'num',
      q: r`Mainan terdiri atas setengah bola pejal berjari-jari $${R}\un{cm}$ dan ${body === 0 ? 'kerucut pejal' : 'silinder pejal'} berjari-jari sama dari bahan yang sama, direkatkan pada bidang datarnya. Mainan berdiri di atas permukaan lengkung setengah bola. Berapa tinggi ${body === 0 ? 'kerucut' : 'silinder'} maksimum agar mainan tetap dalam keseimbangan stabil?`,
      value: hmax,
      unit: 'cm',
      explain: r`Stabil bila titik berat gabungan di bawah pusat bidang sambungan: $\tfrac23 R^3\cdot\tfrac38 R > ${body === 0 ? r`\tfrac13 R^2h\cdot\tfrac14 h` : r`R^2h\cdot\tfrac12 h`} \Rightarrow h < ${body === 0 ? r`\sqrt3\,R` : r`\dfrac{R}{\sqrt2}`} = ${n(hmax, 3)}\un{cm}$.`,
      params: { R, body },
    };
  }),
  gen('jenis', 'jenis-urut', 'Urutkan kestabilan benda', 2, (g) => {
    const draw = () =>
      [0, 1, 2, 3].map(() => {
        const b = g.step(0.4, 2, 0.2);
        const h = g.step(0.2, 1.6, 0.1);
        return { b, h, t: b / 2 / h };
      });
    const distinct = (xs: { t: number }[]) =>
      xs.every((x, i) => xs.every((y, j) => i === j || Math.abs(x.t - y.t) > 0.08 * Math.max(x.t, y.t)));
    let objs = draw();
    for (let k = 0; k < 200 && !distinct(objs); k++) objs = draw();
    const names = ['P', 'Q', 'R', 'S'];
    const ans = objs.map((_, i) => i).sort((i, j) => objs[j].t - objs[i].t);
    return {
      kind: 'order',
      q: r`Empat benda homogen berdiri di lantai. Diketahui lebar alas $b$ dan tinggi titik berat $h$ masing-masing. Urutkan dari yang <b>paling stabil</b> terhadap guling (sudut kemiringan maksimum terbesar).`,
      items: objs.map((o, i) => r`Benda ${names[i]}: $b = ${n(o.b)}\un{m}$, $h = ${n(o.h)}\un{m}$`),
      ans,
      explain: r`Sudut guling maksimum: $\tan\theta = \dfrac{b}{2h}$. Nilai $\tfrac{b}{2h}$: ${objs.map((o, i) => `${names[i]} $= ${n(o.t, 3)}$`).join(', ')}. Makin besar, makin stabil.`,
      params: Object.fromEntries(
        objs.flatMap((o, i) => [
          ['b' + i, o.b],
          ['h' + i, o.h],
        ]),
      ),
    };
  }),
  gen('jenis', 'jenis-bs', 'Mainan setengah bola + kerucut (benar–salah)', 4, (g) => {
    const R = g.int(3, 10);
    const f = g.pick([1, 1.2, 1.4, 2, 2.2, 2.5]);
    const h = Math.round(f * R * 10) / 10;
    const yCone = yHemi(R, h, 1 / 3, 1 / 4);
    const yCyl = yHemi(R, h, 1, 1 / 2);
    const stable = yCone < 0;
    return {
      kind: 'bs',
      q: r`Mainan terdiri atas setengah bola pejal berjari-jari $${R}\un{cm}$ dan kerucut pejal setinggi $${n(h)}\un{cm}$ (jari-jari alas sama, bahan sama), berdiri di atas permukaan lengkung setengah bola. Tentukan benar atau salah.`,
      stmts: [
        r`Titik berat gabungan berada di bawah pusat bidang sambungan.`,
        r`Mainan berada dalam keseimbangan labil.`,
        r`Bila tinggi kerucut tepat $\sqrt3$ kali jari-jari, mainan berada dalam keseimbangan netral.`,
        r`Mengganti kerucut dengan silinder setinggi sama menurunkan titik berat mainan.`,
      ],
      ans: [stable, !stable, true, yCyl < yCone],
      explain: r`Syarat stabil $h < \sqrt3 R = ${n(Math.sqrt(3) * R, 3)}\un{cm}$; di sini $h = ${n(h)}\un{cm}$, jadi mainan ${stable ? 'stabil' : 'labil'}. Pada $h = \sqrt3 R$ titik berat tepat di pusat sambungan (netral). Silinder lebih berat dan titik beratnya lebih tinggi daripada kerucut setinggi sama, sehingga menaikkan titik berat gabungan.`,
      params: { R, h },
    };
  }),
];
