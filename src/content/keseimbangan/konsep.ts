import type { Konsep, RumusRow, Subtopic } from '../types';

const r = String.raw;

export const SUBS: Subtopic[] = [
  { id: 'syarat', name: 'Syarat keseimbangan', icon: 'balance' },
  { id: 'partikel', name: 'Keseimbangan partikel', icon: 'change_history' },
  { id: 'batang', name: 'Batang & papan', icon: 'horizontal_rule' },
  { id: 'engsel', name: 'Engsel & tali', icon: 'link' },
  { id: 'tangga', name: 'Tangga', icon: 'stairs' },
  { id: 'guling', name: 'Tergelincir vs terguling', icon: 'rotate_right' },
  { id: 'tuas', name: 'Tuas & pesawat sederhana', icon: 'construction' },
  { id: 'titikberat', name: 'Titik berat', icon: 'my_location' },
  { id: 'jenis', name: 'Jenis keseimbangan', icon: 'stacks' },
];

export const INTRO = r`Jembatan, tangga, crane, dan jungkat-jungkit tetap diam karena semua gaya dan semua torsi saling meniadakan. Di sini kamu belajar memakai $\Sigma F = 0$ dan $\Sigma\tau = 0$, mencari titik berat bangun apa pun, dan menilai kapan benda tergelincir, terguling, atau tetap stabil.`;

export const KONSEP_NOTE =
  'Syarat keseimbangan, strategi memilih poros, contoh nyata, dan miskonsepsi yang sering muncul.';

