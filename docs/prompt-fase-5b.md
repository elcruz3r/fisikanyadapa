# PROMPT TAMBAHAN — Fase 5B: Pisah Materi/Latihan, Latihan Acak, Progres Lokal

> Baca juga `CLAUDE.md`, `docs/spesifikasi.md`, dan `CHANGELOG.md` sebelum mulai.

## 0. Kapan dikerjakan

1. **Selesaikan dulu unit kerja Fase 5 yang sedang berjalan**, lalu jalankan lint/test/build, commit, dan push seperti biasa.
2. Setelah Fase 5 selesai, kerjakan **Fase 5B** (dokumen ini) **sebelum Fase 6**. Alasannya, Fase 6 (beranda, kuis campuran, pencarian) akan memakai data progres dan struktur tab dari fase ini.
3. Tambahkan Fase 5B ke rencana di `docs/spesifikasi.md` dan ke `CHANGELOG.md`. Fase ini tidak punya ⏸: kerjakan per unit, commit, push, lalu lanjut ke Fase 6.

Fase ini **mengembangkan kode yang sudah ada**, bukan menulis ulang. Yang sudah ada:

- `src/store.ts`: `store`, `studied`, `bestScore` di localStorage dengan prefix `lf_`.
- `src/views/topic.ts`: satu halaman panjang berisi hero, peta, konsep, rumus, lab, bank soal, dan kuis.
- `src/views/quizrun.ts` + `src/quiz/generators/**`: ±150 generator parametrik dengan `explain` singkat.
- `src/views/bank.ts`: bank soal dengan "Coba dulu" dan penanda "dipelajari".

---

## 1. Halaman materi dipecah jadi 2 tab: **Materi** dan **Latihan**

### Struktur

| Tab                            | Isi              | Urutan bagian                                              |
| ------------------------------ | ---------------- | ---------------------------------------------------------- |
| **Materi** (ikon `menu_book`)  | Belajar konsep   | Peta subtopik → Konsep inti → Tabel rumus → Lab interaktif |
| **Latihan** (ikon `edit_note`) | Mengerjakan soal | Ringkasan progres → Bank soal → Latihan acak → Kuis        |

- Lab masuk tab **Materi**, karena lab dipakai untuk memahami konsep, bukan untuk dinilai.
- Hero tetap di atas kedua tab. Di tab Latihan, tampilkan versi ringkas (judul + statistik progres) supaya soal cepat terlihat.
- Pemilih tab memakai **M3 segmented button / primary tabs** yang sticky di bawah top bar. Jump bar lama tetap ada, tetapi isinya hanya bagian dari tab yang sedang aktif.
- ARIA: `role="tablist"`/`tab`/`tabpanel`, panah kiri/kanan untuk berpindah, fokus jelas. Animasi pergantian tab memakai spring, tanpa animasi bila `prefers-reduced-motion`.
- **Lazy render:** konten tab Latihan (bank soal ±100 kartu + kuis) baru dirender saat tab pertama kali dibuka. Lab tetap dimuat saat terlihat. Panel yang sudah dirender disimpan (tidak dirender ulang saat bolak-balik tab), dan state-nya (filter, soal yang terbuka, posisi gulir per tab) dipertahankan.

### URL (link lama WAJIB tetap jalan)

```
#/rotasi                    → tab terakhir yang dibuka untuk materi ini (default: Materi)
#/rotasi/materi             → tab Materi
#/rotasi/konsep | /rumus    → tab Materi, gulir ke bagiannya
#/rotasi/lab/<id>           → tab Materi, buka lab itu
#/rotasi/latihan            → tab Latihan
#/rotasi/soal               → tab Latihan, bank soal
#/rotasi/soal/<id>          → tab Latihan, buka soal itu
#/rotasi/acak               → tab Latihan, latihan acak
#/rotasi/acak/<genId>/<seed>→ tab Latihan, soal acak tertentu (bisa dibagikan)
#/rotasi/kuis               → tab Latihan, kuis
```

### Tautan silang antartab (supaya tidak terasa terputus)

- Chip subtopik di tab Materi punya dua aksi: "Baca konsep" dan **"Latihan subtopik ini"** (pindah ke tab Latihan dengan filter subtopik terpasang).
- Kartu konsep: tombol kecil "Latihan soal terkait →".
- Kartu soal / pembahasan: tombol "Baca konsepnya" (ke kartu konsep subtopik itu) dan, bila ada preset, **"Buka di lab"** (pindah ke tab Materi lalu buka lab dengan preset soal itu).
- Rekomendasi kuis ("pelajari lagi subtopik X") membuka tab Materi di konsep subtopik X.
- Di HP, tombol FAB kecil "Latihan" muncul di akhir tab Materi.

---

## 2. Latihan Acak (generator soal tanpa batas)

