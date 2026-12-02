import type { Konsep, RumusRow, Subtopic } from '../types';
import { BAHAN } from './bahan';

const r = String.raw;

export const SUBS: Subtopic[] = [
  { id: 'tegangan', name: 'Tegangan, regangan, modulus Young', icon: 'straighten' },
  { id: 'kurva', name: 'Grafik tegangan–regangan', icon: 'show_chart' },
  { id: 'hooke', name: 'Hukum Hooke', icon: 'expand' },
  { id: 'susunan', name: 'Susunan pegas', icon: 'linear_scale' },
  { id: 'khusus', name: 'Pegas dalam kondisi khusus', icon: 'elevator' },
  { id: 'energi', name: 'Energi potensial pegas', icon: 'bolt' },
  { id: 'getaran', name: 'Getaran pegas', icon: 'waves' },
  { id: 'pengayaan', name: 'Pengayaan: geser, bulk, termal', icon: 'science' },
  { id: 'konteks', name: 'Aplikasi kontekstual', icon: 'directions_car' },
];

export const INTRO = r`Kawat baja yang ditarik memanjang sedikit lalu kembali, karet memanjang jauh, kaca langsung patah. Di sini kamu belajar tegangan, regangan, dan modulus Young, hukum Hooke $F = k\,\Delta x$, susunan pegas, energi pegas, sampai getaran pegas dan penerapannya pada suspensi, bungee, dan kabel jembatan.`;

export const KONSEP_NOTE =
  'Tegangan dan regangan, hukum Hooke, pegas, energi, getaran, contoh nyata, dan miskonsepsi yang sering muncul.';

const fmtG = (pa: number) => (pa / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 });
const fmtM = (pa: number) => (pa / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 0 });

/** Tabel bahan (dipakai di kartu konsep). */
const tabelBahan = `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Bahan</th><th>$E$ (GPa)</th><th>$\\sigma_\\text{patah}$ (MPa)</th></tr></thead><tbody>${BAHAN.map(
  (b) => `<tr><td>${b.nama}</td><td>${fmtG(b.E)}</td><td>${fmtM(b.patah)}</td></tr>`,
).join(
  '',
)}</tbody></table></div><p class="hint">Nilai pendekatan dari tabel buku; nilai nyata bergantung pada paduan dan perlakuan bahan.</p>`;

