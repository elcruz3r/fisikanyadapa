import type { Konsep, RumusRow, Subtopic } from '../types';

const r = String.raw;

export const SUBS: Subtopic[] = [
  { id: 'torsi', name: 'Momen gaya', icon: 'construction' },
  { id: 'inersia', name: 'Momen inersia', icon: 'weight' },
  { id: 'kinematika', name: 'Kinematika rotasi', icon: 'speed' },
  { id: 'newton', name: 'Hukum II Newton rotasi', icon: 'functions' },
  { id: 'gelinding', name: 'Menggelinding', icon: 'autorenew' },
  { id: 'energi', name: 'Energi & usaha rotasi', icon: 'bolt' },
  { id: 'momentum', name: 'Momentum sudut', icon: 'sports_gymnastics' },
  { id: 'grafik', name: 'Grafik & konseptual', icon: 'show_chart' },
];

export const INTRO = r`Benda tegar tidak hanya bergeser, tetapi juga berputar. Di sini kamu belajar penyebab putaran (momen gaya), "kemalasan" benda untuk berputar (momen inersia), lalu memakai $\Sigma\tau = I\alpha$, energi, dan momentum sudut untuk katrol, roda, dan penari es.`;

export const KONSEP: Konsep[] = [
  {
    icon: 'construction',
    title: 'Momen gaya (torsi)',
    sub: 'torsi',
    syms: ['tau', 'r', 'F', 'theta_rF', 'd_lengan'],
    html: r`<p>Torsi mengukur kemampuan gaya memutar benda terhadap poros. Yang menentukan bukan hanya besar gaya, tetapi juga <b>lengan momen</b> $d$: jarak tegak lurus dari poros ke <i>garis kerja</i> gaya.</p>
    <div class="formula">$$\tau = rF\sin\theta = F\,d$$</div>
    <ul><li>$\theta$ = sudut antara vektor posisi $\vb{r}$ (poros → titik tangkap) dan gaya $\vb{F}$.</li>
    <li>Tanda: <b>+</b> berlawanan arah jarum jam, <b>−</b> searah jarum jam. Arah vektor torsi mengikuti kaidah tangan kanan, $\vb{\tau} = \vb{r}\times\vb{F}$.</li>
    <li>Gaya yang garis kerjanya melewati poros tidak menghasilkan torsi ($d = 0$).</li>
    <li><b>Kopel</b>: dua gaya sama besar, berlawanan arah, tidak segaris. Momen kopel $M = Fd$ sama terhadap poros mana pun.</li></ul>
    <p class="note warn">Miskonsepsi: "gaya besar pasti torsinya besar". Gaya besar yang diarahkan ke engsel pintu tidak membuka pintu sama sekali.</p>`,
  },
  {
    icon: 'weight',
    title: 'Momen inersia',
    sub: 'inersia',
    syms: ['I', 'm_i', 'r_i', 'k', 'M', 'R'],
    html: r`<p>Momen inersia $I$ adalah "kelembaman rotasi": makin besar $I$, makin sulit benda dipercepat putarannya. $I$ bergantung pada massa, <b>cara massa tersebar</b>, dan <b>letak sumbu</b>.</p>
    <div class="formula">$$I = \sum m_i r_i^2$$ $$I = kMR^2$$</div>
    <ul><li>Cincin tipis $k = 1$, silinder pejal $k = \tfrac12$, bola pejal $k = \tfrac25$, bola berongga $k = \tfrac23$.</li>
    <li>Batang: $\tfrac{1}{12}ML^2$ (sumbu di pusat), $\tfrac13 ML^2$ (sumbu di ujung).</li>
    <li><b>Teorema sumbu sejajar</b>: $I = I_\text{pm} + Md^2$, dengan $I_\text{pm}$ terhadap sumbu melalui pusat massa.</li>
    <li>Jari-jari girasi $k_g = \sqrt{I/M}$: jarak setara bila seluruh massa dipusatkan.</li></ul>
    <p class="note warn">Miskonsepsi: "$I$ adalah sifat benda saja". Batang yang sama punya $I$ 4 kali lebih besar bila diputar di ujung dibanding di pusat.</p>`,
  },
  {
    icon: 'speed',
    title: 'Kinematika rotasi',
    sub: 'kinematika',
    syms: ['omega', 'omega0', 'alpha', 't', 'theta_rot'],
    html: r`<p>Gerak melingkar dipelajari dengan besaran sudut. Rumusnya persis "kembaran" gerak lurus.</p>
    <div class="formula">$$\omega = \omega_0 + \alpha t$$ $$\theta = \omega_0 t + \tfrac12\alpha t^2$$ $$\omega^2 = \omega_0^2 + 2\alpha\theta$$</div>
    <ul><li>Hubungan linear–sudut: $v = \omega R$, $a_t = \alpha R$, $a_s = \omega^2 R$, $a = \sqrt{a_t^2 + a_s^2}$.</li>
    <li>Konversi: $1\un{putaran} = 2\pi\un{rad}$, $1\un{rpm} = \tfrac{2\pi}{60}\rads$.</li>
    <li>Roda dihubungkan rantai/bersinggungan: $v$ sama. Roda seporos: $\omega$ sama.</li></ul>
    <p class="note warn">Miskonsepsi: "semua titik pada piringan berputar sama cepat". $\omega$ memang sama, tetapi kelajuan linear $v = \omega r$ makin besar ke tepi.</p>`,
  },
  {
    icon: 'functions',
    title: 'Hukum II Newton untuk rotasi',
    sub: 'newton',
    syms: ['Stau', 'I', 'alpha'],
    html: r`<p>Torsi resultan menyebabkan percepatan sudut, sama seperti gaya resultan menyebabkan percepatan linear.</p>
    <div class="formula">$$\Sigma\tau = I\alpha$$</div>
    <ul><li>Langkah katrol bermassa: (1) FBD tiap beban dan katrol, (2) $\Sigma F = ma$ untuk beban, (3) $\Sigma\tau = I\alpha$ untuk katrol, (4) tali tidak slip: $a = \alpha R$.</li>
    <li>Hasil umum: $a = \dfrac{\text{gaya penggerak}}{\Sigma m + kM}$ untuk katrol $I = kMR^2$.</li>
    <li>Pada katrol bermassa, tegangan tali di kiri dan kanan <b>berbeda</b>; selisihnyalah yang memutar katrol.</li></ul>
    <p class="note warn">Miskonsepsi: "tegangan tali selalu sama di kedua sisi katrol". Itu hanya berlaku untuk katrol licin tak bermassa.</p>`,
  },
  {
    icon: 'autorenew',
    title: 'Menggelinding',
    sub: 'gelinding',
    syms: ['v', 'omega', 'R', 'a', 'g', 'theta_miring', 'k', 'f_s', 'm'],
    html: r`<p>Menggelinding tanpa slip = translasi pusat massa + rotasi, dengan titik kontak sesaat diam.</p>
    <div class="formula">$$v = \omega R$$ $$a = \frac{g\sin\theta}{1+k}$$ $$f_s = \frac{k}{1+k}\,mg\sin\theta$$</div>
    <ul><li>Titik puncak bergerak $2v$, titik kontak $0$.</li>
    <li>Agar tidak slip: $\mu_s \ge \dfrac{k\tan\theta}{1+k}$.</li>
    <li>Balapan di bidang miring: makin kecil $k$, makin cepat. Bola pejal &gt; silinder pejal &gt; bola berongga &gt; cincin; balok licin paling cepat.</li></ul>
    <p class="note warn">Miskonsepsi: "gesekan selalu menghambat". Pada menggelinding murni, gesek statis justru yang memutar benda dan tidak melakukan usaha.</p>`,
  },
  {
    icon: 'bolt',
    title: 'Energi dan usaha rotasi',
    sub: 'energi',
    syms: ['EK_rot', 'I', 'omega', 'EK', 'm', 'v', 'k'],
    html: r`<p>Benda yang berputar menyimpan energi kinetik rotasi. Benda menggelinding punya dua-duanya.</p>
    <div class="formula">$$EK_\text{rot} = \tfrac12 I\omega^2$$ $$EK_\text{total} = \tfrac12 mv^2(1+k)$$</div>
    <ul><li>Usaha dan daya: $W = \tau\Delta\theta$, $P = \tau\omega$; teorema usaha–energi: $W = \Delta EK_\text{rot}$.</li>
    <li>Di dasar bidang miring setinggi $h$: $v = \sqrt{\dfrac{2gh}{1+k}}$, tidak bergantung massa dan jari-jari.</li>
    <li>Perbandingan $EK_\text{trans} : EK_\text{rot} = 1 : k$.</li></ul>
    <p class="note warn">Miskonsepsi: "benda yang lebih berat sampai di dasar lebih cepat". Yang menentukan hanya $k$ (bentuk distribusi massa).</p>`,
  },
  {
    icon: 'sports_gymnastics',
    title: 'Momentum sudut',
    sub: 'momentum',
    syms: ['L_sudut', 'I', 'omega', 'm', 'v', 'r_perp', 'tau', 'Dt', 'DL_sudut'],
    html: r`<p>Momentum sudut adalah "jumlah putaran" yang dibawa benda.</p>
    <div class="formula">$$L = I\omega = mvr_\perp$$ $$\tau\,\Delta t = \Delta L$$</div>
    <ul><li>Bila torsi luar nol, $L$ kekal: $I_1\omega_1 = I_2\omega_2$.</li>
    <li>Penari menarik lengan: $I$ kecil, $\omega$ besar. Energi kinetik <b>bertambah</b> karena penari melakukan usaha.</li>
    <li>Tumbukan rotasi tak lenting (piringan digabung, benda jatuh ke piringan): $L$ kekal, tetapi energi kinetik berkurang.</li></ul>
    <p class="note warn">Miskonsepsi: "bila $L$ kekal, energi kinetik rotasi juga kekal". $EK = L^2/(2I)$ berubah bila $I$ berubah.</p>`,
  },
  {
    icon: 'swap_horiz',
    title: 'Analogi translasi ↔ rotasi',
    sub: 'grafik',
    html: r`<p>Hampir setiap rumus rotasi punya kembaran di gerak lurus. Hafalkan satu, dapat dua.</p>
    <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Translasi</th><th>Rotasi</th></tr></thead><tbody>
    <tr><td>$s$, $v$, $a$</td><td>$\theta$, $\omega$, $\alpha$</td></tr>
    <tr><td>massa $m$</td><td>momen inersia $I$</td></tr>
    <tr><td>$\Sigma F = ma$</td><td>$\Sigma\tau = I\alpha$</td></tr>
    <tr><td>$EK = \tfrac12 mv^2$</td><td>$EK = \tfrac12 I\omega^2$</td></tr>
    <tr><td>$W = Fs$, $P = Fv$</td><td>$W = \tau\theta$, $P = \tau\omega$</td></tr>
    <tr><td>$p = mv$, $F\Delta t = \Delta p$</td><td>$L = I\omega$, $\tau\Delta t = \Delta L$</td></tr>
    </tbody></table></div>
    <p>Contoh nyata: gagang pintu jauh dari engsel (lengan momen besar), pemain akrobat menekuk badan saat salto ($I$ kecil → $\omega$ besar), pemain tali membawa tongkat panjang ($I$ besar → sulit terguling).</p>`,
  },
];