Kuis yang sekarang (sejumlah soal → skor) **tetap ada**. Tambahkan mode baru **Latihan Acak** di tab Latihan: berlatih tanpa batas, tanpa skor akhir, dengan pembahasan lengkap.

### UI

- Filter: subtopik (multi-pilih chip), level (Dasar · Menengah · Lanjut · HOTS), tipe jawaban (isian, PG, PG kompleks, B–S, urutan).
- Mode pemilihan soal:
  - **Acak**: merata dari generator yang lolos filter.
  - **Pintar**: lebih sering memilih subtopik/generator dengan akurasi rendah atau yang lama tidak dilatih (bobot dari data progres §3). Ini mode default bila sudah ada data.
- Satu soal per layar: jawab → **Periksa** → umpan balik → **Pembahasan lengkap** (bisa dibuka) → **Soal baru** (pintasan `N`). Ada juga tombol "Lewati" dan "Tandai untuk diulang".
- Hindari soal dari generator yang sama dua kali berturut-turut. Jangan mengulang seed yang sama dalam satu sesi.
- Tombol **Bagikan soal ini**: menyalin link `#/<topik>/acak/<genId>/<seed>` yang selalu menghasilkan soal yang sama (rng sudah berbenih).
- Penghitung sesi kecil: "12 dikerjakan · 9 benar · runtun 4".

### "Soal mirip" di bank soal

Setiap contoh soal di bank yang punya generator padanan mendapat tombol **"Coba soal mirip"**, yaitu soal dari generator yang sama dengan angka baru, ditampilkan langsung di bawah kartu. Pemetaan contoh → generator ditulis eksplisit (mis. field `gen?: string` di `Example`, atau `examples?: string[]` di `Generator`). Tambahkan test: setiap id yang dirujuk benar-benar ada.

### Perluasan skema generator

```ts
interface Generator {
  id: string; topic: TopicId; sub: string; name: string;
  lv: Level;                 // BARU: level 1–4, wajib
  make(r: Rng): GenItem;
}
// GenItem tetap punya `explain` (ringkas, dipakai kuis), plus BARU:
solution?: {
  known: [string, string][]; // Diketahui (dari params, sudah SI, sebut g)
  asked: string[];
  steps: string[];           // langkah dengan angka yang sudah disubstitusi
  answer: string;            // jawaban akhir + satuan
  quick?: string;            // cek cepat
  mistakes?: string;
  scene?: SceneSpec;         // diagram dengan angka soal ini, bila relevan
};
```

- Pembahasan Latihan Acak memakai format buku yang sama dengan bank soal (Diketahui → Ditanya → Gambar → Jawab → Jawaban akhir → Cek cepat → Kesalahan umum). Gunakan ulang komponen pembahasan dari `bank.ts`; jangan menduplikasi markup.
- Kerjakan `solution` **per materi, satu commit per subtopik**. Prioritas: generator isian numerik dulu, lalu PG berhitung. Generator konseptual (B–S, urutan) cukup `explain` yang diperkaya.
- **Test tambahan** (500 benih, seperti yang sudah ada):
  - setiap generator punya `lv`;
  - setiap generator numerik punya `solution` dengan `steps` tidak kosong;
  - angka jawaban akhir di `solution.answer` cocok dengan `value` (parse dari string atau simpan `answerValue` terpisah);
  - teks tidak mengandung `NaN`, `undefined`, `Infinity`, atau titik desimal gaya Inggris di dalam rumus;
  - semua TeX di `q`/`steps` lolos render KaTeX tanpa error.

---

## 3. Data pengguna tersimpan di perangkat masing-masing

Tidak ada server dan tidak ada login. Semua data disimpan di **localStorage browser pengguna**, jadi setiap perangkat/browser punya progres sendiri. Tulis ini dengan jelas di UI (lihat "Privasi" di bawah).

### Modul `src/progress/` (ganti `store.ts` secara bertahap, API lama tetap bisa dipakai)

- Satu skema bervesi: kunci `lf_progress` berisi `{ v: 1, ... }` plus fungsi **migrasi** dari kunci lama `lf_studied` dan `lf_best` (data siswa yang sudah ada tidak boleh hilang).
- Isi data:
  | Data          | Isi                                                                                      |
  | ------------- | ---------------------------------------------------------------------------------------- |
  | `studied`     | id soal bank yang ditandai sudah dipelajari (sudah ada)                                  |
  | `attempts`    | per id soal bank: jumlah coba, benar/salah terakhir, waktu terakhir (dari "Coba dulu")   |
  | `gen`         | per id generator: dikerjakan, benar, runtun, waktu terakhir (dari Latihan Acak dan kuis) |
  | `flags`       | soal yang ditandai "untuk diulang" (id bank atau `genId/seed`)                           |
  | `quizHistory` | 30 hasil kuis terakhir: tanggal, materi, skor, rincian per subtopik                      |
  | `best`        | skor kuis terbaik per materi (sudah ada)                                                 |
  | `ui`          | tab terakhir per materi, lab terakhir, filter terakhir bank soal & latihan acak          |
  | `days`        | tanggal (zona lokal) hari aktif, untuk runtun harian; maks. 400 entri                    |
