# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/).

## [Belum dirilis]

### Revisi #5 — lensa benar 100 %, arti simbol, penurunan rumus

- **Lensa: akar masalah dihapus** (bukan ditambal).
  - Skala lensa dulu memakai properti CSS `scale` terpisah yang diterapkan di luar `transform`, sehingga offset translate ikut terskala x·(s − 1). Akibatnya lensa terangkat di item kanan meleset satu slot keluar kapsul (gambar 01/02). Sekarang memakai satu `transform: translate(x, y) scale(a, b)` dan clamp pada kotak visual setelah scale.
  - Item aktif dicari berdasarkan id (`data-lens-item`), tidak pernah indeks. Rute tanpa item di bar (Glosarium, Tabel, Progres di bottom bar HP) menyembunyikan lensa.
  - Isi dobel (gambar 03) punya empat sebab: salinan dibuat sekali padahal bar melebar 48 → 64 px, salinan ditebalkan sehingga teks lebih lebar, offset salinan diambil dari posisi lensa yang belum diperkuat, dan item asli di bawah lensa tidak disembunyikan. Sekarang salinan selebar track dihitung ulang tiap frame dengan `cloneTransform` dan gaya teksnya identik dengan asli. Item asli di bawah lensa dilubangi mask, dan dilubangi utuh bila tertutup ≥ 90 %, supaya ekor label yang meluber tidak tampak.
  - Seret bisa dimulai walau belum ada item aktif, misalnya pulau link bagian di puncak halaman.
- **E2E lensa** (`npm run test:e2e`, Chrome sungguhan lewat CDP; Playwright tidak dipasang).
  - Cakupan: 5 viewport × terang/gelap × 12 rute, ditambah seret sentuh pertama → terakhir → lewat ujung.
  - Hasil: 178 kasus lolos, mencakup inset ≥ 3 px, pusat lensa di item ber-id, karet ≤ 12 px, 0 setelah dilepas, salinan < 0,5 px, dan mask.
  - Screenshot di `docs/referensi/revisi-5/hasil/` (tidak di-commit).
- **Arti simbol.**
  - Kamus tunggal `src/content/simbol.ts` dengan override per materi: `k` dan `E` diartikan sesuai materinya.
  - `syms` eksplisit di setiap konsep dan baris tabel rumus.
  - Panel "Arti simbol" di bawah kotak rumus, tertutup secara bawaan; status bukanya diingat di progres (skema v3 + migrasi).
  - Tombol ⓘ per baris di Rumus terkait, tabel rumus lengkap, dan Ringkasan Rumus.
  - Legenda simbol di pembahasan bank soal.
- **Penurunan rumus.**
  - 32 penurunan: Rotasi 15, Keseimbangan 9, Elastisitas 8. Isinya: bekal → langkah bernomor → Intinya → cek dimensi, dengan "Pengayaan (pakai kalkulus)" untuk 8 rumus.
  - Di HP penurunan tampil satu langkah per ketukan, dengan tombol "Tampilkan semua". Tautan langsung: `#/<materi>/turunan/<id>`.
  - Tabel rumus mendapat 6 baris baru yang dirujuk penurunan.
  - Setiap penurunan dicek oleh test: rumus akhir = baris tabel, dan cek numerik independen (simulasi, RK4, integrasi/sampling) dengan galat < 1 %.

### Revisi UI #4 — top bar HP rapi, mode ringkas ikon/pil, gestur lensa