/** Tabel rumus: besaran, simbol, rumus, satuan SI, dimensi. */
export const RUMUS: RumusRow[] = [
  ['Momen gaya (torsi)', r`$\tau$`, r`$\tau = rF\sin\theta = Fd$`, r`$\Nm$`, r`$[M][L]^2[T]^{-2}$`],
  ['Momen kopel', r`$M$`, r`$M = Fd$`, r`$\Nm$`, r`$[M][L]^2[T]^{-2}$`],
  ['Momen inersia partikel', r`$I$`, r`$I = \sum m_i r_i^2$`, r`$\kgm2$`, r`$[M][L]^2$`],
  ['Momen inersia benda tegar', r`$I$`, r`$I = kMR^2$`, r`$\kgm2$`, r`$[M][L]^2$`],
  ['Teorema sumbu sejajar', r`$I$`, r`$I = I_\text{pm} + Md^2$`, r`$\kgm2$`, r`$[M][L]^2$`],
  ['Momen inersia batang (sumbu di ujung)', r`$I$`, r`$I = \tfrac13 ML^2$`, r`$\kgm2$`, r`$[M][L]^2$`],
  ['Jari-jari girasi', r`$k_g$`, r`$k_g = \sqrt{I/M}$`, r`$\un{m}$`, r`$[L]$`],
  ['Kecepatan sudut', r`$\omega$`, r`$\omega = \dfrac{\Delta\theta}{\Delta t} = 2\pi f$`, r`$\rads$`, r`$[T]^{-1}$`],
  ['Percepatan sudut', r`$\alpha$`, r`$\alpha = \dfrac{\Delta\omega}{\Delta t}$`, r`$\radss$`, r`$[T]^{-2}$`],
  [
    'GMBB sudut',
    r`$\omega,\ \theta$`,
    r`$\omega = \omega_0 + \alpha t,\ \theta = \omega_0 t + \tfrac12\alpha t^2$`,
    r`$\rads$, $\un{rad}$`,
    '—',
  ],
  ['Kecepatan linear', r`$v$`, r`$v = \omega R$`, r`$\ms$`, r`$[L][T]^{-1}$`],
  ['Percepatan tangensial', r`$a_t$`, r`$a_t = \alpha R$`, r`$\mss$`, r`$[L][T]^{-2}$`],
  ['Percepatan sentripetal', r`$a_s$`, r`$a_s = \omega^2 R = \dfrac{v^2}{R}$`, r`$\mss$`, r`$[L][T]^{-2}$`],
  ['Hukum II Newton rotasi', r`$\Sigma\tau$`, r`$\Sigma\tau = I\alpha$`, r`$\Nm$`, r`$[M][L]^2[T]^{-2}$`],
  ['Percepatan menggelinding', r`$a$`, r`$a = \dfrac{g\sin\theta}{1+k}$`, r`$\mss$`, r`$[L][T]^{-2}$`],
  ['Gaya gesek menggelinding', r`$f_s$`, r`$f_s = \dfrac{k}{1+k}\,mg\sin\theta$`, r`$\un{N}$`, r`$[M][L][T]^{-2}$`],
  ['Syarat menggelinding tanpa slip', r`$\mu_s$`, r`$\mu_s \ge \dfrac{k\tan\theta}{1+k}$`, '—', '—'],
  ['Katrol bermassa (Atwood)', r`$a$`, r`$a = \dfrac{(m_2 - m_1)\,g}{m_1 + m_2 + kM}$`, r`$\mss$`, r`$[L][T]^{-2}$`],
  ['Energi kinetik rotasi', r`$EK_\text{rot}$`, r`$EK = \tfrac12 I\omega^2$`, r`$\J$`, r`$[M][L]^2[T]^{-2}$`],
  ['Energi kinetik menggelinding', r`$EK$`, r`$EK = \tfrac12 mv^2(1+k)$`, r`$\J$`, r`$[M][L]^2[T]^{-2}$`],
  ['Kelajuan di dasar bidang miring', r`$v$`, r`$v = \sqrt{\dfrac{2gh}{1+k}}$`, r`$\ms$`, r`$[L][T]^{-1}$`],
  ['Usaha rotasi', r`$W$`, r`$W = \tau\Delta\theta$`, r`$\J$`, r`$[M][L]^2[T]^{-2}$`],
  ['Daya rotasi', r`$P$`, r`$P = \tau\omega$`, r`$\W$`, r`$[M][L]^2[T]^{-3}$`],
  ['Momentum sudut', r`$L$`, r`$L = I\omega = mvr_\perp$`, r`$\un{kg\,m^2/s}$`, r`$[M][L]^2[T]^{-1}$`],
  ['Impuls sudut', r`$\tau\Delta t$`, r`$\tau\Delta t = \Delta L$`, r`$\un{N\,m\,s}$`, r`$[M][L]^2[T]^{-1}$`],
  ['Kekekalan momentum sudut', '—', r`$I_1\omega_1 = I_2\omega_2$`, '—', '—'],
];

