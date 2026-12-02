/** C9. Aplikasi kontekstual — 8 bentuk soal (docs/outline-bank-soal.md). */
import { linreg, trapz, type Pt } from '../../../core/plot';
import type { SceneItem } from '../../../core/scene';
import type { Example } from '../../types';
import { bahan } from '../bahan';

const r = String.raw;
const PI = Math.PI;
const g = 10;
const baja = bahan('baja');

// elastisitas-konteks-02: bungee, k·L₀ = C tetap (k = EA/L₀)
const C02 = 240 * 10; // tali 10 m: k = 240 N/m
const M02 = 60;
const D02 = 45 - 5; // jarak jatuh maksimum
// C(D − L)² = 2mgD·L → L² − (2D + 2mgD/C)L + D² = 0
const B02 = 2 * D02 + (2 * M02 * g * D02) / C02;
const L02 = (B02 - Math.sqrt(B02 ** 2 - 4 * D02 ** 2)) / 2;
const K02 = C02 / L02;
const X02 = D02 - L02;
const NAIF02 = D02 - Math.sqrt((2 * M02 * g * D02) / 240);

// elastisitas-konteks-03: tali panjat dinamis
const M03 = 80;
const H03 = 4;
const K03 = 2400;
const fmax = (m: number, h: number, k: number) => m * g + Math.sqrt((m * g) ** 2 + 2 * m * g * k * h);

// elastisitas-konteks-04: kabel lift
const T04 = 1000 * (g + 2);
const SF04 = 5;
const A04 = T04 / (baja.patah / SF04);
const D04 = Math.sqrt((4 * A04) / PI);

// elastisitas-konteks-06: kalibrasi neraca pegas (preset lab Percobaan hukum Hooke)
const M06 = [50, 100, 150, 200, 250, 300]; // gram
const X06 = [2.1, 3.9, 6.1, 8.0, 9.9, 12.1]; // cm
const P06: Pt[] = X06.map((x, i) => [x / 100, (M06[i] / 1000) * g]);
const F06 = linreg(P06);
const fmt1 = (x: number) => x.toFixed(1).replace('.', ',');
const fmt2 = (x: number) => x.toFixed(2).replace('.', ',');

// elastisitas-konteks-07: tabel bahan
const IDS07 = ['baja', 'aluminium', 'tembaga', 'kaca', 'nilon'];
const fmtNum = (x: number) => x.toLocaleString('id-ID', { maximumFractionDigits: 2 });
const tabel07 = `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Bahan</th><th>$E$ (GPa)</th><th>$\\sigma_\\text{patah}$ (MPa)</th></tr></thead><tbody>${IDS07.map(
  (id) => {
    const b = bahan(id);
    return `<tr><td>${b.nama}</td><td>${fmtNum(b.E / 1e9)}</td><td>${fmtNum(b.patah / 1e6)}</td></tr>`;
  },
).join('')}</tbody></table></div>`;
const S07 = 3000 / 10e-6;

// elastisitas-konteks-08: karet ketapel (kurva tarik dan lepas, model pendekatan)
const XM08 = 0.3;
const up08 = (x: number) => 200 * x - 1000 * x ** 2 + 3000 * x ** 3;
const dn08 = (x: number) => up08(x) * Math.pow(Math.max(x, 0) / XM08, 0.8);
const grid08 = Array.from({ length: 301 }, (_, i) => (XM08 * i) / 300);
const W_UP08 = trapz(grid08.map((x) => [x, up08(x)] as Pt));
const W_DN08 = trapz(grid08.map((x) => [x, dn08(x)] as Pt));