- **Lensa tidak terpotong.** Track tidak lagi memakai `overflow: clip`. Lensa diam = kotak item yang menyusut 3 px (bottom bar 4 px), selalu di dalam kapsul lewat clamp geometri (`lensRect(..., inset)`). Lensa terangkat naik di atas kapsul (`z-index`) dan boleh menonjol vertikal; yang di-clip hanya isi lensa. Lensa menu dropdown juga menyusut 3 px dan bayangannya tidak terpotong. Diuji dengan rect tiruan untuk item pertama dan terakhir.
- **Tekan-tahan-geser seperti iOS** (`src/core/gesture.ts`, state machine murni + test):
  - tekan di mana saja dalam kapsul;
  - tahan 180 ms atau geser horizontal → lensa terangkat, getar halus, meluncur ke bawah jari, lalu mengikuti 1:1;
  - pilihan baru terjadi saat jari diangkat; ketuk cepat tetap klik biasa;
  - geser vertikal sebelum aktif → halaman tergulir; di baris yang bisa digulir mendatar, geser cepat = gulir dan tahan dulu = seret lensa;
  - pointer capture saat aktif, `touchmove` dicegah setelah aktif, tanpa callout, seleksi teks, seret bawaan, atau menu konteks;
  - berlaku di segmented, pulau link bagian, bottom bar, dan menu.
- **Grid top bar HP.** Padding 16 px + safe area, kontrol 44 px, ikon 20 px, jarak 8 px, tanpa margin/translate manual.
  - Mode besar 3 baris: kembali · judul · cari · tema; segmented lebar penuh; link bagian lebar penuh, ikon + teks 13 px, digulir mendatar dengan tepi memudar bila tidak muat.
  - Pada scrollY = 0 hero berada di bawah bar.
  - Diperiksa di 360, 390, 412, 600, 768 px (`gridIssues` + test CSS).
- **Pulau link bagian = kaca + lensa** (komponen lensa yang sama). Lensa digerakkan scroll-spy, dan ketuk/seret melompat ke bagian. Scroll-spy ditahan selama lompatan gulir. Pembeda dari pulau utama hanya ukuran dan tint: desktop 40 px, teks 13 px, lensa aksen ±22 %. Titik penanda lama dihapus.
- **Mode ringkas HP + transisi digerakkan gulir** (`src/core/barlayout.ts`):
  - satu progres p mengikuti jari di rentang 40 → 140 px: teks memudar dulu, lalu lebar menyusut, lalu baris 3 naik ke baris 2;
  - snap pegas `SPRING.bar` saat gulir berhenti; di luar rentang berlaku histeresis `nextCompact()`; lompatan terprogram langsung dipegaskan ke keadaan akhir;
  - `--appbar-h` tetap selama gulir;
  - ringkas: segmented dua ikon 44 px (tekan lama → tooltip kaca); link bagian lingkaran ikon, dan yang aktif = lensa melebar jadi pil ikon + teks (`pillLayout`, teks ≤ 110 px, elipsis bila sempit);
  - reduced-motion: ganti keadaan + cross-fade 120 ms.
- **Bottom bar HP gepeng ↔ melebar** (`src/core/bottombar.ts`):
  - diam 48 px ikon saja; interaksi (ditekan, diseret, 1,2 s setelah dilepas, fokus keyboard) 64 px ikon + label;
  - kapsul melebar dulu dengan pegas, label menyusul (stagger 15 ms); saat kembali, label pudar dulu;
  - lensa 40/56 px selalu di dalam kapsul; menggulir tidak mengubah keadaan; padding konten mengikuti keadaan diam.
- **Kaca padat** (reduced-transparency / tanpa `backdrop-filter`): lensa yang diseret menjadi permukaan terang + rim + bayangan, bukan tetap pink (gambar 06).
- **QA.**
  - Tangkapan layar Chrome headless: besar/ringkas × Materi/Latihan × terang/gelap × 360/390/412, plus potongan 200 % tiap kapsul, di `docs/referensi/revisi-4/hasil/` (dengan `qa.json`). Di 24 kombinasi tidak ada kontrol yang keluar padding, hero tidak tertutup, gulir pelan berakhir di p = 1, dan `--appbar-h` tetap 156 px.
  - Gestur diuji dengan pointer event sintetis. Belum diuji langsung: HP fisik (dev server sekarang `--host`), Safari/iOS, Firefox.
  - Lighthouse (sekali per halaman, build lokal, HP): beranda 84, materi 74, Latihan 69. Accessibility, Best Practices, dan SEO 100. Target ≥ 90 belum tercapai; TBT sudah tinggi sejak sebelum revisi ini.