export const KONSEP: Konsep[] = [
  {
    icon: 'balance',
    title: 'Syarat keseimbangan benda tegar',
    sub: 'syarat',
    syms: ['SFx', 'SFy', 'Stau'],
    html: r`<p>Benda tegar <b>seimbang statis</b> bila tidak bergeser dan tidak berputar. Dua syarat harus dipenuhi sekaligus:</p>
    <div class="formula">$$\begin{gathered}\Sigma F_x = 0 \quad \Sigma F_y = 0 \\ \Sigma\tau = 0\end{gathered}$$</div>
    <ul><li>$\Sigma F = 0$ saja: keseimbangan translasi (benda bisa tetap berputar, misalnya kena kopel).</li>
    <li>$\Sigma\tau = 0$ saja: keseimbangan rotasi (benda bisa tetap bergeser).</li>
    <li>Bila $\Sigma F = 0$, torsi resultan bernilai sama terhadap <b>poros mana pun</b>. Jadi poros boleh dipilih bebas.</li>
    <li>Tiga gaya tak sejajar pada benda seimbang harus <b>konkuren</b> (garis kerjanya bertemu di satu titik).</li></ul>
    <p class="note warn">Miskonsepsi: "benda diam berarti tidak ada gaya". Benda diam justru dikenai banyak gaya yang resultan dan torsinya nol.</p>`,
  },
  {
    icon: 'emoji_objects',
    title: 'Strategi: pilih poros yang cerdas',
    sub: 'syarat',
    html: r`<p>Langkah baku untuk hampir semua soal keseimbangan:</p>
    <ol><li>Gambar diagram gaya bebas (FBD) lengkap: berat di titik berat, normal, gesek, tegangan tali, gaya engsel.</li>
    <li>Pilih poros di titik yang dilalui <b>gaya paling banyak yang belum diketahui</b> (engsel, kaki tangga, penyangga). Gaya-gaya itu tidak menghasilkan torsi.</li>
    <li>Tulis $\Sigma\tau = 0$ terhadap poros itu (+ berlawanan jarum jam, − searah jarum jam).</li>
    <li>Lengkapi dengan $\Sigma F_x = 0$ dan $\Sigma F_y = 0$.</li></ol>
    <p>Berat batang homogen bekerja di tengahnya. Satu persamaan torsi yang baik sering langsung memberi jawaban.</p>
    <p class="note warn">Miskonsepsi: "poros harus di engsel atau tumpuan nyata". Poros hanyalah titik acuan hitungan; titik mana pun boleh.</p>`,
  },
  {
    icon: 'change_history',
    title: 'Keseimbangan partikel (tiga gaya)',
    sub: 'partikel',
    syms: ['F_i', 'alpha_i'],
    html: r`<p>Bila semua gaya bertemu di satu titik (simpul tali), cukup $\Sigma F = 0$. Uraikan tiap tegangan menjadi komponen $x$ dan $y$.</p>
    <div class="formula">$$\frac{F_1}{\sin\alpha_1} = \frac{F_2}{\sin\alpha_2} = \frac{F_3}{\sin\alpha_3}$$</div>
    <ul><li><b>Aturan Lami</b>: $\alpha_i$ adalah sudut di hadapan gaya $F_i$ (sudut antara dua gaya lainnya).</li>
    <li>Dua tali simetris bersudut $\theta$ terhadap vertikal: $T = \dfrac{w}{2\cos\theta}$.</li>
    <li>Tali makin mendatar → tegangan makin besar. Kabel lurus sempurna mustahil menahan beban.</li></ul>
    <p class="note warn">Miskonsepsi: "tegangan tiap tali = setengah berat beban". Itu hanya benar bila kedua tali vertikal.</p>`,
  },
  {
    icon: 'horizontal_rule',
    title: 'Batang, papan, dan jungkat-jungkit',
    sub: 'batang',
    syms: ['N_AB', 'Sw', 'Stau_A'],
    html: r`<p>Batang di atas penyangga: gaya normal penyangga dicari dengan torsi terhadap penyangga lainnya.</p>
    <div class="formula">$$N_A + N_B = \Sigma w \quad \Sigma\tau_A = 0$$</div>
    <ul><li>Jungkat-jungkit seimbang bila $m_1 x_1 = m_2 x_2$ (massa papan diabaikan, tumpuan di tengah).</li>
    <li>Orang berjalan menjauh di papan menonjol: papan <b>mulai terangkat</b> saat normal di penyangga yang lain menjadi nol.</li>
    <li>Tiga penyangga atau lebih pada batang tegar: persamaan kurang, soal <i>statis tak tentu</i>.</li></ul>
    <p class="note warn">Miskonsepsi: "penyangga yang lebih dekat ke beban menahan lebih sedikit". Justru sebaliknya, penyangga terdekat menahan lebih banyak.</p>`,
  },
  {
    icon: 'link',
    title: 'Engsel dan tali',
    sub: 'engsel',
    syms: ['Stau_e', 'T', 'L_batang', 'theta_batang', 'w_b', 'w', 'x_beban'],
    html: r`<p>Engsel bisa memberi gaya ke <b>arah mana pun</b>, jadi tulis sebagai dua komponen $H$ (mendatar) dan $V$ (tegak).</p>
    <div class="formula">$$\begin{gathered}\Sigma\tau_\text{engsel} = 0 \\ T L\sin\theta = w_b\tfrac{L}{2} + w\,x\end{gathered}$$</div>
    <ul><li>Ambil torsi terhadap engsel agar $H$ dan $V$ hilang, lalu cari $H$, $V$ dari $\Sigma F = 0$.</li>
    <li>Resultan engsel $R = \sqrt{H^2 + V^2}$; arahnya umumnya <b>tidak</b> sepanjang batang (kecuali batang tak bermassa dengan gaya hanya di ujung).</li>
    <li>Contoh nyata: papan reklame, crane, lengan bawah (otot bisep dekat siku → gaya otot jauh lebih besar dari beban).</li></ul>
    <p class="note warn">Miskonsepsi: "gaya engsel selalu searah batang". Itu hanya untuk batang dua gaya.</p>`,
  },
  {
    icon: 'stairs',
    title: 'Tangga bersandar',
    sub: 'tangga',
    syms: ['N1N2', 'w', 'f_lantai', 'theta_tangga', 'mu_min'],
    html: r`<p>Tangga bersandar di dinding licin dan lantai kasar dikenai: berat $w$, normal lantai $N_1$, gesek lantai $f$, normal dinding $N_2$.</p>
    <div class="formula">$$\begin{gathered}N_1 = w \quad f = N_2 = \frac{w}{2\tan\theta} \\ \mu_\text{min} = \frac{1}{2\tan\theta}\end{gathered}$$</div>
    <ul><li>$\theta$ = sudut tangga terhadap lantai. Tangga lebih tegak → gesek yang dibutuhkan lebih kecil.</li>
    <li>Ambil torsi terhadap kaki tangga: $N_1$ dan $f$ hilang.</li>
    <li>Orang naik tangga: gesek yang dibutuhkan makin besar saat orang makin tinggi.</li></ul>
    <p class="note warn">Miskonsepsi: "dinding licin tidak memberi gaya". Dinding licin tetap memberi gaya normal, hanya tanpa gesekan.</p>`,
  },
  {
    icon: 'rotate_right',
    title: 'Tergelincir atau terguling?',
    sub: 'guling',
    syms: ['theta_miring', 'mu', 'b_alas', 'h_kotak'],
    html: r`<p>Kotak homogen (lebar $b$, tinggi $h$) di bidang miring: mana yang terjadi lebih dulu saat sudut dinaikkan?</p>
    <div class="formula">$$\begin{gathered}\text{tergelincir: } \tan\theta = \mu \\ \text{terguling: } \tan\theta = \frac{b}{h}\end{gathered}$$</div>
    <ul><li>Kotak terguling saat garis kerja berat melewati tepi alas (normal berpindah ke tepi).</li>
    <li>Dorongan mendatar $F$ setinggi $y$: terguling dulu bila $y > \dfrac{b}{2\mu}$.</li>
    <li>Roda menaiki anak tangga setinggi $h$: gaya mendatar di poros $F = w\dfrac{\sqrt{2Rh - h^2}}{R - h}$.</li></ul>
    <p class="note warn">Miskonsepsi: "benda berat lebih mudah tergelincir". Sudut tergelincir $\tan\theta = \mu$ tidak bergantung massa.</p>`,
  },
  {
    icon: 'construction',
    title: 'Tuas dan pesawat sederhana',
    sub: 'tuas',
    syms: ['F_kuasa', 'l_k', 'w', 'l_b', 'KM'],
    html: r`<p>Tuas seimbang bila torsi kuasa = torsi beban.</p>
    <div class="formula">$$F\,l_k = w\,l_b$$ $$KM = \frac{w}{F} = \frac{l_k}{l_b}$$</div>
    <ul><li>Jenis I: titik tumpu di tengah (linggis, gunting, jungkat-jungkit).</li>
    <li>Jenis II: beban di tengah (gerobak dorong, pembuka botol, pemecah kemiri).</li>
    <li>Jenis III: kuasa di tengah (pinset, sekop, lengan bawah); $KM < 1$ tetapi gerak ujungnya jauh dan cepat.</li>
    <li>Katrol tetap $KM = 1$, katrol bebas $KM = 2$, takal $n$ tali penahan $KM = n$.</li></ul>
    <p class="note warn">Miskonsepsi: "pesawat sederhana menghemat usaha". Gaya bisa diperkecil, tetapi jaraknya bertambah; usaha tetap sama.</p>`,
  },
  {
    icon: 'my_location',
    title: 'Titik berat',
    sub: 'titikberat',
    syms: ['x0', 'y0', 'A_i', 'x_i'],
    html: r`<p>Titik berat adalah titik tangkap resultan gaya berat. Untuk benda gabungan, rata-rata berbobot:</p>
    <div class="formula">$$x_0 = \frac{\sum A_i x_i}{\sum A_i}$$ $$y_0 = \frac{\sum A_i y_i}{\sum A_i}$$</div>
    <ul><li>Bobot: panjang (kawat), luas (bidang), volume (ruang). <b>Lubang</b> dihitung dengan luas negatif.</li>
    <li>Garis: busur setengah lingkaran $\tfrac{2R}{\pi}$. Bidang: segitiga $\tfrac{h}{3}$, setengah lingkaran $\tfrac{4R}{3\pi}$.</li>
    <li>Ruang: kerucut/limas pejal $\tfrac{h}{4}$, selimut kerucut $\tfrac{h}{3}$, setengah bola pejal $\tfrac{3R}{8}$, kulit setengah bola $\tfrac{R}{2}$ (semuanya dari alas).</li>
    <li>Percobaan: gantung benda dari dua titik; perpotongan garis tegak (benang bandul) = titik berat.</li></ul>
    <p class="note warn">Miskonsepsi: "titik berat selalu di dalam benda". Cincin, bumerang, dan huruf L punya titik berat di luar bendanya.</p>`,
  },
  {
    icon: 'stacks',
    title: 'Jenis keseimbangan dan kestabilan',
    sub: 'jenis',
    syms: ['theta_maks', 'b_alas', 'h_tb'],
    html: r`<p>Beri gangguan kecil, lalu amati titik beratnya:</p>
    <ul><li><b>Stabil</b>: titik berat naik → benda kembali (bola di dasar mangkuk).</li>
    <li><b>Labil</b>: titik berat turun → benda makin menjauh (bola di puncak).</li>
    <li><b>Netral</b>: titik berat tetap → benda diam di posisi baru (bola di lantai datar).</li></ul>
    <div class="formula">$$\tan\theta_\text{maks} = \frac{b/2}{h_\text{tb}}$$</div>
    <p>Benda tidak terguling selama proyeksi titik berat masih di dalam alas. Titik berat rendah dan alas lebar membuat benda stabil (mobil balap, boneka "tak bisa jatuh").</p>
    <p class="note warn">Miskonsepsi: "benda tinggi pasti tidak stabil". Yang menentukan adalah tinggi titik berat dibanding lebar alas.</p>`,
  },
];

