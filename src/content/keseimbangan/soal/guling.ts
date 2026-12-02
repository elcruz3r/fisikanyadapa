/** B6. Tergelincir vs terguling — 7 bentuk soal (docs/outline-bank-soal.md). */
import { inclineGeom } from '../../../core/scene/geom';
import type { SceneItem, V2 } from '../../../core/scene';
import type { Example } from '../../types';

const r = String.raw;
const g = 10;
const DEG = Math.PI / 180;

/* guling-01: lemari 40 kg, alas 0,8 m, tinggi 1,5 m, μs = 0,4 → y_maks = b/(2μ) = 1 m */
const k1 = 0.0025;

/* guling-02: kotak b = 30 cm, h = 40 cm (skala gambar ×3), bidang digambar pada θ = 25° */
const inc2 = inclineGeom([0, 0], 5, 25);
const c2 = inc2.at(2.6, 0.6);

/* guling-04/05: roda R = 50 cm, anak tangga h = 20 cm (skala gambar ×2: R = 1, h = 0,4) */
const O4: V2 = [0, 1];
const P4: V2 = [0.8, 0.4];
const Q5: V2 = [-0.8, 1.6];
function wheelScene(extra: SceneItem[]): SceneItem[] {
  return [
    { t: 'floor', y: 0, x0: -2, x1: 0.8, rough: false },
    {
      t: 'shape',
      pts: [
        [0.8, 0],
        [2.4, 0],
        [2.4, 0.4],
        [0.8, 0.4],
      ],
      tint: false,
    },
    { t: 'line', a: [0.8, 0.4], b: [2.4, 0.4], width: 2.4 },
    { t: 'disk', c: O4, r: 1, kind: 'silinder', rot: Math.atan2(Q5[1] - O4[1], Q5[0] - O4[0]) },
    { t: 'line', a: O4, b: P4, dash: true, width: 1.4 },
    { t: 'label', p: [-0.28, 1.45], tex: 'R' },
    { t: 'label', p: [-0.2, 0.84], tex: 'O' },
    { t: 'label', p: [0.98, 0.58], tex: 'P' },
    { t: 'dim', a: [2.4, 0], b: [2.4, 0.4], off: -26, label: r`h` },
    ...extra,
  ];
}

/* guling-07: empat kotak (b × h dalam cm) dan μs */
const BOX7 = [
  { n: 'A', b: 20, h: 40, mu: 0.8 },
  { n: 'B', b: 30, h: 30, mu: 0.6 },
  { n: 'C', b: 20, h: 50, mu: 0.7 },
  { n: 'D', b: 40, h: 50, mu: 0.9 },
];
const onset7 = BOX7.map((k) => Math.min(Math.atan(k.b / k.h), Math.atan(k.mu)) / DEG);
const tip7 = BOX7.map((k) => Math.atan(k.b / k.h) / DEG);
const slide7 = BOX7.map((k) => Math.atan(k.mu) / DEG);
function boxesScene(): SceneItem[] {
  const items: SceneItem[] = [{ t: 'floor', y: 0, x0: -0.8, x1: 16.2, rough: true }];
  let x = 0;
  for (const k of BOX7) {
    const w = k.b / 10;
    const h = k.h / 10;
    const cx = x + Math.max(w, 2.6) / 2;
    items.push({ t: 'block', c: [cx, h / 2], w, h, label: k.n });
    items.push({ t: 'label', p: [cx, -0.75], tex: r`\mu = ${String(k.mu).replace('.', '{,}')}`, size: 13 });
    x += Math.max(w, 2.6) + 1.4;
  }
  return items;
}

/* guling-06: truk tampak belakang; lebar jejak roda b = 1,8 m, titik berat H = 2 m */
const F6: V2 = [0, 2];

