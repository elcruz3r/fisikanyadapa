# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/).

## [Belum dirilis]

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
