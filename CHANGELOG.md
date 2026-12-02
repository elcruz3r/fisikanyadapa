# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/).

## [Belum dirilis]

### Fase 5B — Latihan & progres

- Halaman materi kini 2 tab: **Materi** (peta subtopik, konsep, rumus, lab) dan **Latihan** (progres, bank soal, latihan acak, kuis). Bilah tab menempel, bisa dipakai dengan panah kiri/kanan, animasi pegas (mati bila gerak dikurangi), tab Latihan dirender saat pertama dibuka, posisi scroll per tab diingat. URL baru `#/<topik>/materi` dan `#/<topik>/latihan`; semua tautan lama (`/konsep`, `/rumus`, `/lab/<id>`, `/soal/<id>`, `/kuis`) tetap membuka tab dan bagian yang benar.
- Tautan silang: kartu subtopik (Baca konsep / Latihan subtopik ini), kartu konsep (Latihan soal terkait), kartu soal (Baca konsepnya / Buka di lab / Coba soal mirip), rekomendasi kuis membuka konsep, tombol mengambang "Latihan" di HP.
- **Latihan Acak** `#/<topik>/acak`: satu soal per layar tanpa batas, filter subtopik/level/jenis jawaban, mode Acak dan Pintar (condong ke soal yang akurasinya rendah atau lama tidak dilatih), Lewati, Tandai untuk diulang, pintasan N, penghitung sesi, tautan berbagi `#/<topik>/acak/<genId>/<seed>` yang selalu membuka soal yang sama. Semua 156 generator diberi level (Dasar–HOTS).
- Pembahasan lengkap (Diketahui → Ditanya → Jawab → Jawaban akhir → Cek cepat → Kesalahan umum) untuk semua soal generator berhitung; soal konseptual mendapat penjelasan per pernyataan. Komponen pembahasan dipakai bersama bank soal.
- **Progres lokal** (`src/progress/`, kunci `lf_progress` versi 1): migrasi otomatis dari penanda lama, JSON rusak dicadangkan, tetap jalan bila penyimpanan diblokir, sinkron antartab, batas ukuran. Ringkasan per subtopik di tab Latihan; lencana Benar/Salah/Ditandai dan filter status di bank soal.
- Halaman **`#/progres`**: ringkasan per materi, runtun harian, grafik riwayat kuis, soal yang ditandai, tombol Lanjutkan, ekspor/impor (Gabungkan/Ganti) dan hapus semua dengan konfirmasi.
- Test: setiap generator berhitung wajib punya pembahasan yang jawaban akhirnya cocok dengan kunci (termasuk angka notasi ilmiah).
- Perbaikan: tombol "Baca konsep …" berlabel panjang di Latihan Acak membuat halaman melebar di layar 360 px; kini labelnya membungkus. Pernyataan "mulai terguling saat tan θ = …" di soal tergelincir vs terguling diperjelas.

### Fase 5 — Elastisitas

- Halaman materi `#/elastisitas`: pengantar, 9 subtopik, 10 kartu konsep (termasuk tabel sifat bahan), 18 rumus.
- Tabel bahan bersama `src/content/elastisitas/bahan.ts` (E, tegangan patah, luluh, G, B, α, ρ; nilai pendekatan) dipakai konsep, soal, generator, dan lab.
- Bank soal 91 contoh (tegangan 15, kurva 7, hooke 10, susunan 15, khusus 7, energi 14, getaran 9, pengayaan 6, konteks 8). Seluruh 306 bentuk soal di outline kini tersedia.
- 5 lab: uji tarik virtual (kurva σ–ε langsung, daerah plastis, putus), percobaan hukum Hooke (galat ukur, regresi, ekspor CSV), susunan pegas (13 rangkaian), pelontar pegas (licin/kasar/bidang miring, bar energi, simulasi < 0,01% dari teori), osilasi pegas (grafik x–t, ukur periode). Semua preset mereproduksi angka contoh soal.
- 55 generator kuis (≥ 4 per subtopik) dengan cek independen 500 benih.
- Perbaikan: garis putus-putus di grafik kini benar-benar putus-putus; tombol petir/lup tidak lagi menutupi pojok gambar; simbol KaTeX di judul tabel tidak ikut huruf kapital; nomor ganda di soal menjodohkan.

### Fase 4 — Keseimbangan Benda Tegar

