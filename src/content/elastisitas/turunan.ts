/**
 * Penurunan rumus kunci Elastisitas (revisi #5 §B2). `rumus` = baris tabel rumus `besaran`
 * (dicek tests/turunan.test.ts), plus cek numerik independen.
 */
import type { Turunan } from '../types';

const r = String.raw;

export const TURUNAN: Turunan[] = [
  {
    id: 'ela-delta-l',
    sub: 'tegangan',
    besaran: 'Pertambahan panjang kawat',
    rumus: r`\Delta L = \dfrac{FL_0}{AE}`,
    judul: r`Pertambahan panjang kawat $\Delta L = \dfrac{FL_0}{AE}$`,
    prasyarat: [
      r`Tegangan $\sigma = \dfrac{F}{A}$`,
      r`Regangan $\varepsilon = \dfrac{\Delta L}{L_0}$`,
      r`Modulus Young $E = \dfrac{\sigma}{\varepsilon}$ (daerah elastis)`,
    ],
    langkah: [
      {
        tex: r`E = \frac{\sigma}{\varepsilon}`,
        ket: 'Di daerah elastis, tegangan sebanding dengan regangan; konstantanya E.',
      },
      { tex: r`E = \frac{F/A}{\Delta L/L_0}`, ket: 'Ganti σ dan ε dengan definisinya.' },
      { tex: r`E = \frac{F L_0}{A\,\Delta L}`, ket: 'Sederhanakan pecahan bertingkat.' },
      { tex: r`\Delta L = \dfrac{FL_0}{AE}`, ket: 'Tukar posisi E dan ΔL.' },
    ],
    intuisi: r`Kawat makin mudah memanjang bila ditarik lebih kuat ($F$), makin panjang ($L_0$), makin tipis ($A$), dan bahannya makin lentur ($E$ kecil).`,
    cekDimensi: r`$\dfrac{\mathrm{N}\cdot\mathrm{m}}{\mathrm{m^2}\cdot\mathrm{N/m^2}} = \mathrm{m}$ ✓`,
  },
  {
    id: 'ela-k-kawat',
    sub: 'hooke',
    besaran: 'Konstanta kawat',
    rumus: r`k = \dfrac{EA}{L_0}`,
    judul: r`Konstanta kawat $k = \dfrac{EA}{L_0}$`,
    prasyarat: [r`$\Delta L = \dfrac{FL_0}{AE}$`, r`Hukum Hooke $F = k\,\Delta x$`],
    langkah: [
      { tex: r`F = \frac{EA}{L_0}\,\Delta L`, ket: 'Susun ulang rumus pertambahan panjang supaya F di kiri.' },
      { tex: r`F = k\,\Delta x \quad (\Delta x = \Delta L)`, ket: 'Bentuknya sama dengan hukum Hooke untuk pegas.' },
      { tex: r`k = \dfrac{EA}{L_0}`, ket: 'Bandingkan koefisiennya.' },
    ],
    intuisi: r`Kawat berperilaku seperti pegas yang sangat kaku. Kawat yang lebih panjang justru lebih "lunak" (k kecil).`,
    cekDimensi: r`$\dfrac{\mathrm{N/m^2}\cdot\mathrm{m^2}}{\mathrm{m}} = \mathrm{N/m}$ ✓`,
  },
  {
    id: 'ela-seri',
    sub: 'susunan',
    besaran: 'Pegas seri',
    rumus: r`\dfrac{1}{k_s} = \sum \dfrac{1}{k_i}`,
    judul: 'Konstanta pegas seri',
    prasyarat: [r`$F = k\,\Delta x$`, 'Pegas ringan: gaya di sepanjang rangkaian seri sama'],
    langkah: [
      { tex: r`F_1 = F_2 = \dots = F`, ket: 'Pegas tak bermassa yang disambung berurutan meneruskan gaya yang sama.' },
      {
        tex: r`\Delta x = \Delta x_1 + \Delta x_2 + \dots`,
        ket: 'Pertambahan panjang total = jumlah pertambahan tiap pegas.',
      },
      { tex: r`\frac{F}{k_s} = \frac{F}{k_1} + \frac{F}{k_2} + \dots`, ket: 'Ganti tiap Δx dengan F/k.' },
      { tex: r`\dfrac{1}{k_s} = \sum \dfrac{1}{k_i}`, ket: 'Bagi dengan F.' },
    ],
    intuisi: r`Menyambung pegas memanjangkan "jalur" yang meregang, jadi susunan seri lebih lunak dari pegas paling lunak di dalamnya.`,
    cekDimensi: r`$\mathrm{m/N}$ di kedua ruas ✓`,
  },
  {
    id: 'ela-paralel',
    sub: 'susunan',
    besaran: 'Pegas paralel',
    rumus: r`k_p = \sum k_i`,
    judul: 'Konstanta pegas paralel',
    prasyarat: [r`$F = k\,\Delta x$`, 'Batang penghubung tetap mendatar: semua pegas meregang sama'],
    langkah: [
      { tex: r`\Delta x_1 = \Delta x_2 = \dots = \Delta x`, ket: 'Pegas berdampingan meregang sama panjang.' },
      { tex: r`F = F_1 + F_2 + \dots`, ket: 'Beban ditanggung bersama.' },
      { tex: r`k_p\,\Delta x = k_1\Delta x + k_2\Delta x + \dots`, ket: 'Ganti tiap gaya dengan kΔx.' },
      { tex: r`k_p = \sum k_i`, ket: 'Bagi dengan Δx.' },
    ],
    intuisi: r`Beban dibagi ke banyak pegas, jadi susunan paralel lebih kaku dari tiap pegasnya.`,
    cekDimensi: r`$\mathrm{N/m}$ ✓`,
  },
  {
    id: 'ela-potong',
    sub: 'susunan',
    besaran: 'Pegas dipotong n bagian',
    rumus: r`k' = nk`,
    judul: r`Pegas dipotong $n$ bagian sama: $k' = nk$`,
    prasyarat: ['Pegas seri', r`Pegas homogen: setiap potongan identik`],
    langkah: [
      {
        tex: r`\text{pegas utuh} = n \text{ potongan identik disusun seri}`,
        ket: 'Bayangkan pegas asli sebagai sambungan n potongannya.',
      },
      {
        tex: r`\frac{1}{k} = \underbrace{\frac{1}{k'} + \dots + \frac{1}{k'}}_{n} = \frac{n}{k'}`,
        ket: 'Rumus seri untuk n pegas sama.',
      },
      { tex: r`k' = nk`, ket: 'Selesaikan k′.' },
    ],
    intuisi: r`Pegas yang lebih pendek lebih kaku, sama seperti kawat ($k = EA/L_0$).`,
    cekDimensi: r`$n$ tak berdimensi; $\mathrm{N/m}$ ✓`,
  },
  {
    id: 'ela-ep',
    sub: 'energi',
    besaran: 'Energi potensial pegas',
    rumus: r`E_p = \tfrac12 kx^2`,
    judul: r`Energi potensial pegas $\tfrac12 kx^2$ dari luas grafik $F$–$x$`,
    prasyarat: [r`Usaha = luas di bawah grafik gaya–perpindahan`, r`$F = kx$`],
    langkah: [
      { tex: r`F = kx`, ket: 'Gaya untuk menahan pegas pada simpangan x naik linear dari 0.' },
      {
        tex: r`W = \text{luas segitiga} = \tfrac12 \cdot x \cdot F`,
        ket: 'Grafik F–x berupa garis lurus dari titik asal; luasnya segitiga.',
      },
      { tex: r`W = \tfrac12\,x\,(kx)`, ket: 'Tinggi segitiga = F = kx.' },
      { tex: r`E_p = \tfrac12 kx^2`, ket: 'Usaha untuk meregangkan tersimpan sebagai energi potensial.' },
    ],
    intuisi: r`Bukan $F\cdot x$ karena gayanya tidak tetap: mulai dari nol lalu naik. Rata-ratanya setengah gaya akhir.`,
    kalkulus: [
      { tex: r`E_p = \int_0^x k x'\,\mathrm{d}x' = \tfrac12 kx^2`, ket: 'Usaha = integral gaya terhadap perpindahan.' },
    ],
    cekDimensi: r`$\mathrm{N/m}\cdot\mathrm{m^2} = \mathrm{N\,m} = \mathrm{J}$ ✓`,
  },
  {
    id: 'ela-u',
    sub: 'energi',
    besaran: 'Energi per volume',
    rumus: r`u = \tfrac12\sigma\varepsilon`,
    judul: r`Energi per volume $u = \tfrac12\sigma\varepsilon$`,
    prasyarat: [
      r`$E_p = \tfrac12 F\,\Delta L$`,
      r`$\sigma = F/A$, $\varepsilon = \Delta L/L_0$`,
      r`Volume kawat $V = AL_0$`,
    ],
    langkah: [
      { tex: r`E_p = \tfrac12 F\,\Delta L`, ket: 'Luas segitiga grafik F–ΔL di daerah elastis.' },
      { tex: r`u = \frac{E_p}{V} = \frac{\tfrac12 F\,\Delta L}{A\,L_0}`, ket: 'Bagi dengan volume bahan.' },
      { tex: r`u = \tfrac12\cdot\frac{F}{A}\cdot\frac{\Delta L}{L_0}`, ket: 'Pisahkan jadi dua pecahan.' },
      { tex: r`u = \tfrac12\sigma\varepsilon`, ket: 'Kenali σ dan ε.' },
    ],
    intuisi: r`$u$ adalah luas di bawah grafik tegangan–regangan: berlaku untuk bahan apa pun, tidak bergantung ukuran kawat.`,
    cekDimensi: r`$\mathrm{Pa} = \mathrm{N/m^2} = \mathrm{J/m^3}$ ✓`,
  },
  {
    id: 'ela-periode',
    sub: 'getaran',
    besaran: 'Periode getaran pegas',
    rumus: r`T = 2\pi\sqrt{\dfrac{m}{k}}`,
    judul: r`Periode getaran pegas $T = 2\pi\sqrt{m/k}$`,
    prasyarat: [
      r`$F = -kx$ (gaya pemulih)`,
      r`Gerak melingkar beraturan: $a_s = \omega^2 R$`,
      r`$T = \dfrac{2\pi}{\omega}$`,
    ],
    langkah: [
      { tex: r`a = -\frac{k}{m}\,x`, ket: 'Hukum II Newton dengan gaya pemulih −kx.' },
      {
        tex: r`a_x = -\omega^2 x`,
        ket: 'Bayangan (proyeksi) benda yang bergerak melingkar beraturan ke satu sumbu punya percepatan persis seperti ini.',
      },
      {
        tex: r`\omega^2 = \frac{k}{m} \;\Rightarrow\; \omega = \sqrt{\frac{k}{m}}`,
        ket: 'Kedua gerak sama bila koefisiennya sama.',
      },
      { tex: r`T = \frac{2\pi}{\omega}`, ket: 'Satu getaran = satu putaran bayangan.' },
      { tex: r`T = 2\pi\sqrt{\dfrac{m}{k}}`, ket: 'Hasil akhir.' },
    ],
    intuisi: r`Beban berat lebih lambat bolak-balik, pegas kaku lebih cepat. Simpangan (amplitudo) tidak memengaruhi periode.`,
    kalkulus: [
      { tex: r`m\,\dv{^2x}{t^2} = -kx`, ket: 'Persamaan gerak.' },
      {
        tex: r`x = A\cos(\omega t + \varphi) \;\Rightarrow\; \dv{^2x}{t^2} = -\omega^2 x`,
        ket: 'Coba solusi kosinus.',
      },
      {
        tex: r`-m\omega^2 x = -kx \;\Rightarrow\; \omega = \sqrt{k/m},\ T = 2\pi\sqrt{m/k}`,
        ket: 'Cocok untuk semua t bila ω² = k/m.',
      },
    ],
    cekDimensi: r`$\sqrt{\mathrm{kg}/(\mathrm{N/m})} = \sqrt{\mathrm{kg}\cdot\mathrm{m}/(\mathrm{kg\,m/s^2})} = \mathrm{s}$ ✓`,
  },
];