/** Subtopik tiap baris tabel rumus (kunci = kolom besaran), untuk mini tabel di accordion subtopik. */
export const RUMUS_SUB: Record<string, string> = {
  'Momen gaya (torsi)': 'torsi',
  'Momen kopel': 'torsi',
  'Momen inersia partikel': 'inersia',
  'Momen inersia benda tegar': 'inersia',
  'Teorema sumbu sejajar': 'inersia',
  'Momen inersia batang (sumbu di ujung)': 'inersia',
  'Jari-jari girasi': 'inersia',
  'Kecepatan sudut': 'kinematika',
  'Percepatan sudut': 'kinematika',
  'GMBB sudut': 'kinematika',
  'Kecepatan linear': 'kinematika',
  'Percepatan tangensial': 'kinematika',
  'Percepatan sentripetal': 'kinematika',
  'Hukum II Newton rotasi': 'newton',
  'Percepatan menggelinding': 'gelinding',
  'Gaya gesek menggelinding': 'gelinding',
  'Syarat menggelinding tanpa slip': 'gelinding',
  'Katrol bermassa (Atwood)': 'newton',
  'Kelajuan di dasar bidang miring': 'energi',
  'Energi kinetik rotasi': 'energi',
  'Energi kinetik menggelinding': 'energi',
  'Usaha rotasi': 'energi',
  'Daya rotasi': 'energi',
  'Momentum sudut': 'momentum',
  'Impuls sudut': 'momentum',
  'Kekekalan momentum sudut': 'momentum',
};