export const KONSEP: Konsep[] = [
  {
    icon: 'straighten',
    title: 'Tegangan, regangan, dan modulus Young',
    sub: 'tegangan',
    syms: ['sigma', 'F', 'A', 'epsilon', 'DL', 'L0', 'E'],
    html: r`<p>Kawat yang ditarik gaya $F$ mengalami <b>tegangan</b> (gaya per luas penampang) dan <b>regangan</b> (pertambahan panjang relatif).</p>
    <div class="formula">$$\sigma = \frac{F}{A}$$ $$\varepsilon = \frac{\Delta L}{L_0}$$ $$E = \frac{\sigma}{\varepsilon} = \frac{F L_0}{A\,\Delta L}$$</div>
    <ul><li>Satuan $\sigma$ dan $E$: $\un{Pa} = \un{N/m^2}$; regangan tidak bersatuan. $1\un{GPa} = 10^9\un{Pa}$.</li>
    <li>Penampang lingkaran: $A = \tfrac14\pi d^2$. Hati-hati: $1\un{mm^2} = 10^{-6}\un{m^2}$.</li>
    <li>$E$ adalah sifat <b>bahan</b>, tidak bergantung panjang atau diameter kawat.</li></ul>
    <p class="note warn">Miskonsepsi: "kawat yang lebih tebal punya modulus Young lebih besar". Kawat tebal memang lebih sulit memanjang, tetapi karena $A$ besar, bukan karena $E$ berubah.</p>`,
  },
  {
    icon: 'table',
    title: 'Tabel sifat bahan',
    sub: 'tegangan',
    html: r`<p>Modulus Young menunjukkan <b>kekakuan</b>, tegangan patah menunjukkan <b>kekuatan</b>. Keduanya berbeda: nilon tidak kaku tetapi kuat ditarik.</p>
    ${tabelBahan}`,
  },
  {
    icon: 'show_chart',
    title: 'Grafik tegangan–regangan',
    sub: 'kurva',
    html: r`<p>Bila tegangan terus diperbesar, bahan melewati beberapa tahap:</p>
    <ul><li><b>Batas proporsional</b>: sampai titik ini grafik lurus, $\sigma = E\varepsilon$ (kemiringan = $E$).</li>
    <li><b>Batas elastis</b>: sampai titik ini bahan masih kembali ke panjang semula bila beban dilepas.</li>
    <li><b>Titik luluh</b> dan <b>daerah plastis</b>: bahan memanjang permanen; beban dilepas → grafik turun sejajar garis awal.</li>
    <li><b>Titik patah</b>: bahan putus.</li></ul>
    <p>Bahan <b>ulet</b> (tembaga, baja lunak) punya daerah plastis panjang; bahan <b>getas</b> (kaca, besi cor) patah hampir tanpa daerah plastis.</p>
    <p class="note warn">Miskonsepsi: "di luar batas elastis bahan langsung putus". Di antaranya ada daerah plastis tempat bahan berubah bentuk permanen.</p>`,
  },
  {
    icon: 'expand',
    title: 'Hukum Hooke',
    sub: 'hooke',
    syms: ['F', 'k', 'Dx', 'E', 'A', 'L0'],
    html: r`<p>Dalam batas elastis, pertambahan panjang sebanding dengan gaya.</p>
    <div class="formula">$$F = k\,\Delta x$$ $$k = \frac{EA}{L_0}$$</div>
    <ul><li>$k$ = konstanta pegas ($\un{N/m}$), kemiringan grafik $F$–$\Delta x$.</li>
    <li>Gaya pemulih pegas berlawanan arah simpangan: $F_\text{pegas} = -k\,x$.</li>
    <li>Pegas ditarik di kedua ujung dengan gaya $F$: gaya pegasnya $F$, bukan $2F$.</li></ul>
    <p class="note warn">Miskonsepsi: "$\Delta x$ adalah panjang pegas". $\Delta x$ adalah <b>pertambahan</b> panjang dari panjang semula.</p>`,
  },
  {
    icon: 'linear_scale',
    title: 'Susunan pegas',
    sub: 'susunan',
    syms: ['k_s', 'k_p', 'k_i'],
    html: r`<div class="formula">$$\frac{1}{k_s} = \frac{1}{k_1} + \frac{1}{k_2} + \dots$$ $$k_p = k_1 + k_2 + \dots$$</div>
    <ul><li><b>Seri</b>: gaya pada tiap pegas sama, pertambahan panjang dijumlahkan. Susunan lebih "lunak".</li>
    <li><b>Paralel</b>: pertambahan panjang sama (batang tetap mendatar), gaya dibagi sebanding $k$. Susunan lebih "kaku".</li>
    <li>$n$ pegas identik: seri $k/n$, paralel $nk$.</li>
    <li>Pegas dipotong menjadi $n$ bagian sama: tiap potongan $k' = nk$.</li></ul>
    <p class="note warn">Miskonsepsi: "pegas dipotong jadi lebih lunak". Potongan pegas justru lebih kaku karena lilitannya lebih sedikit.</p>`,
  },
  {
    icon: 'elevator',
    title: 'Pegas dalam kondisi khusus',
    sub: 'khusus',
    html: r`<ul><li>Pegas vertikal berbeban $m$: seimbang saat $k\,\Delta x = mg$.</li>
    <li>Bidang miring licin: $k\,\Delta x = mg\sin\theta$.</li>
    <li>Di dalam lift berpercepatan $a$ ke atas: $k\,\Delta x = m(g + a)$; ke bawah: $m(g - a)$.</li>
    <li>Neraca pegas membaca gaya pegas, sehingga di lift dipercepat menunjukkan <b>berat semu</b>.</li></ul>
    <p class="note warn">Miskonsepsi: "timbangan di lift selalu menunjukkan berat yang sama". Yang konstan hanya bila lift diam atau bergerak dengan kecepatan tetap.</p>`,
  },
  {
    icon: 'bolt',
    title: 'Energi potensial pegas',
    sub: 'energi',
    syms: ['E_p', 'k', 'x_pegas', 'F', 'Dx'],
    html: r`<p>Usaha untuk menarik pegas tersimpan sebagai energi potensial, yaitu luas di bawah grafik $F$–$x$.</p>
    <div class="formula">$$E_p = \tfrac12 k x^2 = \tfrac12 F\,\Delta x$$</div>
    <ul><li>Usaha dari $x_1$ ke $x_2$: $W = \tfrac12 k(x_2^2 - x_1^2)$, <b>bukan</b> $\tfrac12 k(x_2 - x_1)^2$.</li>
    <li>Pelontar pegas (lantai licin): $\tfrac12 kx^2 = \tfrac12 mv^2$.</li>
    <li>Benda jatuh ke pegas: kecepatan maksimum saat $x = mg/k$ (gaya pegas = berat), bukan saat pegas tertekan maksimum.</li>
    <li>Energi per volume kawat: $u = \tfrac12\sigma\varepsilon$ (pengayaan).</li></ul>
    <p class="note warn">Miskonsepsi: "simpangan dua kali, energi dua kali". Energi sebanding kuadrat simpangan: dua kali simpangan, empat kali energi.</p>`,
  },
  {
    icon: 'waves',
    title: 'Getaran pegas',
    sub: 'getaran',
    syms: ['T_periode', 'f_getar', 'm', 'k'],
    html: r`<p>Beban di ujung pegas yang disimpangkan lalu dilepas bergetar harmonik dengan percepatan $a = -\tfrac{k}{m}x$.</p>
    <div class="formula">$$T = 2\pi\sqrt{\frac{m}{k}}$$ $$f = \frac{1}{2\pi}\sqrt{\frac{k}{m}}$$</div>
    <ul><li>Periode tidak bergantung pada amplitudo dan tidak bergantung pada $g$ (pegas vertikal atau mendatar sama).</li>
    <li>Massa 4 kali → periode 2 kali. Pegas seri → lebih lunak → periode lebih panjang.</li>
    <li>Data percobaan: grafik $T^2$ terhadap $m$ lurus dengan kemiringan $4\pi^2/k$.</li></ul>
    <p class="note warn">Miskonsepsi: "ditarik lebih jauh, getarannya lebih lambat". Simpangan besar berarti laju lebih besar, waktu satu getaran tetap.</p>`,
  },
  {
    icon: 'science',
    title: 'Pengayaan: geser, bulk, Poisson, termal',
    sub: 'pengayaan',
    syms: ['G', 'F', 'A', 'Dx_geser', 'h_tebal', 'B', 'Dp', 'DV_V', 'sigma', 'E', 'alpha_muai', 'DT'],
    html: r`<div class="formula">$$G = \frac{F/A}{\Delta x/h}$$ $$B = -\frac{\Delta p}{\Delta V/V}$$ $$\sigma_\text{termal} = E\alpha\,\Delta T$$</div>
    <ul><li><b>Modulus geser</b> $G$: gaya sejajar permukaan menggeser lapisan atas sejauh $\Delta x$ terhadap tebal $h$.</li>
    <li><b>Modulus bulk</b> $B$: tekanan dari segala arah mengubah volume (air $B \approx 2\times10^9\un{Pa}$, pendekatan).</li>
    <li><b>Rasio Poisson</b> $\nu$: kawat yang ditarik memanjang dan sekaligus mengecil diameternya, $\dfrac{\Delta d}{d} = -\nu\dfrac{\Delta L}{L}$ (baja $\nu \approx 0{,}3$).</li>
    <li>Rel yang dipanaskan tetapi ujungnya ditahan mengalami tegangan termal, karena itu rel diberi celah.</li></ul>`,
  },
  {
    icon: 'directions_car',
    title: 'Elastisitas di sekitar kita',
    sub: 'konteks',
    html: r`<ul><li><b>Suspensi</b> motor/mobil: pegas + peredam; jok turun $\Delta x = mg/k_\text{total}$ saat diduduki.</li>
    <li><b>Bungee</b> dan <b>tali panjat dinamis</b>: tali elastis memperpanjang waktu pengereman sehingga gaya maksimum lebih kecil.</li>
    <li><b>Kabel jembatan dan lift</b>: diameter dipilih dengan <b>faktor keamanan</b>, tegangan kerja jauh di bawah tegangan patah.</li>
    <li><b>Kasur pegas</b>: ratusan pegas paralel, $k$ total besar sehingga turunnya kecil.</li>
    <li><b>Karet ketapel</b>: bukan pegas ideal; grafik $F$–$x$ melengkung dan saat dilepas sebagian energi hilang (histeresis).</li></ul>
    <p class="note warn">Miskonsepsi: "tali yang paling kaku paling aman untuk memanjat". Tali kaku menghentikan pemanjat terlalu cepat sehingga gayanya sangat besar.</p>`,
  },
];

