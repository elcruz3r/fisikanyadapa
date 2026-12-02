# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/).

## [Belum dirilis]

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