- Halaman materi `#/keseimbangan`: pengantar, 9 subtopik, 10 kartu konsep (termasuk strategi memilih poros), 19 rumus.
- Bank soal 98 contoh (syarat 6, partikel 9, batang 12, engsel 12, tangga 9, guling 7, tuas 9, titik berat 24, jenis 10) dengan pembahasan, gambar, dan grafik.
- 5 lab: jungkat-jungkit & batang (bar Στ, batang berotasi bila tak seimbang), batang berengsel + tali (H, V, R, tali putus), tangga (dinding licin/kasar, aman vs tergelincir), pencari titik berat (susun bentuk, lubang, mode gantung dengan benang bandul), tergelincir vs terguling (bidang miring dan dorong mendatar). Semua preset mereproduksi angka contoh soal.
- 50 generator kuis (≥ 4 per subtopik) dengan cek independen 500 benih.
- Perbaikan: tiap lab dipasang di elemen baru sehingga listener lab lama tidak ikut berjalan saat berganti lab; rumus panjang di kartu konsep dipecah agar tidak menggulir ke samping; catatan berisi rumus inline tidak lagi terpecah jadi kolom; label preset panjang membungkus di layar 360 px.

### Fase 3 — Dinamika Rotasi

- Halaman materi `#/rotasi`: pengantar, peta subtopik, 8 kartu konsep, 21 rumus, lab, bank soal, dan kuis.
- Bank soal 117 contoh (torsi 17, inersia 18, kinematika 13, newton 16, gelinding 14, energi 15, momentum 13, grafik 11) dengan pembahasan lengkap, mode "Coba dulu", filter, tautan langsung `#/rotasi/soal/<id>`, dan penanda dipelajari.
- 5 lab: kunci pas (torsi), batang berbeban (momen inersia), katrol bermassa (Atwood/meja), balapan menggelinding (dengan slip dan bar energi), kursi putar (kekekalan momentum sudut). Preset lab tertaut ke soal.
- Mesin kuis dengan rng berbenih, 51 generator (≥ 4 per subtopik): isian, PG dengan pengecoh dari kesalahan umum, PG kompleks, benar–salah, urutan.
- Test: tiap `check` soal dihitung ulang; generator diuji 500 benih terhadap rumus independen di `tests/indep/`.
- Perbaikan: `parseNum("100")` kini bernilai 100 (notasi ilmiah wajib `^`), kontras `--ok` terang, overflow 360 px.

### Fase 2 — Design system & mesin inti

- Token warna M3 per materi (terang/gelap), warna semantik gaya (F, w, N, f, T, lengan momen, v, a), komponen (tombol, chip, kartu, hero, jump bar, lab, slider, seg, switch, kartu contoh soal, kuis, tabel, toast), shell dengan navigation rail ↔ bottom bar.
- `tex()` dengan macro (`\un`, `\Nm`, `\Nm2`, `\kgm2`, `\vb`, `\dv`, …) dan cache; `fmt`/`fmtTex`/`parseNum`/`isClose`/`countSig` bergaya Indonesia (koma desimal, titik ribuan).
- Renderer diagram SVG (batang, engsel, katrol, balok, bidang miring, pegas, gaya, lengan momen, busur torsi, sudut, dimensi, titik berat, bentuk berlubang) dengan label KaTeX, toggle diagram gaya bebas, zoom/pan/pinch, titik seret yang bisa dioperasikan keyboard.
- Renderer grafik (garis, area, data, regresi, region, anotasi, animasi gambar, tooltip) dan statistik (regresi, trapesium, tick bulat).
- Loop simulasi langkah tetap 1/240 s (RK4, Euler semi-implisit), kontrol jalankan/jeda/langkah/gerak lambat.
- Router hash dengan code splitting per halaman; halaman `#/dev/kitchen-sink`.
- Test: format angka, macro TeX, kontras WCAG kedua tema, integrator vs analitik (< 1%), renderer bebas NaN, geometri.

### Fase 1 — Outline bank soal

- `docs/outline-bank-soal.md`: 306 bentuk soal (Dinamika Rotasi 117, Keseimbangan 98, Elastisitas 91) di 26 subtopik, masing-masing dengan id, level, format, visual, dan gaya sumber (Buku/SNBT/OSN-K/AKM).
- Daftar generator kuis (≥ 4 per subtopik) dan pemetaan lab ↔ preset soal.
- Matriks cakupan level × format dihitung otomatis.

### Fase 0 — Fondasi

- Scaffold Vite 8 + TypeScript 6 (vanilla), KaTeX 0.19 (di-bundle), Roboto Flex & Roboto Mono (self-hosted), Material Symbols SVG.
- ESLint + Prettier, Vitest (uji asap KaTeX dan desimal koma).
- CI GitHub Actions: install → lint → test → build.
- `CLAUDE.md` (aturan permanen), `.claude/settings.json`, `docs/spesifikasi.md` (spesifikasi lengkap).
- File referensi gaya di `reference/Lab_Transformasi_Geometri.html`.
