/** A5. Menggelinding — 14 bentuk soal (docs/outline-bank-soal.md). */
import type { Example } from '../../types';
import type { SceneItem } from '../../../core/scene';
import { inclineGeom } from '../../../core/scene/geom';

const r = String.raw;
const g = 10;
const S37 = 0.6; // sin 37° (pendekatan buku)
const C37 = 0.8; // cos 37°

type DiskKind = 'silinder' | 'cincin' | 'bola' | 'bola-berongga';

/** Benda menggelinding di bidang miring kasar dengan FBD (berat, normal, gesek statis, percepatan). */
function rollScene(kind: DiskKind, angle: number): SceneItem[] {
  const inc = inclineGeom([0, 0], 4, angle);
  const R = 0.45;
  const dc = inc.at(2.2, R);
  const w = 1.4;
  return [
    { t: 'incline', a: [0, 0], base: 4, angle, rough: true },
    { t: 'disk', c: dc, r: R, kind, rot: 1 },
    { t: 'force', at: dc, vec: [0, -w], kind: 'w', label: 'mg' },
    {
      t: 'force',
      at: inc.at(2.2),
      vec: [inc.normal[0] * w * 0.85, inc.normal[1] * w * 0.85],
      kind: 'N',
      label: 'N',
    },
    { t: 'force', at: inc.at(2.2), vec: [inc.along[0] * 0.6, inc.along[1] * 0.6], kind: 'f', label: 'f_s' },
    { t: 'force', at: dc, vec: [-inc.along[0] * 0.9, -inc.along[1] * 0.9], kind: 'a', label: 'a', tail: false },
  ];
}

/** Silinder di lantai kasar ditarik gaya mendatar setinggi `hF` di atas lantai. */
function pullScene(hF: number, fDir: 1 | -1): SceneItem[] {
  return [
    { t: 'floor', y: 0, x0: -1.6, x1: 2.4, rough: true },
    { t: 'disk', c: [0, 0.8], r: 0.8, kind: 'silinder', rot: 0.6 },
    { t: 'force', at: [0, hF], vec: [1.3, 0], kind: 'F', label: 'F' },
    { t: 'force', at: [0, 0.8], vec: [0, -1.1], kind: 'w', label: 'mg' },
    { t: 'force', at: [0, 0], vec: [0, 0.9], kind: 'N', label: 'N' },
    { t: 'force', at: [0, 0], vec: [0.6 * fDir, 0], kind: 'f', label: 'f_s' },
  ];
}

/** Empat bidang miring identik untuk balapan. */
function raceScene(): SceneItem[] {
  const items: SceneItem[] = [];
  const names = ['A', 'B', 'C', 'D'];
  const kinds: (DiskKind | 'balok')[] = ['bola', 'silinder', 'cincin', 'balok'];
  kinds.forEach((k, i) => {
    const x = i * 2.5;
    const inc = inclineGeom([x, 0], 2, 30);
    items.push({ t: 'incline', a: [x, 0], base: 2, angle: 30, rough: k !== 'balok', showAngle: i === 0 });
    if (k === 'balok') items.push({ t: 'block', c: inc.at(1.75, 0.2), w: 0.4, h: 0.4, rot: 30 });
    else items.push({ t: 'disk', c: inc.at(1.75, 0.22), r: 0.22, kind: k });
    items.push({ t: 'label', p: [x + 1, -0.3], tex: names[i] });
  });
  return items;
}