### Revisi UI #3 — lensa ala iOS, dua pulau, menu cair

- **Lensa tidak pernah keluar bar.** Posisi dihitung dari kotak item relatif terhadap track lalu dijepit di dalam padding kapsul (`src/core/lensmath.ts`); saat diseret melewati ujung ada resistansi karet (×0,25). Dihitung ulang saat track/item berubah ukuran, font selesai dimuat, bar berganti normal ↔ ringkas, dan jendela diubah ukurannya. Diuji dengan rect tiruan (item terakhir yang meluber tetap di dalam).
- **Hover tanpa latar abu-abu** pada elemen kaca: teks lebih terang dan ikon naik 1 px (dijaga test `css-interaksi`).
- **Status ringkas top bar konsisten.** Ringkas = fungsi posisi gulir tab aktif saja (masuk > 120 px saat turun, kembali besar < 60 px atau saat menggulir ke atas). Ganti tab memulihkan posisi gulir dulu, baru status ringkas dihitung ulang, jadi Materi → Latihan → Materi selalu kembali ke bentuk yang sama. Tab yang belum dikunjungi mendarat tepat di bawah hero.
- **Motion** (`motion`, vanilla `animate()`) sebagai satu-satunya library animasi, dimuat malas hanya saat interaksi yang butuh pegas berkecepatan (chunk 21 KB gzip, bundel awal tetap). Semua parameter pegas di `src/core/motion.ts`. GSAP hanya bila Motion tidak cukup; Lenis dilarang.
- **Lensa ala iOS** (segmented Materi | Latihan dan bottom bar HP):
  - ditekan → terangkat 15 % menjadi kaca bening di atas item (menonjol vertikal saja);
  - diseret 1:1 dan memanjang sesuai kecepatan, rim specular bergeser searah gerak;
  - dilepas → pegas yang membawa kecepatan jari, mendarat di item terdekat dari proyeksi lemparan, lalu bergoyang seperti jeli;
  - di dalam lensa ada salinan ikon yang diperbesar 1,15× dan diwarnai aksen; di Chromium latar di bawahnya dibiaskan;
  - hover mouse: lensa segmented condong 3 px ke item yang ditunjuk.