/** Simbol tiap baris tabel rumus (kunci = kolom besaran; kamus src/content/simbol.ts). */
export const RUMUS_SYMS: Record<string, string[]> = {
  'Momen gaya (torsi)': ['tau', 'r', 'F', 'theta_rF', 'd_lengan'],
  'Momen kopel': ['M_kopel', 'F', 'd_lengan'],
  'Momen inersia partikel': ['I', 'm_i', 'r_i'],
  'Momen inersia benda tegar': ['I', 'k', 'M', 'R'],
  'Teorema sumbu sejajar': ['I', 'I_pm', 'M', 'd_sumbu'],
  'Momen inersia batang (sumbu di ujung)': ['I', 'M', 'L'],
  'Jari-jari girasi': ['k_g', 'I', 'M'],
  'Kecepatan sudut': ['omega', 'Dtheta', 'Dt', 'f_putar'],
  'Percepatan sudut': ['alpha', 'Domega', 'Dt'],
  'GMBB sudut': ['omega', 'omega0', 'alpha', 't', 'theta_rot'],
  'Kecepatan linear': ['v', 'omega', 'R'],
  'Percepatan tangensial': ['a_t', 'alpha', 'R'],
  'Percepatan sentripetal': ['a_s', 'omega', 'R', 'v'],
  'Hukum II Newton rotasi': ['Stau', 'I', 'alpha'],
  'Percepatan menggelinding': ['a', 'g', 'theta_miring', 'k'],
  'Gaya gesek menggelinding': ['f_s', 'k', 'm', 'g', 'theta_miring'],
  'Syarat menggelinding tanpa slip': ['mu_s', 'k', 'theta_miring'],
  'Katrol bermassa (Atwood)': ['a', 'm12', 'g', 'k', 'M'],
  'Kelajuan di dasar bidang miring': ['v', 'g', 'h', 'k'],
  'Energi kinetik rotasi': ['EK_rot', 'I', 'omega'],
  'Energi kinetik menggelinding': ['EK', 'm', 'v', 'k'],
  'Usaha rotasi': ['W', 'tau', 'Dtheta'],
  'Daya rotasi': ['P', 'tau', 'omega'],
  'Momentum sudut': ['L_sudut', 'I', 'omega', 'm', 'v', 'r_perp'],
  'Impuls sudut': ['tau', 'Dt', 'DL_sudut'],
  'Kekekalan momentum sudut': ['I1w1', 'I2w2'],
};