/** Tabel rumus: besaran, simbol, rumus, satuan SI, dimensi. */
export const RUMUS: RumusRow[] = [
  ['Syarat keseimbangan translasi', '—', r`$\Sigma F_x = 0,\ \Sigma F_y = 0$`, r`$\un{N}$`, r`$[M][L][T]^{-2}$`],
  ['Syarat keseimbangan rotasi', '—', r`$\Sigma\tau = 0$`, r`$\Nm$`, r`$[M][L]^2[T]^{-2}$`],
  ['Momen gaya', r`$\tau$`, r`$\tau = F\,d = rF\sin\theta$`, r`$\Nm$`, r`$[M][L]^2[T]^{-2}$`],
  [
    'Aturan Lami',
    '—',
    r`$\dfrac{F_1}{\sin\alpha_1} = \dfrac{F_2}{\sin\alpha_2} = \dfrac{F_3}{\sin\alpha_3}$`,
    '—',
    '—',
  ],
  ['Dua tali simetris', r`$T$`, r`$T = \dfrac{w}{2\cos\theta}$`, r`$\un{N}$`, r`$[M][L][T]^{-2}$`],
  ['Jungkat-jungkit', '—', r`$m_1 x_1 = m_2 x_2$`, '—', '—'],
  ['Tangga (dinding licin)', r`$\mu_\text{min}$`, r`$\mu_\text{min} = \dfrac{1}{2\tan\theta}$`, '—', '—'],
  ['Mulai tergelincir', r`$\theta$`, r`$\tan\theta = \mu_s$`, '—', '—'],
  ['Mulai terguling (kotak homogen)', r`$\theta$`, r`$\tan\theta = \dfrac{b}{h}$`, '—', '—'],
  ['Keuntungan mekanis tuas', r`$KM$`, r`$KM = \dfrac{w}{F} = \dfrac{l_k}{l_b}$`, '—', '—'],
  ['Titik berat gabungan', r`$x_0$`, r`$x_0 = \dfrac{\sum A_i x_i}{\sum A_i}$`, r`$\un{m}$`, r`$[L]$`],
  ['Bidang berlubang (pengurangan)', r`$x_0$`, r`$x_0 = \dfrac{A_1 x_1 - A_2 x_2}{A_1 - A_2}$`, r`$\un{m}$`, r`$[L]$`],
  ['Busur setengah lingkaran', r`$y_0$`, r`$y_0 = \dfrac{2R}{\pi}$`, r`$\un{m}$`, r`$[L]$`],
  ['Bidang segitiga', r`$y_0$`, r`$y_0 = \tfrac13 h$`, r`$\un{m}$`, r`$[L]$`],
  ['Bidang setengah lingkaran', r`$y_0$`, r`$y_0 = \dfrac{4R}{3\pi}$`, r`$\un{m}$`, r`$[L]$`],
  ['Kerucut / limas pejal', r`$y_0$`, r`$y_0 = \tfrac14 h$`, r`$\un{m}$`, r`$[L]$`],
  ['Selimut kerucut', r`$y_0$`, r`$y_0 = \tfrac13 h$`, r`$\un{m}$`, r`$[L]$`],
  ['Setengah bola pejal', r`$y_0$`, r`$y_0 = \tfrac38 R$`, r`$\un{m}$`, r`$[L]$`],
  ['Kulit setengah bola', r`$y_0$`, r`$y_0 = \tfrac12 R$`, r`$\un{m}$`, r`$[L]$`],
  ['Sudut terguling maksimum', r`$\theta_\text{maks}$`, r`$\tan\theta = \dfrac{b/2}{h_\text{tb}}$`, '—', '—'],
];

