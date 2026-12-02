# PROMPT UNTUK CLAUDE CODE — Lab Fisika: Dinamika Rotasi, Keseimbangan Benda Tegar, Elastisitas

> **Cara pakai:**
> 1. Buat folder kosong untuk proyek, lalu taruh file HTML lama kamu di `reference/Lab_Transformasi_Geometri.html`.
> 2. Buka Claude Code di folder itu, lalu tempel **seluruh isi file ini** sebagai pesan pertama.
> 3. Claude Code akan menyimpan bagian "ATURAN PERMANEN" sebagai `CLAUDE.md`, jadi di sesi berikutnya cukup bilang "lanjutkan fase berikutnya".

---

## 0. PERAN & TUJUAN

Kamu adalah senior frontend engineer + desainer UI Material 3 Expressive + guru fisika SMA berpengalaman (Kurikulum Merdeka, Fase F / kelas XI). Bangun **aplikasi web pembelajaran fisika interaktif** berbahasa Indonesia untuk tiga materi:

1. **Dinamika Rotasi**
2. **Keseimbangan Benda Tegar** (termasuk titik berat)
3. **Elastisitas** (termasuk hukum Hooke dan susunan pegas)

Aplikasi ini adalah "kakak" dari `reference/Lab_Transformasi_Geometri.html`. **Baca file referensi itu sampai habis sebelum mulai.** Tiru dan tingkatkan:
- Shell: navigation rail di desktop dan bottom bar di HP, top bar dengan blur, tombol tema terang/gelap.
- Palet warna tonal berbeda untuk setiap materi (`--c`, `--cc`, `--con`), mode gelap lengkap.
- Font Roboto Flex (variable: `wdth`, `opsz`, `wght`), judul besar dengan `font-stretch` lebar.
- Bentuk ekspresif M3 (cookie, clover, flower, sunny, burst) dari polar path, animasi spring (`cubic-bezier(.34,1.56,.64,1)`).
- Hero per materi dengan ilustrasi animasi, jump bar sticky (Konsep · Rumus · Lab · Bank soal · Kuis).
- Kartu contoh soal yang bisa dibuka-tutup, filter level, pencarian, "Buka semua".
- Lab interaktif dengan slider, titik yang bisa diseret, tombol **Animasikan**, dan readout angka langsung.
- Kuis acak dengan soal parametrik, penilaian langsung, pembahasan + visual, skor terbaik di localStorage.

Hasil akhirnya harus **lebih kaya** dari referensi: ada simulasi fisika waktu nyata, diagram gaya, grafik, dan typesetting rumus yang rapi.

---

## 1. TECH STACK (sudah diputuskan, jangan diganti tanpa alasan kuat)