export const SOAL: Example[] = [
  {
    id: 'keseimbangan-guling-01',
    sub: 'guling',
    lv: 2,
    form: 'UR',
    type: 'Tinggi titik dorong maksimum agar tidak terguling',
    q: r`Sebuah lemari homogen bermassa $40\un{kg}$, lebar alas (searah dorongan) $0{,}8\un{m}$, dan tinggi $1{,}5\un{m}$ berdiri di lantai dengan $\mu_s = 0{,}4$. Lemari didorong mendatar di titik P setinggi $y$ dari lantai. (a) Berapa gaya dorong minimum agar lemari mulai bergeser? (b) Berapa tinggi $y$ maksimum agar lemari bergeser tanpa terguling? ($g = 10\mss$)`,
    scene: {
      aria: 'Lemari setinggi 1,5 m dan lebar 0,8 m didorong mendatar di titik P setinggi y dari lantai',
      items: [
        { t: 'floor', y: 0, x0: -2, x1: 1.6, rough: true },
        { t: 'block', c: [0, 0.75], w: 0.8, h: 1.5, tint: true },
        { t: 'cg', p: [0, 0.75] },
        { t: 'point', p: [-0.4, 1] },
        { t: 'label', p: [-0.27, 0.88], tex: 'P' },
        { t: 'dim', a: [-0.4, 0], b: [-0.4, 1], off: 22, label: 'y' },
        { t: 'dim', a: [-0.4, 0], b: [0.4, 0], off: -34, label: r`0{,}8\un{m}` },
        { t: 'dim', a: [0.4, 0], b: [0.4, 1.5], off: -54, label: r`1{,}5\un{m}` },
        { t: 'force', at: [-0.4 - 160 * k1, 1], vec: [160 * k1, 0], kind: 'F', label: r`F`, tail: false },
        { t: 'force', at: [0, 0.75], vec: [0, -400 * k1 * 0.6], kind: 'w', label: r`w` },
        { t: 'force', at: [0.4, 0], vec: [0, 400 * k1 * 0.6], kind: 'N', label: r`N` },
        { t: 'force', at: [0.4, 0], vec: [-160 * k1, 0], kind: 'f', label: r`f` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$m$, $w$`, r`$40\un{kg}$; $400\un{N}$`],
      [r`Alas $b$, tinggi $h$`, r`$0{,}8\un{m}$; $1{,}5\un{m}$`],
      [r`$\mu_s$`, r`$0{,}4$`],
    ],
    asked: [r`$F$ untuk mulai bergeser`, r`$y_\text{maks}$`],
    steps: [
      r`(a) Mulai bergeser saat $F = f_\text{maks} = \mu_sN = \mu_s mg = (0{,}4)(400) = 160\un{N}$.`,
      r`(b) Saat lemari <b>tepat akan terguling</b>, lemari hanya bertumpu pada tepi depan alas: gaya normal dan gesekan pindah ke tepi itu.`,
      r`Torsi terhadap tepi depan: $F$ (lengan $y$) cenderung menggulingkan ke depan, berat (lengan $b/2$) melawan. $N$ dan $f$ bekerja di tepi itu, torsinya nol.`,
      r`Agar tidak terguling saat bergeser: $F\,y \le w\,\dfrac{b}{2} \Rightarrow \mu_s w\,y \le w\,\dfrac{b}{2} \Rightarrow y \le \dfrac{b}{2\mu_s}$.`,
      r`$y_\text{maks} = \dfrac{0{,}8}{2(0{,}4)} = 1{,}0\un{m}$.`,
    ],
    answer: r`(a) $F = 160\un{N}$; (b) titik dorong paling tinggi $y_\text{maks} = 1{,}0\un{m}$. Didorong lebih tinggi dari itu, lemari terguling sebelum bergeser.`,
    numeric: { value: 1, unit: 'm' },
    check: [
      { value: 0.4 * 40 * g, expect: 160, label: 'F' },
      { value: 0.8 / (2 * 0.4), expect: 1, label: 'y maks' },
      { value: 160 * 1 - 400 * 0.4, expect: 0, tol: 1e-9, label: 'Στ tepi depan' },
    ],
    quick: r`$y_\text{maks}$ tidak bergantung massa. $y_\text{maks} = 1{,}0\un{m} < h = 1{,}5\un{m}$, jadi mendorong di bagian atas lemari memang berbahaya ✓. Lantai makin kasar → $y_\text{maks}$ makin rendah.`,
    mistakes: r`Mengambil torsi terhadap pusat lemari tanpa menyadari bahwa gaya normal berpindah ke tepi depan. Poros paling praktis adalah tepi tempat lemari akan berguling.`,
  },
  {
    id: 'keseimbangan-guling-02',
    sub: 'guling',
    lv: 3,
    form: 'UR',
    type: 'Kotak di bidang miring: terguling atau tergelincir dulu',
    src: 'SNBT',
    q: r`Kotak homogen dengan lebar alas $b = 30\un{cm}$ dan tinggi $h = 40\un{cm}$ diletakkan di atas papan. Papan dimiringkan perlahan dari posisi datar. (a) Jika $\mu_s = 0{,}6$, apakah kotak terguling atau tergelincir lebih dulu, dan pada sudut berapa? (b) Agar kotak terguling lebih dulu, berapa $\mu_s$ minimumnya? (c) Apa yang terjadi bila papan dilapisi karet dengan $\mu_s = 0{,}9$?`,
    scene: {
      aria: 'Kotak setinggi h dan lebar alas b di atas papan yang dimiringkan dengan sudut theta',
      items: [
        { t: 'incline', a: [0, 0], base: 5, angle: 25, rough: true },
        { t: 'block', c: c2, w: 0.9, h: 1.2, rot: 25 },
        { t: 'cg', p: c2 },
        { t: 'label', p: inc2.at(2.6, 1.45), tex: 'b' },
        { t: 'label', p: inc2.at(3.3, 0.6), tex: 'h' },
        { t: 'force', at: c2, vec: [0, -1.1], kind: 'w', label: r`w` },
        {
          t: 'force',
          at: inc2.at(2.6, 0),
          vec: [inc2.normal[0] * 0.95, inc2.normal[1] * 0.95],
          kind: 'N',
          label: r`N`,
        },
        { t: 'force', at: inc2.at(2.6, 0), vec: [-inc2.along[0] * 0.5, -inc2.along[1] * 0.5], kind: 'f', label: r`f` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$b$, $h$`, r`$30\un{cm}$; $40\un{cm}$`],
      [r`$\mu_s$`, r`(a) $0{,}6$; (c) $0{,}9$`],
    ],
    asked: [
      r`Peristiwa yang terjadi lebih dulu dan sudutnya`,
      r`$\mu_s$ minimum agar terguling dulu`,
      r`Kasus $\mu_s = 0{,}9$`,
    ],
    steps: [
      r`<b>Syarat tergelincir:</b> $mg\sin\theta = \mu_s mg\cos\theta \Rightarrow \tan\theta_\text{gelincir} = \mu_s$.`,
      r`<b>Syarat terguling:</b> garis kerja berat (dari titik berat di tengah kotak) jatuh tepat di tepi bawah alas. Titik berat berada $\tfrac{h}{2}$ di atas alas dan $\tfrac{b}{2}$ dari tepi, jadi $\tan\theta_\text{guling} = \dfrac{b/2}{h/2} = \dfrac{b}{h} = \dfrac{30}{40} = 0{,}75 \Rightarrow \theta_\text{guling} \approx 37^\circ$.`,
      r`(a) $\mu_s = 0{,}6$: $\tan\theta_\text{gelincir} = 0{,}6 \Rightarrow \theta \approx 31^\circ$. Karena $31^\circ < 37^\circ$, kotak <b>tergelincir lebih dulu</b> pada sekitar $31^\circ$.`,
      r`(b) Terguling dulu bila $\theta_\text{guling} < \theta_\text{gelincir}$, yaitu $\dfrac{b}{h} < \mu_s \Rightarrow \mu_s > 0{,}75$.`,
      r`(c) $\mu_s = 0{,}9 > 0{,}75$: kotak tidak tergelincir sampai $\theta \approx 42^\circ$, tetapi sudah <b>terguling</b> pada $\theta \approx 37^\circ$.`,
    ],
    answer: r`(a) Tergelincir lebih dulu pada $\theta \approx 31^\circ$ ($\tan\theta = 0{,}6$), sebelum sudut guling $37^\circ$. (b) $\mu_s > 0{,}75$. (c) Dengan $\mu_s = 0{,}9$ kotak terguling pada $\theta \approx 37^\circ$ ($\tan\theta = 0{,}75$).`,
    numeric: { value: 31, unit: r`^\circ`, tol: 0.02 },
    check: [
      { value: 30 / 40, expect: 0.75, label: 'tan θ guling' },
      { value: Math.atan(30 / 40) / DEG, expect: 37, label: 'θ guling' },
      { value: Math.atan(0.6) / DEG, expect: 31, label: 'θ gelincir (μ = 0,6)' },
      { value: Math.atan(0.9) / DEG, expect: 42, label: 'θ gelincir (μ = 0,9)' },
    ],
    quick: r`Kedua syarat tidak bergantung massa maupun $g$; hanya bentuk ($b/h$) dan permukaan ($\mu_s$) ✓. Kotak ramping (h besar) mudah terguling; kotak pipih mudah tergelincir.`,
    mistakes: r`Memakai $\tan\theta = \dfrac{h}{b}$ (terbalik). Ingat: kotak pipih (b besar) butuh sudut besar untuk terguling.`,
  },
  {
    id: 'keseimbangan-guling-03',
    sub: 'guling',
    lv: 2,
    form: 'IS',
    type: 'Gaya minimum untuk mulai menggulingkan kotak',
    q: r`Peti homogen bermassa $50\un{kg}$ dengan lebar alas $0{,}6\un{m}$ dan tinggi $1{,}2\un{m}$ akan digulingkan dengan mendorong mendatar pada tepi atasnya. Lantai cukup kasar sehingga peti tidak bergeser. Berapa gaya dorong minimum agar peti mulai terguling? Berapa koefisien gesek minimum lantai agar peti benar-benar tidak bergeser? ($g = 10\mss$)`,
    scene: {
      aria: 'Peti 0,6 m kali 1,2 m didorong mendatar pada tepi atasnya; poros guling di tepi bawah depan',
      items: [
        { t: 'floor', y: 0, x0: -1.8, x1: 1.4, rough: true },
        { t: 'block', c: [0, 0.6], w: 0.6, h: 1.2, tint: true },
        { t: 'cg', p: [0, 0.6] },
        { t: 'point', p: [0.3, 0], label: 'O' },
        { t: 'dim', a: [-0.3, 0], b: [0.3, 0], off: -24, label: r`0{,}6\un{m}` },
        { t: 'dim', a: [0.3, 0], b: [0.3, 1.2], off: -26, label: r`1{,}2\un{m}` },
        { t: 'force', at: [-0.95, 1.2], vec: [0.65, 0], kind: 'F', label: r`F`, tail: false },
        { t: 'force', at: [0, 0.6], vec: [0, -0.9], kind: 'w', label: r`w` },
        { t: 'force', at: [0.3, 0], vec: [0, 0.9], kind: 'N', label: r`N` },
        { t: 'force', at: [0.3, 0], vec: [-0.3, 0], kind: 'f', label: r`f` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$m$, $w$`, r`$50\un{kg}$; $500\un{N}$`],
      [r`$b$, $h$`, r`$0{,}6\un{m}$; $1{,}2\un{m}$`],
      [r`Titik dorong`, r`tepi atas, mendatar (lengan $h$ terhadap tepi bawah depan O)`],
    ],
    asked: [r`$F_\text{min}$`, r`$\mu_s$ minimum`],
    steps: [
      r`Saat mulai terguling peti hanya bertumpu di tepi O; $N$ dan $f$ bekerja di O.`,
      r`$\Sigma\tau_O = 0$ di ambang guling: $F\,h = w\,\dfrac{b}{2} \Rightarrow F = \dfrac{wb}{2h} = \dfrac{(500)(0{,}6)}{2(1{,}2)} = 125\un{N}$.`,
      r`Agar tidak bergeser: $f = F = 125\un{N} \le \mu_sN = \mu_s(500) \Rightarrow \mu_s \ge 0{,}25$.`,
    ],
    answer: r`$F_\text{min} = 125\un{N}$; lantai harus punya $\mu_s \ge 0{,}25$.`,
    numeric: { value: 125, unit: 'N' },
    check: [
      { value: (500 * 0.6) / (2 * 1.2), expect: 125, label: 'F' },
      { value: 125 / 500, expect: 0.25, label: 'μ min' },
    ],
    quick: r`Peti yang makin tinggi (h besar) makin mudah digulingkan ✓. Bila arah dorongan bebas, gaya terkecil tegak lurus diagonal O–tepi atas: $F = \dfrac{w\,b/2}{\sqrt{b^2 + h^2}} \approx 112\un{N}$, sedikit lebih kecil.`,
    mistakes: r`Memakai lengan momen $\tfrac{h}{2}$ untuk gaya dorong. Gaya bekerja di tepi atas, jadi lengannya $h$ terhadap tepi bawah.`,
  },
  {
    id: 'keseimbangan-guling-04',
    sub: 'guling',
    lv: 3,
    form: 'UR',
    type: 'Roda menaiki anak tangga: gaya mendatar di poros',
    q: r`Roda bermassa $30\un{kg}$ dan berjari-jari $R = 50\un{cm}$ akan dinaikkan ke anak tangga setinggi $h = 20\un{cm}$. Roda didorong dengan gaya mendatar $F$ yang bekerja pada porosnya (O). Berapa $F$ minimum agar roda mulai terangkat dari lantai? Anggap tepi anak tangga P tidak licin sehingga roda tidak tergelincir di sana. ($g = 10\mss$)`,
    scene: {
      aria: 'Roda berjari-jari R di lantai menyentuh tepi anak tangga P setinggi h; gaya mendatar F di poros O',
      items: wheelScene([
        { t: 'force', at: O4, vec: [1.2, 0], kind: 'F', label: r`F` },
        { t: 'force', at: O4, vec: [0, -0.9], kind: 'w', label: r`w` },
        { t: 'force', at: P4, vec: [-0.48, 0.36], kind: 'N', label: r`N_P` },
        { t: 'moment-arm', pivot: P4, line: [O4, [1, 1]], label: r`R-h` },
        { t: 'moment-arm', pivot: P4, line: [O4, [0, 0]], label: 'd' },
      ]),
    },
    hideFbd: true,
    known: [
      [r`$m$, $w$`, r`$30\un{kg}$; $300\un{N}$`],
      [r`$R$, $h$`, r`$0{,}5\un{m}$; $0{,}2\un{m}$`],
      [r`Gaya dorong`, r`mendatar, di poros O`],
    ],
    asked: [r`$F_\text{min}$`],
    steps: [
      r`Saat roda tepat mulai terangkat, gaya normal lantai menjadi nol. Yang tersisa: berat $w$ dan $F$ (keduanya di O) serta gaya dari tepi P.`,
      r`Ambil torsi terhadap P agar gaya di P hilang. Lengan $F$ (mendatar) = jarak tegak P ke O $= R - h = 0{,}3\un{m}$.`,
      r`Lengan $w$ (tegak) = jarak mendatar P ke O: $d = \sqrt{R^2 - (R - h)^2} = \sqrt{2Rh - h^2} = \sqrt{0{,}25 - 0{,}09} = 0{,}4\un{m}$.`,
      r`$F(R - h) = w\,d \Rightarrow F = \dfrac{w\sqrt{2Rh - h^2}}{R - h} = \dfrac{(300)(0{,}4)}{0{,}3} = 400\un{N}$.`,
      r`Gaya di P: $\sqrt{F^2 + w^2} = 500\un{N}$, arahnya tepat menuju O (tiga gaya konkuren di O), jadi tepi P cukup memberi gaya normal; tidak perlu gesekan.`,
    ],
    answer: r`$F_\text{min} = \dfrac{w\sqrt{2Rh - h^2}}{R - h} = 400\un{N}$.`,
    numeric: { value: 400, unit: 'N' },
    check: [
      { value: Math.sqrt(2 * 0.5 * 0.2 - 0.2 ** 2), expect: 0.4, label: 'd' },
      { value: (30 * g * Math.sqrt(2 * 0.5 * 0.2 - 0.2 ** 2)) / (0.5 - 0.2), expect: 400, label: 'F' },
      { value: Math.hypot(400, 300), expect: 500, label: 'gaya di P' },
    ],
    quick: r`Kasus batas: $h \to 0$ memberi $F \to 0$; $h \to R$ memberi $F \to \infty$ (gaya mendatar di poros tidak bisa menaikkan roda ke anak tangga setinggi porosnya) ✓.`,
    mistakes: r`Memakai lengan $R$ untuk gaya $F$. Lengan momen diukur dari P, bukan dari titik sentuh lantai.`,
  },
  {
    id: 'keseimbangan-guling-05',
    sub: 'guling',
    lv: 4,
    form: 'UR',
    type: 'Gaya minimum berarah bebas untuk menaikkan roda',
    src: 'OSN-K',
    q: r`Roda pada soal sebelumnya ($m = 30\un{kg}$, $R = 50\un{cm}$, anak tangga $h = 20\un{cm}$) akan dinaikkan dengan gaya sekecil mungkin. (a) Jika gaya bekerja di poros O tetapi arahnya boleh dipilih, berapa gaya minimum dan ke mana arahnya? (b) Jika titik tangkap dan arah gaya bebas dipilih di mana saja pada roda, berapa gaya minimum dan di mana titik tangkapnya? Anggap roda tegar dan tepi P tidak licin (roda tidak tergelincir di P). ($g = 10\mss$)`,
    scene: {
      aria: 'Roda di depan anak tangga; P titik sentuh tepi anak tangga, Q titik roda yang berseberangan diameter dengan P',
      items: wheelScene([
        { t: 'line', a: O4, b: Q5, dash: true, width: 1.4 },
        { t: 'point', p: Q5, label: 'Q' },
        { t: 'force', at: O4, vec: [0.6 * 0.96, 0.8 * 0.96], kind: 'F', label: r`F_a` },
        { t: 'force', at: Q5, vec: [0.6 * 0.6, 0.8 * 0.6], kind: 'F', label: r`F_b` },
        { t: 'force', at: O4, vec: [0, -1.2], kind: 'w', label: r`w` },
      ]),
    },
    hideFbd: true,
    known: [
      [r`$w$`, r`$300\un{N}$`],
      [r`$R$, $h$`, r`$0{,}5\un{m}$; $0{,}2\un{m}$; $d = \sqrt{2Rh - h^2} = 0{,}4\un{m}$`],
      [r`Asumsi`, r`roda tepat mulai terangkat (normal lantai nol), P tidak licin`],
    ],
    asked: [r`(a) $F_\text{min}$ di poros dan arahnya`, r`(b) $F_\text{min}$ dengan titik tangkap bebas`],
    steps: [
      r`Poros putar saat roda mulai naik adalah P. Torsi berat terhadap P tetap: $\tau_w = w\,d = (300)(0{,}4) = 120\Nm$. Gaya $F$ harus memberi torsi minimal sebesar itu: $F\,\ell = 120\Nm$, dengan $\ell$ lengan momen $F$ terhadap P.`,
      r`$F$ terkecil bila lengan $\ell$ terbesar, yaitu bila $F$ <b>tegak lurus</b> garis dari P ke titik tangkapnya.`,
      r`(a) Titik tangkap O: $\ell_\text{maks} = \mathrm{PO} = R = 0{,}5\un{m}$, jadi $F_\text{min} = \dfrac{120}{0{,}5} = 240\un{N}$, arahnya tegak lurus PO. Karena $\sin\alpha = \dfrac{d}{R} = 0{,}8$ (α = sudut PO terhadap tegak), arah gaya membentuk $53^\circ$ di atas mendatar (pendekatan). Gaya di P lalu segaris dengan PO, jadi tidak perlu gesekan.`,
      r`(b) Titik terjauh dari P pada roda adalah Q, ujung lain diameter melalui P: $\ell_\text{maks} = 2R = 1\un{m}$. $F_\text{min} = \dfrac{120}{1} = 120\un{N}$, arahnya tegak lurus PQ (juga $53^\circ$ di atas mendatar).`,
      r`Pada (b) gaya kontak di P tidak lagi menuju O: $\vb{F}_P = -(\vb{w} + \vb{F}) = (-72; 204)\un{N}$. Komponen normalnya (arah PO) $180\un{N}$ dan komponen singgungnya $120\un{N}$, jadi tepi P harus punya $\mu_s \ge \tfrac{120}{180} \approx 0{,}67$. Inilah alasan asumsi "P tidak licin".`,
      r`Bandingkan dengan gaya mendatar di poros (soal guling-04): $400\un{N}$.`,
    ],
    answer: r`(a) $240\un{N}$ di poros, tegak lurus PO (sekitar $53^\circ$ di atas mendatar). (b) $120\un{N}$ di titik Q (ujung diameter yang berseberangan dengan P), tegak lurus PQ; butuh gesekan di P dengan $\mu_s \ge 0{,}67$.`,
    numeric: { value: 120, unit: 'N' },
    check: [
      { value: (300 * 0.4) / 0.5, expect: 240, label: 'F_min di poros' },
      { value: (300 * 0.4) / (2 * 0.5), expect: 120, label: 'F_min bebas' },
      // gaya di P untuk (b): F = 120(0,6; 0,8), w = (0; −300); arah PO = (−0,8; 0,6), singgung (0,6; 0,8)
      { value: -(72 * -0.8 + (96 - 300) * 0.6), expect: 180, label: 'normal di P' },
      { value: -(72 * 0.6 + (96 - 300) * 0.8), expect: 120, label: 'gesek di P' },
    ],
    quick: r`Urutan masuk akal: mendatar di poros $400\un{N}$ &gt; arah terbaik di poros $240\un{N}$ &gt; titik dan arah terbaik $120\un{N}$ ✓. Semua bernilai $\dfrac{w\,d}{\ell}$.`,
    mistakes: r`Mengira gaya terkecil selalu mendatar, atau lupa bahwa poros putar sesaat adalah tepi anak tangga P, bukan pusat roda.`,
  },
  {
    id: 'keseimbangan-guling-06',
    sub: 'guling',
    lv: 2,
    form: 'KO',
    type: 'Truk bermuatan tinggi mudah terguling di tikungan',
    q: r`Truk yang mengangkut tumpukan kasur tinggi lebih mudah terguling saat menikung dibanding truk yang sama dengan muatan semen di bak bawah, walaupun massa muatannya sama. Jelaskan dengan konsep torsi dan titik berat. Lengkapi dengan contoh: lebar jejak roda $1{,}8\un{m}$, jari-jari tikungan $40\un{m}$, titik berat setinggi $2\un{m}$ (muatan tinggi) atau $1{,}2\un{m}$ (muatan rendah), $\mu_s$ ban–jalan $0{,}8$.`,
    scene: {
      aria: 'Truk tampak belakang di tikungan ke kiri: titik berat tinggi, gaya gesek ban ke arah pusat tikungan, gaya normal pada roda luar',
      items: [
        { t: 'floor', y: 0, x0: -2.4, x1: 2.4, rough: true },
        { t: 'block', c: [0, 2.05], w: 2.3, h: 2.3 },
        { t: 'label', p: [-0.5, 2.85], tex: 'muatan', size: 13 },
        { t: 'block', c: [0, 0.72], w: 2.3, h: 0.3, tint: false },
        { t: 'disk', c: [-0.9, 0.42], r: 0.42 },
        { t: 'disk', c: [0.9, 0.42], r: 0.42 },
        { t: 'cg', p: F6 },
        { t: 'dim', a: [-0.9, 0], b: [0.9, 0], off: -24, label: 'b' },
        { t: 'dim', a: [1.15, 0], b: [1.15, 2], off: -30, label: 'H' },
        { t: 'line', a: F6, b: [0.9, 0], dash: true, color: 'var(--arm)' },
        { t: 'force', at: F6, vec: [0, -1.2], kind: 'w', label: r`w` },
        { t: 'force', at: [0.9, 0], vec: [0, 1.1], kind: 'N', label: r`N_\text{luar}` },
        { t: 'force', at: [0.9, 0], vec: [-1.1, 0], kind: 'f', label: r`f` },
        { t: 'label', p: [-1.9, 3.5], tex: r`\leftarrow\text{pusat tikungan}`, size: 13 },
      ],
    },
    hideFbd: true,
    known: [
      [r`$b$, $r$, $\mu_s$`, r`$1{,}8\un{m}$; $40\un{m}$; $0{,}8$`],
      [r`$H$`, r`$2\un{m}$ (tinggi) atau $1{,}2\un{m}$ (rendah)`],
    ],
    asked: [r`Alasan fisis`, r`Kecepatan maksimum sebelum terguling vs tergelincir`],
    steps: [
      r`Saat menikung, gaya gesek ban–jalan $f = \dfrac{mv^2}{r}$ ke arah pusat tikungan memberi percepatan sentripetal. Gaya ini bekerja di permukaan jalan, sedangkan massa truk "terpusat" di titik berat setinggi $H$.`,
      r`Torsi gesekan terhadap titik berat, $fH$, cenderung memutar truk ke arah <b>luar</b> tikungan. Gaya normal lalu berpindah ke roda luar. Truk mulai terguling saat roda dalam terangkat ($N_\text{dalam} = 0$), yaitu bila torsi $fH$ melebihi torsi pemulih $w\cdot\tfrac{b}{2}$.`,
      r`Syarat tidak terguling: $\dfrac{mv^2}{r}H \le mg\dfrac{b}{2} \Rightarrow v_\text{guling} = \sqrt{\dfrac{grb}{2H}}$. Makin tinggi $H$, makin kecil kecepatan aman.`,
      r`Muatan tinggi ($H = 2\un{m}$): $v_\text{guling} = \sqrt{\dfrac{(10)(40)(1{,}8)}{4}} = \sqrt{180} \approx 13{,}4\ms$ ($\approx 48\un{km/jam}$). Muatan rendah ($H = 1{,}2\un{m}$): $\sqrt{300} \approx 17{,}3\ms$ ($\approx 62\un{km/jam}$).`,
      r`Batas tergelincir: $v_\text{gelincir} = \sqrt{\mu_sgr} = \sqrt{320} \approx 17{,}9\ms$. Truk bermuatan tinggi <b>terguling sebelum tergelincir</b>; truk bermuatan rendah hampir mencapai batas gelincir lebih dulu.`,
    ],
    answer: r`Gesekan sentripetal bekerja di permukaan jalan, jauh di bawah titik berat, sehingga menimbulkan torsi yang menggulingkan truk ke luar tikungan. Torsi ini sebanding dengan tinggi titik berat $H$, sedangkan torsi pemulih ($w\,b/2$) tetap. Jadi $v_\text{guling} = \sqrt{grb/(2H)}$ mengecil bila muatan ditumpuk tinggi (contoh: $13{,}4\ms$ vs $17{,}3\ms$).`,
    check: [
      { value: Math.sqrt((g * 40 * 1.8) / (2 * 2)), expect: 13.4, label: 'v guling H = 2' },
      { value: Math.sqrt((g * 40 * 1.8) / (2 * 1.2)), expect: 17.3, label: 'v guling H = 1,2' },
      { value: Math.sqrt(0.8 * g * 40), expect: 17.9, label: 'v gelincir' },
    ],
    tips: r`Dilihat dari dalam truk (kerangka tak inersial), seolah ada "gaya sentrifugal" $mv^2/r$ di titik berat yang mendorong keluar. Hasil hitungannya sama.`,
    mistakes: r`Mengira truk yang lebih berat pasti lebih stabil. Massa saling menghapus pada $v_\text{guling}$; yang menentukan adalah perbandingan $b/H$.`,
  },
  {
    id: 'keseimbangan-guling-07',
    sub: 'guling',
    lv: 2,
    form: 'RK',
    type: 'Urutkan kotak yang paling dulu terguling atau tergelincir',
    q: r`Empat kotak homogen diletakkan di atas papan, lalu papan dimiringkan perlahan. Ukuran dan koefisien gesek statis tiap kotak: A ($b = 20\un{cm}$, $h = 40\un{cm}$, $\mu_s = 0{,}8$), B ($30\un{cm}$, $30\un{cm}$, $0{,}6$), C ($20\un{cm}$, $50\un{cm}$, $0{,}7$), D ($40\un{cm}$, $50\un{cm}$, $0{,}9$). Urutkan kotak dari yang <b>paling dulu</b> kehilangan keseimbangan (terguling atau tergelincir), lalu sebutkan kotak mana yang tergelincir, bukan terguling.`,
    opts: [r`A`, r`B`, r`C`, r`D`],
    ans: [2, 0, 1, 3],
    scene: {
      aria: 'Empat kotak A, B, C, D dengan ukuran dan koefisien gesek berbeda di atas papan datar',
      items: boxesScene(),
    },
    known: [
      [r`Terguling`, r`$\tan\theta = b/h$`],
      [r`Tergelincir`, r`$\tan\theta = \mu_s$`],
    ],
    asked: [r`Urutan sudut mulai bergerak`, r`Kotak yang tergelincir`],
    steps: [
      r`Untuk tiap kotak, hitung kedua sudut; yang lebih kecil terjadi lebih dulu.`,
      r`A: $b/h = 0{,}5 \Rightarrow 26{,}6^\circ$; $\mu_s = 0{,}8 \Rightarrow 38{,}7^\circ$. A <b>terguling</b> pada $26{,}6^\circ$.`,
      r`B: $b/h = 1 \Rightarrow 45^\circ$; $\mu_s = 0{,}6 \Rightarrow 31{,}0^\circ$. B <b>tergelincir</b> pada $31{,}0^\circ$.`,
      r`C: $b/h = 0{,}4 \Rightarrow 21{,}8^\circ$; $\mu_s = 0{,}7 \Rightarrow 35{,}0^\circ$. C <b>terguling</b> pada $21{,}8^\circ$.`,
      r`D: $b/h = 0{,}8 \Rightarrow 38{,}7^\circ$; $\mu_s = 0{,}9 \Rightarrow 42{,}0^\circ$. D <b>terguling</b> pada $38{,}7^\circ$.`,
      r`Urutkan sudut terkecil: C ($21{,}8^\circ$) → A ($26{,}6^\circ$) → B ($31{,}0^\circ$) → D ($38{,}7^\circ$).`,
    ],
    answer: r`C → A → B → D. Kotak B tergelincir (bukan terguling) karena $\mu_s = 0{,}6 < b/h = 1$; yang lain terguling.`,
    check: [
      { value: onset7[2], expect: 21.8, label: 'C' },
      { value: onset7[0], expect: 26.6, label: 'A' },
      { value: onset7[1], expect: 31, label: 'B' },
      { value: onset7[3], expect: 38.7, label: 'D' },
      { value: slide7[1] < tip7[1] ? 1 : 0, expect: 1, label: 'B tergelincir' },
    ],
    quick: r`Kotak paling ramping (C, $b/h$ terkecil) paling dulu terguling ✓. Koefisien gesek hanya menentukan apakah kotak sempat tergelincir sebelum terguling.`,
    mistakes: r`Mengurutkan hanya berdasarkan $\mu_s$ atau hanya berdasarkan $b/h$. Bandingkan kedua sudut untuk setiap kotak.`,
  },
];