/** Subtopik tiap baris tabel rumus (kunci = kolom besaran), untuk mini tabel di accordion subtopik. */
export const RUMUS_SUB: Record<string, string> = {
  'Syarat keseimbangan translasi': 'syarat',
  'Syarat keseimbangan rotasi': 'syarat',
  'Momen gaya': 'syarat',
  'Dua tali simetris': 'partikel',
  'Aturan Lami': 'partikel',
  'Jungkat-jungkit': 'batang',
  'Tangga (dinding licin)': 'tangga',
  'Mulai tergelincir': 'guling',
  'Mulai terguling (kotak homogen)': 'guling',
  'Keuntungan mekanis tuas': 'tuas',
  'Titik berat gabungan': 'titikberat',
  'Bidang berlubang (pengurangan)': 'titikberat',
  'Busur setengah lingkaran': 'titikberat',
  'Bidang segitiga': 'titikberat',
  'Bidang setengah lingkaran': 'titikberat',
  'Kerucut / limas pejal': 'titikberat',
  'Selimut kerucut': 'titikberat',
  'Setengah bola pejal': 'titikberat',
  'Kulit setengah bola': 'titikberat',
  'Sudut terguling maksimum': 'jenis',
};

/** Simbol tiap baris tabel rumus (kunci = kolom besaran; kamus src/content/simbol.ts). */
export const RUMUS_SYMS: Record<string, string[]> = {
  'Syarat keseimbangan translasi': ['SFx', 'SFy'],
  'Syarat keseimbangan rotasi': ['Stau'],
  'Momen gaya': ['tau', 'F', 'd_lengan', 'r', 'theta_rF'],
  'Aturan Lami': ['F_i', 'alpha_i'],
  'Dua tali simetris': ['T', 'w', 'theta_tali'],
  'Jungkat-jungkit': ['m_x'],
  'Tangga (dinding licin)': ['mu_min', 'theta_tangga'],
  'Mulai tergelincir': ['theta_miring', 'mu_s'],
  'Mulai terguling (kotak homogen)': ['theta_miring', 'b_alas', 'h_kotak'],
  'Keuntungan mekanis tuas': ['KM', 'w', 'F_kuasa', 'l_k', 'l_b'],
  'Titik berat gabungan': ['x0', 'A_i', 'x_i'],
  'Bidang berlubang (pengurangan)': ['x0', 'A12', 'x12_tb'],
  'Busur setengah lingkaran': ['y0', 'R'],
  'Bidang segitiga': ['y0', 'h_tinggi'],
  'Bidang setengah lingkaran': ['y0', 'R'],
  'Kerucut / limas pejal': ['y0', 'h_tinggi'],
  'Selimut kerucut': ['y0', 'h_tinggi'],
  'Setengah bola pejal': ['y0', 'R'],
  'Kulit setengah bola': ['y0', 'R'],
  'Sudut terguling maksimum': ['theta_maks', 'b_alas', 'h_tb'],
};