- Batasi ukuran (riwayat dipotong, entri lama dibuang) supaya tetap jauh di bawah ±5 MB. Target < 200 KB.
- Semua akses dibungkus try/catch seperti sekarang. Bila storage mati (mode privat), aplikasi tetap jalan memakai memori, lalu tampilkan toast sekali: "Progres tidak bisa disimpan di browser ini."
- Tulis ke storage dengan debounce (±300 ms). Sinkronkan antartab lewat event `storage`.
- JSON rusak → jangan crash. Cadangkan isi lama ke `lf_progress_corrupt`, lalu mulai dari kosong.
- Sediakan event/subscriber kecil (`progress.on('change', …)`) supaya badge dan bar progres ikut terbarui tanpa reload.

### Fitur yang memakai data ini

- **Tab Latihan → Ringkasan progres:** per subtopik, bar "dipelajari x/y" + akurasi latihan + label status (Belum mulai · Perlu latihan · Cukup · Kuasai). Klik subtopik → filter bank soal.
- **Kartu soal bank:** badge status (✓ benar / ✗ salah terakhir / dipelajari / ditandai) dan filter "Belum dikerjakan", "Salah", "Ditandai".
- **Halaman `#/progres`** ("Progres saya", masuk ke nav `extra`): ringkasan ketiga materi, runtun harian, riwayat kuis (grafik garis skor memakai plot renderer sendiri), daftar soal ditandai, dan tombol "Lanjutkan" ke tempat terakhir.
- **Cadangan & pindah perangkat** (penting, karena data hanya ada di satu browser):
  - **Ekspor progres** → unduh file `lab-fisika-progres-YYYY-MM-DD.json`.
  - **Impor progres** → pilih file. Validasi skema dan versi, lalu tawarkan _Gabungkan_ (ambil nilai terbaik atau terbaru per entri) atau _Ganti_.
  - **Hapus semua progres** → dialog konfirmasi dengan mengetik "HAPUS".
- **Privasi:** di halaman Progres tulis jelas: "Progres hanya tersimpan di browser ini. Tidak dikirim ke server mana pun. Menghapus data browser akan menghapus progres; gunakan Ekspor untuk cadangan."
- Fase 6 nanti memakai data ini untuk beranda ("Lanjutkan belajar", rekomendasi subtopik lemah) dan kuis campuran mode pintar.

### Test (Vitest + jsdom)

Migrasi dari kunci lama, JSON rusak, storage tidak tersedia, batas ukuran/pemotongan riwayat, ekspor → impor menghasilkan data identik, gabung (merge) mengambil nilai yang benar, pemilihan mode Pintar condong ke subtopik berakurasi rendah (uji statistik dengan seed tetap).

---

## 4. Aturan baru → tambahkan ke `CLAUDE.md`

```markdown
## Progres & id

- Id soal bank dan id generator adalah kunci progres siswa: JANGAN diganti/dinomori ulang.
  Kalau terpaksa, tambahkan pemetaan id lama → baru di migrasi progres.
- Semua baca/tulis data siswa lewat src/progress/, jangan akses localStorage langsung.
- Perubahan bentuk data progres = naikkan versi skema + tulis migrasi + test.
- Generator baru wajib punya `lv`; generator numerik wajib punya `solution`.
- Halaman materi = 2 tab (Materi: peta, konsep, rumus, lab · Latihan: progres, bank, acak, kuis).
```

---

## 5. Urutan unit kerja (masing-masing: lint → test → build → commit → push)

1. `feat(progres)`: modul `src/progress/` + migrasi + test. `studied`/`bestScore` dialihkan ke modul baru.
2. `feat(ui)`: halaman materi 2 tab + routing baru + link lama tetap jalan + lazy render + tautan silang.
3. `feat(latihan)`: Latihan Acak (filter, mode Acak/Pintar, bagikan seed, tandai) + field `lv` di semua generator.
4. `feat(latihan)`: `solution` generator, satu commit per subtopik per materi, beserta test-nya.
5. `feat(bank)`: badge status, filter progres, "Coba soal mirip".
6. `feat(progres)`: halaman `#/progres`, ekspor/impor/hapus, teks privasi.
7. QA: cek 360 / 768 / 1280 px, mode gelap, keyboard-only, `prefers-reduced-motion`. Update `CHANGELOG.md`, `docs/spesifikasi.md`, `CLAUDE.md`, lalu **lanjut ke Fase 6**.

Laporan akhir fase: ringkas, sebutkan apa yang berubah untuk siswa dan cara mengeceknya (URL).
