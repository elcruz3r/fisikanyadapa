# CLAUDE.md — Lab Fisika (Dinamika Rotasi · Keseimbangan · Elastisitas)

## Proyek

Aplikasi web belajar fisika SMA (Kurikulum Merdeka, Fase F) berbahasa Indonesia.
Vite + TypeScript vanilla, KaTeX (bundle, macro di src/core/tex.ts), SVG renderer sendiri,
Vitest. Deploy otomatis: push ke main → Vercel.
Referensi gaya: reference/Lab_Transformasi_Geometri.html (M3 Expressive, Roboto Flex).

## Aturan konten

- Bahasa Indonesia baku tapi ramah siswa. Istilah asing ditulis miring + padanan.
- Rumus SELALU lewat tex(). Desimal koma `2{,}5`. Satuan tegak via macro \un{}. g = 10 m/s² default.
- Pembahasan: Diketahui → Ditanya → Gambar → Jawab → Jawaban akhir → Cek cepat → Kesalahan umum.
- Setiap soal numerik WAJIB punya `check` yang dihitung ulang di tests/answers.test.ts.
- Soal bank ditambah/diubah → `npm run search` (memperbarui src/search/soal.gen.ts; dicek test).
- Jangan mengarang konstanta; pakai nilai buku SMA, beri label "pendekatan".
- Outline di docs/outline-bank-soal.md adalah sumber kebenaran cakupan soal. Centang yang selesai.

## Aturan desain

- Palet per materi via --c/--cc/--con; warna semantik gaya konsisten (lihat src/styles/tokens.css).
- Wajib: dark mode, responsif 360px+, keyboard accessible, prefers-reduced-motion.
- Jangan tambah framework UI atau library chart/physics tanpa persetujuan.
- Ikon/bentuk M3 dirender lewat sprite `<use>` (src/core/sprite.ts): warnai dengan `fill` pada
  `svg`/`use`, bukan selektor `svg path`.
- Service worker: templat scripts/sw.js, daftar precache diisi plugin di vite.config.ts.

## Progres & id

- Id soal bank dan id generator adalah kunci progres siswa: JANGAN diganti/dinomori ulang.
  Kalau terpaksa, tambahkan pemetaan id lama → baru di migrasi progres.
- Semua baca/tulis data siswa lewat src/progress/, jangan akses localStorage langsung.
- Perubahan bentuk data progres = naikkan versi skema + tulis migrasi + test.
- Generator baru wajib punya `lv`; generator numerik wajib punya `solution`.
- Halaman materi = 2 tab (Materi: accordion subtopik, rumus, lab · Latihan: progres, bank, acak, kuis).

## Aturan UI (revisi #1)

- Navigasi materi (Materi | Latihan + lompat bagian) ada di top bar kaca mengambang (revisi #2),
  dengan fallback solid untuk backdrop-filter / prefers-reduced-transparency.
- Konsep ditampilkan per subtopik dalam accordion; jangan buat kartu bertombol ganda untuk navigasi.
- Filter daftar panjang memakai dropdown/menu (bottom sheet di HP), bukan deretan chip.
- Kartu soal: area jawaban langsung + "Lihat pembahasan" + kotak centang dipelajari. Aksi lain tidak
  ditaruh di baris aksi; masukkan ke dalam pembahasan bila perlu.
- Semua offset gulir memakai --appbar-h.

## Aturan UI (revisi #2)

- Liquid Glass (src/core/glass.ts + styles/glass.css) hanya untuk lapisan kontrol mengambang;
  konten tetap kartu M3. Interaksi: tekan = membesar + terang, lensa geser, menu morph dari tombol.
- Tidak boleh ada kotak sorotan saat disentuh: tap-highlight transparan, :focus-visible saja,
  :hover hanya di @media (hover:hover) and (pointer:fine).
- Semua kaca punya fallback reduced-transparency, reduced-motion, dan tanpa backdrop-filter.

## Aturan UI (revisi #3)

- Library animasi yang diizinkan: Motion (vanilla). GSAP hanya bila Motion tidak cukup, tidak keduanya.
  Lenis dilarang (bentrok dengan sticky/scroll-padding/lompat soal/aksesibilitas). Library lain tetap butuh persetujuan.
- Semua parameter spring di src/core/motion.ts.
- Lensa: posisi dari rect item relatif track, selalu di-clamp di dalam kapsul (rubber-band saat diseret).
- Navigasi utama (Materi | Latihan, lensa) dan link bagian (scroll-spy, tanpa lensa) adalah dua pulau kaca terpisah.
- Status ringkas top bar = fungsi posisi gulir tab aktif saja.
- Menu kaca tanpa scrollbar yang terlihat; tanpa latar abu-abu saat hover pada elemen kaca.

## Aturan UI (revisi #4) — top bar HP
- Grid tetap: padding 16 px, kontrol 44 px, jarak 8 px; tanpa posisi manual (margin/translate).
- Besar: 3 baris (judul · segmented lebar penuh · link bagian lebar penuh, ikon+teks).
- Ringkas: 2 baris; segmented ikon saja; link bagian ikon saja, yang aktif melebar jadi pil ikon+teks.
- Pada scrollY = 0 top bar tidak boleh menutupi konten.
- Pulau link bagian juga kaca + lensa (komponen lensa yang sama), digerakkan scroll-spy; beda dengan pulau utama hanya lewat ukuran & tint.
- Lensa bisa tekan-tahan lalu geser dengan jari (Pointer Events + capture, touch-action: pan-y, state machine di src/core/gesture.ts).
- Transisi top bar HP besar ↔ ringkas digerakkan progres gulir + snap spring; tidak boleh ganti instan.
- Bottom bar HP: diam = gepeng 48 px ikon saja; interaksi = 64 px ikon+label; lensa selalu di dalam kapsul.
- Lensa tidak pernah dipotong overflow leluhur; batas posisi lewat clamp geometri. Yang di-clip hanya isi di dalam lensa.

## Aturan (revisi #5)
- Lensa: satu modul src/core/lens.ts; item dicari berdasarkan id (data-lens-item), tidak pernah indeks;
  clamp pada kotak visual setelah scale; klon isi selebar track, dirender di frame yang sama; asli di-mask.
  Perubahan lensa wajib lolos tests/e2e/lens.e2e.mjs (`npm run test:e2e`, CDP) + dicek lewat screenshot.
- Setiap rumus/konsep punya `syms` (kamus src/content/simbol.ts, override per materi bila arti beda).
- Rumus kunci punya penurunan (src/content/<materi>/turunan.ts) dengan cek dimensi + cek numerik di test.

## Alur kerja & git

- Setelah tiap unit kerja: `npm run lint && npm test && npm run build`.
- Lolos semua → commit (Conventional Commits, bahasa Indonesia) → push ke main.
- Gagal → perbaiki dulu, jangan push. Jangan commit .env/rahasia.
- Akhir fase: update CHANGELOG.md + outline, laporkan ringkas, lanjut fase berikutnya
  kecuali ada tanda ⏸ di rencana.

## Referensi

- Spesifikasi lengkap (stack, struktur folder, desain, macro, daftar subtopik, lab, rencana fase):
  docs/spesifikasi.md. Baca bagian yang relevan sebelum mengerjakan fase berikutnya.
