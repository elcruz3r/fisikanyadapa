/**
 * Penurunan rumus kunci Keseimbangan Benda Tegar (revisi #5 §B2). `rumus` = baris tabel
 * rumus `besaran` (dicek tests/turunan.test.ts), plus cek numerik independen.
 * Tanda torsi: + berlawanan arah jarum jam.
 */
import type { Turunan } from '../types';

const r = String.raw;

export const TURUNAN: Turunan[] = [
  {
    id: 'kes-syarat',
    sub: 'syarat',
    besaran: 'Syarat keseimbangan rotasi',
    rumus: r`\Sigma\tau = 0`,
    judul: r`Syarat keseimbangan: $\Sigma F = 0$ dan $\Sigma\tau = 0$`,
    prasyarat: [r`Hukum II Newton $\Sigma F = ma$`, r`$\Sigma\tau = I\alpha$`],
    langkah: [
      {
        tex: r`a = 0 \;\Rightarrow\; \Sigma F_x = 0,\ \Sigma F_y = 0`,
        ket: 'Benda diam (atau bergerak lurus beraturan): pusat massanya tidak dipercepat.',
      },
      {
        tex: r`\alpha = 0 \;\Rightarrow\; \Sigma\tau = I\cdot 0`,
        ket: 'Benda juga tidak mulai berputar: percepatan sudutnya nol.',
      },
      {
        tex: r`\Sigma\tau_B = \Sigma\tau_A - \vec r_{AB}\times\Sigma\vec F = \Sigma\tau_A`,
        ket: 'Mengapa poros boleh dipilih bebas: memindah poros dari A ke B hanya menambah suku yang memuat ΣF, dan ΣF = 0.',
      },
      { tex: r`\Sigma\tau = 0`, ket: 'Jadi torsi resultan nol terhadap poros mana pun.' },
    ],
    intuisi: r`Dua syarat: tidak bergeser <b>dan</b> tidak berputar. Karena poros bebas dipilih, pilih titik yang dilewati gaya yang tidak diketahui supaya gaya itu hilang dari persamaan torsi.`,
    cekDimensi: r`$\Sigma F$ dalam N, $\Sigma\tau$ dalam N m ✓`,
  },
  {
    id: 'kes-lami',
    sub: 'partikel',
    besaran: 'Aturan Lami',
    rumus: r`\dfrac{F_1}{\sin\alpha_1} = \dfrac{F_2}{\sin\alpha_2} = \dfrac{F_3}{\sin\alpha_3}`,
    judul: 'Aturan Lami dari segitiga gaya',
    prasyarat: [
      'Tiga gaya seimbang: jumlah vektornya nol',
      'Aturan sinus pada segitiga',
      r`$\sin(180^\circ - x) = \sin x$`,
    ],
    langkah: [
      { tex: r`\vec F_1 + \vec F_2 + \vec F_3 = \vec 0`, ket: 'Titik dalam keseimbangan.' },
      {
        tex: r`\text{ujung-pangkal } \vec F_1,\ \vec F_2,\ \vec F_3 \text{ membentuk segitiga tertutup}`,
        ket: 'Vektor yang jumlahnya nol, bila disambung ujung ke pangkal, kembali ke titik awal.',
      },
      {
        tex: r`\text{sudut dalam segitiga di hadapan } F_i = 180^\circ - \alpha_i`,
        ket: 'α_i adalah sudut antara dua gaya lain di titik tangkap; di segitiga, sudut itu menjadi pelurusnya.',
      },
      {
        tex: r`\frac{F_1}{\sin(180^\circ - \alpha_1)} = \frac{F_2}{\sin(180^\circ - \alpha_2)} = \frac{F_3}{\sin(180^\circ - \alpha_3)}`,
        ket: 'Aturan sinus: sisi dibagi sinus sudut di hadapannya sama untuk ketiga sisi.',
      },
      {
        tex: r`\dfrac{F_1}{\sin\alpha_1} = \dfrac{F_2}{\sin\alpha_2} = \dfrac{F_3}{\sin\alpha_3}`,
        ket: 'sin(180° − α) = sin α.',
      },
    ],
    intuisi: r`Gaya yang "berhadapan" dengan sudut besar (dua gaya lainnya hampir lurus berlawanan) harus kecil, dan sebaliknya.`,
    cekDimensi: r`Setiap ruas dalam N (sinus tak berdimensi) ✓`,
  },
  {
    id: 'kes-tangga-mu',
    sub: 'tangga',
    besaran: 'Tangga (dinding licin)',
    rumus: r`\mu_\text{min} = \dfrac{1}{2\tan\theta}`,
    judul: 'Koefisien gesek minimum tangga (dinding licin)',
    prasyarat: [
      r`$\Sigma F_x = 0$, $\Sigma F_y = 0$, $\Sigma\tau = 0$`,
      r`Gesek statis maksimum $f \le \mu N$`,
      'Tangga homogen: berat di tengah',
    ],
    langkah: [
      {
        tex: r`N_1 = w`,
        ket: 'ΣF_y = 0: normal lantai menahan seluruh berat (dinding licin tak memberi gaya vertikal).',
      },
      { tex: r`f = N_2`, ket: 'ΣF_x = 0: gesek lantai mengimbangi dorongan normal dinding.' },
      {
        tex: r`N_2 L\sin\theta - w\,\tfrac{L}{2}\cos\theta = 0`,
        ket: 'Στ terhadap kaki tangga (N₁ dan f lewat titik itu): lengan N₂ = L sin θ, lengan berat = (L/2) cos θ.',
      },
      { tex: r`N_2 = \frac{w}{2\tan\theta}`, ket: 'Selesaikan N₂.' },
      {
        tex: r`f \le \mu N_1 \;\Rightarrow\; \frac{w}{2\tan\theta} \le \mu\,w`,
        ket: 'Gesek yang dibutuhkan tidak boleh melebihi gesek maksimum.',
      },
      { tex: r`\mu_\text{min} = \dfrac{1}{2\tan\theta}`, ket: 'Batas tepat akan tergelincir.' },
    ],
    intuisi: r`Tangga yang makin landai (θ kecil terhadap lantai) makin mudah tergelincir, jadi butuh lantai yang lebih kasar.`,
    cekDimensi: r`Tak berdimensi; θ → 90° (tegak) memberi $\mu_\text{min} \to 0$ ✓`,
  },
  {
    id: 'kes-gelincir',
    sub: 'guling',
    besaran: 'Mulai tergelincir',
    rumus: r`\tan\theta = \mu_s`,
    judul: r`Sudut mulai tergelincir $\tan\theta = \mu_s$`,
    prasyarat: [r`Komponen berat di bidang miring: $mg\sin\theta$ dan $mg\cos\theta$`, r`$f_\text{maks} = \mu_s N$`],
    langkah: [
      { tex: r`N = mg\cos\theta`, ket: 'Tegak lurus bidang tidak ada percepatan.' },
      { tex: r`mg\sin\theta = f \le \mu_s N`, ket: 'Sejajar bidang: gesek statis menahan komponen berat.' },
      { tex: r`mg\sin\theta = \mu_s\,mg\cos\theta`, ket: 'Tepat akan tergelincir: gesek mencapai maksimum.' },
      { tex: r`\tan\theta = \mu_s`, ket: 'Bagi dengan mg cos θ.' },
    ],
    intuisi: r`Sudut kritis tidak bergantung massa: benda berat dan ringan dari bahan yang sama mulai meluncur di sudut yang sama.`,
    cekDimensi: r`Kedua ruas tak berdimensi ✓`,
  },
  {
    id: 'kes-guling',
    sub: 'guling',
    besaran: 'Mulai terguling (kotak homogen)',
    rumus: r`\tan\theta = \dfrac{b}{h}`,
    judul: 'Syarat terguling vs tergelincir',
    prasyarat: ['Benda terguling bila garis kerja berat jatuh di luar alas', 'Titik berat kotak homogen di tengahnya'],
    langkah: [
      {
        tex: r`\text{titik berat: } \tfrac{b}{2} \text{ dari sisi, } \tfrac{h}{2} \text{ dari alas}`,
        ket: 'Kotak homogen selebar b dan setinggi h.',
      },
      {
        tex: r`\tau_w = mg\left(\tfrac{b}{2}\cos\theta - \tfrac{h}{2}\sin\theta\right)`,
        ket: 'Torsi berat terhadap rusuk bawah (poros guling); positif = menahan kotak tetap berdiri.',
      },
      {
        tex: r`\tau_w = 0 \;\Rightarrow\; \tan\theta = \dfrac{b}{h}`,
        ket: 'Tepat akan terguling: garis kerja berat melewati rusuk bawah.',
      },
      {
        tex: r`\mu_s < \tfrac{b}{h} \Rightarrow \text{tergelincir dulu};\ \ \mu_s > \tfrac{b}{h} \Rightarrow \text{terguling dulu}`,
        ket: 'Bandingkan dengan sudut tergelincir tan θ = μ_s: yang lebih kecil terjadi lebih dulu.',
      },
    ],
    intuisi: r`Kotak pendek-lebar (b/h besar) sulit terguling; kotak tinggi-ramping mudah terguling sebelum sempat meluncur.`,
    cekDimensi: r`Perbandingan dua panjang, tak berdimensi ✓`,
  },
  {
    id: 'kes-segitiga',
    sub: 'titikberat',
    besaran: 'Bidang segitiga',
    rumus: r`y_0 = \tfrac13 h`,
    judul: r`Titik berat segitiga di $\tfrac13 h$`,
    prasyarat: ['Titik berat = perpotongan garis berat', 'Garis berat dipotong titik berat dengan perbandingan 2 : 1'],
    langkah: [
      {
        tex: r`\text{iris segitiga jadi pita sejajar alas}`,
        ket: 'Tiap pita setimbang di titik tengahnya, jadi titik berat ada di garis berat (dari puncak ke tengah alas).',
      },
      { tex: r`\text{tiga garis berat berpotongan di satu titik } Z`, ket: 'Berlaku untuk ketiga sisi sebagai alas.' },
      {
        tex: r`\overline{PZ} : \overline{ZM} = 2 : 1`,
        ket: 'Sifat garis berat: dari puncak P ke titik tengah alas M, titik Z membagi 2 : 1.',
      },
      { tex: r`y_0 = \tfrac13 h`, ket: 'Tinggi ikut terbagi 2 : 1, jadi Z berada sepertiga tinggi dari alas.' },
    ],
    intuisi: r`Bagian dekat alas lebih lebar (lebih banyak luas), jadi titik berat turun ke bawah tengah, tepatnya sepertiga tinggi.`,
    kalkulus: [
      {
        tex: r`\mathrm{d}A = b\left(1 - \frac{y}{h}\right)\mathrm{d}y`,
        ket: 'Lebar pita di ketinggian y menyusut linear dari b (alas) ke 0 (puncak).',
      },
      {
        tex: r`y_0 = \frac{\int_0^h y\,\mathrm{d}A}{\int_0^h \mathrm{d}A} = \frac{b\,h^2/6}{b\,h/2}`,
        ket: 'Rata-rata y berbobot luas.',
      },
      { tex: r`y_0 = \tfrac13 h`, ket: 'Sama dengan cara garis berat.' },
    ],
    cekDimensi: r`$[L]$ ✓`,
  },
  {
    id: 'kes-setengah-lingkaran',
    sub: 'titikberat',
    besaran: 'Bidang setengah lingkaran',
    rumus: r`y_0 = \dfrac{4R}{3\pi}`,
    judul: r`Titik berat bidang setengah lingkaran $\dfrac{4R}{3\pi}$`,
    prasyarat: [
      r`Titik berat segitiga $\tfrac23$ dari puncak`,
      r`Luas setengah lingkaran $\tfrac12\pi R^2$`,
      r`Titik berat busur $\dfrac{2r}{\pi}$`,
    ],
    langkah: [
      {
        tex: r`\text{bagi setengah lingkaran jadi banyak segitiga tipis berpuncak di pusat}`,
        ket: 'Setiap "juring" tipis hampir berupa segitiga setinggi R.',
      },
      {
        tex: r`\text{titik berat tiap segitiga berjarak } \tfrac23 R \text{ dari pusat}`,
        ket: 'Titik berat segitiga di 2/3 tinggi dari puncak.',
      },
      {
        tex: r`\text{titik-titik itu membentuk busur setengah lingkaran berjari-jari } r = \tfrac23 R`,
        ket: 'Luas juring sama, jadi bobotnya sama: titik beratnya sama dengan titik berat busur itu.',
      },
      { tex: r`y_0 = \frac{2r}{\pi} = \frac{2}{\pi}\cdot\frac{2R}{3}`, ket: 'Pakai titik berat busur 2r/π.' },
      { tex: r`y_0 = \dfrac{4R}{3\pi}`, ket: 'Hasil akhir (≈ 0,42R).' },
    ],
    intuisi: r`Lebih dekat ke diameter daripada busurnya ($\tfrac{2R}{\pi} \approx 0{,}64R$), karena luas bidang menumpuk di dekat diameter.`,
    kalkulus: [
      {
        tex: r`\mathrm{d}A = 2\sqrt{R^2 - y^2}\,\mathrm{d}y`,
        ket: 'Pita mendatar di ketinggian y, lebarnya 2√(R² − y²).',
      },
      { tex: r`\int_0^R y\cdot 2\sqrt{R^2 - y^2}\,\mathrm{d}y = \tfrac23 R^3`, ket: 'Substitusi u = R² − y².' },
      { tex: r`y_0 = \frac{\tfrac23 R^3}{\tfrac12\pi R^2} = \dfrac{4R}{3\pi}`, ket: 'Bagi dengan luas.' },
    ],
    cekDimensi: r`$[L]$; nilai $0{,}42R$ berada di antara $0$ dan $R$ ✓`,
  },
  {
    id: 'kes-busur',
    sub: 'titikberat',
    besaran: 'Busur setengah lingkaran',
    rumus: r`y_0 = \dfrac{2R}{\pi}`,
    judul: r`Titik berat busur setengah lingkaran $\dfrac{2R}{\pi}$`,
    prasyarat: [
      r`Titik berat garis: $y_0 = \dfrac{\sum \ell_i y_i}{\sum \ell_i}$`,
      'Panjang busur setengah lingkaran πR',
    ],
    langkah: [
      {
        tex: r`\ell_i\,y_i = (R\,\Delta\varphi)(R\sin\varphi_i)`,
        ket: 'Potongan busur kecil di sudut φ: panjang RΔφ, tinggi R sin φ.',
      },
      {
        tex: r`R\sin\varphi_i\,\Delta\varphi \approx \Delta x_i`,
        ket: 'Proyeksi potongan busur ke diameter: jumlah semua Δx = panjang diameter.',
      },
      { tex: r`\sum \ell_i y_i = R\sum \Delta x_i = R\cdot 2R`, ket: 'Seluruh proyeksi menutup diameter 2R.' },
      { tex: r`y_0 = \frac{2R^2}{\pi R}`, ket: 'Bagi dengan panjang busur πR.' },
      { tex: r`y_0 = \dfrac{2R}{\pi}`, ket: 'Hasil akhir (≈ 0,64R).' },
    ],
    intuisi: r`Kawat melengkung punya titik berat di <b>luar</b> kawatnya sendiri, di ruang kosong di bawah busur.`,
    kalkulus: [
      {
        tex: r`y_0 = \frac{\int_0^\pi R\sin\varphi\cdot R\,\mathrm{d}\varphi}{\pi R} = \frac{2R^2}{\pi R}`,
        ket: '∫₀^π sin φ dφ = 2.',
      },
    ],
    cekDimensi: r`$[L]$ ✓`,
  },
  {
    id: 'kes-lubang',
    sub: 'titikberat',
    besaran: 'Bidang berlubang (pengurangan)',
    rumus: r`x_0 = \dfrac{A_1 x_1 - A_2 x_2}{A_1 - A_2}`,
    judul: 'Bidang berlubang: metode pengurangan',
    prasyarat: [r`$x_0 = \dfrac{\sum A_i x_i}{\sum A_i}$`],
    langkah: [
      {
        tex: r`\text{bidang utuh} = \text{bidang berlubang} + \text{potongan lubang}`,
        ket: 'Bayangkan lubang ditambal kembali.',
      },
      { tex: r`A_1 x_1 = (A_1 - A_2)\,x_0 + A_2 x_2`, ket: 'Titik berat gabungan bidang utuh dari dua bagiannya.' },
      {
        tex: r`x_0 = \dfrac{A_1 x_1 - A_2 x_2}{A_1 - A_2}`,
        ket: 'Selesaikan x₀: lubang diperlakukan seperti luas negatif.',
      },
    ],
    intuisi: r`Melubangi bidang "mendorong" titik berat menjauhi lubang.`,
    cekDimensi: r`$\dfrac{\mathrm{m^2}\cdot\mathrm{m}}{\mathrm{m^2}} = \mathrm{m}$; tanpa lubang ($A_2 = 0$) memberi $x_1$ ✓`,
  },
];
