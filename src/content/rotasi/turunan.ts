/**
 * Penurunan rumus kunci Dinamika Rotasi (revisi #5 §B2). Setiap `rumus` sama dengan baris
 * tabel rumus `besaran` (dicek tests/turunan.test.ts) dan punya cek numerik independen.
 * Tanda torsi: + berlawanan arah jarum jam.
 */
import type { Turunan } from '../types';

const r = String.raw;

export const TURUNAN: Turunan[] = [
  {
    id: 'rotasi-v-omega-r',
    sub: 'kinematika',
    besaran: 'Kecepatan linear',
    rumus: r`v = \omega R`,
    judul: r`Kecepatan linear $v = \omega R$`,
    prasyarat: [
      r`Panjang busur $s = R\theta$ ($\theta$ dalam radian)`,
      r`$v = \dfrac{\Delta s}{\Delta t}$`,
      r`$\omega = \dfrac{\Delta\theta}{\Delta t}$`,
    ],
    langkah: [
      {
        tex: r`s = R\,\theta`,
        ket: 'Definisi radian: busur yang ditempuh titik sejauh R dari poros sama dengan R kali sudutnya.',
      },
      {
        tex: r`\Delta s = R\,\Delta\theta`,
        ket: 'R tetap (benda tegar), jadi perubahan busur hanya karena perubahan sudut.',
      },
      {
        tex: r`\frac{\Delta s}{\Delta t} = R\,\frac{\Delta\theta}{\Delta t}`,
        ket: 'Kedua ruas dibagi selang waktu yang sama.',
      },
      { tex: r`v = \omega R`, ket: 'Ruas kiri adalah kelajuan linear, ruas kanan R kali kecepatan sudut.' },
    ],
    intuisi: r`Semua titik pada piringan berputar dengan $\omega$ yang sama, tetapi titik yang lebih jauh dari poros menempuh lingkaran lebih besar dalam waktu yang sama, jadi lebih cepat.`,
    cekDimensi: r`$[\omega][R] = \mathrm{rad/s}\cdot\mathrm{m} = \mathrm{m/s}$ (radian tak berdimensi) ✓`,
  },
  {
    id: 'rotasi-at-alpha-r',
    sub: 'kinematika',
    besaran: 'Percepatan tangensial',
    rumus: r`a_t = \alpha R`,
    judul: r`Percepatan tangensial $a_t = \alpha R$`,
    prasyarat: [r`$v = \omega R$`, r`$a_t = \dfrac{\Delta v}{\Delta t}$`, r`$\alpha = \dfrac{\Delta\omega}{\Delta t}$`],
    langkah: [
      { tex: r`v = \omega R`, ket: 'Mulai dari hubungan kelajuan linear dan kecepatan sudut.' },
      { tex: r`\Delta v = R\,\Delta\omega`, ket: 'R tetap, jadi perubahan v hanya berasal dari perubahan ω.' },
      { tex: r`\frac{\Delta v}{\Delta t} = R\,\frac{\Delta\omega}{\Delta t}`, ket: 'Bagi dengan selang waktu.' },
      { tex: r`a_t = \alpha R`, ket: 'Perubahan kelajuan per waktu (searah lintasan) adalah percepatan tangensial.' },
    ],
    intuisi: r`$a_t$ hanya mengubah <b>besar</b> kecepatan (makin cepat/lambat), searah garis singgung. Kalau putarannya tetap ($\alpha = 0$), $a_t = 0$.`,
    cekDimensi: r`$\mathrm{rad/s^2}\cdot\mathrm{m} = \mathrm{m/s^2}$ ✓`,
  },
  {
    id: 'rotasi-as-omega2r',
    sub: 'kinematika',
    besaran: 'Percepatan sentripetal',
    rumus: r`a_s = \omega^2 R`,
    judul: r`Percepatan sentripetal $a_s = \omega^2 R$`,
    prasyarat: [r`$v = \omega R$`, 'Segitiga sebangun (kecepatan selalu tegak lurus jari-jari)'],
    langkah: [
      { tex: r`\Delta\theta = \omega\,\Delta t`, ket: 'Dalam selang waktu kecil, jari-jari berputar sebesar Δθ.' },
      {
        tex: r`|\Delta\vec v| \approx v\,\Delta\theta`,
        ket: 'Vektor kecepatan (panjang v) ikut berputar Δθ; ujungnya bergeser sepanjang busur v·Δθ, arahnya ke pusat.',
      },
      {
        tex: r`a_s = \frac{|\Delta\vec v|}{\Delta t} = v\,\frac{\Delta\theta}{\Delta t} = v\,\omega`,
        ket: 'Bagi dengan Δt; Δθ/Δt = ω.',
      },
      { tex: r`a_s = (\omega R)\,\omega = \omega^2 R = \frac{v^2}{R}`, ket: 'Substitusi v = ωR (atau ω = v/R).' },
    ],
    intuisi: r`Walau kelajuannya tetap, <b>arah</b> kecepatan terus berubah. Perubahan arah itu butuh percepatan yang selalu menunjuk ke pusat lingkaran.`,
    kalkulus: [
      { tex: r`\vec r = R(\cos\omega t,\ \sin\omega t)`, ket: 'Posisi titik pada lingkaran untuk ω tetap.' },
      {
        tex: r`\vec v = \dv{\vec r}{t} = R\omega(-\sin\omega t,\ \cos\omega t)`,
        ket: 'Turunan pertama: besar Rω, tegak lurus jari-jari.',
      },
      {
        tex: r`\vec a = \dv{\vec v}{t} = -\omega^2 R(\cos\omega t,\ \sin\omega t) = -\omega^2\vec r`,
        ket: 'Turunan kedua: besar ω²R, arah −r (ke pusat).',
      },
    ],
    cekDimensi: r`$(\mathrm{rad/s})^2\cdot\mathrm{m} = \mathrm{m/s^2}$ ✓`,
  },
  {
    id: 'rotasi-sumbu-sejajar',
    sub: 'inersia',
    besaran: 'Teorema sumbu sejajar',
    rumus: r`I = I_\text{pm} + Md^2`,
    judul: 'Teorema sumbu sejajar',
    prasyarat: [r`$I = \sum m_i r_i^2$`, r`Definisi pusat massa: $\sum m_i x_i' = 0$ bila diukur dari pusat massa`],
    langkah: [
      {
        tex: r`x_i = x_i' + d`,
        ket: "Ukur posisi tiap partikel dari pusat massa (x'), lalu geser sejauh d ke sumbu baru (dalam arah tegak lurus sumbu).",
      },
      { tex: r`I = \sum m_i x_i^2 = \sum m_i (x_i' + d)^2`, ket: 'Definisi momen inersia terhadap sumbu baru.' },
      {
        tex: r`I = \sum m_i x_i'^2 + 2d\sum m_i x_i' + d^2 \sum m_i`,
        ket: 'Kuadratkan lalu pisahkan jadi tiga jumlah.',
      },
      {
        tex: r`\sum m_i x_i'^2 = I_\text{pm},\quad \sum m_i x_i' = 0,\quad \sum m_i = M`,
        ket: 'Suku pertama = I terhadap pusat massa; suku tengah nol karena diukur dari pusat massa.',
      },
      { tex: r`I = I_\text{pm} + Md^2`, ket: 'Hasil akhir.' },
    ],
    intuisi: r`Memutar benda di sumbu yang bukan pusat massa = memutar benda di pusat massanya <b>ditambah</b> memutar seluruh massa sebagai satu titik sejauh $d$. Jadi $I$ terkecil selalu di pusat massa.`,
    cekDimensi: r`$\mathrm{kg\,m^2} + \mathrm{kg}\cdot\mathrm{m^2}$ ✓`,
  },
  {
    id: 'rotasi-batang-ujung',
    sub: 'inersia',
    besaran: 'Momen inersia batang (sumbu di ujung)',
    rumus: r`I = \tfrac13 ML^2`,
    judul: r`Batang di ujung: $\tfrac13 ML^2$ dari $\tfrac1{12}ML^2$`,
    prasyarat: [r`$I_\text{pm}$ batang $= \tfrac1{12}ML^2$`, r`Teorema sumbu sejajar $I = I_\text{pm} + Md^2$`],
    langkah: [
      { tex: r`d = \tfrac12 L`, ket: 'Ujung batang berjarak setengah panjang dari pusat massa (di tengah batang).' },
      { tex: r`I = \tfrac1{12}ML^2 + M\left(\tfrac12 L\right)^2`, ket: 'Teorema sumbu sejajar.' },
      { tex: r`I = \tfrac1{12}ML^2 + \tfrac3{12}ML^2 = \tfrac4{12}ML^2`, ket: 'Samakan penyebut.' },
      { tex: r`I = \tfrac13 ML^2`, ket: 'Sederhanakan.' },
    ],
    intuisi: r`Diputar di ujung, separuh massa batang jauh dari sumbu, jadi lebih "malas" berputar: 4 kali lipat dibanding diputar di tengah.`,
    kalkulus: [
      { tex: r`\mathrm{d}m = \frac{M}{L}\,\mathrm{d}x`, ket: 'Massa irisan tipis setebal dx (batang homogen).' },
      {
        tex: r`I = \int_0^L x^2\,\frac{M}{L}\,\mathrm{d}x = \frac{M}{L}\cdot\frac{L^3}{3}`,
        ket: 'Jumlahkan x²·dm dari ujung (x = 0) sampai ujung lain.',
      },
      { tex: r`I = \tfrac13 ML^2`, ket: 'Sama dengan hasil teorema sumbu sejajar.' },
    ],
    cekDimensi: r`$\mathrm{kg\,m^2}$ ✓`,
  },
  {
    id: 'rotasi-newton-rotasi',
    sub: 'newton',
    besaran: 'Hukum II Newton rotasi',
    rumus: r`\Sigma\tau = I\alpha`,
    judul: r`$\Sigma\tau = I\alpha$ dari $F = ma$`,
    prasyarat: [
      r`Hukum II Newton $F = ma$`,
      r`$a_t = \alpha r$`,
      r`$\tau = F_t\,r$ (komponen gaya tegak lurus jari-jari)`,
    ],
    langkah: [
      {
        tex: r`F_{t,i} = m_i\,a_{t,i}`,
        ket: 'Hukum II Newton untuk partikel ke-i, arah tangensial (komponen radial tidak memutar).',
      },
      { tex: r`F_{t,i} = m_i\,\alpha\,r_i`, ket: 'Benda tegar: semua partikel punya α yang sama, a_t = αr.' },
      {
        tex: r`\tau_i = F_{t,i}\,r_i = m_i r_i^2\,\alpha`,
        ket: 'Kalikan dengan lengan r_i untuk mendapat torsi pada partikel itu.',
      },
      {
        tex: r`\Sigma\tau = \left(\sum m_i r_i^2\right)\alpha`,
        ket: 'Jumlahkan semua partikel; torsi gaya dalam saling meniadakan (pasangan aksi–reaksi segaris).',
      },
      { tex: r`\Sigma\tau = I\alpha`, ket: 'Kurung = momen inersia.' },
    ],
    intuisi: r`Torsi berperan seperti gaya, momen inersia seperti massa, dan percepatan sudut seperti percepatan. Rumusnya kembaran $F = ma$.`,
    cekDimensi: r`$\mathrm{kg\,m^2}\cdot\mathrm{rad/s^2} = \mathrm{kg\,m^2/s^2} = \mathrm{N\,m}$ ✓`,
  },
  {
    id: 'rotasi-atwood',
    sub: 'newton',
    besaran: 'Katrol bermassa (Atwood)',
    rumus: r`a = \dfrac{(m_2 - m_1)\,g}{m_1 + m_2 + kM}`,
    judul: 'Percepatan pesawat Atwood dengan katrol bermassa',
    prasyarat: [r`$\Sigma F = ma$`, r`$\Sigma\tau = I\alpha$`, r`Tali tidak slip: $a = \alpha R$`, r`$I = kMR^2$`],
    langkah: [
      { tex: r`T_1 - m_1 g = m_1 a`, ket: 'Beban ringan m₁ naik dengan percepatan a.' },
      { tex: r`m_2 g - T_2 = m_2 a`, ket: 'Beban berat m₂ turun dengan percepatan a.' },
      {
        tex: r`(T_2 - T_1)R = kMR^2\cdot\frac{a}{R}`,
        ket: 'Katrol: selisih tegangan menghasilkan torsi, Στ = Iα dengan α = a/R.',
      },
      { tex: r`T_2 - T_1 = kMa`, ket: 'Sederhanakan (R habis).' },
      { tex: r`(m_2 - m_1)g = (m_1 + m_2 + kM)\,a`, ket: 'Jumlahkan ketiga persamaan; T₁ dan T₂ saling hilang.' },
      { tex: r`a = \dfrac{(m_2 - m_1)\,g}{m_1 + m_2 + kM}`, ket: 'Hasil akhir.' },
    ],
    intuisi: r`Gaya penggerak $(m_2 - m_1)g$ harus mempercepat kedua beban <b>dan</b> memutar katrol. Katrol "terasa" seperti massa tambahan $kM$ di penyebut.`,
    cekDimensi: r`$\dfrac{\mathrm{kg}\cdot\mathrm{m/s^2}}{\mathrm{kg}} = \mathrm{m/s^2}$; katrol tak bermassa ($M = 0$) memberi rumus Atwood biasa ✓`,
  },
  {
    id: 'rotasi-gelinding-a',
    sub: 'gelinding',
    besaran: 'Percepatan menggelinding',
    rumus: r`a = \dfrac{g\sin\theta}{1+k}`,
    judul: 'Percepatan benda menggelinding di bidang miring',
    prasyarat: [r`$\Sigma F = ma$`, r`$\Sigma\tau = I\alpha$`, r`Tanpa slip: $a = \alpha R$`, r`$I = kmR^2$`],
    langkah: [
      {
        tex: r`mg\sin\theta - f_s = ma`,
        ket: 'Translasi sepanjang bidang: komponen berat menarik turun, gesek statis menahan.',
      },
      {
        tex: r`f_s R = kmR^2\,\alpha`,
        ket: 'Rotasi terhadap pusat massa: hanya gesek statis yang punya lengan (normal & berat lewat pusat).',
      },
      { tex: r`f_s = kma`, ket: 'Ganti α = a/R lalu sederhanakan.' },
      { tex: r`mg\sin\theta - kma = ma`, ket: 'Substitusi ke persamaan translasi.' },
      { tex: r`a = \dfrac{g\sin\theta}{1+k}`, ket: 'm habis; kumpulkan a.' },
    ],
    intuisi: r`Sebagian "dorongan" $g\sin\theta$ dipakai untuk memutar benda. Makin besar $k$ (massa jauh dari sumbu), makin banyak yang dipakai berputar, makin lambat turunnya. Balok licin ($k = 0$) paling cepat.`,
    cekDimensi: r`$\mathrm{m/s^2}$ (k dan sin θ tak berdimensi); $k = 0$ memberi $g\sin\theta$ ✓`,
  },
  {
    id: 'rotasi-gelinding-fs',
    sub: 'gelinding',
    besaran: 'Gaya gesek menggelinding',
    rumus: r`f_s = \dfrac{k}{1+k}\,mg\sin\theta`,
    judul: 'Gaya gesek yang dibutuhkan agar menggelinding',
    prasyarat: [r`$f_s = kma$ (dari persamaan rotasi)`, r`$a = \dfrac{g\sin\theta}{1+k}$`],
    langkah: [
      { tex: r`f_s = kma`, ket: 'Dari Στ = Iα dengan a = αR.' },
      { tex: r`f_s = km\cdot\frac{g\sin\theta}{1+k}`, ket: 'Substitusi percepatan menggelinding.' },
      { tex: r`f_s = \dfrac{k}{1+k}\,mg\sin\theta`, ket: 'Susun ulang.' },
    ],
    intuisi: r`Gesek statis inilah yang memutar benda. Ia hanya bagian $\tfrac{k}{1+k}$ dari komponen berat, jadi tidak perlu sebesar gaya yang menarik benda turun.`,
    cekDimensi: r`$\mathrm{kg}\cdot\mathrm{m/s^2} = \mathrm{N}$ ✓`,
  },
  {
    id: 'rotasi-gelinding-mu',
    sub: 'gelinding',
    besaran: 'Syarat menggelinding tanpa slip',
    rumus: r`\mu_s \ge \dfrac{k\tan\theta}{1+k}`,
    judul: r`Koefisien gesek minimum $\mu_s$`,
    prasyarat: [
      r`$f_s = \dfrac{k}{1+k}mg\sin\theta$`,
      r`Gesek statis maksimum $f_s \le \mu_s N$`,
      r`$N = mg\cos\theta$`,
    ],
    langkah: [
      { tex: r`f_s \le \mu_s N = \mu_s\,mg\cos\theta`, ket: 'Gesek statis tidak bisa melebihi batasnya.' },
      { tex: r`\dfrac{k}{1+k}\,mg\sin\theta \le \mu_s\,mg\cos\theta`, ket: 'Masukkan gesek yang dibutuhkan.' },
      { tex: r`\mu_s \ge \dfrac{k\tan\theta}{1+k}`, ket: 'Bagi dengan mg cos θ; sin θ / cos θ = tan θ.' },
    ],
    intuisi: r`Bidang yang makin curam butuh lantai yang makin "kasar". Kalau $\mu_s$ kurang, benda tergelincir sambil berputar (slip).`,
    cekDimensi: r`Kedua ruas tak berdimensi ✓`,
  },
  {
    id: 'rotasi-ek-rot',
    sub: 'energi',
    besaran: 'Energi kinetik rotasi',
    rumus: r`EK = \tfrac12 I\omega^2`,
    judul: r`Energi kinetik rotasi $\tfrac12 I\omega^2$`,
    prasyarat: [r`$EK = \tfrac12 mv^2$ partikel`, r`$v = \omega r$`, r`$I = \sum m_i r_i^2$`],
    langkah: [
      { tex: r`EK = \sum \tfrac12 m_i v_i^2`, ket: 'Energi kinetik benda = jumlah energi kinetik semua partikelnya.' },
      { tex: r`EK = \sum \tfrac12 m_i (\omega r_i)^2`, ket: 'Setiap partikel bergerak melingkar dengan v_i = ω r_i.' },
      {
        tex: r`EK = \tfrac12\left(\sum m_i r_i^2\right)\omega^2`,
        ket: 'ω sama untuk semua partikel, jadi bisa dikeluarkan.',
      },
      { tex: r`EK = \tfrac12 I\omega^2`, ket: 'Kurung = momen inersia.' },
    ],
    intuisi: r`Rumus "kembaran" $\tfrac12 mv^2$: massa diganti $I$, kelajuan diganti $\omega$.`,
    cekDimensi: r`$\mathrm{kg\,m^2}\cdot(\mathrm{rad/s})^2 = \mathrm{J}$ ✓`,
  },
  {
    id: 'rotasi-v-dasar',
    sub: 'energi',
    besaran: 'Kelajuan di dasar bidang miring',
    rumus: r`v = \sqrt{\dfrac{2gh}{1+k}}`,
    judul: 'Kelajuan benda menggelinding di dasar bidang miring (energi)',
    prasyarat: [
      r`Kekekalan energi mekanik (gesek statis tidak melakukan usaha)`,
      r`$EK = \tfrac12 mv^2 + \tfrac12 I\omega^2$`,
      r`$v = \omega R$, $I = kmR^2$`,
    ],
    langkah: [
      {
        tex: r`mgh = \tfrac12 mv^2 + \tfrac12 I\omega^2`,
        ket: 'Energi potensial di puncak berubah jadi energi kinetik translasi + rotasi (titik kontak diam, gesek statis tak berusaha).',
      },
      { tex: r`mgh = \tfrac12 mv^2 + \tfrac12 kmR^2\cdot\frac{v^2}{R^2}`, ket: 'Ganti I = kmR² dan ω = v/R.' },
      { tex: r`mgh = \tfrac12 mv^2(1+k)`, ket: 'Faktorkan.' },
      { tex: r`v = \sqrt{\dfrac{2gh}{1+k}}`, ket: 'm habis; ambil akar.' },
    ],
    intuisi: r`Energi dari ketinggian dibagi dua: untuk meluncur dan untuk berputar. Bentuk benda (k), bukan massa atau jari-jarinya, yang menentukan siapa paling cepat.`,
    cekDimensi: r`$\sqrt{\mathrm{m/s^2}\cdot\mathrm{m}} = \mathrm{m/s}$; $k = 0$ memberi $\sqrt{2gh}$ (jatuh bebas/licin) ✓`,
  },
  {
    id: 'rotasi-usaha',
    sub: 'energi',
    besaran: 'Usaha rotasi',
    rumus: r`W = \tau\Delta\theta`,
    judul: r`Usaha rotasi $W = \tau\,\Delta\theta$`,
    prasyarat: [r`$W = F\,s$ (gaya searah perpindahan)`, r`$s = R\,\Delta\theta$`, r`$\tau = F R$`],
    langkah: [
      { tex: r`W = F_t\,s`, ket: 'Hanya komponen tangensial gaya yang searah gerak titik tangkap.' },
      { tex: r`W = F_t\,R\,\Delta\theta`, ket: 'Titik tangkap menempuh busur s = RΔθ.' },
      { tex: r`W = \tau\Delta\theta`, ket: 'F_t·R adalah torsi (dianggap tetap selama Δθ).' },
    ],
    intuisi: r`Torsi menggantikan gaya, sudut (radian) menggantikan jarak.`,
    cekDimensi: r`$\mathrm{N\,m}\cdot\mathrm{rad} = \mathrm{J}$ ✓`,
  },
  {
    id: 'rotasi-daya',
    sub: 'energi',
    besaran: 'Daya rotasi',
    rumus: r`P = \tau\omega`,
    judul: r`Daya rotasi $P = \tau\omega$`,
    prasyarat: [r`$P = \dfrac{W}{\Delta t}$`, r`$W = \tau\Delta\theta$`],
    langkah: [
      { tex: r`P = \frac{W}{\Delta t} = \frac{\tau\,\Delta\theta}{\Delta t}`, ket: 'Daya = usaha per waktu.' },
      { tex: r`P = \tau\omega`, ket: 'Δθ/Δt = ω.' },
    ],
    intuisi: r`Kembaran $P = Fv$. Mesin bertorsi sama yang berputar lebih cepat memberi daya lebih besar.`,
    cekDimensi: r`$\mathrm{N\,m}\cdot\mathrm{rad/s} = \mathrm{J/s} = \mathrm{W}$ ✓`,
  },
  {
    id: 'rotasi-kekekalan-l',
    sub: 'momentum',
    besaran: 'Kekekalan momentum sudut',
    rumus: r`I_1\omega_1 = I_2\omega_2`,
    judul: 'Kekekalan momentum sudut',
    prasyarat: [r`$\Sigma\tau = I\alpha$`, r`$L = I\omega$`, r`Impuls sudut $\tau\Delta t = \Delta L$`],
    langkah: [
      { tex: r`\Sigma\tau_\text{luar}\,\Delta t = \Delta L`, ket: 'Torsi luar selama Δt mengubah momentum sudut.' },
      {
        tex: r`\Sigma\tau_\text{luar} = 0 \;\Rightarrow\; \Delta L = 0`,
        ket: 'Tanpa torsi luar (gaya dalam tak berpengaruh), L tidak berubah.',
      },
      { tex: r`L_1 = L_2`, ket: 'Momentum sudut sebelum = sesudah.' },
      { tex: r`I_1\omega_1 = I_2\omega_2`, ket: 'Tulis L = Iω untuk kedua keadaan.' },
    ],
    intuisi: r`Penari es menarik lengan: $I$ mengecil, maka $\omega$ membesar agar $I\omega$ tetap.`,
    cekDimensi: r`Kedua ruas $\mathrm{kg\,m^2/s}$ ✓`,
  },
];