export const SOAL: Example[] = [
  {
    id: 'elastisitas-konteks-01',
    sub: 'konteks',
    lv: 1,
    form: 'SC',
    type: 'Suspensi motor: turunnya jok saat diduduki',
    q: r`Sepeda motor memiliki dua pegas suspensi belakang yang identik, masing-masing dengan konstanta $15\,000\Npm$. Anggap seluruh berat pengendara ditopang kedua pegas belakang itu. (a) Berapa jok turun saat pengendara bermassa $60\un{kg}$ duduk? (b) Berapa turunnya jok bila temannya yang bermassa $40\un{kg}$ ikut membonceng? ($g = 10\mss$)`,
    scene: {
      aria: 'Jok motor ditopang dua pegas suspensi yang berdampingan di atas rangka; pengendara 60 kg duduk di atas jok',
      r: [-1.4, 1.4, -0.3, 1.9],
      items: [
        { t: 'floor', y: 0, x0: -1.2, x1: 1.2 },
        { t: 'spring', a: [-0.55, 0], b: [-0.55, 1], coils: 8, label: 'k' },
        { t: 'spring', a: [0.55, 0], b: [0.55, 1], coils: 8, label: 'k' },
        { t: 'rod', a: [-0.9, 1.05], b: [0.9, 1.05], w: 12 },
        { t: 'block', c: [0, 1.4], w: 0.9, h: 0.6, label: r`60\un{kg}` },
      ],
    },
    known: [
      [r`Konstanta tiap pegas $k$`, r`$15\,000\Npm$ (dua pegas paralel)`],
      [r`Massa pengendara $m_1$`, r`$60\un{kg}$`],
      [r`Massa pembonceng $m_2$`, r`$40\un{kg}$`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`$\Delta x$ dengan satu orang`, r`$\Delta x$ dengan dua orang`],
    steps: [
      r`Kedua pegas menahan jok bersama-sama dan memendek sama banyak → paralel: $k_p = 2(15\,000) = 30\,000\Npm$.`,
      r`(a) $\Delta x = \dfrac{m_1 g}{k_p} = \dfrac{600}{30\,000} = 0{,}02\un{m} = 2\un{cm}$`,
      r`(b) $\Delta x = \dfrac{(60 + 40)(10)}{30\,000} = \dfrac{1000}{30\,000} \approx 0{,}033\un{m} \approx 3{,}3\un{cm}$`,
    ],
    answer: r`(a) Jok turun $2\un{cm}$; (b) jok turun sekitar $3{,}3\un{cm}$.`,
    numeric: { value: 2, unit: 'cm' },
    check: [
      { value: ((60 * g) / (2 * 15000)) * 100, expect: 2, label: 'Δx satu orang (cm)' },
      { value: ((100 * g) / (2 * 15000)) * 100, expect: 3.33, label: 'Δx dua orang (cm)' },
    ],
    quick: r`Penurunan sebanding dengan beban: massa $100/60$ kali → turun $\tfrac{100}{60}\times 2 \approx 3{,}3\un{cm}$ ✓. Beberapa sentimeter memang wajar untuk suspensi motor.`,
    mistakes: r`Memakai satu pegas ($k = 15\,000\Npm$) sehingga mendapat $4\un{cm}$, atau menyusun keduanya seri.`,
  },
  {
    id: 'elastisitas-konteks-02',
    sub: 'konteks',
    lv: 4,
    form: 'UR',
    type: 'Bungee jumping: panjang tali maksimum',
    src: 'OSN-K',
    q: r`Seorang pelompat bungee bermassa $60\un{kg}$ melompat dari jembatan yang tingginya $45\un{m}$ di atas permukaan sungai. Demi keamanan, titik terendahnya harus masih $5\un{m}$ di atas air. Uji laboratorium menunjukkan potongan tali bungee yang sama sepanjang $10\un{m}$ memiliki konstanta $240\Npm$, dan seperti kawat ($k = EA/L_0$), tali yang lebih panjang lebih lunak: $k L_0$ tetap. Tentukan panjang tali (belum teregang) maksimum yang boleh dipakai, serta gaya tali terbesar dan percepatan pelompat di titik terendah. (Pelompat dianggap titik, hambatan udara dan massa tali diabaikan, $g = 10\mss$.)`,
    scene: {
      aria: 'Jembatan setinggi 45 m di atas sungai (tidak berskala); tali sepanjang L0 jatuh bebas, kemudian meregang sejauh x; titik terendah 5 m di atas air',
      r: [-9, 29, -1, 24.6],
      w: 420,
      items: [
        { t: 'floor', y: 22.5, x0: -8, x1: 4 },
        { t: 'floor', y: 0, x0: -8, x1: 26 },
        { t: 'person', p: [2.2, 22.5], h: 3 },
        {
          t: 'rope',
          pts: [
            [3, 22.5],
            [8, 15],
            [8, 2.5],
          ],
        },
        { t: 'point', p: [8, 2.5], label: 'terendah' },
        { t: 'line', a: [8, 15], b: [17, 15], dash: true },
        { t: 'line', a: [8, 2.5], b: [17, 2.5], dash: true },
        { t: 'dim', a: [17, 22.5], b: [17, 15], off: -16, label: r`L_0` },
        { t: 'dim', a: [17, 15], b: [17, 2.5], off: -16, label: 'x' },
        { t: 'dim', a: [17, 2.5], b: [17, 0], off: -16, label: r`5\un{m}` },
        { t: 'dim', a: [-5, 0], b: [-5, 22.5], off: -16, label: r`45\un{m}` },
      ],
    },
    known: [
      [r`Massa $m$`, r`$60\un{kg}$, $mg = 600\un{N}$`],
      [r`Jarak jatuh maksimum $D$`, r`$45 - 5 = 40\un{m}$ $(= L_0 + x)$`],
      [r`Sifat tali`, r`$kL_0 = (240)(10) = 2400\un{N}$, jadi $k = \dfrac{2400}{L_0}$`],
    ],
    asked: [r`$L_0$ maksimum`, r`Gaya tali maksimum $F$`, r`Percepatan di titik terendah`],
    steps: [
      r`Hukum kekekalan energi dari jembatan (diam) sampai titik terendah (diam sesaat): energi potensial gravitasi yang hilang $= $ energi pegas tali. $mgD = \tfrac12 k x^2$ dengan $x = D - L_0$.`,
      r`Substitusi $k = 2400/L_0$: $\;(600)(40) = \tfrac12\cdot\dfrac{2400}{L_0}(40 - L_0)^2 \Rightarrow 24\,000\,L_0 = 1200(40 - L_0)^2$`,
      r`$(40 - L_0)^2 = 20L_0 \Rightarrow L_0^2 - 100L_0 + 1600 = 0$`,
      r`$L_0 = \dfrac{100 \pm \sqrt{100^2 - 4(1600)}}{2} = \dfrac{100 \pm 60}{2}$, yaitu $20\un{m}$ atau $80\un{m}$. Akar $80\un{m}$ ditolak karena lebih panjang dari jarak jatuh $40\un{m}$ (tali tidak akan teregang sama sekali).`,
      r`Jadi $L_0 = 20\un{m}$, $k = 2400/20 = 120\Npm$, dan $x = 40 - 20 = 20\un{m}$.`,
      r`Gaya tali terbesar: $F = kx = (120)(20) = 2400\un{N}$, yaitu 4 kali berat pelompat.`,
      r`Percepatan di titik terendah (ke atas): $a = \dfrac{F - mg}{m} = \dfrac{2400 - 600}{60} = 30\mss = 3g$.`,
    ],
    answer: r`Panjang tali maksimum $L_0 = 20\un{m}$ ($k = 120\Npm$, meregang $20\un{m}$). Gaya tali terbesar $2400\un{N}$ dan percepatan di titik terendah $30\mss$ ke atas.`,
    numeric: { value: 20, unit: 'm' },
    check: [
      { value: L02, expect: 20, label: 'L0' },
      { value: K02, expect: 120, label: 'k' },
      { value: 0.5 * K02 * X02 ** 2, expect: M02 * g * D02, label: 'energi pegas = mgD' },
      { value: K02 * X02, expect: 2400, label: 'F maks' },
      { value: (K02 * X02 - M02 * g) / M02, expect: 30, label: 'a' },
      { value: NAIF02, expect: 25.86, label: 'L0 jika k dianggap tetap 240 N/m' },
    ],
    quick: r`Cek energi: $\tfrac12(120)(20)^2 = 24\,000\J = mgD = (600)(40)$ ✓. Cek arah: di titik terendah gaya tali ($2400\un{N}$) lebih besar daripada berat, jadi pelompat memang dipercepat ke atas dan berbalik.`,
    mistakes: r`Memakai $k = 240\Npm$ untuk tali sepanjang berapa pun. Hasilnya $L_0 = 40 - \sqrt{200} \approx 25{,}9\un{m}$; padahal tali $25{,}9\un{m}$ hanya ber-$k \approx 93\Npm$ dan pelompat akan tercebur. Kesalahan lain: hanya memakai $mgL_0$ (energi sampai tali mulai teregang) dan melupakan bahwa pelompat masih turun sejauh $x$ saat tali meregang.`,
    tips: r`Gaya maksimum $kx = 2mgD/x$ ternyata hanya bergantung pada perbandingan $D/x$. Tali yang meregang banyak (lunak) memberi gaya lebih kecil, inilah alasan tali bungee dibuat sangat elastis.`,
  },
  {
    id: 'elastisitas-konteks-03',
    sub: 'konteks',
    lv: 3,
    form: 'SC',
    type: 'Tali panjat dinamis: gaya maksimum saat menahan jatuh',
    q: r`Seorang pemanjat bermassa $80\un{kg}$ terjatuh dari tebing dan jatuh bebas sejauh $4\un{m}$ sebelum tali menegang. Bagian tali yang menahannya berperilaku seperti pegas dengan $k = 2400\Npm$ (tali dinamis, nilai pendekatan). (a) Berapa tali meregang sampai pemanjat berhenti? (b) Berapa gaya maksimum tali pada pemanjat? (c) Bandingkan bila memakai tali statis yang $10$ kali lebih kaku. ($g = 10\mss$, hambatan udara diabaikan)`,
    scene: {
      aria: 'Pemanjat di dinding tebing 2 m di atas titik pengaman; tali dari penahan di bawah melewati pengaman ke pemanjat; pemanjat jatuh bebas 4 m lalu tali meregang sejauh x',
      r: [-1.2, 7, -3.4, 5.2],
      w: 360,
      items: [
        { t: 'wall', x: 0, y0: -3.4, y1: 5.2, side: 'left' },
        { t: 'person', p: [0.6, 3.4], h: 1.4 },
        { t: 'point', p: [0.3, 2], label: 'pengaman' },
        {
          t: 'rope',
          pts: [
            [1.6, -3.4],
            [0.3, 2],
            [0.6, 4.1],
          ],
        },
        { t: 'label', p: [3, -3], tex: r`\text{ke penahan}` },
        { t: 'line', a: [0.6, 0], b: [5.2, 0], dash: true },
        { t: 'line', a: [0.6, -2], b: [5.2, -2], dash: true },
        { t: 'line', a: [1.2, 4], b: [5.2, 4], dash: true },
        { t: 'dim', a: [5.2, 4], b: [5.2, 0], off: -18, label: r`4\un{m}` },
        { t: 'dim', a: [5.2, 0], b: [5.2, -2], off: -18, label: 'x' },
      ],
    },
    known: [
      [r`Massa $m$`, r`$80\un{kg}$, $mg = 800\un{N}$`],
      [r`Jatuh bebas $h$`, r`$4\un{m}$`],
      [r`Konstanta tali $k$`, r`$2400\Npm$ (dinamis), $24\,000\Npm$ (statis)`],
    ],
    asked: [r`Regangan tali $x$`, r`Gaya maksimum $F$`, r`$F$ untuk tali statis`],
    steps: [
      r`Energi dari awal jatuh sampai berhenti (kecepatan awal dan akhir nol): $mg(h + x) = \tfrac12 kx^2$.`,
      r`(a) $800(4 + x) = 1200x^2 \Rightarrow 3x^2 - 2x - 8 = 0 \Rightarrow x = \dfrac{2 + \sqrt{4 + 96}}{6} = \dfrac{2 + 10}{6} = 2\un{m}$ (akar negatif ditolak).`,
      r`(b) $F = kx = (2400)(2) = 4800\un{N}$, yaitu $6$ kali berat pemanjat.`,
      r`Rumus umum dari persamaan kuadrat: $F = kx = mg + \sqrt{(mg)^2 + 2mgkh}$.`,
      r`(c) Tali statis $k = 24\,000\Npm$: $F = 800 + \sqrt{800^2 + 2(800)(24\,000)(4)} = 800 + \sqrt{1{,}5424\times10^8} \approx 1{,}32\times10^4\un{N}$, sekitar $16{,}5$ kali berat badan, cukup untuk mencederai tulang belakang.`,
    ],
    answer: r`(a) Tali meregang $2\un{m}$; (b) gaya maksimum $4800\un{N}$ ($6\times$ berat); (c) dengan tali statis gaya maksimum $\approx 1{,}32\times10^4\un{N}$ ($\approx 16{,}5\times$ berat).`,
    numeric: { value: 4800, unit: 'N' },
    check: [
      {
        value: (2 * M03 * g + Math.sqrt((2 * M03 * g) ** 2 + 8 * K03 * M03 * g * H03)) / (2 * K03),
        expect: 2,
        label: 'x',
      },
      { value: fmax(M03, H03, K03), expect: 4800, label: 'F dinamis' },
      { value: fmax(M03, H03, 10 * K03), expect: 1.322e4, label: 'F statis' },
    ],
    quick: r`Cek energi: $mg(h + x) = 800 \times 6 = 4800\J$ dan $\tfrac12 kx^2 = \tfrac12(2400)(4) = 4800\J$ ✓. Tali 10 kali lebih kaku tidak membuat gaya 10 kali lebih besar, tetapi sekitar $\sqrt{10}$ kali (untuk $h$ besar, $F \approx \sqrt{2mgkh}$).`,
    mistakes: r`Hanya memakai jarak jatuh bebas $mgh = \tfrac12kx^2$ dan melupakan bahwa pemanjat masih turun sejauh $x$ selama tali meregang. Kesalahan lain: menganggap gaya maksimum sama dengan berat pemanjat ($800\un{N}$).`,
    tips: r`Tali dinamis sengaja dibuat cukup elastis: pengereman berlangsung lebih jauh dan lebih lama sehingga gaya puncaknya kecil. Tali statis hanya untuk beban yang tidak jatuh, misalnya menurunkan barang.`,
  },
  {
    id: 'elastisitas-konteks-04',
    sub: 'konteks',
    lv: 3,
    form: 'SC',
    type: 'Kabel lift: diameter minimum dengan faktor keamanan',
    q: r`Sebuah lift beserta penumpang maksimum bermassa $1000\un{kg}$ digantung oleh kabel baja. Saat mulai naik, percepatan terbesarnya $2\mss$. Tegangan patah baja $5{,}0\times10^8\Pa$ (nilai pendekatan) dan perancang memakai <b>faktor keamanan</b> 5, artinya tegangan kerja tidak boleh melebihi $\tfrac15$ tegangan patah. (a) Tentukan diameter minimum kabel (anggap satu kabel pejal). (b) Bila panjang kabel $30\un{m}$, berapa kabel memanjang saat tegangannya mencapai batas kerja itu? ($E_\text{baja} = 2{,}0\times10^{11}\Pa$, $g = 10\mss$)`,
    known: [
      [r`Massa $m$`, r`$1000\un{kg}$`],
      [r`Percepatan naik $a$`, r`$2\mss$`],
      [r`$\sigma_\text{patah}$ baja`, r`$5{,}0\times10^8\Pa$ (pendekatan)`],
      [r`Faktor keamanan`, r`$5$`],
      [r`$L$, $E$`, r`$30\un{m}$; $2{,}0\times10^{11}\Pa$`],
    ],
    asked: [r`Diameter minimum $d$`, r`Pertambahan panjang $\Delta L$`],
    steps: [
      r`Tegangan tali terbesar terjadi saat lift dipercepat ke atas: $T - mg = ma \Rightarrow T = m(g + a) = 1000(12) = 1{,}2\times10^4\un{N}$.`,
      r`Tegangan kerja yang diizinkan: $\sigma_\text{izin} = \dfrac{5{,}0\times10^8}{5} = 1{,}0\times10^8\Pa$.`,
      r`Luas minimum: $A = \dfrac{T}{\sigma_\text{izin}} = \dfrac{1{,}2\times10^4}{1{,}0\times10^8} = 1{,}2\times10^{-4}\un{m^2} = 120\un{mm^2}$.`,
      r`(a) $A = \tfrac14\pi d^2 \Rightarrow d = \sqrt{\dfrac{4A}{\pi}} = \sqrt{\dfrac{4(1{,}2\times10^{-4})}{\pi}} \approx 1{,}24\times10^{-2}\un{m} = 12{,}4\un{mm}$.`,
      r`(b) $\Delta L = \dfrac{\sigma L}{E} = \dfrac{(1{,}0\times10^8)(30)}{2{,}0\times10^{11}} = 1{,}5\times10^{-2}\un{m} = 1{,}5\un{cm}$.`,
    ],
    answer: r`(a) Diameter minimum $\approx 12{,}4\un{mm}$ (dipilih ukuran pasaran di atasnya, misalnya $13\un{mm}$); (b) kabel memanjang $1{,}5\un{cm}$.`,
    numeric: { value: 12.4, unit: 'mm' },
    check: [
      { value: T04, expect: 1.2e4, label: 'T' },
      { value: A04, expect: 1.2e-4, label: 'A' },
      { value: D04 * 1000, expect: 12.4, label: 'd (mm)' },
      { value: ((baja.patah / SF04) * 30) / baja.E, expect: 0.015, label: 'ΔL' },
    ],
    quick: r`Tanpa faktor keamanan diameternya $\sqrt5$ kali lebih kecil ($\approx 5{,}5\un{mm}$): kabel itu tepat akan putus pada beban maksimum, jelas tidak aman. Dengan $d = 12{,}4\un{mm}$, tegangan kerja $\tfrac{1{,}2\times10^4}{1{,}2\times10^{-4}} = 10^8\Pa$, di bawah batas elastis baja ($2{,}5\times10^8\Pa$) ✓.`,
    mistakes: r`Memakai $T = mg$ (lupa percepatan) sehingga $d \approx 11{,}3\un{mm}$; lupa faktor keamanan; atau memakai $A = \pi d^2$ (diameter dianggap jari-jari) sehingga $d$ hanya $6{,}2\un{mm}$.`,
    tips: r`Lift sungguhan memakai beberapa kabel sekaligus, sehingga bila satu putus yang lain masih menahan. Faktor keamanan kabel lift dalam praktik bahkan lebih besar dari 5.`,
  },
  {
    id: 'elastisitas-konteks-05',
    sub: 'konteks',
    lv: 2,
    form: 'SC',
    type: 'Kasur pegas: banyak pegas paralel menopang orang',
    q: r`Kasur pegas berisi ratusan pegas identik yang masing-masing konstantanya $250\Npm$. Saat seseorang bermassa $60\un{kg}$ berbaring, beratnya tersebar merata pada sekitar $120$ pegas. Saat ia duduk di tepi kasur, beratnya hanya ditopang sekitar $24$ pegas. Tentukan turunnya permukaan kasur pada kedua keadaan. ($g = 10\mss$)`,
    scene: {
      aria: 'Penampang kasur: deretan pegas tegak di antara alas dan permukaan kasur, orang berbaring di atasnya',
      r: [-0.3, 4.3, -0.3, 1.8],
      items: [
        { t: 'floor', y: 0, x0: -0.2, x1: 4.2 },
        ...[0.25, 0.75, 1.25, 1.75, 2.25, 2.75, 3.25, 3.75].map((x): SceneItem => ({
          t: 'spring',
          a: [x, 0],
          b: [x, 0.85],
          coils: 6,
          width: 8,
        })),
        { t: 'rod', a: [0, 0.9], b: [4, 0.9], w: 10 },
        { t: 'block', c: [2, 1.25], w: 3, h: 0.5, label: r`60\un{kg}` },
      ],
    },
    known: [
      [r`Konstanta tiap pegas $k$`, r`$250\Npm$`],
      [r`Berbaring`, r`$n_1 = 120$ pegas`],
      [r`Duduk di tepi`, r`$n_2 = 24$ pegas`],
      [r`Berat $w$`, r`$(60)(10) = 600\un{N}$`],
    ],
    asked: [r`$\Delta x$ saat berbaring`, r`$\Delta x$ saat duduk di tepi`],
    steps: [
      r`Pegas-pegas yang tertekan bekerja bersama dan memendek (hampir) sama → paralel: $k_\text{tot} = nk$.`,
      r`Berbaring: $k_\text{tot} = 120(250) = 30\,000\Npm$, sehingga $\Delta x = \dfrac{600}{30\,000} = 0{,}02\un{m} = 2\un{cm}$.`,
      r`Duduk di tepi: $k_\text{tot} = 24(250) = 6000\Npm$, sehingga $\Delta x = \dfrac{600}{6000} = 0{,}10\un{m} = 10\un{cm}$.`,
    ],
    answer: r`Berbaring: turun $2\un{cm}$. Duduk di tepi: turun $10\un{cm}$.`,
    numeric: { value: 2, unit: 'cm' },
    check: [
      { value: ((60 * g) / (120 * 250)) * 100, expect: 2, label: 'Δx berbaring (cm)' },
      { value: ((60 * g) / (24 * 250)) * 100, expect: 10, label: 'Δx duduk (cm)' },
    ],
    quick: r`Banyak pegas $5$ kali lebih sedikit → $k_\text{tot}$ $5$ kali lebih kecil → turun $5$ kali lebih dalam ✓. Inilah sebabnya duduk di tepi kasur terasa "ambles".`,
    mistakes: r`Menganggap pegas-pegas kasur tersusun seri sehingga $k_\text{tot} = k/n$ dan turunnya ratusan meter. Pegas yang berdampingan dan menahan beban bersama selalu paralel.`,
    tips: r`Tekanan pada tubuh juga lebih merata saat berbaring karena gaya tersebar pada banyak pegas. Itulah alasan kasur pegas terasa nyaman.`,
  },
  {
    id: 'elastisitas-konteks-06',
    sub: 'konteks',
    lv: 2,
    form: 'DP',
    type: 'Kalibrasi skala neraca pegas dari data',
    q: r`Siswa membuat neraca pegas sendiri. Beban bermassa $m$ digantung pada pegas dan pertambahan panjang pegas $\Delta x$ diukur dengan mistar:
<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>$m$ (g)</th>${M06.map((m) => `<td>${m}</td>`).join('')}</tr></thead><tbody><tr><th>$F = mg$ (N)</th>${P06.map(([, F]) => `<td>${fmt2(F)}</td>`).join('')}</tr><tr><th>$\Delta x$ (cm)</th>${X06.map((x) => `<td>${fmt1(x)}</td>`).join('')}</tr></tbody></table></div>
(a) Dengan regresi linear grafik $F$–$\Delta x$, tentukan konstanta pegas. (b) Skala neraca akan diberi garis setiap $100\un{g}$. Berapa jarak antargaris skala? (c) Sebuah benda membuat pegas bertambah panjang $7{,}0\un{cm}$. Berapa massanya? ($g = 10\mss$)`,
    plot: {
      aria: 'Data F terhadap pertambahan panjang: enam titik hampir segaris dari (0,021 m; 0,5 N) sampai (0,121 m; 3,0 N), garis terbaik melalui titik asal dengan kemiringan sekitar 25 N/m',
      x: { label: r`\Delta x`, unit: 'm', min: 0, max: 0.14 },
      y: { label: 'F', unit: 'N', min: 0, max: 3.5 },
      series: [
        { kind: 'scatter', pts: P06, label: 'Data' },
        { kind: 'regression', pts: P06, label: 'Garis lurus terbaik', color: 'var(--fF)' },
      ],
    },
    known: [
      [r`Data`, r`enam pasang $(\Delta x, F)$; ubah cm ke m`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [
      r`Konstanta pegas $k$`,
      r`Jarak garis skala per $100\un{g}$`,
      r`Massa benda pada $\Delta x = 7{,}0\un{cm}$`,
    ],
    steps: [
      r`Hukum Hooke $F = k\,\Delta x$: kemiringan grafik $F$–$\Delta x$ adalah $k$.`,
      r`(a) Regresi linear enam data memberi kemiringan $k \approx 25{,}0\Npm$ dan titik potong $\approx -0{,}005\un{N}$ (praktis nol, sesuai hukum Hooke).`,
      r`(b) Tambahan $100\un{g}$ berarti tambahan gaya $0{,}1 \times 10 = 1\un{N}$: $\Delta x = \dfrac{1}{25{,}0} = 0{,}040\un{m} = 4{,}0\un{cm}$. Skalanya seragam karena pegas linear.`,
      r`(c) $F = k\,\Delta x = (25{,}0)(0{,}070) \approx 1{,}75\un{N}$, sehingga $m = \dfrac{F}{g} \approx 0{,}175\un{kg} = 175\un{g}$.`,
    ],
    answer: r`(a) $k \approx 25\Npm$; (b) garis skala berjarak $4{,}0\un{cm}$ per $100\un{g}$; (c) massa benda $\approx 175\un{g}$.`,
    numeric: { value: 25, unit: 'N/m', tol: 0.02 },
    check: [
      { value: F06.m, expect: 25.0, label: 'k' },
      { value: F06.b, expect: 0, label: 'titik potong', tol: 0.01 },
      { value: (0.1 * g) / F06.m, expect: 0.04, label: 'jarak skala' },
      { value: (F06.m * 0.07) / g, expect: 0.175, label: 'massa' },
    ],
    quick: r`Cek dengan satu titik data: $200\un{g}$ ($2\un{N}$) memberi $8{,}0\un{cm}$ → $k = 2/0{,}08 = 25\Npm$ ✓. Massa $175\un{g}$ terletak di antara data $150\un{g}$ ($6{,}1\un{cm}$) dan $200\un{g}$ ($8{,}0\un{cm}$) ✓.`,
    mistakes: r`Memakai $\Delta x$ dalam sentimeter sehingga $k \approx 0{,}25\un{N/cm}$ ditulis sebagai $0{,}25\Npm$, atau memakai massa dalam gram sebagai gaya.`,
    tips: r`Neraca pegas hanya akurat selama pegas masih dalam batas Hooke. Kalibrasi yang baik juga menguji beban di dekat kapasitas maksimum.`,
  },
  {
    id: 'elastisitas-konteks-07',
    sub: 'konteks',
    lv: 2,
    form: 'PGK',
    type: 'Memilih bahan berdasarkan tabel E dan tegangan patah',
    src: 'AKM',
    q: r`Tim robotik sekolah memilih bahan kawat untuk lengan pengangkat. Mereka memakai tabel sifat bahan berikut (nilai pendekatan):
${tabel07}
Pilih <b>semua</b> pernyataan yang benar.`,
    opts: [
      r`Untuk kawat dengan panjang, diameter, dan beban yang sama, kawat baja memanjang paling sedikit.`,
      r`Nilon lebih kaku daripada aluminium karena tegangan patahnya lebih besar.`,
      r`Kawat nilon dapat menahan beban lebih besar sebelum putus daripada kawat aluminium berdiameter sama.`,
      r`Kaca cocok untuk kawat penahan beban karena modulus Young-nya hampir sama dengan aluminium.`,
      r`Kawat tembaga berpenampang $10\un{mm^2}$ akan putus bila dibebani $3000\un{N}$.`,
    ],
    ans: [0, 2, 4],
    known: [[r`Tabel`, r`$E$ (kekakuan) dan $\sigma_\text{patah}$ (kekuatan) lima bahan`]],
    asked: [r`Pernyataan yang benar`],
    steps: [
      r`(1) <b>Benar.</b> $\Delta L = \dfrac{FL_0}{AE}$: dengan $F$, $L_0$, $A$ sama, $\Delta L$ terkecil untuk $E$ terbesar, yaitu baja ($200\un{GPa}$).`,
      r`(2) <b>Salah.</b> Kekakuan ditentukan $E$, bukan tegangan patah. $E$ nilon ($5\un{GPa}$) jauh lebih kecil daripada aluminium ($70\un{GPa}$), jadi nilon justru jauh lebih lentur.`,
      r`(3) <b>Benar.</b> Beban maksimum $F = \sigma_\text{patah}A$; dengan $A$ sama, nilon ($500\un{MPa}$) lebih kuat daripada aluminium ($200\un{MPa}$).`,
      r`(4) <b>Salah.</b> Kaca getas dan tegangan patahnya kecil ($50\un{MPa}$); modulus Young yang mirip hanya berarti kekakuannya mirip, bukan kekuatannya.`,
      r`(5) <b>Benar.</b> $\sigma = \dfrac{3000}{10\times10^{-6}} = 3{,}0\times10^8\Pa = 300\un{MPa}$, melebihi tegangan patah tembaga ($220\un{MPa}$).`,
    ],
    answer: r`Pernyataan 1, 3, dan 5.`,
    check: [
      { value: S07, expect: 3.0e8, label: 'σ tembaga' },
      { value: S07 > bahan('tembaga').patah ? 1 : 0, expect: 1, label: 'tembaga putus' },
    ],
    quick: r`Ingat dua pertanyaan berbeda: "seberapa mudah memanjang?" (lihat $E$) dan "kapan putus?" (lihat $\sigma_\text{patah}$). Nilon lentur tetapi kuat; kaca kaku tetapi getas.`,
    mistakes: r`Menyamakan "kaku" dengan "kuat". Bahan yang kaku belum tentu kuat, dan bahan yang kuat belum tentu kaku.`,
  },
  {
    id: 'elastisitas-konteks-08',
    sub: 'konteks',
    lv: 3,
    form: 'KO',
    type: 'Karet ketapel bukan pegas ideal: kurva melengkung dan histeresis',
    q: r`Grafik menunjukkan hasil pengukuran gaya karet ketapel $F$ terhadap pertambahan panjangnya $x$, saat karet ditarik perlahan sampai $30\un{cm}$ lalu dikembalikan perlahan. Jelaskan (a) mengapa karet tidak dapat diperlakukan sebagai pegas ideal dengan satu nilai $k$, (b) mengapa kurva saat dilepas berada di bawah kurva saat ditarik dan apa artinya bagi energi batu ketapel, (c) bagaimana memperkirakan energi yang diberikan kepada batu.`,
    plot: {
      aria: 'Grafik F terhadap x untuk karet: kurva tarik naik melengkung dari 0 sampai 51 N di x = 0,3 m; kurva lepas berada di bawahnya dan kembali ke nol, membentuk loop histeresis; daerah di bawah kurva lepas diarsir',
      x: { label: 'x', unit: 'm', min: 0, max: 0.32 },
      y: { label: 'F', unit: 'N', min: 0, max: 56 },
      series: [
        { kind: 'line', f: (x) => (x <= XM08 ? up08(x) : NaN), label: 'Ditarik', color: 'var(--fF)' },
        { kind: 'line', f: (x) => (x <= XM08 ? dn08(x) : NaN), label: 'Dilepas', color: 'var(--fN)', area: true },
        {
          kind: 'regression',
          pts: [
            [0, 0],
            [XM08, up08(XM08)],
          ],
          through0: true,
          label: 'Pegas ideal (garis lurus)',
          color: 'var(--onv)',
        },
      ],
      annots: [{ x: XM08, y: up08(XM08), label: r`51\un{N}`, dx: -26, dy: -10 }],
    },
    known: [
      [r`Luas di bawah kurva tarik`, r`$\approx ${W_UP08.toFixed(1).replace('.', '{,}')}\J$ (usaha menarik)`],
      [r`Luas di bawah kurva lepas`, r`$\approx ${W_DN08.toFixed(1).replace('.', '{,}')}\J$ (energi yang kembali)`],
    ],
    asked: [r`Alasan karet bukan pegas ideal`, r`Arti loop histeresis`, r`Cara memperkirakan energi batu`],
    steps: [
      r`(a) Grafik $F$–$x$ karet <b>melengkung</b>: kemiringannya (kekakuan) berubah-ubah, mula-mula besar, lalu melandai, kemudian naik lagi saat rantai molekul karet sudah lurus. Karena tidak ada satu nilai $k$, rumus $F = kx$ dan $E_p = \tfrac12 kx^2$ hanya pendekatan kasar. Garis lurus putus-putus dari titik asal ke titik akhir memberi luas $\tfrac12(51)(0{,}3) \approx 7{,}7\J$, lebih besar daripada usaha sebenarnya.`,
      r`(b) Saat dilepas, gaya karet lebih kecil daripada saat ditarik pada pertambahan panjang yang sama. Usaha menarik = luas di bawah kurva tarik ($\approx 6{,}1\J$), tetapi energi yang dikembalikan karet hanya luas di bawah kurva lepas ($\approx 4{,}4\J$). Selisihnya, yaitu luas di dalam loop ($\approx 1{,}7\J$, sekitar $28\%$), berubah menjadi kalor di dalam karet. Gejala ini disebut <b>histeresis</b>; karet yang ditarik-lepas berulang kali terasa hangat.`,
      r`(c) Energi kinetik batu paling banyak sama dengan luas di bawah kurva <b>lepas</b> (dikurangi energi gerak karet itu sendiri), bukan $\tfrac12 kx^2$ dengan $k$ dari kemiringan awal. Luas dapat diperkirakan dengan menghitung petak di bawah kurva atau dengan aturan trapesium.`,
    ],
    answer: r`Karet bukan pegas ideal karena grafiknya melengkung (k tidak tetap) dan kurva lepasnya di bawah kurva tarik. Luas loop adalah energi yang hilang menjadi kalor (histeresis), sehingga energi batu ≈ luas di bawah kurva lepas ($\approx 4{,}4\J$), lebih kecil daripada usaha menarik ($\approx 6{,}1\J$).`,
    check: [
      { value: W_UP08, expect: 6.08, label: 'luas kurva tarik' },
      { value: W_DN08, expect: 4.39, label: 'luas kurva lepas' },
      { value: 1 - W_DN08 / W_UP08, expect: 0.28, label: 'fraksi hilang', tol: 0.02 },
      { value: 0.5 * up08(XM08) * XM08, expect: 7.65, label: 'pendekatan pegas ideal' },
    ],
    quick: r`Cek kewajaran: energi yang kembali tidak mungkin melebihi usaha menarik (hukum kekekalan energi), jadi kurva lepas memang harus di bawah kurva tarik, bukan di atasnya.`,
    mistakes: r`Memakai $\tfrac12 kx^2$ dengan $k$ dari kemiringan awal grafik, atau menganggap semua usaha menarik berubah menjadi energi kinetik batu.`,
    tips: r`Bahan yang histeresisnya besar (karet peredam) justru berguna untuk meredam getaran, misalnya bantalan mesin dan sol sepatu lari.`,
  },
];