/** Tabel rumus: besaran, simbol, rumus, satuan SI, dimensi. */
export const RUMUS: RumusRow[] = [
  ['Tegangan', r`$\sigma$`, r`$\sigma = \dfrac{F}{A}$`, r`$\un{Pa}$`, r`$[M][L]^{-1}[T]^{-2}$`],
  ['Regangan', r`$\varepsilon$`, r`$\varepsilon = \dfrac{\Delta L}{L_0}$`, '—', '—'],
  [
    'Modulus Young',
    r`$E$`,
    r`$E = \dfrac{\sigma}{\varepsilon} = \dfrac{FL_0}{A\,\Delta L}$`,
    r`$\un{Pa}$`,
    r`$[M][L]^{-1}[T]^{-2}$`,
  ],
  ['Pertambahan panjang kawat', r`$\Delta L$`, r`$\Delta L = \dfrac{FL_0}{AE}$`, r`$\un{m}$`, r`$[L]$`],
  ['Hukum Hooke', r`$F$`, r`$F = k\,\Delta x$`, r`$\un{N}$`, r`$[M][L][T]^{-2}$`],
  ['Konstanta kawat', r`$k$`, r`$k = \dfrac{EA}{L_0}$`, r`$\un{N/m}$`, r`$[M][T]^{-2}$`],
  ['Pegas seri', r`$k_s$`, r`$\dfrac{1}{k_s} = \sum \dfrac{1}{k_i}$`, r`$\un{N/m}$`, r`$[M][T]^{-2}$`],
  ['Pegas paralel', r`$k_p$`, r`$k_p = \sum k_i$`, r`$\un{N/m}$`, r`$[M][T]^{-2}$`],
  ['Pegas dipotong n bagian', r`$k'$`, r`$k' = nk$`, r`$\un{N/m}$`, r`$[M][T]^{-2}$`],
  ['Energi potensial pegas', r`$E_p$`, r`$E_p = \tfrac12 kx^2 = \tfrac12 F\,\Delta x$`, r`$\J$`, r`$[M][L]^2[T]^{-2}$`],
  ['Usaha pegas x₁ → x₂', r`$W$`, r`$W = \tfrac12 k(x_2^2 - x_1^2)$`, r`$\J$`, r`$[M][L]^2[T]^{-2}$`],
  ['Energi per volume', r`$u$`, r`$u = \tfrac12\sigma\varepsilon$`, r`$\un{J/m^3}$`, r`$[M][L]^{-1}[T]^{-2}$`],
  ['Periode getaran pegas', r`$T$`, r`$T = 2\pi\sqrt{\dfrac{m}{k}}$`, r`$\un{s}$`, r`$[T]$`],
  ['Frekuensi getaran pegas', r`$f$`, r`$f = \dfrac{1}{2\pi}\sqrt{\dfrac{k}{m}}$`, r`$\un{Hz}$`, r`$[T]^{-1}$`],
  ['Modulus geser', r`$G$`, r`$G = \dfrac{F/A}{\Delta x/h}$`, r`$\un{Pa}$`, r`$[M][L]^{-1}[T]^{-2}$`],
  ['Modulus bulk', r`$B$`, r`$B = -\dfrac{\Delta p}{\Delta V/V}$`, r`$\un{Pa}$`, r`$[M][L]^{-1}[T]^{-2}$`],
  ['Rasio Poisson', r`$\nu$`, r`$\nu = -\dfrac{\Delta d/d}{\Delta L/L}$`, '—', '—'],
  ['Tegangan termal', r`$\sigma$`, r`$\sigma = E\alpha\,\Delta T$`, r`$\un{Pa}$`, r`$[M][L]^{-1}[T]^{-2}$`],
];