| Kebutuhan | Pilihan | Alasan |
|---|---|---|
| Build tool | **Vite + TypeScript** (vanilla, tanpa React/Vue) | Ringan, cepat, didukung Vercel tanpa konfigurasi tambahan. Kontennya banyak, jadi perlu modul terpisah, bukan satu file HTML raksasa. |
| Rumus | **KaTeX** (npm `katex`, di-bundle, bukan dari CDN) | Jauh lebih cepat dari MathJax dan sinkron (tidak ada rumus yang "berkedip"). Render lewat helper `tex()` memakai `katex.renderToString`, bukan auto-render yang memindai DOM. |
| Notasi fisika | **Macro KaTeX buatan sendiri** (lihat §4) | KaTeX tidak punya paket `physics`/`siunitx` seperti MathJax. Macro kecil sudah cukup dan tetap cepat. |
| Font | `@fontsource-variable/roboto-flex` + `@fontsource/roboto-mono` | Di-host sendiri, tidak bergantung pada Google Fonts, cepat di Vercel. |
| Ikon | `@material-symbols/svg-400` (gaya **rounded**), diimpor per ikon dengan `?raw` | Hanya ikon yang dipakai yang ikut ter-bundle; sediakan versi outline + filled seperti referensi. |
| Diagram & grafik | **SVG renderer buatan sendiri** (lihat §5) | Kontrol penuh atas gaya M3, tema gelap, dan label rumus. Jangan pakai Chart.js/D3. |
| Simulasi | **Integrator buatan sendiri** (semi-implicit Euler atau RK4) + `requestAnimationFrame` | Hasil harus cocok dengan rumus buku. Jangan pakai Matter.js/engine game. |
| Animasi pegas | **Motion** (npm `motion`, vanilla `animate()`), dimuat malas lewat `loadMotion()` di `src/core/motion.ts` (revisi UI #3) | Pegas yang membawa kecepatan jari (lensa dilepas/dilempar, menu cair). Chunk terpisah ±23 KB gzip, tidak masuk bundel awal. Hanya satu library animasi: GSAP hanya bila Motion tidak cukup (tidak keduanya). **Lenis dilarang** (bentrok dengan sticky, scroll-padding, lompat soal, aksesibilitas). Semua parameter pegas di `src/core/motion.ts`; CSS/WAAPI memakai pegas yang sama lewat `spring()` di glass.ts. |
| Test | **Vitest** | Memeriksa ulang setiap jawaban numerik (lihat §8). |
| Lint/format | ESLint + Prettier | |
| Hosting | **GitHub → Vercel** (auto-deploy setiap push ke `main`) | |

Routing: hash router sederhana (`#/rotasi`, `#/rotasi/soal/torsi-03`), supaya setiap soal punya link sendiri dan bisa dibagikan.

---

## 2. STRUKTUR FOLDER

```
/
├─ CLAUDE.md                      ← aturan permanen (bagian §11, disalin persis)
├─ reference/Lab_Transformasi_Geometri.html
├─ docs/outline-bank-soal.md      ← daftar SEMUA bentuk soal, dibuat di Fase 1, dicentang saat selesai
├─ index.html
├─ public/ (favicon, og-image, manifest)
├─ src/
│  ├─ main.ts, router.ts, store.ts
│  ├─ styles/ tokens.css, base.css, components.css, math.css
│  ├─ core/
│  │  ├─ tex.ts          ← tex(), texBlock(), macros, format angka Indonesia
│  │  ├─ units.ts        ← format satuan, notasi ilmiah, angka penting
│  │  ├─ icons.ts, shapes.ts
│  │  ├─ scene/          ← renderer diagram fisika (batang, katrol, pegas, vektor gaya, …)
│  │  ├─ plot/           ← renderer grafik (garis, area, titik data, regresi)
│  │  └─ sim/            ← integrator, loop animasi, kontrol play/pause/reset/slow-mo
│  ├─ content/
│  │  ├─ types.ts        ← skema Topic, Konsep, Rumus, Example
│  │  ├─ rotasi/         ← konsep.ts, rumus.ts, soal/<subtopik>.ts
│  │  ├─ keseimbangan/
│  │  └─ elastisitas/
│  ├─ labs/<topik>/<nama-lab>.ts
│  ├─ quiz/generators/<topik>.ts, quiz/checker.ts
│  └─ views/ home.ts, topic.ts, quiz.ts, rumus.ts, glosarium.ts
├─ tests/ (answers.test.ts, generators.test.ts, format.test.ts)
├─ .github/workflows/ci.yml
└─ .claude/settings.json
```

---

## 3. DESAIN — M3 EXPRESSIVE, FULL COLOR

- **Palet per materi** (masing-masing punya versi terang dan gelap, cek kontras WCAG AA):
  - Dinamika Rotasi → oranye/merah bata (energi, putaran)
  - Keseimbangan Benda Tegar → teal/hijau laut (stabil, seimbang)
  - Elastisitas → magenta/pink (lentur)
  - Kuis → kuning zaitun; Ringkasan Rumus → ungu anggur; Beranda → indigo
- **Warna semantik diagram** (konsisten di semua materi, juga di legenda):
  gaya = merah, gaya berat = cokelat, gaya normal = biru, gesekan = oranye, tegangan tali = ungu, lengan momen = putus-putus abu, kecepatan = hijau, percepatan = kuning tua, torsi/arah putar = busur panah warna materi.
- **Tipografi:** Roboto Flex untuk teks, KaTeX untuk rumus. Ukuran rumus disesuaikan dengan teks di sekitarnya; rumus kunci di kartu `formula` berukuran besar.
- **Bentuk:** badge nomor soal dengan bentuk M3 yang berputar saat hover, hero art beranimasi per materi (misal roda menggelinding, jungkat-jungkit yang menemukan seimbang, pegas yang memanjang-memendek).
- **Gerak:** spring untuk tombol/chip/kartu, `prefers-reduced-motion` dihormati (simulasi tetap jalan tapi tanpa transisi dekoratif).
- **Responsif:** 360 px (HP) sampai 1440 px. Di HP, panel kontrol lab pindah ke bawah kanvas; semua slider bisa disentuh (target ≥ 44 px); diagram bisa di-zoom/pan.
- **Aksesibilitas:** semua kontrol bisa dipakai dengan keyboard, `aria-label` berbahasa Indonesia, focus ring jelas, SVG punya `role="img"` + deskripsi, warna tidak menjadi satu-satunya pembeda (pakai label juga).

---

## 4. RUMUS, SATUAN & FORMAT ANGKA (WAJIB DIIKUTI)

**Helper:** `tex(src, {display?})` → HTML string. Cache hasil render. Error KaTeX harus ditampilkan sebagai teks merah, bukan membuat halaman crash.

**Macro KaTeX global** (tambahkan sesuai kebutuhan, dokumentasikan di `tex.ts`):
```
\vb{#1}      → \boldsymbol{#1}             (vektor tebal)
\va{#1}      → \vec{#1}                    (vektor panah)
\abs{#1}     → \left|#1\right|
\dv{#1}{#2}  → \frac{\mathrm{d}#1}{\mathrm{d}#2}
\un{#1}      → \,\mathrm{#1}               (satuan tegak, dengan spasi tipis)
\Nm          → \,\mathrm{N\,m}
\kgm2        → \,\mathrm{kg\,m^2}
\rads        → \,\mathrm{rad/s}
\radss       → \,\mathrm{rad/s^2}
\ms, \mss, \Nm2, \Pa, \GPa, \J, \W
\dec{a}{b}   → a{,}b                       (desimal koma Indonesia TANPA spasi)
\sci{a}{n}   → a\times10^{n}
```

**Aturan format:**
- Desimal pakai **koma** (Indonesia). Di LaTeX tulis `2{,}5` (pakai kurung kurawal), karena `2,5` biasa akan diberi spasi oleh KaTeX.
- Ribuan pakai titik atau spasi tipis: `250.000` atau `250\,000`, pilih satu dan konsisten.
- Minus pakai tanda minus asli (−), bukan tanda hubung.
- Satuan selalu tegak (bukan miring), variabel selalu miring. Vektor ditulis tebal atau dengan panah, konsisten dalam satu materi.
- Notasi ilmiah: `2{,}0\times10^{11}\Pa`.
- **g = 10 m/s²** kecuali soal menyebut 9,8 m/s². Sebutkan nilai g di bagian "Diketahui".
- Fungsi `fmt(n, {sig?, dec?})` untuk angka dinamis di lab dan kuis: pembulatan, koma desimal, notasi ilmiah otomatis untuk |n| ≥ 10⁵ atau < 10⁻³.

---

## 5. MESIN VISUAL

### 5a. Scene renderer (diagram fisika SVG)
Buat DSL deklaratif seperti `plane()` di referensi, tapi untuk benda fisika. Contoh item:
```ts
{ t:'rod', a:[0,0], b:[4,0], w:0.12, mass?:true }      // batang (+ tanda pusat massa)
{ t:'pivot', p:[0,0], kind:'engsel'|'tumpu'|'poros' }
{ t:'wall' | 'floor' | 'incline', ... , rough?:true }   // arsiran untuk permukaan kasar
{ t:'pulley', c:[x,y], r, kind:'pejal'|'cincin', rot } // katrol bisa berputar
{ t:'rope', pts:[...] }, { t:'block', c, w, h, label }
{ t:'spring', a, b, coils:10, k? }                      // zigzag/heliks, panjang dinamis
{ t:'force', at, vec, kind:'F'|'w'|'N'|'f'|'T', label:'\\va{F}' } // label pakai KaTeX via foreignObject
{ t:'moment-arm', pivot, line }                         // lengan momen tegak lurus putus-putus
{ t:'torque-arc', c, r, dir:+1|-1, label:'\\tau' }
{ t:'angle', c, from, to, label:'\\theta' }
{ t:'dim', a, b, label:'2\\un{m}' }                     // garis ukuran
{ t:'cg', p }                                           // simbol titik berat
{ t:'shape', path, hole?:true }                         // bangun untuk titik berat
```
- Label rumus di dalam SVG dirender dengan KaTeX (lewat `foreignObject`), dengan fallback teks.
- Mode **diagram gaya bebas (FBD)** bisa dinyalakan/dimatikan di setiap soal dan lab.

### 5b. Plot renderer (grafik)
Untuk grafik ω–t, θ–t, τ–t, F–Δx, tegangan–regangan, EP–x, data percobaan + garis regresi. Fitur: sumbu bertanda satuan, grid tonal, area di bawah kurva diarsir (usaha/energi), tooltip saat hover/sentuh, anotasi titik (batas elastis, titik patah), animasi garis tergambar.

### 5c. Simulasi
Loop dengan langkah waktu tetap (mis. 1/240 s, sub-stepping), kontrol **Play / Pause / Reset / Langkah / Slow-mo 0,25×**, dan readout angka langsung. Hasil numerik simulasi harus cocok dengan rumus analitik (diuji di `tests/`).

---

## 6. ISI SETIAP MATERI

Setiap halaman materi berisi:
1. **Hero** + ringkasan + statistik (jumlah bentuk soal, level, format).
2. **Peta subtopik** (chip yang bisa diklik untuk loncat).
3. **Konsep inti** (kartu): definisi, rumus utama, penurunan singkat, sifat, analogi translasi ↔ rotasi, contoh nyata sehari-hari, **miskonsepsi umum**.
4. **Tabel rumus** lengkap (nama besaran, simbol, rumus, satuan SI, dimensi).
5. **Lab interaktif** (minimal 4 per materi, daftar di §7).
6. **Bank soal** lengkap (§6.4).
7. **Kuis** khusus materi itu.

Tambahan halaman global: **Beranda**, **Kuis campuran**, **Ringkasan semua rumus** (bisa dicetak, ada CSS `@media print`), **Glosarium** istilah (Indonesia–Inggris), **Tabel nilai** (momen inersia benda standar, titik berat bangun standar, modulus Young bahan umum).

### 6.1 DINAMIKA ROTASI — subtopik
- **Momen gaya (torsi):** τ = rF sin θ, lengan momen, arah (kaidah tangan kanan, tanda + berlawanan jarum jam), torsi resultan banyak gaya pada batang/persegi/segitiga dengan poros berbeda, torsi sebagai perkalian silang vektor (r × F dalam i, j, k), kopel.
- **Momen inersia:** partikel, sistem partikel, tabel benda tegar (batang di pusat/ujung, cincin, silinder pejal/berongga tipis/berongga tebal, bola pejal/berongga, pelat persegi panjang), **teorema sumbu sejajar**, sumbu tegak lurus (pengayaan), benda gabungan, benda berlubang (pengurangan), jari-jari girasi.
- **Kinematika rotasi:** GMB dan GMBB sudut, hubungan v = ωR, aₜ = αR, a_s = ω²R, percepatan total, jumlah putaran, rpm ↔ rad/s.
- **Hukum II Newton rotasi (Στ = Iα):** roda dipercepat/direm, katrol bermassa dengan satu beban tergantung, mesin Atwood dengan katrol bermassa, beban di meja (licin/kasar) + katrol bermassa, beban di bidang miring + katrol, katrol ganda/bertingkat dua jari-jari, dua katrol bermassa, yo-yo (tali ditarik/dilepas), tali dililitkan pada silinder yang jatuh.
- **Menggelinding:** syarat menggelinding tanpa slip (v = ωR), percepatan di bidang miring a = g sin θ / (1 + k) dengan I = kmR², gaya gesek statis yang dibutuhkan, **koefisien gesek minimum** agar tidak slip, benda ditarik gaya horizontal di pusat vs di puncak, menggelinding sambil slip (pengayaan), perbandingan "balapan" bola pejal vs silinder vs cincin vs balok licin.
- **Energi & usaha rotasi:** EK rotasi, EK menggelinding total, kecepatan di dasar bidang miring, perbandingan EK translasi : EK rotasi, loop-the-loop dengan bola menggelinding (h minimum), usaha W = τΔθ, daya P = τω, teorema usaha–energi rotasi, katrol bermassa dengan metode energi.
- **Momentum sudut:** L = Iω dan L = mvr⊥, impuls sudut τΔt = ΔL, **kekekalan momentum sudut** (penari/skater menarik lengan, orang berjalan di piringan berputar, benda jatuh ke piringan, dua piringan digabung + energi yang hilang, peluru menumbuk batang tergantung, bintang mengecil), presesi giroskop (pengayaan konseptual).
- **Analisis grafik & konseptual:** grafik ω–t (luas = θ, kemiringan = α), τ–t (luas = ΔL), mengurutkan benda (ranking task), alasan gagang pintu jauh dari engsel, pemain akrobat menekuk badan.

### 6.2 KESEIMBANGAN BENDA TEGAR — subtopik
- **Syarat keseimbangan:** ΣF = 0 dan Στ = 0, pemilihan titik poros cerdas.
- **Keseimbangan partikel:** benda digantung dua/tiga tali bersudut (komponen gaya dan **aturan Lami**/sinus).
- **Batang & papan:** batang homogen di dua penyangga (gaya normal tiap penyangga), batang dengan beban tambahan, jungkat-jungkit (posisi anak agar seimbang), jembatan/papan dengan orang berjalan (kapan mulai terangkat), batang menonjol keluar meja (seberapa jauh orang bisa berjalan), batang massa diabaikan vs bermassa.
- **Engsel + tali:** batang horizontal/miring berengsel di dinding ditahan tali miring (tegangan tali, komponen dan resultan gaya engsel), papan reklame, crane/derek, lengan bawah manusia (gaya otot bisep), pintu dengan dua engsel.
- **Tangga:** tangga bersandar pada dinding licin + lantai kasar (μ minimum, sudut minimum), orang menaiki tangga (posisi maksimum sebelum tergelincir), dinding dan lantai sama-sama kasar.
- **Tergelincir vs terguling:** kotak didorong (tinggi titik dorong maksimum), kotak di bidang miring (sudut terguling vs tergelincir), roda didorong menaiki anak tangga (gaya minimum).
- **Tuas & pesawat sederhana:** tuas jenis I, II, III, keuntungan mekanis, katrol, neraca/timbangan, gunting, linggis.
- **Titik berat:** sistem partikel; benda 1D (kawat lurus, busur setengah lingkaran 2R/π, rangka huruf); bidang 2D (persegi panjang, segitiga h/3, setengah lingkaran 4R/3π, juring, gabungan bentuk L/T/H/U, **bidang berlubang**); ruang 3D (kerucut pejal h/4, selimut kerucut h/3, setengah bola pejal 3R/8, setengah bola kulit R/2, limas, silinder + kerucut, silinder + setengah bola); menentukan dimensi agar titik berat di titik tertentu; titik berat dari percobaan menggantung (garis tegak).
- **Jenis keseimbangan:** stabil, labil, netral; benda tidak terguling bila proyeksi titik berat di dalam alas; benda gabungan setengah bola + kerucut/silinder (syarat stabil); tumpukan balok menjorok (pengayaan).

### 6.3 ELASTISITAS — subtopik
- **Tegangan, regangan, modulus Young:** σ = F/A, ε = ΔL/L₀, E = σ/ε, ΔL = FL₀/(AE); perbandingan dua kawat (bahan, panjang, diameter berbeda); diameter minimum agar tidak melampaui batas elastis/tegangan patah; beban maksimum; satuan (Pa, N/m², GPa) dan konversi mm² → m².
- **Grafik tegangan–regangan:** daerah elastis, batas proporsional, batas elastis, titik luluh, daerah plastis, titik patah; bahan ulet vs getas; membaca nilai E dari kemiringan.
- **Hukum Hooke:** F = kΔx, k = EA/L₀, membaca grafik F–Δx, data percobaan → menentukan k (tabel + regresi), batas berlakunya hukum Hooke.
- **Susunan pegas:** seri, paralel, campuran (berbagai konfigurasi bergambar), pegas identik, **pegas dipotong** (k' = nk), pertambahan panjang total dan tiap pegas, gaya pada tiap pegas.
- **Pegas dalam kondisi khusus:** pegas vertikal dengan beban, pegas di bidang miring, pegas dalam lift dipercepat, neraca pegas.
- **Energi potensial pegas:** Ep = ½kx² = ½FΔx, usaha dari x₁ ke x₂, luas di bawah grafik F–x, energi per volume (½σε, pengayaan), pegas melontarkan benda/ketapel, benda dijatuhkan ke pegas (kompresi maksimum), pegas + bidang kasar.
- **Getaran pegas (jembatan ke materi berikutnya):** T = 2π√(m/k), periode susunan pegas.
- **Pengayaan:** modulus geser, modulus bulk, rasio Poisson, tegangan termal (rel kereta), elastisitas tulang/otot.
- **Aplikasi kontekstual:** suspensi motor/mobil, bungee jumping, tali panjat, kabel jembatan, karet ketapel, kasur pegas, timbangan digital.

### 6.4 BANK SOAL — "SEMUA BENTUK SOAL"

**Langkah wajib di Fase 1:** sebelum menulis satu pun soal, buat `docs/outline-bank-soal.md` berisi daftar **setiap** bentuk soal untuk setiap subtopik di atas (tambahkan bentuk lain yang biasa muncul di buku paket, LKS, UTBK/SNBT, olimpiade tingkat kabupaten/OSN-K, dan soal AKM). Tunjukkan outline ini ke saya dulu, lalu kerjakan.

**Target:** setiap subtopik minimal 1 soal per bentuk soal, total **≥ 60 contoh per materi**. Setiap bentuk soal dari outline harus punya minimal satu contoh. Variasikan:
- **Level:** Dasar · Menengah · Lanjut · HOTS/Olimpiade.
- **Format:** Pilihan ganda · PG kompleks (pilih lebih dari satu, gaya AKM) · Benar–Salah per pernyataan · Menjodohkan · Isian singkat · Uraian · Soal cerita kontekstual · Analisis grafik · Analisis data percobaan · Konseptual/alasan (tanpa hitungan) · Penurunan/pembuktian rumus · Ranking task (mengurutkan).

**Format pembahasan** (gaya buku fisika Indonesia):
1. **Diketahui** (besaran + satuan, sudah dikonversi ke SI)
2. **Ditanya**
3. **Gambar/FBD** (diagram dari scene renderer bila relevan)
4. **Jawab** langkah demi langkah dengan rumus KaTeX
5. **Jawaban akhir** (kotak berwarna, lengkap dengan satuan)
6. **Cek cepat** (cek dimensi/satuan, nilai masuk akal, atau kasus batas)
7. **Kesalahan umum** dan/atau **Trik cepat** bila ada

**Skema data** (`content/types.ts`):
```ts
interface Example {
  id: string;                 // 'rotasi-torsi-03', dipakai di URL
  sub: string;                // id subtopik
  lv: 1|2|3|4;
  form: Format;
  type: string;               // judul bentuk soal, mis. "Katrol bermassa dengan dua beban"
  q: string;                  // soal (HTML + tex())
  opts?: string[]; ans?: number | number[]; // untuk PG/PG kompleks/B-S
  known: [string,string][];   // Diketahui
  asked: string[];            // Ditanya
  steps: string[];
  answer: string;
  check?: { value: number; expect: number; tol?: number }[]; // dihitung ulang di test
  scene?: SceneSpec; plot?: PlotSpec;
  tips?: string; mistakes?: string;
  tags?: string[];
}
```

**UI bank soal:** filter subtopik + level + format, pencarian, "Buka semua", tombol "Coba dulu" (tampilkan input jawaban sebelum pembahasan untuk soal numerik), tanda soal sudah dipelajari (localStorage), progres per subtopik, link langsung per soal.

---

## 7. LAB INTERAKTIF (minimal)

**Dinamika Rotasi**
1. **Kunci pas & torsi:** seret titik tangkap dan arah gaya pada kunci/batang; tampilkan r, F, sudut, lengan momen, dan τ; mur berputar bila τ melebihi ambang.
2. **Momen inersia builder:** tambah/geser massa titik pada batang atau piringan, pindahkan sumbu, bandingkan I (tampilkan suku sumbu sejajar Md²); tombol "putar dengan torsi sama" untuk merasakan perbedaan α.
3. **Katrol bermassa:** pilih massa beban, massa dan jenis katrol (cincin/pejal), meja licin/kasar; simulasi waktu nyata + grafik v–t + readout a, T₁, T₂, α.
4. **Balapan menggelinding:** bola pejal, bola berongga, silinder, cincin, balok licin di bidang miring (sudut dan tinggi bisa diatur); finis berurutan, bar energi EP / EK translasi / EK rotasi; indikator slip bila μ terlalu kecil.
5. **Kursi putar/skater:** atur posisi massa di lengan, lihat ω berubah, L tetap, dan EK berubah.

**Keseimbangan Benda Tegar**
1. **Jungkat-jungkit / batang:** seret beban ke posisi mana pun, pindahkan penyangga; bar Στ searah vs berlawanan jarum jam; batang benar-benar berotasi jika tidak seimbang; tampilkan gaya normal penyangga.
2. **Batang berengsel + tali:** atur sudut tali, posisi beban, massa batang; vektor gaya engsel (komponen + resultan) dan tegangan tali; peringatan bila T melebihi kekuatan tali.
3. **Tangga:** atur sudut, μ lantai/dinding, posisi orang; indikator "aman / tergelincir"; FBD lengkap.
4. **Pencari titik berat:** susun bentuk dasar, buat lubang, lihat titik berat terhitung; mode "gantung dari titik ini" dengan garis tegak (plumb line) seperti percobaan di lab sekolah.
5. **Tergelincir vs terguling:** kotak di bidang miring dengan rasio tinggi/lebar dan μ yang bisa diatur; mana yang terjadi lebih dulu dan mengapa.

**Elastisitas**
1. **Uji tarik virtual:** pilih bahan (baja, tembaga, aluminium, kuningan, karet, nilon), panjang, diameter, beban; kawat memanjang; grafik tegangan–regangan tergambar langsung dengan daerah elastis/plastis/patah; animasi putus.
2. **Percobaan hukum Hooke:** gantung beban satu per satu, "ukur" pertambahan panjang (dengan sedikit galat acak), isi tabel otomatis, plot F–Δx, hitung k dengan regresi; bisa diekspor ke CSV.
3. **Susunan pegas builder:** rangkai pegas seri/paralel/campuran secara visual, hitung k total, pertambahan panjang tiap pegas.
4. **Pelontar pegas:** tekan pegas, lepaskan balok/bola, bar energi Ep → Ek; opsi permukaan kasar dan bidang miring.
5. **Osilasi pegas:** massa bergetar, grafik x–t waktu nyata, ukur periode dan bandingkan dengan 2π√(m/k).

Setiap lab punya: tombol preset ("contoh soal no. X"), reset, panel rumus yang angkanya ikut berubah (substitusi live di KaTeX), dan bagian "Coba amati" berisi 2–3 pertanyaan eksplorasi.

---

## 8. KUIS & KEBENARAN JAWABAN

- **Generator parametrik** per subtopik (minimal 4 generator per subtopik), angka acak yang "bersih", tidak pernah membuat soal mustahil (cek pembagi nol, akar negatif, sudut tidak valid).
- **Input jawaban:** terima koma atau titik desimal, pecahan (`3/4`), notasi ilmiah (`2,5×10^5`, `2.5e5`), dan toleransi relatif ±1% (atau sesuai angka penting). Untuk soal bersatuan, tampilkan satuan di samping input (siswa tidak perlu mengetik satuan) **kecuali** soal konversi satuan.
- Tipe kuis: numerik, PG, PG kompleks, Benar–Salah, urutkan.
- Hasil: skor, ulasan per soal, rekomendasi subtopik yang perlu diulang, skor terbaik per materi.
- **Uji otomatis (Vitest):**
  - setiap `check` di setiap contoh soal dihitung ulang dan harus cocok;
  - setiap generator dijalankan 500× dengan seed acak: tidak ada NaN/Infinity, jawaban konsisten dengan rumus independen;
  - simulasi (katrol, menggelinding, osilasi) dibandingkan dengan solusi analitik (galat < 1%);
  - fungsi format angka Indonesia diuji.
- Jangan mengarang nilai konstanta bahan. Pakai nilai yang umum di buku SMA dan beri label "nilai pendekatan".

---

## 9. GITHUB + VERCEL + AUTO-COMMIT

**Setup (Fase 0):**
1. `git init`, branch `main`, `.gitignore` (node_modules, dist, .vercel, .env*).
2. Jika `gh` CLI tersedia dan sudah login: `gh repo create lab-fisika-rotasi-elastisitas --public --source=. --push`. Jika belum, minta saya menjalankan `gh auth login` lalu lanjutkan.
3. Saya akan menghubungkan repo ke Vercel sekali (Vercel → Add New Project → Import repo; framework Vite terdeteksi otomatis, build `npm run build`, output `dist`). Setelah itu **setiap push ke `main` otomatis ter-deploy**, dan setiap branch lain mendapat URL preview.
4. Buat `.github/workflows/ci.yml`: install → lint → `vitest run` → `vite build` pada setiap push dan PR.
5. Buat `.claude/settings.json` supaya perintah rutin tidak meminta izin terus:
```json
{
  "permissions": {
    "allow": [
      "Bash(npm run *)", "Bash(npm install*)", "Bash(npx vitest*)",
      "Bash(git status*)", "Bash(git add *)", "Bash(git commit *)",
      "Bash(git push*)", "Bash(git diff*)", "Bash(git log*)"
    ]
  }
}
```

**Aturan commit otomatis** (masuk ke CLAUDE.md):
- Setelah setiap unit kerja selesai (satu subtopik konten, satu lab, satu fitur), jalankan `npm run lint && npm test && npm run build`. Jika semuanya lolos → `git add -A && git commit` dengan pesan Conventional Commits berbahasa Indonesia (mis. `feat(rotasi): tambah 8 soal katrol bermassa`) → `git push`.
- Jika test atau build gagal, **jangan push**. Perbaiki dulu.
- Jangan pernah commit file rahasia (.env, token).
- Di akhir setiap fase, update `docs/outline-bank-soal.md` (centang yang selesai) dan `CHANGELOG.md`.

---

## 10. RENCANA KERJA BERTAHAP

Kerjakan per fase. Di akhir setiap fase: jalankan semua test, commit, push, lalu laporkan singkat apa yang selesai dan URL/cara cek, kemudian **lanjut ke fase berikutnya tanpa menunggu**, kecuali di titik yang ditandai ⏸.

- **Fase 0 — Fondasi:** scaffold Vite + TS, dependensi, CLAUDE.md, settings, CI, git + GitHub. ⏸ (minta saya menghubungkan Vercel)
- **Fase 1 — Outline:** tulis `docs/outline-bank-soal.md` lengkap (semua subtopik × semua bentuk soal × level × format). ⏸ (minta persetujuan saya)
- **Fase 2 — Design system & core:** tokens, tema terang/gelap, shell, komponen (tombol, chip, kartu, seg, slider, tabel, toast), `tex.ts` + macro, `fmt`, ikon, bentuk M3, scene renderer, plot renderer, sim loop. Buat halaman `#/dev/kitchen-sink` yang menampilkan semua komponen dan contoh diagram untuk dicek.
- **Fase 3 — Dinamika Rotasi:** konsep, rumus, semua soal sesuai outline, 5 lab, generator kuis, test.
- **Fase 4 — Keseimbangan Benda Tegar:** idem.
- **Fase 5 — Elastisitas:** idem.
- **Fase 5B — Latihan & progres:** halaman materi jadi 2 tab (Materi · Latihan) dengan tautan lama tetap jalan, Latihan Acak (mode Acak/Pintar, `lv` di semua generator), pembahasan lengkap untuk generator, progres lokal di `src/progress/` (migrasi kunci lama), lencana & filter progres di bank soal, halaman `#/progres` dengan ekspor/impor/hapus. Rincian: `docs/prompt-fase-5b.md`.
- **Fase 6 — Global:** Beranda, kuis campuran, ringkasan rumus (siap cetak), glosarium, tabel nilai, pencarian global semua soal.
- **Fase 7 — Polish & QA:** cek di lebar 360/768/1280 px, mode gelap, keyboard-only, Lighthouse (target ≥ 90 untuk Performance, Accessibility, Best Practices, SEO), lazy-load lab dan konten per materi (code splitting), meta OG/SEO, PWA offline (opsional), audit isi: setiap jawaban sudah dicek test, istilah konsisten.

---

## 11. ATURAN PERMANEN → simpan persis sebagai `CLAUDE.md`

```markdown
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

## Alur kerja & git
- Setelah tiap unit kerja: `npm run lint && npm test && npm run build`.
- Lolos semua → commit (Conventional Commits, bahasa Indonesia) → push ke main.
- Gagal → perbaiki dulu, jangan push. Jangan commit .env/rahasia.
- Akhir fase: update CHANGELOG.md + outline, laporkan ringkas, lanjut fase berikutnya
  kecuali ada tanda ⏸ di rencana.
```

---

## 12. DEFINISI SELESAI

- [ ] Ketiga materi lengkap: konsep, rumus, ≥ 5 lab, ≥ 60 contoh soal per materi yang menutup **semua** bentuk soal di outline.
- [ ] Semua rumus dirender KaTeX dengan format Indonesia yang benar.
- [ ] Semua jawaban numerik lolos test; generator kuis lolos uji 500×.
- [ ] Tampilan konsisten dengan referensi (bahkan lebih baik), mode terang/gelap, HP dan desktop.
- [ ] Lighthouse ≥ 90 di semua kategori.
- [ ] Repo di GitHub, CI hijau, ter-deploy di Vercel, setiap push ke main otomatis memperbarui situs.

Mulai dari **Fase 0** sekarang. Baca file referensi dulu.
