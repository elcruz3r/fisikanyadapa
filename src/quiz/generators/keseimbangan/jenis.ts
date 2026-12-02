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
      solution: {
        known: [
          [r`Keadaan benda`, c.text],
          [r`Uji`, r`benda diganggu (disimpangkan) sedikit lalu dilepas`],
        ],
        asked: [r`Jenis keseimbangan benda`],
        steps: [
          r`Cara menentukan jenis keseimbangan: ganggu benda sedikit, lalu perhatikan titik beratnya. Naik berarti stabil (benda kembali), turun berarti labil (benda makin menjauh), tetap berarti netral (benda diam di posisi baru).`,
          c.dh > 0
            ? r`Pada keadaan ini, gangguan kecil membuat titik berat naik, sehingga gaya berat menghasilkan torsi yang mengembalikan benda ke posisi semula.`
            : c.dh < 0
              ? r`Pada keadaan ini, gangguan kecil membuat titik berat turun, sehingga gaya berat menghasilkan torsi yang memperbesar simpangan.`
              : r`Pada keadaan ini, gangguan kecil tidak mengubah tinggi titik berat; garis kerja berat tetap melalui titik tumpu sehingga tidak ada torsi.`,
        ],
        answer: r`Keseimbangan ${KIND[code - 1].toLowerCase()}`,
        answerValue: code,
        quick:
          c.dh > 0
            ? r`Benda yang stabil selalu berada di posisi titik berat terendah di sekitarnya ✓.`
            : c.dh < 0
              ? r`Benda yang labil berada di posisi titik berat tertinggi di sekitarnya, jadi sedikit gangguan membuatnya jatuh ✓.`
              : r`Benda netral bisa diam di posisi mana pun di sekitarnya karena tinggi titik beratnya tidak berubah ✓.`,
        mistakes: r`Menilai dari bentuk benda saja. Yang menentukan adalah naik-turunnya titik berat saat benda diganggu sedikit.`,
      },
      params: { dh: c.dh, idx },
    };
  }),
  gen('jenis', 'jenis-sudut', 'Sudut kemiringan maksimum sebelum terguling', 3, (g) => {
    const shape = g.int(0, 1); // 0: kotak (lebar b), 1: tabung (diameter b)
    const b = g.step(0.4, 2, 0.2);
    const H = g.step(0.6, 3, 0.2);
    const h = H / 2;
    const th = Math.atan(b / 2 / h) / DEG;
    const cmp = Math.abs(b / 2 - h) < 1e-9 ? '=' : b / 2 > h ? '>' : '<';
    return {
      kind: 'num',
      q: r`${shape === 0 ? `Kotak homogen dengan lebar alas $${n(b)}\\un{m}$` : `Tabung pejal homogen berdiameter $${n(b)}\\un{m}$`} dan tinggi $${n(H)}\un{m}$ dimiringkan dengan bertumpu pada tepi alasnya. Berapa sudut kemiringan maksimum (dalam derajat) agar benda masih kembali tegak bila dilepas?`,
      value: th,
      unit: r`^\circ`,
      explain: r`Batas terguling: titik berat tepat di atas tepi tumpu. $\tan\theta = \dfrac{b/2}{h_\text{tb}} = \dfrac{${n(b / 2)}}{${n(h)}} = ${n(b / 2 / h, 3)} \Rightarrow \theta \approx ${n(th, 3)}^\circ$. Titik berat benda homogen berada di setengah tinggi.`,
      solution: {
        known: [
          [shape === 0 ? r`Lebar alas $b$` : r`Diameter $b$`, r`$${n(b)}\un{m}$`],
          [r`Tinggi $H$`, r`$${n(H)}\un{m}$`],
        ],
        asked: [r`Sudut kemiringan maksimum $\theta$`],
        steps: [
          r`Benda homogen: titik berat berada di tengah, $h = \tfrac{H}{2} = ${n(h)}\un{m}$ di atas alas dan $\tfrac{b}{2} = ${n(b / 2)}\un{m}$ dari tepi tumpu.`,
          r`Benda masih kembali tegak selama garis kerja beratnya jatuh di dalam alas. Batasnya: titik berat tepat di atas tepi tumpu.`,
          r`Pada batas itu, $\tan\theta = \dfrac{b/2}{h} = \dfrac{${n(b / 2)}}{${n(h)}} = ${n(b / 2 / h, 3)}$`,
          r`$\theta = \arctan(${n(b / 2 / h, 3)}) \approx ${n(th, 3)}^\circ$`,
        ],
        answer: r`$\theta_\text{maks} \approx ${n(th, 3)}^\circ$`,
        quick: r`Bila $\tfrac{b}{2} = h$, sudutnya tepat $45^\circ$. Di sini $\tfrac{b}{2} ${cmp} h$, jadi $\theta ${cmp} 45^\circ$ ✓.`,
        mistakes: r`Memakai tinggi penuh $H$ (bukan $\tfrac{H}{2}$) atau lebar penuh $b$ (bukan $\tfrac{b}{2}$), atau membalik pecahan menjadi $\tan\theta = \dfrac{h}{b/2}$.`,
      },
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
      solution: {
        known: [
          [r`Setengah bola pejal`, r`$R = ${R}\un{cm}$`],
          [body === 0 ? r`Kerucut pejal` : r`Silinder pejal`, r`jari-jari $R$, tinggi $h$, bahan sama`],
        ],
        asked: [r`Tinggi maksimum $h$ agar mainan stabil`],
        steps: [
          r`Mainan bertumpu pada permukaan lengkung, sehingga gaya normal selalu mengarah ke pusat bola O (pusat bidang sambungan). Mainan stabil bila titik berat gabungan berada di bawah O.`,
          body === 0
            ? r`Ambil O sebagai acuan ($\pi$ dan massa jenis saling coret). Setengah bola: volume $\tfrac23 R^3$, titik berat $\tfrac38 R$ di bawah O. Kerucut: volume $\tfrac13 R^2h$, titik berat $\tfrac14 h$ di atas O.`
            : r`Ambil O sebagai acuan ($\pi$ dan massa jenis saling coret). Setengah bola: volume $\tfrac23 R^3$, titik berat $\tfrac38 R$ di bawah O. Silinder: volume $R^2h$, titik berat $\tfrac12 h$ di atas O.`,
          body === 0
            ? r`Titik berat di bawah O bila $\tfrac23 R^3\cdot\tfrac38 R > \tfrac13 R^2h\cdot\tfrac14 h$, yaitu $\tfrac14 R^4 > \tfrac{1}{12}R^2h^2 \Rightarrow h^2 < 3R^2$`
            : r`Titik berat di bawah O bila $\tfrac23 R^3\cdot\tfrac38 R > R^2h\cdot\tfrac12 h$, yaitu $\tfrac14 R^4 > \tfrac12 R^2h^2 \Rightarrow h^2 < \tfrac12 R^2$`,
          body === 0
            ? r`$h_\text{maks} = \sqrt3\,R = \sqrt3\,(${R}\un{cm}) = ${n(hmax, 3)}\un{cm}$`
            : r`$h_\text{maks} = \dfrac{R}{\sqrt2} = \dfrac{${R}\un{cm}}{\sqrt2} = ${n(hmax, 3)}\un{cm}$`,
        ],
        answer: r`$h_\text{maks} = ${n(hmax, 3)}\un{cm}$`,
        quick: r`Tepat pada $h = h_\text{maks}$ titik berat berada di O sehingga mainan netral; bila lebih tinggi lagi, mainan labil ✓. Hasilnya sebanding dengan $R$.`,
        mistakes:
          body === 0
            ? r`Memakai titik berat kerucut pejal di $\tfrac13 h$ (itu untuk bidang segitiga); untuk kerucut pejal, titik beratnya $\tfrac14 h$ dari alas.`
            : r`Memakai titik berat setengah bola di $\tfrac{4R}{3\pi}$ (itu untuk bidang setengah lingkaran); untuk setengah bola pejal, titik beratnya $\tfrac38 R$.`,
      },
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
      explain: r`Benda mulai terguling saat titik beratnya tepat di atas tepi alas, yaitu pada sudut $\theta$ dengan $\tan\theta = \dfrac{b/2}{h} = \dfrac{b}{2h}$. Makin besar $\tfrac{b}{2h}$ (alas lebar, titik berat rendah), makin besar sudut yang dapat ditahan, jadi makin stabil. Nilai $\tfrac{b}{2h}$: ${objs.map((o, i) => `${names[i]} $= ${n(o.t, 3)}$`).join(', ')}. Urutan dari paling stabil: ${ans.map((i) => names[i]).join(' → ')}.`,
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
      explain: r`Acuan di pusat bidang sambungan O. Setengah bola: volume $\tfrac23 R^3$, titik berat $\tfrac38 R$ di bawah O; kerucut: volume $\tfrac13 R^2h$, titik berat $\tfrac14 h$ di atas O. Titik berat gabungan di bawah O bila $\tfrac14 R^4 > \tfrac{1}{12}R^2h^2$, yaitu $h < \sqrt3 R = ${n(Math.sqrt(3) * R, 3)}\un{cm}$. (1) Di sini $h = ${n(h)}\un{cm} ${stable ? '<' : '>'} \sqrt3 R$, jadi titik berat berada di ${stable ? 'bawah' : 'atas'} O dan pernyataan 1 ${stable ? 'benar' : 'salah'}. (2) Titik berat di ${stable ? 'bawah' : 'atas'} O berarti mainan ${stable ? 'stabil' : 'labil'}, jadi pernyataan 2 ${stable ? 'salah' : 'benar'}. (3) Pada $h = \sqrt3 R$ titik berat tepat di O, sehingga berat selalu segaris dengan titik tumpu: netral, benar. (4) Silinder setinggi sama bervolume tiga kali kerucut dan titik beratnya lebih tinggi ($\tfrac12 h$), sehingga titik berat gabungan ${yCyl < yCone ? 'turun' : 'naik'}: pernyataan 4 ${yCyl < yCone ? 'benar' : 'salah'}.`,
      params: { R, h },
    };
  }),
];