/** Subtopik tiap baris tabel rumus (kunci = kolom besaran), untuk mini tabel di accordion subtopik. */
export const RUMUS_SUB: Record<string, string> = {
  Tegangan: 'tegangan',
  Regangan: 'tegangan',
  'Modulus Young': 'tegangan',
  'Pertambahan panjang kawat': 'tegangan',
  'Hukum Hooke': 'hooke',
  'Konstanta kawat': 'hooke',
  'Pegas seri': 'susunan',
  'Pegas paralel': 'susunan',
  'Pegas dipotong n bagian': 'susunan',
  'Energi potensial pegas': 'energi',
  'Usaha pegas x₁ → x₂': 'energi',
  'Energi per volume': 'energi',
  'Periode getaran pegas': 'getaran',
  'Frekuensi getaran pegas': 'getaran',
  'Modulus geser': 'pengayaan',
  'Modulus bulk': 'pengayaan',
  'Rasio Poisson': 'pengayaan',
  'Tegangan termal': 'pengayaan',
};

/** Simbol tiap baris tabel rumus (kunci = kolom besaran; kamus src/content/simbol.ts). */
export const RUMUS_SYMS: Record<string, string[]> = {
  Tegangan: ['sigma', 'F', 'A'],
  Regangan: ['epsilon', 'DL', 'L0'],
  'Modulus Young': ['E', 'sigma', 'epsilon', 'F', 'L0', 'A', 'DL'],
  'Pertambahan panjang kawat': ['DL', 'F', 'L0', 'A', 'E'],
  'Hukum Hooke': ['F', 'k', 'Dx'],
  'Konstanta kawat': ['k', 'E', 'A', 'L0'],
  'Pegas seri': ['k_s', 'k_i'],
  'Pegas paralel': ['k_p', 'k_i'],
  'Pegas dipotong n bagian': ['k_aksen', 'n', 'k'],
  'Energi potensial pegas': ['E_p', 'k', 'x_pegas', 'F', 'Dx'],
  'Usaha pegas x₁ → x₂': ['W', 'k', 'x12'],
  'Energi per volume': ['u', 'sigma', 'epsilon'],
  'Periode getaran pegas': ['T_periode', 'm', 'k'],
  'Frekuensi getaran pegas': ['f_getar', 'k', 'm'],
  'Modulus geser': ['G', 'F', 'A', 'Dx_geser', 'h_tebal'],
  'Modulus bulk': ['B', 'Dp', 'DV_V'],
  'Rasio Poisson': ['nu', 'Dd_d', 'DL', 'L'],
  'Tegangan termal': ['sigma', 'E', 'alpha_muai', 'DT'],
};
