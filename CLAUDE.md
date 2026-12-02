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
- Jangan mengarang konstanta; pakai nilai buku SMA, beri label "pendekatan".
- Outline di docs/outline-bank-soal.md adalah sumber kebenaran cakupan soal. Centang yang selesai.

## Aturan desain

- Palet per materi via --c/--cc/--con; warna semantik gaya konsisten (lihat src/styles/tokens.css).
- Wajib: dark mode, responsif 360px+, keyboard accessible, prefers-reduced-motion.
- Jangan tambah framework UI atau library chart/physics tanpa persetujuan.

## Progres & id

- Id soal bank dan id generator adalah kunci progres siswa: JANGAN diganti/dinomori ulang.
  Kalau terpaksa, tambahkan pemetaan id lama → baru di migrasi progres.
- Semua baca/tulis data siswa lewat src/progress/, jangan akses localStorage langsung.
- Perubahan bentuk data progres = naikkan versi skema + tulis migrasi + test.
- Generator baru wajib punya `lv`; generator numerik wajib punya `solution`.
- Halaman materi = 2 tab (Materi: peta, konsep, rumus, lab · Latihan: progres, bank, acak, kuis).

## Alur kerja & git

- Setelah tiap unit kerja: `npm run lint && npm test && npm run build`.
- Lolos semua → commit (Conventional Commits, bahasa Indonesia) → push ke main.
- Gagal → perbaiki dulu, jangan push. Jangan commit .env/rahasia.
- Akhir fase: update CHANGELOG.md + outline, laporkan ringkas, lanjut fase berikutnya
  kecuali ada tanda ⏸ di rencana.

## Referensi

- Spesifikasi lengkap (stack, struktur folder, desain, macro, daftar subtopik, lab, rencana fase):
  docs/spesifikasi.md. Baca bagian yang relevan sebelum mengerjakan fase berikutnya.