- **Top bar dua pulau kaca.** Pulau 1 `[judul][Materi | Latihan]` dengan lensa (52 px). Pulau 2 = link bagian di kapsul terpisah yang lebih kecil dan lebih tipis, tanpa lensa; scroll-spy (IntersectionObserver) ditandai teks aksen + titik yang meluncur. Di HP pulau 2 punya baris sendiri; saat ringkas kedua pulau berdampingan dan link tinggal ikon.
- **Ganti Materi ↔ Latihan**: lebar pulau 2 beranimasi mulus; link lama memudar + blur, link baru masuk dari arah tujuan satu per satu. Reduced-motion: cross-fade 120 ms.
- **Menu cair tanpa scrollbar.** Tombol terangkat lalu melebur menjadi panel (overshoot ±3 %, radius lingkaran → 28 px), item masuk satu per satu dari blur. Saat ditutup isi memburam dulu, panel menjadi gumpalan lonjong yang diserap tombol, lalu tombol memantul. Scrollbar tidak pernah terlihat (tepi memudar bila daftar perlu digulir). Sorotan item berupa lensa kecil yang mengikuti pointer; tekan-seret lalu lepas memilih item.
- **QA.**
  - Chromium (panel browser): 360/768/1280 px, terang dan gelap, keyboard (panah di segmented, Esc + fokus kembali di menu), kaca padat (reduced-transparency). Tangkapan layar di `docs/referensi/revisi-3/hasil/`.
  - Seret lensa diuji dengan pointer event sintetis (angkat, regang, lempar, mendarat di dalam kapsul).
  - Belum diuji langsung: Android/iOS fisik, Safari, Firefox. Di luar Chromium refraksi lensa mati; lensa terangkat tetap blur + tint + magnifikasi.
  - jsdom tidak dipasang; test DOM lensa memakai rect tiruan di Node.
  - Lighthouse: target ≥ 90 **belum terverifikasi**. Mesin uji sedang sangat bising (build revisi #2 sendiri berayun 70–93 di beranda). Diukur bergantian di kondisi yang sama (3 run, server statis lokal): beranda revisi #2 70–82 vs revisi #3 70–81, materi 67–75 vs 65–72. Produksi saat itu: beranda 68–71, materi 72–75, Latihan 58. Accessibility, Best Practices, dan SEO tetap 100. Bundel awal naik 1,5 KB gzip (46,5 → 48,0 KB); Motion di chunk malas terpisah.

### Revisi UI #2 — Liquid Glass, tanpa kotak sorotan

- **Tanpa kotak sorotan saat disentuh.** `-webkit-tap-highlight-color: transparent` di semua elemen, cincin fokus hanya `:focus-visible`, dan semua `:hover` dibungkus `@media (hover: hover) and (pointer: fine)` (dijaga test `css-interaksi`).
- **Material Liquid Glass** (`src/core/glass.ts`, `src/styles/glass.css`), hanya untuk lapisan kontrol mengambang; konten tetap kartu M3.
  - Lapisan: blur + saturate + brightness, refraksi tepi SVG `feDisplacementMap` (Chromium saja; mati di perangkat ≤ 4 inti atau saat FPS turun), tint `--surf` + sedikit warna materi, rim specular tak rata, bayangan lembut, kilap mengikuti pointer.
  - Tint pekat otomatis bila kontras teks di atas latar < 4,5 : 1 (latar diambil sampel di bawah kaca).
  - Helper `spring(stiffness, damping)` menghasilkan easing CSS `linear(...)`; semua animasi kaca memakai pegas yang sama.
  - Fallback: `prefers-reduced-transparency` dan tanpa `backdrop-filter` → padat `--s3`; `prefers-reduced-motion` → tanpa scale/stretch/morph, cukup fade; `prefers-contrast: more` → tint pekat dan rim tebal.
- **Top bar & bottom bar mengambang.** Desktop: satu kapsul kaca di tengah `[judul][Materi | Latihan][Subtopik · Rumus · Lab]` dengan lingkaran cari & tema terpisah. HP: tombol kembali, kapsul judul, lingkaran aksi, dan kapsul segmented + lompat bagian; bottom bar menjadi kapsul kaca mengambang (margin 12 px + safe area). Konten terlihat lewat kaca saat menggulir.
- **Menyusut saat menggulir (HP).** Menggulir ke bawah mengecilkan judul, menyatukan lompat bagian ke kapsul segmented, dan menyembunyikan label bottom bar; menggulir ke atas melebarkannya lagi.
- **Lensa geser** (`src/core/lens.ts`) pada segmented Materi | Latihan, bottom bar, nav rail, dan lompat bagian (ikut scroll-spy): meluncur dengan squash & stretch lalu mengendap dengan pantulan pegas. Bisa diseret dengan jari; panah keyboard memindah fokus dan lensa ikut.
- **Tekan = membesar + terang.** Tombol kaca membesar ±10 % dan menyala saat ditekan, lalu kembali dengan pegas; item di dalam kapsul mendapat sorotan kapsul, bukan kotak.
- **Menu morph** (`src/core/morph.ts`): dropdown filter, menu tema (Ikuti sistem / Terang / Gelap), dan menu ⋯ tumbuh dari tombolnya (FLIP + pegas, isi buram → tajam) dan menyusut kembali menjadi gumpalan yang masuk ke tombol. Bottom sheet < 600 px juga tumbuh dari tombol. ARIA listbox, Esc, dan fokus kembali ke tombol tetap.
- Toast dan kontrol play/pause lab menjadi kapsul kaca; kontrol lab menempel di bawah layar selama adegan terlihat.
- Kitchen-sink `#/dev/kitchen-sink` bagian **Liquid Glass**: panggung latar yang bisa digeser, tombol tekan, menu ⋯ morph, toolbar dengan lensa seret, dropdown morph, bottom sheet, simulasi transparansi/gerak, dan status refraksi.
- **Kinerja.** Peta refraksi dan tint adaptif dikerjakan saat browser senggang dan dipecah per elemen; posisi awal lensa dan ukuran top bar diambil dari ResizeObserver (tanpa layout paksa saat halaman dibangun).
- **QA.**
  - Chromium (panel browser): 360/768/1280 px, terang dan gelap, keyboard (Tab, panah memindah lensa, menu tema Enter/↓/Esc dengan fokus kembali ke tombol), gerak dikurangi (menu cukup fade), kaca padat. 12 rute tanpa gulir mendatar di 360 px.
  - Safari iOS dan Firefox belum diuji langsung. Di luar Chromium refraksi tepi mati (kaca tetap blur + tint + rim).
  - Lighthouse produksi (mobile, 2 run): materi 91–92, beranda 84–85 (lokal 92–94), tab Latihan 74–86. Accessibility, Best Practices, dan SEO 100. Build sebelum revisi ini, diukur di mesin yang sama: beranda 89–91, materi 84–87, Latihan 59–79. Tab Latihan sudah di bawah 90 sebelum revisi ini karena render bank soal (long task ±450 ms), bukan karena kaca.

### Fase 7 — Polish & QA

- **Lebih cepat dimuat.**
  - Font Roboto Flex memakai berkas sumbu `wght`+`wdth` saja: 326 KB → 60 KB.
  - Konten materi diunduh bersamaan dengan modul halaman (`loadTopic` disimpan).
  - Kuis campuran cukup memuat generator + subtopik (`loadQuiz`), tanpa ratusan soal bank.
  - Ikon dan bentuk M3 memakai sprite SVG `<use>`, sehingga HTML bank soal turun dari 758 KB ke 272 KB.
  - Kartu bank di luar layar dilewati saat tata letak (`content-visibility`).
- **Offline (PWA).**
  - Service worker tanpa pustaka tambahan (`scripts/sw.js`, diisi saat build). Setelah kunjungan pertama, semua halaman tetap jalan tanpa internet.
  - Halaman selalu diambil dari jaringan dulu, jadi deploy baru langsung terlihat.
  - Manifest + ikon 192/512/maskable sehingga aplikasi bisa dipasang di layar utama.
- **SEO & berbagi.**
  - Meta Open Graph/Twitter dengan gambar pratinjau 1200×630, canonical, `robots.txt`, dan `sitemap.xml`.
  - Aset ber-hash disajikan dengan cache `immutable` (`vercel.json`).
- **Perbaikan tampilan.**
  - Paragraf petunjuk (`.hint`) kini mengalir dan membungkus baris; sebelumnya rumus atau tautan di dalamnya bisa melebar keluar layar, misalnya di tabel titik berat pada 360 px.
  - Animasi pindah tab tidak lagi memunculkan gulir mendatar sesaat.
  - Ikon brand di rail kini terlihat.
  - Kontras angka pada chip filter cukup (≥ 4,5:1).
- **QA.**
  - 28 rute (termasuk 15 lab) tanpa gulir mendatar di 360/768/1280 px, terang dan gelap.
  - Semua elemen fokusabel punya nama.
  - Lighthouse produksi (mobile): Accessibility, Best Practices, dan SEO 100 di semua halaman yang diuji. Performance: beranda 97, materi 94, tab Latihan 90, kuis 98, tabel 92, pencarian `#/cari/katrol` 87 (memuat isi ketiga materi untuk indeks).
  - Audit istilah: tidak ada varian ganda (kesetimbangan/tetapan pegas/anguler).

### Fase 6 — Halaman global

- **Beranda** lengkap: pencarian, tombol Lanjutkan ke tempat terakhir dan runtun harian (bila sudah ada progres), kartu materi dengan jumlah soal/lab, progres dipelajari, dan skor kuis terbaik, serta pintasan ke alat belajar. Tidak memuat konten materi sehingga tetap ringan.
- **Kuis campuran** `#/kuis`: soal acak dari ketiga materi, pilih materi dan subtopik, rekomendasi "Pelajari lagi" membuka konsep subtopik.
- **Ringkasan rumus** `#/rumus`: semua rumus ketiga materi dengan simbol, satuan SI, dan dimensi; pencarian, filter materi, siap cetak (cetak selalu bertema terang).
- **Glosarium** `#/glosarium`: 123 istilah Indonesia–Inggris dengan definisi, simbol, satuan, rumus, tautan konsep, dan istilah terkait; pencarian tanpa peka aksen, indeks huruf, `#/glosarium/<id>` menyorot satu istilah.
- **Tabel nilai** `#/tabel`: momen inersia 11 benda standar, titik berat 13 bangun standar, sifat mekanik 9 bahan (nilai pendekatan); siap cetak. Koefisien diuji ulang dengan integrasi numerik.
- **Pencarian global** `#/cari/<kata>`: semua soal bank, konsep, rumus, istilah, dan lab; hasil per jenis, cuplikan dengan rumus utuh, kata kunci disorot. Tombol cari di top bar dan pintasan `/`.

### Revisi UI #1 — Top bar kaca, Materi ber-accordion, Bank soal ringkas

- **Top bar kaca** (`.glass`): nama materi, tab Materi | Latihan, dan lompat bagian menyatu dalam satu bar sticky. Di HP baris lompat bagian bersembunyi saat menggulir ke bawah. Variabel `--appbar-h` (diukur ResizeObserver) dipakai semua offset gulir. Fallback latar solid bila `backdrop-filter` tidak didukung atau `prefers-reduced-transparency`; test kontras memastikan teks di atas kaca ≥ 4,5 : 1 pada semua palet, terang dan gelap.
- **Tab Materi ber-accordion**: satu item per subtopik berisi kartu konsep, mini tabel rumus terkait, tautan lab, dan tombol "Latihan soal subtopik ini (N)". Tombol Buka semua / Tutup semua, item terbuka diingat per materi, `#/<materi>/konsep/<sub>` membuka item yang tepat. Tabel rumus lengkap menjadi item "Semua rumus (N)". Konten: `Konsep.sub` dan `RUMUS_SUB` per materi (diuji).
- **Filter bank soal memakai dropdown custom** (Subtopik dengan progres k/N, Level, Format, Status dengan angka faset): menu M3 berlatar kaca, ARIA listbox lengkap (panah, Home/End, Enter, Esc, ketik huruf), bottom sheet di layar < 600 px. Ringkasan satu baris "Menampilkan n dari N soal · k dipelajari", bar progres tipis, tautan Hapus filter. Status baru "Sudah dipelajari".
- **Kartu soal bisa langsung dijawab** sesuai format (PG klik langsung dinilai; PG kompleks, Benar–Salah, isian angka + satuan, mengurutkan, menjodohkan dengan tombol Periksa). Komponen jawaban dipakai bersama kuis (`src/views/answer.ts`), tanda ✓/✗ tidak hanya warna, "Coba lagi" bila salah, hasil masuk progres. Baris aksi tinggal "Lihat pembahasan" + kotak centang "sudah dipelajari" yang sesaat memanjang jadi pil hijau (Urungkan lewat toast). Baca konsep, buka lab, soal mirip, tandai, dan salin tautan pindah ke akhir pembahasan.
- Progres: skema versi 2 (`ui.open` untuk accordion) dengan migrasi otomatis dari versi 1.
- Perbaikan: wadah halaman `#view` kini dibuat baru setiap pindah halaman, sehingga handler klik halaman materi sebelumnya tidak menumpuk (sebelumnya membuka subtopik di materi kedua bisa memakai data materi pertama).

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