export const SOAL: Example[] = [
  {
    id: 'rotasi-gelinding-01',
    sub: 'gelinding',
    lv: 1,
    form: 'BS',
    type: 'Syarat tanpa slip dan kecepatan titik-titik roda',
    q: r`Roda berjari-jari $30\un{cm}$ menggelinding tanpa slip di jalan datar; pusatnya bergerak $6\ms$ ke kanan. Tentukan benar atau salah setiap pernyataan (kecepatan diukur terhadap tanah).`,
    opts: [
      r`Kecepatan sudut roda $20\rads$.`,
      r`Titik paling atas roda bergerak $12\ms$ ke kanan.`,
      r`Titik roda yang menyentuh jalan bergerak $6\ms$ ke kiri.`,
      r`Titik paling depan roda (setinggi pusat) bergerak sekitar $8{,}5\ms$, miring $45^\circ$ ke bawah.`,
      r`Semua titik di tepi roda bergerak dengan kelajuan sama, $6\ms$.`,
    ],
    ans: [1, 1, 0, 1, 0],
    scene: {
      aria: 'Roda menggelinding ke kanan dengan vektor kecepatan di pusat, puncak, titik depan, dan titik kontak',
      items: [
        { t: 'floor', y: 0, x0: -1.6, x1: 2.6 },
        { t: 'disk', c: [0, 1], r: 1, kind: 'silinder', rot: 0.3 },
        { t: 'force', at: [0, 1], vec: [0.9, 0], kind: 'v', label: 'v' },
        { t: 'force', at: [0, 2], vec: [1.8, 0], kind: 'v', label: '2v' },
        { t: 'force', at: [1, 1], vec: [0.9, -0.9], kind: 'v', label: r`v\sqrt2` },
        { t: 'point', p: [0, 0], label: 'P' },
        { t: 'torque-arc', c: [0, 1], r: 0.55, dir: -1, label: r`\omega`, start: 120, sweep: 100 },
      ],
    },
    hideFbd: true,
    known: [
      [r`$R$`, r`$0{,}3\un{m}$`],
      [r`$v_\text{pm}$`, r`$6\ms$ ke kanan`],
    ],
    asked: [r`Benar/salah tiap pernyataan`],
    steps: [
      r`Tanpa slip: $v = \omega R \Rightarrow \omega = \dfrac{6}{0{,}3} = 20\rads$ (searah jarum jam). (1) <b>Benar.</b>`,
      r`Kecepatan tiap titik = kecepatan pusat + kecepatan rotasi ($\omega R = 6\ms$, menyinggung lingkaran).`,
      r`Puncak: rotasi ke kanan, $6 + 6 = 12\ms$. (2) <b>Benar.</b>`,
      r`Titik kontak: rotasi ke kiri, $6 - 6 = 0$. Titik ini <b>sesaat diam</b>. (3) <b>Salah.</b>`,
      r`Titik depan: $6\ms$ ke kanan + $6\ms$ ke bawah, besarnya $\sqrt{6^2 + 6^2} = 6\sqrt2 \approx 8{,}5\ms$, miring $45^\circ$ ke bawah. (4) <b>Benar.</b>`,
      r`Kelajuan titik tepi bervariasi dari $0$ (bawah) sampai $12\ms$ (atas). (5) <b>Salah.</b>`,
    ],
    answer: r`B, B, S, B, S`,
    check: [
      { value: 6 / 0.3, expect: 20, label: 'ω' },
      { value: 6 + 20 * 0.3, expect: 12, label: 'v puncak' },
      { value: 6 - 20 * 0.3, expect: 0, label: 'v kontak' },
      { value: Math.hypot(6, 20 * 0.3), expect: 8.49, label: 'v depan' },
    ],
    tips: r`Cara cepat: anggap roda sesaat berputar terhadap titik kontak P. Kecepatan tiap titik $= \omega \times$ jaraknya ke P: puncak $2R$, titik depan $R\sqrt2$, pusat $R$.`,
  },
  {
    id: 'rotasi-gelinding-02',
    sub: 'gelinding',
    lv: 2,
    form: 'IS',
    type: 'Percepatan menggelinding di bidang miring',
    q: r`Silinder pejal dilepas dari diam dan menggelinding tanpa slip menuruni bidang miring kasar bersudut $37^\circ$. Berapa percepatan pusat massanya? ($\sin 37^\circ = 0{,}6$)`,
    scene: {
      aria: 'Silinder pejal di bidang miring kasar dengan gaya berat, normal, gesek statis ke atas bidang, dan percepatan ke bawah bidang',
      items: rollScene('silinder', 37),
    },
    hideFbd: true,
    known: [
      [r`$\theta$`, r`$37^\circ$, $\sin\theta = 0{,}6$`],
      [r`Benda`, r`silinder pejal, $I = \tfrac12 mR^2$ ($k = \tfrac12$)`],
    ],
    asked: [r`Percepatan $a$`],
    steps: [
      r`<b>FBD:</b> berat $mg$, normal $N$, dan gesek statis $f_s$ ke atas bidang (di titik kontak). Hanya $f_s$ yang bertorsi terhadap pusat.`,
      r`Translasi sejajar bidang: $mg\sin\theta - f_s = ma$ … (1)`,
      r`Rotasi: $f_sR = \tfrac12 mR^2\alpha$, dengan $\alpha = a/R$: $f_s = \tfrac12 ma$ … (2)`,
      r`(1) + (2): $mg\sin\theta = \tfrac32 ma \Rightarrow a = \tfrac23 g\sin\theta = \tfrac23(10)(0{,}6) = 4\mss$`,
    ],
    answer: r`$a = 4\mss$`,
    numeric: { value: 4, unit: 'm/s^2' },
    check: [{ value: (g * S37) / (1 + 0.5), expect: 4, label: 'a' }],
    quick: r`Rumus umum $a = \dfrac{g\sin\theta}{1+k}$: tanpa rotasi ($k = 0$, balok licin) $a = 6\mss$; silinder lebih lambat ✓. Massa dan jari-jari tidak muncul.`,
    mistakes: r`Memakai $a = g\sin\theta = 6\mss$ seperti balok licin; sebagian gaya berat dipakai untuk mempercepat putaran.`,
  },
  {
    id: 'rotasi-gelinding-03',
    sub: 'gelinding',
    lv: 2,
    form: 'UR',
    type: 'Gaya gesek statis yang dibutuhkan untuk menggelinding',
    q: r`Cincin tipis bermassa $4\un{kg}$ menggelinding tanpa slip menuruni bidang miring bersudut $30^\circ$. Tentukan percepatan cincin, besar dan arah gaya gesek statis, serta gaya normalnya.`,
    scene: { aria: 'Cincin di bidang miring kasar 30 derajat dengan diagram gaya', items: rollScene('cincin', 30) },
    hideFbd: true,
    known: [
      [r`$m$`, r`$4\un{kg}$ ($mg = 40\un{N}$)`],
      [r`$\theta$`, r`$30^\circ$`],
      [r`Benda`, r`cincin tipis, $I = mR^2$ ($k = 1$)`],
    ],
    asked: [r`$a$`, r`$f_s$ (besar dan arah)`, r`$N$`],
    steps: [
      r`Translasi: $mg\sin\theta - f_s = ma$ … (1)`,
      r`Rotasi terhadap pusat: $f_sR = mR^2\cdot\dfrac{a}{R} \Rightarrow f_s = ma$ … (2)`,
      r`(1) + (2): $mg\sin\theta = 2ma \Rightarrow a = \tfrac12 g\sin\theta = \tfrac12(10)(0{,}5) = 2{,}5\mss$`,
      r`$f_s = ma = (4)(2{,}5) = 10\un{N}$, arahnya <b>ke atas</b> bidang (agar memberi torsi yang memutar cincin makin cepat).`,
      r`Bentuk umum: $f_s = \dfrac{k}{1+k}mg\sin\theta = \tfrac12(40)(0{,}5) = 10\un{N}$ ✓`,
      r`Tegak lurus bidang: $N = mg\cos\theta = 40(0{,}866) \approx 34{,}6\un{N}$`,
    ],
    answer: r`$a = 2{,}5\mss$; $f_s = 10\un{N}$ ke atas bidang; $N \approx 34{,}6\un{N}$.`,
    numeric: { value: 10, unit: 'N' },
    check: [
      { value: (g * 0.5) / (1 + 1), expect: 2.5, label: 'a' },
      { value: (1 / (1 + 1)) * 4 * g * 0.5, expect: 10, label: 'f_s' },
      { value: 4 * g * Math.cos(Math.PI / 6), expect: 34.6, label: 'N' },
    ],
    quick: r`Syarat tidak slip: $f_s \le \mu_sN$, jadi perlu $\mu_s \ge 10/34{,}6 \approx 0{,}29$. Gaya gesek separuh komponen berat sejajar bidang — terbesar di antara benda umum karena cincin punya $k$ terbesar.`,
    mistakes: r`Menganggap gaya gesek selalu melawan gerak sehingga harus dihitung $\mu N$. Pada menggelinding murni, $f_s$ ditentukan oleh persamaan gerak, bukan $\mu_sN$ (itu hanya batas maksimumnya).`,
  },
  {
    id: 'rotasi-gelinding-04',
    sub: 'gelinding',
    lv: 3,
    form: 'UR',
    type: 'Koefisien gesek minimum agar tidak slip',
    src: 'SNBT',
    q: r`Sebuah bola pejal dilepas di bidang miring bersudut $37^\circ$. Berapa koefisien gesek statis minimum antara bola dan bidang agar bola menggelinding tanpa slip? Bandingkan dengan nilai minimum untuk silinder pejal dan cincin. ($\sin 37^\circ = 0{,}6$, $\cos 37^\circ = 0{,}8$)`,
    scene: { aria: 'Bola pejal di bidang miring 37 derajat dengan diagram gaya', items: rollScene('bola', 37) },
    hideFbd: true,
    known: [
      [r`$\theta$`, r`$37^\circ$, $\tan\theta = 0{,}75$`],
      [r`Bola pejal`, r`$k = \tfrac25$`],
    ],
    asked: [r`$\mu_{s,\min}$ bola pejal`, r`Perbandingan dengan silinder pejal dan cincin`],
    steps: [
      r`Dari $mg\sin\theta - f_s = ma$ dan $f_s = kma$: $a = \dfrac{g\sin\theta}{1+k}$ dan $f_s = \dfrac{k}{1+k}mg\sin\theta$.`,
      r`Gaya normal: $N = mg\cos\theta$. Syarat tidak slip: $f_s \le \mu_sN$.`,
      r`$\mu_s \ge \dfrac{f_s}{N} = \dfrac{k}{1+k}\tan\theta$`,
      r`Bola pejal: $\mu_{s,\min} = \dfrac{0{,}4}{1{,}4}(0{,}75) = \dfrac{3}{14} \approx 0{,}21$`,
      r`Silinder pejal: $\dfrac{0{,}5}{1{,}5}(0{,}75) = 0{,}25$; cincin: $\dfrac{1}{2}(0{,}75) = 0{,}375$.`,
    ],
    answer: r`$\mu_{s,\min} = \tfrac{3}{14} \approx 0{,}21$ untuk bola pejal (silinder pejal $0{,}25$, cincin $0{,}375$).`,
    numeric: { value: 3 / 14, unit: '' },
    check: [
      { value: (0.4 / 1.4) * (S37 / C37), expect: 0.214, label: 'μ bola' },
      { value: (0.5 / 1.5) * (S37 / C37), expect: 0.25, label: 'μ silinder' },
      { value: (1 / 2) * (S37 / C37), expect: 0.375, label: 'μ cincin' },
    ],
    quick: r`Massa tidak berpengaruh. Makin besar $k$, makin besar gesekan yang dibutuhkan, jadi cincin paling mudah slip ✓. Bila $\theta \to 0$, $\mu_{s,\min} \to 0$ ✓.`,
    mistakes: r`Menulis syarat $\mu_s \ge \tan\theta$ (syarat balok diam). Benda menggelinding hanya butuh sebagian dari itu, yaitu faktor $\tfrac{k}{1+k}$.`,
  },
  {
    id: 'rotasi-gelinding-05',
    sub: 'gelinding',
    lv: 3,
    form: 'IS',
    type: 'Sudut maksimum agar tetap menggelinding',
    q: r`Koefisien gesek statis antara silinder pejal dan papan miring adalah $0{,}25$. Papan dimiringkan perlahan. Berapa sudut kemiringan maksimum agar silinder masih menggelinding tanpa slip?`,
    known: [
      [r`$\mu_s$`, r`$0{,}25$`],
      [r`Silinder pejal`, r`$k = \tfrac12$`],
    ],
    asked: [r`$\theta_\text{maks}$`],
    steps: [
      r`Syarat tanpa slip: $\mu_s \ge \dfrac{k}{1+k}\tan\theta$.`,
      r`$\tan\theta_\text{maks} = \dfrac{1+k}{k}\mu_s = \dfrac{1{,}5}{0{,}5}(0{,}25) = 0{,}75$`,
      r`$\tan\theta = 0{,}75 = \tfrac34 \Rightarrow \theta_\text{maks} = 37^\circ$ (segitiga 3–4–5).`,
    ],
    answer: r`$\theta_\text{maks} = 37^\circ$`,
    numeric: { value: 37, unit: '^\\circ' },
    check: [
      { value: (1.5 / 0.5) * 0.25, expect: 0.75, label: 'tan θ' },
      { value: Math.atan(0.75) * (180 / Math.PI), expect: 37, label: 'θ' },
    ],
    quick: r`Bandingkan: balok diam di papan yang sama hanya sampai $\tan\theta = 0{,}25$ ($\approx 14^\circ$). Silinder boleh jauh lebih curam karena gesekan yang dibutuhkan hanya sepertiga komponen berat ✓.`,
    tips: r`Di atas $37^\circ$ silinder tetap bergerak turun, tetapi sambil slip (gesekan menjadi kinetis).`,
  },
  {
    id: 'rotasi-gelinding-06',
    sub: 'gelinding',
    lv: 2,
    form: 'UR',
    type: 'Silinder ditarik gaya horizontal di pusat',
    q: r`Silinder pejal bermassa $4\un{kg}$ dan berjari-jari $20\un{cm}$ berada di lantai kasar. Porosnya ditarik dengan gaya mendatar $F = 18\un{N}$ sehingga silinder menggelinding tanpa slip. Tentukan percepatan pusat silinder, percepatan sudutnya, serta besar dan arah gaya gesek statis.`,
    scene: {
      aria: 'Silinder di lantai kasar ditarik gaya F mendatar di pusatnya, gaya gesek di titik kontak',
      items: pullScene(0.8, -1),
    },
    hideFbd: true,
    known: [
      [r`$m$, $R$`, r`$4\un{kg}$; $0{,}2\un{m}$`],
      [r`$F$`, r`$18\un{N}$ mendatar, di pusat`],
      [r`$I$`, r`$\tfrac12 mR^2$`],
    ],
    asked: [r`$a$`, r`$\alpha$`, r`$f_s$ (besar dan arah)`],
    steps: [
      r`$F$ bekerja di pusat sehingga tidak bertorsi terhadap pusat. Yang memutar silinder hanya gesekan di titik kontak, jadi gesekan harus mengarah <b>ke belakang</b> (ke kiri) agar memutar silinder searah jarum jam.`,
      r`Translasi: $F - f_s = ma$ … (1)`,
      r`Rotasi: $f_sR = \tfrac12 mR^2\cdot\dfrac{a}{R} \Rightarrow f_s = \tfrac12 ma$ … (2)`,
      r`(1) + (2): $F = \tfrac32 ma \Rightarrow a = \dfrac{2F}{3m} = \dfrac{36}{12} = 3\mss$`,
      r`$\alpha = \dfrac{a}{R} = \dfrac{3}{0{,}2} = 15\radss$; $\quad f_s = \tfrac12(4)(3) = 6\un{N}$ ke belakang.`,
    ],
    answer: r`$a = 3\mss$, $\alpha = 15\radss$, $f_s = 6\un{N}$ berlawanan arah $F$.`,
    numeric: { value: 3, unit: 'm/s^2' },
    check: [
      { value: 18 / (4 * 1.5), expect: 3, label: 'a' },
      { value: 18 / (4 * 1.5) / 0.2, expect: 15, label: 'α' },
      { value: (0.5 / 1.5) * 18, expect: 6, label: 'f_s' },
    ],
    quick: r`Tanpa gesekan (lantai licin), silinder meluncur tanpa berputar dengan $a = F/m = 4{,}5\mss$. Menggelinding lebih lambat karena sebagian kerja $F$ masuk ke energi rotasi ✓.`,
  },
  {
    id: 'rotasi-gelinding-07',
    sub: 'gelinding',
    lv: 3,
    form: 'UR',
    type: 'Silinder ditarik gaya horizontal di puncak',
    q: r`Silinder pejal yang sama ($m = 4\un{kg}$) kini ditarik dengan gaya mendatar $F = 9\un{N}$ pada pita yang dililitkan di puncaknya, sehingga gaya bekerja di titik teratas. Silinder menggelinding tanpa slip. Tentukan percepatan pusat silinder serta besar dan arah gaya gesek statis.`,
    scene: {
      aria: 'Silinder di lantai kasar ditarik gaya F mendatar di titik puncak, gaya gesek di titik kontak searah F',
      items: pullScene(1.6, 1),
    },
    hideFbd: true,
    known: [
      [r`$m$`, r`$4\un{kg}$`],
      [r`$F$`, r`$9\un{N}$ mendatar, di puncak (lengan $R$ terhadap pusat)`],
      [r`$I$`, r`$\tfrac12 mR^2$`],
    ],
    asked: [r`$a$`, r`$f_s$ (besar dan arah)`],
    steps: [
      r`Misalkan dulu $f_s$ ke <b>depan</b> (searah $F$); bila hasilnya negatif, arahnya terbalik.`,
      r`Translasi: $F + f_s = ma$ … (1)`,
      r`Rotasi terhadap pusat (searah jarum jam positif): $FR - f_sR = \tfrac12 mR^2\cdot\dfrac{a}{R} \Rightarrow F - f_s = \tfrac12 ma$ … (2)`,
      r`(1) + (2): $2F = \tfrac32 ma \Rightarrow a = \dfrac{4F}{3m} = \dfrac{36}{12} = 3\mss$`,
      r`Dari (1): $f_s = ma - F = 12 - 9 = 3\un{N}$, positif → gesekan <b>searah</b> $F$ (ke depan).`,
    ],
    answer: r`$a = 3\mss$; $f_s = 3\un{N}$ searah gaya tarik.`,
    numeric: { value: 3, unit: 'm/s^2' },
    check: [
      { value: (2 * 9) / (1.5 * 4), expect: 3, label: 'a' },
      { value: 4 * 3 - 9, expect: 3, label: 'f_s' },
    ],
    quick: r`Dengan gaya setengahnya ($9\un{N}$ vs $18\un{N}$), percepatannya sama dengan soal gelinding-06: menarik di puncak dua kali lebih efektif karena titik puncak bergerak $2v$. Gesekan ke depan $= \dfrac{1-k}{1+k}F = \tfrac13 F$ ✓.`,
    mistakes: r`Menganggap gaya gesek selalu berlawanan dengan arah gerak. Arahnya ditentukan oleh syarat tanpa slip; untuk tarikan di puncak benda dengan $k < 1$, gesekan justru membantu.`,
  },
  {
    id: 'rotasi-gelinding-08',
    sub: 'gelinding',
    lv: 4,
    form: 'KO',
    type: 'Gulungan benang ditarik dari poros dalam',
    src: 'OSN-K',
    q: r`Gulungan benang (jari-jari luar $R$, jari-jari poros tempat benang $r = \tfrac12 R$) diletakkan di meja kasar. Benang ditarik perlahan sehingga gulungan menggelinding tanpa slip. Ke mana gulungan bergerak, dan apakah benang tergulung atau terurai, bila (a) benang keluar dari <b>bawah</b> poros dan ditarik mendatar ke kanan; (b) benang keluar dari <b>atas</b> poros dan ditarik mendatar ke kanan; (c) benang ditarik tegak ke atas dari sisi kanan poros?`,
    scene: {
      aria: 'Gulungan benang di meja dengan dua kemungkinan benang mendatar: dari bawah poros (a) dan dari atas poros (b); titik kontak P',
      items: [
        { t: 'floor', y: 0, x0: -1.4, x1: 3.2, rough: true },
        { t: 'disk', c: [0, 1], r: 1, kind: 'silinder', rot: 0.3 },
        { t: 'disk', c: [0, 1], r: 0.5, kind: 'cincin' },
        {
          t: 'rope',
          pts: [
            [0, 0.5],
            [2.4, 0.5],
          ],
          label: '(a)',
        },
        {
          t: 'rope',
          pts: [
            [0, 1.5],
            [2.4, 1.5],
          ],
          label: '(b)',
        },
        { t: 'point', p: [0, 0], label: 'P' },
        { t: 'force', at: [2.4, 0.5], vec: [0.7, 0], kind: 'T', label: 'T' },
        { t: 'force', at: [2.4, 1.5], vec: [0.7, 0], kind: 'T', label: 'T' },
      ],
    },
    known: [[r`Jari-jari`, r`luar $R$, poros $r = \tfrac12 R$`]],
    asked: [r`Arah gerak dan keadaan benang untuk (a), (b), (c)`],
    steps: [
      r`Ambil torsi terhadap titik kontak P: gaya gesek dan normal bekerja di P, berat segaris dengan P, jadi hanya tegangan benang yang bertorsi. Torsi searah jarum jam terhadap P → gulungan bergerak ke kanan; berlawanan → ke kiri.`,
      r`(a) Garis kerja mendatar setinggi $R - r$ di <b>atas</b> P → searah jarum jam → bergerak ke <b>kanan</b>. Putaran searah jarum jam menarik titik bawah poros ke belakang relatif terhadap pusat, jadi benang <b>tergulung</b>.`,
      r`(b) Garis kerja setinggi $R + r$ di atas P → juga searah jarum jam → ke <b>kanan</b>. Titik atas poros bergerak $v(1 + r/R) = 1{,}5v$, lebih cepat dari pusat, jadi benang <b>terurai</b>.`,
      r`(c) Gaya tegak ke atas bekerja pada garis berjarak $r$ di <b>kanan</b> P → berlawanan jarum jam → gulungan bergerak ke <b>kiri</b>, dan sisi kanan poros bergerak naik relatif terhadap pusat sehingga benang <b>terurai</b>.`,
    ],
    answer: r`(a) ke kanan, benang tergulung; (b) ke kanan, benang terurai; (c) ke kiri, benang terurai. Kunci: tanda torsi tegangan benang terhadap titik kontak.`,
    quick: r`Cek (a) dengan gaya-gaya terhadap pusat: tegangan di bawah pusat memberi torsi berlawanan jarum jam, sehingga gesekan harus ke belakang dan cukup besar — konsisten dengan arah gerak ke kanan.`,
    tips: r`Coba sendiri dengan gulungan benang jahit: tarik pelan dengan benang hampir mendatar dari bawah, gulungan "mengejar" tanganmu.`,
  },
  {
    id: 'rotasi-gelinding-09',
    sub: 'gelinding',
    lv: 1,
    form: 'RK',
    type: 'Balapan benda di bidang miring',
    q: r`Bola pejal, silinder pejal, cincin tipis (ketiganya menggelinding tanpa slip), dan balok di lintasan licin dilepas bersamaan dari puncak bidang miring yang identik. Urutkan dari yang <b>pertama</b> sampai yang terakhir tiba di dasar.`,
    opts: [r`A: bola pejal`, r`B: silinder pejal`, r`C: cincin tipis`, r`D: balok (lintasan licin)`],
    ans: [3, 0, 1, 2],
    scene: {
      aria: 'Empat bidang miring identik: bola pejal, silinder pejal, cincin, dan balok di lintasan licin',
      items: raceScene(),
    },
    known: [
      [r`Percepatan`, r`$a = \dfrac{g\sin\theta}{1+k}$`],
      [r`$k$`, r`bola pejal $\tfrac25$, silinder pejal $\tfrac12$, cincin $1$, balok licin $0$ (tidak berputar)`],
    ],
    asked: [r`Urutan tiba di dasar`],
    steps: [
      r`Lintasan sama panjang dan semua mulai dari diam, jadi waktu tempuh $t = \sqrt{2L/a}$: makin besar $a$, makin cepat tiba.`,
      r`$a$ makin besar bila $k$ makin kecil. Urutan $k$: balok $0$ &lt; bola $0{,}4$ &lt; silinder $0{,}5$ &lt; cincin $1$.`,
      r`Contoh untuk $\theta = 30^\circ$: $a = 5$; $3{,}57$; $3{,}33$; $2{,}5\mss$.`,
    ],
    answer: r`D (balok licin) → A (bola pejal) → B (silinder pejal) → C (cincin).`,
    check: [
      { value: 5 / (1 + 0), expect: 5, label: 'balok' },
      { value: 5 / (1 + 0.4), expect: 3.57, label: 'bola' },
      { value: 5 / (1 + 0.5), expect: 3.33, label: 'silinder' },
      { value: 5 / (1 + 1), expect: 2.5, label: 'cincin' },
    ],
    tips: r`Massa dan jari-jari tidak berpengaruh. Bola pejal kecil dan bola pejal besar tiba bersamaan.`,
  },
  {
    id: 'rotasi-gelinding-10',
    sub: 'gelinding',
    lv: 2,
    form: 'IS',
    type: 'Waktu tempuh menggelinding sepanjang lintasan miring',
    q: r`Bola berongga tipis dilepas dari diam di puncak lintasan miring sepanjang $6\un{m}$ dengan sudut $30^\circ$, lalu menggelinding tanpa slip. Berapa lama bola mencapai dasar lintasan, dan berapa kelajuannya di sana?`,
    known: [
      [r`$L$, $\theta$`, r`$6\un{m}$; $30^\circ$`],
      [r`Bola berongga`, r`$k = \tfrac23$`],
    ],
    asked: [r`Waktu $t$`, r`Kelajuan $v$ di dasar`],
    steps: [
      r`$a = \dfrac{g\sin\theta}{1+k} = \dfrac{(10)(0{,}5)}{1 + \tfrac23} = \dfrac{5}{5/3} = 3\mss$`,
      r`GLBB dari diam: $L = \tfrac12 at^2 \Rightarrow t = \sqrt{\dfrac{2L}{a}} = \sqrt{\dfrac{12}{3}} = 2\un{s}$`,
      r`$v = at = (3)(2) = 6\ms$`,
    ],
    answer: r`$t = 2\un{s}$ dan $v = 6\ms$.`,
    numeric: { value: 2, unit: 's' },
    check: [
      { value: (g * 0.5) / (1 + 2 / 3), expect: 3, label: 'a' },
      { value: Math.sqrt((2 * 6) / ((g * 0.5) / (1 + 2 / 3))), expect: 2, label: 't' },
      { value: Math.sqrt((2 * g * 6 * 0.5) / (1 + 2 / 3)), expect: 6, label: 'v (energi)' },
    ],
    quick: r`Cek dengan energi: $mgh = \tfrac12 mv^2(1+k)$ dengan $h = 6\sin 30^\circ = 3\un{m}$: $v = \sqrt{\dfrac{2(10)(3)}{5/3}} = 6\ms$ ✓.`,
  },
  {
    id: 'rotasi-gelinding-11',
    sub: 'gelinding',
    lv: 4,
    form: 'UR',
    type: 'Menggelinding sambil slip: bola bowling',
    src: 'OSN-K',
    q: r`(Pengayaan) Bola bowling (bola pejal) bermassa $6\un{kg}$ dilempar sehingga mula-mula meluncur tanpa berputar dengan kelajuan $v_0 = 7\ms$ di lintasan dengan $\mu_k = 0{,}2$. Gesekan kinetis memperlambat translasinya sekaligus mempercepat putarannya, sampai bola menggelinding murni. Tentukan (a) waktu sampai bola mulai menggelinding murni, (b) kelajuannya saat itu, (c) jarak yang ditempuh selama slip, dan (d) energi yang hilang.`,
    known: [
      [r`$m$, $v_0$, $\omega_0$`, r`$6\un{kg}$; $7\ms$; $0$`],
      [r`$\mu_k$`, r`$0{,}2$ ($f_k = \mu_kmg = 12\un{N}$)`],
      [r`$I$`, r`$\tfrac25 mR^2$`],
    ],
    asked: [r`(a) $t$`, r`(b) $v$`, r`(c) $s$`, r`(d) energi hilang`],
    steps: [
      r`Selama slip, titik kontak bergeser maju terhadap lantai, jadi gesekan kinetis $f_k = \mu_kmg$ mengarah ke <b>belakang</b>.`,
      r`Translasi: $a = -\mu_kg = -2\mss \Rightarrow v(t) = 7 - 2t$`,
      r`Rotasi: $f_kR = \tfrac25 mR^2\alpha \Rightarrow \alpha = \dfrac{5\mu_kg}{2R} \Rightarrow \omega R = \tfrac52\mu_kg\,t = 5t$`,
      r`(a) Menggelinding murni saat $v = \omega R$: $7 - 2t = 5t \Rightarrow t = 1\un{s}$`,
      r`(b) $v = 7 - 2(1) = 5\ms = \tfrac57 v_0$`,
      r`(c) $s = v_0t - \tfrac12\mu_kgt^2 = 7 - 1 = 6\un{m}$`,
      r`(d) $EK_0 = \tfrac12(6)(7^2) = 147\J$; $EK_1 = \tfrac12 mv^2\left(1 + \tfrac25\right) = \tfrac12(6)(25)(1{,}4) = 105\J$. Hilang $42\J$ menjadi panas.`,
    ],
    answer: r`(a) $t = 1\un{s}$; (b) $v = 5\ms$ ($= \tfrac57 v_0$); (c) $s = 6\un{m}$; (d) $42\J$ hilang.`,
    numeric: { value: 5, unit: 'm/s' },
    check: [
      { value: 7 / (0.2 * g * (1 + 2.5)), expect: 1, label: 't' },
      { value: (5 / 7) * 7, expect: 5, label: 'v' },
      { value: 7 * 1 - 0.5 * 0.2 * g * 1 ** 2, expect: 6, label: 's' },
      { value: 0.5 * 6 * 49 - 0.5 * 6 * 25 * 1.4, expect: 42, label: 'ΔE' },
    ],
    quick: r`Cara cepat: gesekan bekerja di titik kontak, jadi momentum sudut terhadap titik di lantai kekal: $mv_0R = mvR + \tfrac25 mR^2\cdot\dfrac{v}{R} \Rightarrow v = \tfrac57 v_0$ ✓. Hasil ini tidak bergantung $\mu_k$; $\mu_k$ hanya menentukan berapa lama dan berapa jauh.`,
    mistakes: r`Memakai kekekalan energi mekanik. Selama slip, gesekan kinetis mengubah sebagian energi menjadi panas.`,
  },
  {
    id: 'rotasi-gelinding-12',
    sub: 'gelinding',
    lv: 3,
    form: 'KO',
    type: 'Gesek statis tidak melakukan usaha pada menggelinding murni',
    q: r`Pada silinder yang menggelinding tanpa slip menuruni bidang miring, ada gaya gesek statis yang bekerja. Tetapi energi mekaniknya tetap kekal ($mgh = \tfrac12 mv^2 + \tfrac12 I\omega^2$). Mengapa gaya gesek itu tidak mengurangi energi mekanik? Lalu apa peran gaya gesek tersebut?`,
    known: [],
    asked: [r`Alasan usaha gesek statis nol`, r`Peran gaya gesek`],
    steps: [
      r`Usaha (daya) gaya bergantung pada kecepatan <b>titik tangkapnya</b>: $P = \vb{f}\cdot\vb{v}_\text{titik}$.`,
      r`Gesek statis bekerja di titik kontak. Pada menggelinding murni titik itu sesaat diam ($v_\text{kontak} = v - \omega R = 0$), sehingga $P = 0$ setiap saat: tidak ada usaha, tidak ada panas.`,
      r`Peran gesekan: memindahkan energi dari bentuk translasi ke rotasi. Terhadap translasi pusat massa, $f_s$ "mengerem" (usaha $-f_sd$); terhadap rotasi, torsinya mempercepat putaran (usaha $+f_sR\theta = +f_sd$). Jumlahnya nol.`,
      r`Tanpa gesekan (bidang licin), silinder tidak bisa mulai berputar dan hanya meluncur.`,
    ],
    answer: r`Titik tangkap gaya gesek statis (titik kontak) sesaat diam, sehingga dayanya $\vb{f}\cdot\vb{v}_\text{kontak} = 0$. Gesekan tidak menghilangkan energi; ia hanya mengalihkan sebagian energi dari translasi ke rotasi.`,
    tips: r`Bandingkan dengan bola bowling yang slip (gelinding-11): di sana titik kontak bergeser, gesekannya kinetis, dan energi benar-benar hilang.`,
  },
  {
    id: 'rotasi-gelinding-13',
    sub: 'gelinding',
    lv: 2,
    form: 'PGK',
    type: 'Pernyataan benar tentang benda menggelinding',
    src: 'AKM',
    q: r`Dalam pameran sains, Dina menggelindingkan berbagai benda dari papan miring yang sama dan mencatat siapa yang sampai lebih dulu. Pilih <b>semua</b> pernyataan yang benar menurut fisika menggelinding tanpa slip.`,
    opts: [
      r`Bola pejal kecil tiba lebih dulu daripada silinder pejal yang lebih berat.`,
      r`Kelajuan akhir benda di dasar papan bergantung pada massa dan jari-jarinya.`,
      r`Titik benda yang menyentuh papan sesaat dalam keadaan diam.`,
      r`Bila papan licin sempurna, silinder tetap menggelinding dan putarannya makin cepat.`,
      r`Dari ketinggian sama, benda-benda bermassa sama punya energi kinetik total yang sama di dasar, tetapi pembagian energi translasi dan rotasinya berbeda.`,
    ],
    ans: [0, 2, 4],
    known: [[r`Rumus`, r`$v = \sqrt{\dfrac{2gh}{1+k}}$, $\quad EK_\text{rot} : EK_\text{trans} = k : 1$`]],
    asked: [r`Pernyataan yang benar`],
    steps: [
      r`(A) <b>Benar.</b> Yang menentukan hanya $k$: bola pejal $k = 0{,}4$ lebih kecil dari silinder pejal $0{,}5$, berapa pun massanya.`,
      r`(B) <b>Salah.</b> $v = \sqrt{2gh/(1+k)}$ hanya bergantung $h$ dan bentuk ($k$).`,
      r`(C) <b>Benar.</b> Syarat tanpa slip: $v_\text{kontak} = v - \omega R = 0$.`,
      r`(D) <b>Salah.</b> Tanpa gesekan tidak ada torsi terhadap pusat (berat dan normal lewat pusat), jadi putarannya tidak bertambah; silinder hanya meluncur.`,
      r`(E) <b>Benar.</b> $EK_\text{total} = mgh$ untuk semua (gesek statis tidak berusaha), tetapi bagian rotasinya $\tfrac{k}{1+k}mgh$ berbeda.`,
    ],
    answer: r`Pernyataan A, C, dan E.`,
    mistakes: r`Mengira benda yang lebih berat selalu lebih cepat. Massa saling menghapus; yang penting sebaran massa terhadap poros ($k$).`,
  },
  {
    id: 'rotasi-gelinding-14',
    sub: 'gelinding',
    lv: 3,
    form: 'GR',
    type: 'Grafik v–t dua benda menggelinding',
    q: r`Dua benda P dan Q dilepas dari diam di bidang miring yang sama ($\theta = 37^\circ$) dan menggelinding tanpa slip. Grafik kecepatan pusat massa terhadap waktu ditunjukkan di bawah. Tentukan jenis masing-masing benda (cincin, silinder pejal, bola pejal, atau bola berongga). ($\sin 37^\circ = 0{,}6$)`,
    plot: {
      x: { label: 't', unit: 's', min: 0, max: 5 },
      y: { label: 'v', unit: 'm/s', min: 0, max: 20 },
      series: [
        {
          kind: 'line',
          pts: [
            [0, 0],
            [5, 18],
          ],
          label: 'P',
        },
        {
          kind: 'line',
          pts: [
            [0, 0],
            [5, 15],
          ],
          label: 'Q',
        },
      ],
      annots: [
        { x: 5, y: 18, label: '18', dx: -14, dy: -12 },
        { x: 5, y: 15, label: '15', dx: -14, dy: 14 },
      ],
      aria: 'Grafik v terhadap t: garis P naik dari 0 ke 18 m/s dan garis Q dari 0 ke 15 m/s dalam 5 s',
    },
    known: [
      [r`Grafik`, r`P: $18\ms$ pada $t = 5\un{s}$; Q: $15\ms$ pada $t = 5\un{s}$`],
      [r`$g\sin\theta$`, r`$(10)(0{,}6) = 6\mss$`],
    ],
    asked: [r`Jenis benda P dan Q`],
    steps: [
      r`Kemiringan grafik $v$–$t$ = percepatan: $a_P = 18/5 = 3{,}6\mss$, $a_Q = 15/5 = 3\mss$.`,
      r`Dari $a = \dfrac{g\sin\theta}{1+k}$: $k = \dfrac{g\sin\theta}{a} - 1$.`,
      r`P: $k = \dfrac{6}{3{,}6} - 1 = \tfrac23$ → bola berongga.`,
      r`Q: $k = \dfrac{6}{3} - 1 = 1$ → cincin tipis.`,
    ],
    answer: r`P bola berongga ($k = \tfrac23$), Q cincin tipis ($k = 1$).`,
    check: [
      { value: 18 / 5, expect: 3.6, label: 'a_P' },
      { value: 15 / 5, expect: 3, label: 'a_Q' },
      { value: (g * S37) / 3.6 - 1, expect: 2 / 3, label: 'k_P' },
      { value: (g * S37) / 3 - 1, expect: 1, label: 'k_Q' },
    ],
    quick: r`Grafik yang lebih curam milik benda dengan $k$ lebih kecil ✓ ($\tfrac23 < 1$). Kedua garis lurus melalui titik asal: percepatan tetap, mulai dari diam.`,
    mistakes: r`Membaca nilai $v$ di ujung grafik sebagai percepatan, atau lupa bahwa $k$ dihitung dari $g\sin\theta$, bukan $g$.`,
  },
];
