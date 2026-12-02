# Outline Bank Soal

Sumber kebenaran cakupan soal (lihat `CLAUDE.md`). Setiap baris = satu **bentuk soal** yang wajib punya minimal satu contoh lengkap dengan pembahasan. Centang `[x]` saat contohnya sudah ditulis, lolos `check` di `tests/answers.test.ts`, dan tampil di aplikasi.

## Cara membaca

Format baris: `id` Bentuk soal · **Level** · Format · Visual · [Sumber]

- **id** dipakai langsung sebagai `Example.id` dan URL (`#/rotasi/soal/rotasi-torsi-03`).
- **Level:** `D` Dasar · `M` Menengah · `L` Lanjut · `H` HOTS/Olimpiade.
- **Format:**

  | Kode | Format                     | Kode | Format                             |
  | ---- | -------------------------- | ---- | ---------------------------------- |
  | PG   | Pilihan ganda              | SC   | Soal cerita kontekstual            |
  | PGK  | PG kompleks (gaya AKM)     | GR   | Analisis grafik                    |
  | BS   | Benar–Salah per pernyataan | DP   | Analisis data percobaan            |
  | JD   | Menjodohkan                | KO   | Konseptual/alasan (tanpa hitungan) |
  | IS   | Isian singkat              | PB   | Penurunan/pembuktian rumus         |
  | UR   | Uraian                     | RK   | Ranking task (mengurutkan)         |

- **Visual:** `gambar` = diagram dari scene renderer (FBD bisa dinyalakan), `grafik` = plot renderer. Tanpa tanda = teks saja.
- **Sumber** (gaya soal yang ditiru, bukan salinan): `Buku` buku paket/LKS, `SNBT` UTBK/SNBT, `OSN-K` olimpiade kabupaten, `AKM` asesmen kompetensi. Tanpa tanda = Buku.
- Konstanta: g = 10 m/s² kecuali disebut lain. Nilai bahan memakai nilai buku SMA berlabel "pendekatan".
- `k` pada menggelinding: I = kmR² (cincin 1, silinder pejal ½, bola pejal ⅖, bola berongga ⅔).

---

## A. DINAMIKA ROTASI (`rotasi`)

### A1. Momen gaya / torsi (`torsi`)

- [x] `rotasi-torsi-01` Torsi satu gaya tegak lurus lengan, τ = rF · **D** · IS · gambar
- [x] `rotasi-torsi-02` Gaya membentuk sudut θ terhadap lengan, τ = rF sin θ · **D** · PG · gambar
- [x] `rotasi-torsi-03` Menentukan lengan momen (jarak tegak lurus garis kerja gaya ke poros) · **M** · IS · gambar
- [x] `rotasi-torsi-04` Arah torsi: kaidah tangan kanan, tanda + berlawanan jarum jam · **D** · BS · gambar
- [x] `rotasi-torsi-05` Torsi resultan beberapa gaya pada batang, poros di ujung · **M** · UR · gambar
- [x] `rotasi-torsi-06` Batang yang sama, poros dipindah ke tengah/titik lain: bandingkan hasilnya · **M** · UR · gambar
- [x] `rotasi-torsi-07` Torsi resultan pada persegi (gaya di titik sudut, poros di pusat lalu di sudut) · **L** · UR · gambar · [SNBT]
- [x] `rotasi-torsi-08` Torsi resultan pada segitiga siku-siku dengan gaya di tiap titik sudut · **L** · UR · gambar
- [x] `rotasi-torsi-09` Torsi sebagai perkalian silang τ = r × F dalam komponen i, j, k · **L** · IS
- [x] `rotasi-torsi-10` Kopel: momen kopel = Fd dan tidak bergantung letak poros (pembuktian) · **M** · PB · gambar
- [x] `rotasi-torsi-11` Gaya yang garis kerjanya melalui poros tidak menghasilkan torsi · **D** · KO · gambar
- [x] `rotasi-torsi-12` Kunci pas: gaya minimum untuk membuka mur dengan torsi ambang · **M** · SC · gambar
- [x] `rotasi-torsi-13` Menjodohkan situasi gaya pada batang dengan besar dan arah torsinya · **D** · JD · gambar
- [x] `rotasi-torsi-14` Urutkan torsi dari beberapa cara memegang dan menarik kunci pas · **M** · RK · gambar
- [x] `rotasi-torsi-15` Mencari besar gaya agar torsi resultan nol (jembatan ke keseimbangan) · **M** · IS · gambar
- [x] `rotasi-torsi-16` Pedal sepeda pada berbagai posisi: pernyataan yang benar · **M** · PGK · gambar · [AKM]
- [x] `rotasi-torsi-17` Torsi gaya berat batang miring terhadap engsel sebagai fungsi sudut · **H** · UR · gambar · [OSN-K]

### A2. Momen inersia (`inersia`)

- [x] `rotasi-inersia-01` Partikel tunggal, I = mr² · **D** · IS
- [x] `rotasi-inersia-02` Sistem partikel pada batang ringan, sumbu di ujung · **D** · IS · gambar
- [x] `rotasi-inersia-03` Sistem partikel yang sama, sumbu dipindah: bandingkan I · **M** · UR · gambar · [SNBT]
- [x] `rotasi-inersia-04` Partikel di titik sudut persegi: sumbu x, sumbu y, dan sumbu tegak lurus bidang · **L** · UR · gambar
- [x] `rotasi-inersia-05` Menjodohkan benda tegar standar dengan rumus I-nya · **D** · JD · gambar
- [x] `rotasi-inersia-06` Batang homogen: sumbu di pusat (1/12 ML²) vs di ujung (1/3 ML²) · **D** · PG
- [x] `rotasi-inersia-07` Silinder pejal, berongga tipis, berongga tebal ½M(R₁² + R₂²) · **M** · IS
- [x] `rotasi-inersia-08` Bola pejal vs bola berongga bermassa dan berjari-jari sama · **D** · PG
- [x] `rotasi-inersia-09` Teorema sumbu sejajar: buktikan I ujung batang dari I pusat · **M** · PB
- [x] `rotasi-inersia-10` Sumbu sejajar: piringan dengan sumbu di tepi, bola kecil di ujung tali · **M** · IS · gambar
- [x] `rotasi-inersia-11` Teorema sumbu tegak lurus (pengayaan): cincin/piringan terhadap diameter · **L** · PB · gambar
- [x] `rotasi-inersia-12` Benda gabungan: batang + bola di ujung (bandul fisis) · **L** · UR · gambar
- [x] `rotasi-inersia-13` Benda berlubang: piringan dengan lubang lingkaran tidak sepusat (pengurangan + sumbu sejajar) · **H** · UR · gambar · [OSN-K]
- [x] `rotasi-inersia-14` Jari-jari girasi, k = √(I/M) · **M** · IS
- [x] `rotasi-inersia-15` Urutkan I beberapa benda bermassa dan berjari-jari sama · **D** · RK · gambar
- [x] `rotasi-inersia-16` Mengapa I bergantung pada distribusi massa dan letak sumbu · **D** · KO
- [x] `rotasi-inersia-17` Pelat persegi panjang terhadap sumbu pusat tegak lurus bidang, 1/12 M(a² + b²) · **M** · IS · gambar
- [x] `rotasi-inersia-18` Batang tak homogen λ = cx (pengayaan integral) · **H** · PB · [OSN-K]

### A3. Kinematika rotasi (`kinematika`)

- [x] `rotasi-kinematika-01` Konversi rpm ↔ rad/s ↔ putaran per sekon · **D** · IS
- [x] `rotasi-kinematika-02` GMB sudut: θ = ωt dan jumlah putaran · **D** · IS
- [x] `rotasi-kinematika-03` v = ωR: titik-titik berbeda pada piringan (ω sama, v berbeda) · **D** · PG · gambar
- [x] `rotasi-kinematika-04` GMBB: ω = ω₀ + αt · **D** · IS
- [x] `rotasi-kinematika-05` GMBB: θ = ω₀t + ½αt², jumlah putaran selama pengereman · **M** · UR
- [x] `rotasi-kinematika-06` GMBB tanpa waktu: ω² = ω₀² + 2αθ · **M** · IS
- [x] `rotasi-kinematika-07` Percepatan tangensial αR, sentripetal ω²R, dan percepatan total · **L** · UR · gambar
- [x] `rotasi-kinematika-08` Roda bersinggungan/rantai (v sama) vs roda seporos (ω sama) · **M** · SC · gambar
- [x] `rotasi-kinematika-09` Grafik ω–t: luas = θ, kemiringan = α · **M** · GR · grafik
- [x] `rotasi-kinematika-10` Kipas angin dimatikan dan berhenti setelah n putaran · **M** · SC
- [x] `rotasi-kinematika-11` Menjodohkan besaran translasi dengan padanan rotasinya · **D** · JD
- [x] `rotasi-kinematika-12` Data θ–t dari rekaman video roda → tentukan α · **L** · DP · grafik
- [x] `rotasi-kinematika-13` Dua roda mulai bersamaan dengan α berbeda: kapan sudut tempuhnya sama · **H** · UR

### A4. Hukum II Newton rotasi, Στ = Iα (`newton`)

- [x] `rotasi-newton-01` Roda dipercepat torsi konstan: hitung α · **D** · IS
- [x] `rotasi-newton-02` Roda direm: gaya gesek rem dan waktu berhenti · **M** · SC · gambar
- [x] `rotasi-newton-03` Katrol bermassa dengan satu beban tergantung (tali dililitkan) · **M** · UR · gambar · [SNBT]
- [x] `rotasi-newton-04` Mesin Atwood dengan katrol bermassa: a, T₁, T₂ · **M** · UR · gambar
- [x] `rotasi-newton-05` Beban di meja licin + beban tergantung + katrol bermassa · **M** · UR · gambar
- [x] `rotasi-newton-06` Beban di meja kasar (μk) + katrol bermassa · **L** · UR · gambar
- [x] `rotasi-newton-07` Beban di bidang miring + beban tergantung + katrol bermassa · **L** · UR · gambar
- [x] `rotasi-newton-08` Katrol bertingkat dua jari-jari dengan dua beban · **L** · UR · gambar · [OSN-K]
- [x] `rotasi-newton-09` Dua katrol bermassa berbeda dalam satu tali · **H** · UR · gambar · [OSN-K]
- [x] `rotasi-newton-10` Tali dililitkan pada silinder yang jatuh (ujung tali diam): a dan T · **M** · UR · gambar
- [x] `rotasi-newton-11` Yo-yo ditarik ke atas: gaya agar pusat yo-yo diam · **H** · UR · gambar
- [x] `rotasi-newton-12` Yo-yo di lantai ditarik tali horizontal/miring: ke mana ia menggelinding · **H** · KO · gambar
- [x] `rotasi-newton-13` Mengapa T₁ ≠ T₂ pada katrol bermassa · **D** · KO · gambar
- [x] `rotasi-newton-14` Katrol tak bermassa vs bermassa: pernyataan yang benar · **M** · PGK · gambar
- [x] `rotasi-newton-15` Batang berengsel dilepas dari posisi horizontal: α awal, percepatan ujung 3g/2 · **L** · UR · gambar
- [x] `rotasi-newton-16` Urutkan percepatan beban untuk katrol tak bermassa, cincin, dan pejal · **M** · RK · gambar

### A5. Menggelinding (`gelinding`)

- [x] `rotasi-gelinding-01` Syarat tanpa slip v = ωR; kecepatan titik puncak 2v, titik kontak 0 · **D** · BS · gambar
- [x] `rotasi-gelinding-02` Percepatan di bidang miring, a = g sin θ / (1 + k) · **M** · IS · gambar
- [x] `rotasi-gelinding-03` Gaya gesek statis yang dibutuhkan, f = k/(1 + k) · mg sin θ · **M** · UR · gambar
- [x] `rotasi-gelinding-04` Koefisien gesek minimum agar tidak slip, μ ≥ k tan θ / (1 + k) · **L** · UR · gambar · [SNBT]
- [x] `rotasi-gelinding-05` Sudut kemiringan maksimum agar tetap menggelinding untuk μ tertentu · **L** · IS
- [x] `rotasi-gelinding-06` Silinder ditarik gaya horizontal di pusat: a dan f · **M** · UR · gambar
- [x] `rotasi-gelinding-07` Silinder ditarik gaya horizontal di puncak: a dan arah gaya gesek · **L** · UR · gambar
- [x] `rotasi-gelinding-08` Gulungan benang ditarik dari poros dalam: ke mana bergerak · **H** · KO · gambar · [OSN-K]
- [x] `rotasi-gelinding-09` Balapan bola pejal, silinder, cincin, balok licin: urutan finis · **D** · RK · gambar
- [x] `rotasi-gelinding-10` Waktu tempuh menggelinding sepanjang lintasan miring L · **M** · IS
- [x] `rotasi-gelinding-11` Menggelinding sambil slip (pengayaan): bola bowling, kapan mulai menggelinding murni (v = 5/7 v₀) · **H** · UR · [OSN-K]
- [x] `rotasi-gelinding-12` Mengapa gesek statis tidak melakukan usaha pada menggelinding murni · **L** · KO
- [x] `rotasi-gelinding-13` Pernyataan yang benar tentang benda menggelinding · **M** · PGK · [AKM]
- [x] `rotasi-gelinding-14` Grafik v–t dua benda dari bidang miring yang sama: tentukan jenis bendanya · **L** · GR · grafik

### A6. Energi dan usaha rotasi (`energi`)

- [x] `rotasi-energi-01` Energi kinetik rotasi, ½Iω² · **D** · IS
- [x] `rotasi-energi-02` Energi kinetik menggelinding total, ½mv²(1 + k) · **D** · IS
- [x] `rotasi-energi-03` Menjodohkan benda dengan perbandingan EK translasi : EK rotasi · **M** · JD
- [x] `rotasi-energi-04` Kecepatan di dasar bidang miring, v = √(2gh/(1 + k)) · **M** · UR · gambar · [SNBT]
- [x] `rotasi-energi-05` Loop-the-loop bola pejal menggelinding: tinggi minimum 2,7R · **L** · UR · gambar · [OSN-K]
- [x] `rotasi-energi-06` Usaha oleh torsi, W = τΔθ · **D** · IS
- [x] `rotasi-energi-07` Daya rotasi P = τω (motor dengan rpm tertentu) · **M** · SC
- [x] `rotasi-energi-08` Teorema usaha–energi rotasi, W = ΔEK rotasi · **M** · UR
- [x] `rotasi-energi-09` Katrol bermassa dengan metode energi: kecepatan beban setelah turun h · **L** · UR · gambar
- [x] `rotasi-energi-10` Batang berengsel jatuh dari horizontal: ω saat vertikal, v ujung = √(3gL) · **L** · UR · gambar
- [x] `rotasi-energi-11` Benda menggelinding naik bidang miring: tinggi maksimum · **M** · IS · gambar
- [x] `rotasi-energi-12` Bar/grafik EP, EK translasi, EK rotasi sepanjang lintasan · **M** · GR · grafik
- [x] `rotasi-energi-13` Penurunan kecepatan di dasar bidang miring dari kekekalan energi · **M** · PB
- [x] `rotasi-energi-14` Roda gila (_flywheel_) sebagai penyimpan energi · **M** · SC
- [x] `rotasi-energi-15` Bola pejal menggelinding di dalam mangkuk setengah bola: kecepatan dan gaya normal di dasar · **H** · UR · gambar

### A7. Momentum sudut (`momentum`)

- [x] `rotasi-momentum-01` Momentum sudut benda tegar, L = Iω · **D** · IS
- [x] `rotasi-momentum-02` Momentum sudut partikel, L = mvr⊥ (gerak lurus terhadap titik) · **M** · IS · gambar
- [x] `rotasi-momentum-03` Impuls sudut, τΔt = ΔL · **M** · IS
- [x] `rotasi-momentum-04` Penari/skater menarik lengan: ω akhir dan perubahan EK · **M** · UR · gambar
- [x] `rotasi-momentum-05` Orang berjalan dari tepi ke pusat piringan berputar · **L** · UR · gambar
- [x] `rotasi-momentum-06` Benda dijatuhkan vertikal ke piringan berputar · **M** · IS · gambar
- [x] `rotasi-momentum-07` Dua piringan digabung (kopling) + energi yang hilang · **L** · UR · gambar · [SNBT]
- [x] `rotasi-momentum-08` Peluru menumbuk dan bersarang di batang tergantung: ω sesudah tumbukan dan sudut ayun · **H** · UR · gambar · [OSN-K]
- [x] `rotasi-momentum-09` Bintang mengecil (pulsar): periode rotasi baru · **M** · SC
- [x] `rotasi-momentum-10` Anak melompat tangensial ke tepi komidi putar · **L** · UR · gambar
- [x] `rotasi-momentum-11` Presesi giroskop (pengayaan konseptual) · **L** · KO · gambar
- [x] `rotasi-momentum-12` Kursi putar + dumbel: pernyataan yang benar · **M** · PGK · gambar · [AKM]
- [x] `rotasi-momentum-13` Pernyataan tentang kekekalan momentum sudut · **D** · BS

### A8. Analisis grafik & konseptual (`grafik`)

- [x] `rotasi-grafik-01` Grafik ω–t bertahap (dipercepat, tetap, diperlambat): θ total = luas · **M** · GR · grafik
- [x] `rotasi-grafik-02` Grafik θ–t parabola: menentukan ω₀ dan α · **L** · GR · grafik
- [x] `rotasi-grafik-03` Grafik α–t: luas = Δω · **M** · GR · grafik
- [x] `rotasi-grafik-04` Grafik τ–t: luas = ΔL, lalu ω akhir · **M** · GR · grafik
- [x] `rotasi-grafik-05` Torsi sama diberikan ke benda berbeda: urutkan α · **M** · RK · gambar
- [x] `rotasi-grafik-06` Urutkan EK rotasi di dasar bidang miring untuk berbagai benda · **L** · RK
- [x] `rotasi-grafik-07` Mengapa gagang pintu dipasang jauh dari engsel · **D** · KO · gambar
- [x] `rotasi-grafik-08` Mengapa pemain akrobat menekuk badan saat salto · **D** · KO · gambar
- [x] `rotasi-grafik-09` Telur mentah vs telur matang diputar di meja · **L** · KO
- [x] `rotasi-grafik-10` Mengapa pemain tali membawa tongkat panjang · **M** · KO
- [x] `rotasi-grafik-11` Data percobaan beban jatuh pada roda (h, t) → momen inersia roda · **L** · DP · grafik

---

## B. KESEIMBANGAN BENDA TEGAR (`keseimbangan`)

### B1. Syarat keseimbangan (`syarat`)

- [x] `keseimbangan-syarat-01` ΣF = 0 dan Στ = 0: keseimbangan translasi vs rotasi · **D** · BS
- [x] `keseimbangan-syarat-02` Benda dengan ΣF = 0 tetapi Στ ≠ 0 (kopel) · **D** · KO · gambar
- [x] `keseimbangan-syarat-03` Pemilihan poros cerdas: selesaikan dengan dua poros berbeda, hasilnya sama · **M** · UR · gambar
- [x] `keseimbangan-syarat-04` Menjodohkan keadaan benda dengan jenis keseimbangannya (statis, translasi saja, rotasi saja) · **D** · JD
- [x] `keseimbangan-syarat-05` Tiga gaya tak sejajar pada benda seimbang harus konkuren · **L** · PB · gambar
- [x] `keseimbangan-syarat-06` Pernyataan yang benar tentang benda dalam keseimbangan · **M** · PGK

### B2. Keseimbangan partikel (`partikel`)

- [x] `keseimbangan-partikel-01` Benda digantung dua tali simetris · **D** · IS · gambar
- [x] `keseimbangan-partikel-02` Dua tali dengan sudut berbeda (uraian komponen) · **M** · UR · gambar · [SNBT]
- [x] `keseimbangan-partikel-03` Aturan Lami (sinus) untuk tiga tali · **M** · UR · gambar
- [x] `keseimbangan-partikel-04` Satu tali horizontal dan satu tali miring · **D** · IS · gambar
- [x] `keseimbangan-partikel-05` Lampu di tengah kabel yang hampir lurus: mengapa tegangannya sangat besar · **L** · SC · gambar
- [x] `keseimbangan-partikel-06` Balok di bidang miring licin ditahan tali sejajar/horizontal · **M** · IS · gambar
- [x] `keseimbangan-partikel-07` Tiga beban dan dua katrol licin: sudut keseimbangan · **H** · UR · gambar · [OSN-K]
- [x] `keseimbangan-partikel-08` Urutkan tegangan tali untuk berbagai sudut gantung · **D** · RK · gambar
- [x] `keseimbangan-partikel-09` Data percobaan meja gaya/neraca pegas dua tali → uji resultan nol · **L** · DP · gambar

### B3. Batang dan papan (`batang`)

- [x] `keseimbangan-batang-01` Batang homogen di dua penyangga: gaya normal tiap penyangga · **D** · IS · gambar
- [x] `keseimbangan-batang-02` Batang di dua penyangga dengan beban tambahan · **M** · UR · gambar · [SNBT]
- [x] `keseimbangan-batang-03` Jungkat-jungkit massa diabaikan: posisi anak agar seimbang · **D** · IS · gambar
- [x] `keseimbangan-batang-04` Jungkat-jungkit bermassa dengan tumpuan tidak di tengah · **M** · UR · gambar
- [x] `keseimbangan-batang-05` Papan/jembatan dengan orang berjalan: kapan mulai terangkat · **L** · UR · gambar
- [x] `keseimbangan-batang-06` Papan menonjol keluar meja: seberapa jauh orang dapat berjalan · **L** · UR · gambar · [OSN-K]
- [x] `keseimbangan-batang-07` Massa batang diabaikan vs diperhitungkan: bandingkan hasilnya · **M** · KO · gambar
- [x] `keseimbangan-batang-08` Dua orang memikul beban dengan pikulan · **D** · SC · gambar
- [x] `keseimbangan-batang-09` Grafik gaya normal tiap penyangga terhadap posisi orang · **M** · GR · grafik
- [x] `keseimbangan-batang-10` Letak tumpuan agar batang tak homogen seimbang · **M** · PG · gambar
- [x] `keseimbangan-batang-11` Batang digantung dua tali vertikal: tegangan tiap tali · **D** · IS · gambar
- [x] `keseimbangan-batang-12` Batang di atas tiga penyangga: mengapa tidak bisa diselesaikan (statis tak tentu) · **L** · KO · gambar

### B4. Engsel dan tali (`engsel`)

- [x] `keseimbangan-engsel-01` Batang horizontal berengsel di dinding ditahan tali miring: tegangan tali · **M** · UR · gambar · [SNBT]
- [x] `keseimbangan-engsel-02` Komponen dan resultan gaya engsel · **M** · UR · gambar
- [x] `keseimbangan-engsel-03` Batang miring berengsel ditahan tali horizontal · **L** · UR · gambar
- [x] `keseimbangan-engsel-04` Batang berengsel bermassa + beban di ujung · **M** · IS · gambar
- [x] `keseimbangan-engsel-05` Papan reklame digantung pada batang berengsel · **M** · SC · gambar
- [x] `keseimbangan-engsel-06` Crane/derek: tegangan kabel dan gaya pada poros · **L** · SC · gambar
- [x] `keseimbangan-engsel-07` Lengan bawah manusia: gaya otot bisep · **M** · SC · gambar · [AKM]
- [x] `keseimbangan-engsel-08` Pintu dengan dua engsel: gaya horizontal pada tiap engsel · **L** · UR · gambar
- [x] `keseimbangan-engsel-09` Posisi beban terjauh sebelum tali putus (T maksimum) · **L** · IS · gambar
- [x] `keseimbangan-engsel-10` Batang berengsel di lantai bersandar pada silinder licin: gaya kontak dan gaya engsel · **H** · UR · gambar · [OSN-K]
- [x] `keseimbangan-engsel-11` Arah gaya engsel tidak harus sepanjang batang: pernyataan yang benar · **L** · PGK · gambar
- [x] `keseimbangan-engsel-12` Data neraca pegas pada model lengan, posisi beban divariasikan → grafik T–x · **L** · DP · grafik

### B5. Tangga (`tangga`)

- [x] `keseimbangan-tangga-01` Tangga di dinding licin dan lantai kasar: semua gaya pada tangga · **M** · UR · gambar
- [x] `keseimbangan-tangga-02` Koefisien gesek lantai minimum, μ = 1/(2 tan θ) · **L** · UR · gambar · [SNBT]
- [x] `keseimbangan-tangga-03` Sudut minimum tangga terhadap lantai · **L** · IS · gambar
- [x] `keseimbangan-tangga-04` Orang menaiki tangga: posisi maksimum sebelum tergelincir · **L** · UR · gambar
- [x] `keseimbangan-tangga-05` Dinding dan lantai sama-sama kasar · **H** · UR · gambar · [OSN-K]
- [x] `keseimbangan-tangga-06` Mengapa tangga lebih mudah tergelincir saat orang berada di atas · **M** · KO
- [x] `keseimbangan-tangga-07` Tangga lipat (huruf A) dengan tali penghubung: tegangan tali · **H** · UR · gambar
- [x] `keseimbangan-tangga-08` Pernyataan tentang diagram gaya tangga · **D** · BS · gambar
- [x] `keseimbangan-tangga-09` Grafik gaya gesek lantai yang dibutuhkan terhadap posisi orang di tangga · **M** · GR · grafik

### B6. Tergelincir vs terguling (`guling`)

- [x] `keseimbangan-guling-01` Kotak didorong horizontal: tinggi titik dorong maksimum agar tidak terguling · **M** · UR · gambar
- [x] `keseimbangan-guling-02` Kotak di bidang miring: terguling (tan θ = b/h, kotak homogen lebar b tinggi h) atau tergelincir (tan θ = μ) lebih dulu · **L** · UR · gambar · [SNBT]
- [x] `keseimbangan-guling-03` Gaya minimum untuk mulai menggulingkan kotak (dorong di tepi atas) · **M** · IS · gambar
- [x] `keseimbangan-guling-04` Roda didorong menaiki anak tangga: gaya horizontal minimum di poros · **L** · UR · gambar
- [x] `keseimbangan-guling-05` Gaya minimum dengan arah bebas untuk menaikkan roda ke anak tangga · **H** · UR · gambar · [OSN-K]
- [x] `keseimbangan-guling-06` Mengapa truk bermuatan tinggi mudah terguling di tikungan · **M** · KO · gambar
- [x] `keseimbangan-guling-07` Urutkan kotak (rasio h/b dan μ berbeda) yang paling dulu terguling · **M** · RK · gambar

### B7. Tuas dan pesawat sederhana (`tuas`)

- [x] `keseimbangan-tuas-01` Tuas jenis I (linggis): gaya kuasa · **D** · IS · gambar
- [x] `keseimbangan-tuas-02` Tuas jenis II (gerobak dorong) · **D** · IS · gambar
- [x] `keseimbangan-tuas-03` Tuas jenis III (pinset, lengan): mengapa keuntungan mekanisnya < 1 · **D** · KO · gambar
- [x] `keseimbangan-tuas-04` Menjodohkan alat sehari-hari dengan jenis tuasnya · **D** · JD
- [x] `keseimbangan-tuas-05` Keuntungan mekanis tuas dan katrol (tetap, bebas) · **M** · PG · gambar
- [x] `keseimbangan-tuas-06` Timbangan dacin/neraca lengan tak sama · **M** · SC · gambar
- [x] `keseimbangan-tuas-07` Gunting: memotong di dekat vs jauh dari engsel · **M** · KO · gambar
- [x] `keseimbangan-tuas-08` Katrol majemuk (takal): gaya untuk mengangkat beban · **M** · IS · gambar
- [x] `keseimbangan-tuas-09` Neraca lengan tak sama ditimbang dua kali: massa sebenarnya √(m₁m₂) · **H** · PB · gambar

### B8. Titik berat (`titikberat`)

- [x] `keseimbangan-titikberat-01` Sistem partikel pada bidang · **D** · IS · gambar
- [x] `keseimbangan-titikberat-02` Kawat lurus gabungan (bentuk L) · **D** · IS · gambar
- [x] `keseimbangan-titikberat-03` Kawat busur setengah lingkaran, 2R/π · **M** · IS · gambar
- [x] `keseimbangan-titikberat-04` Rangka huruf dari kawat (U, T, atau H) · **M** · UR · gambar
- [x] `keseimbangan-titikberat-05` Bidang persegi panjang dan segitiga (h/3) · **D** · PG · gambar
- [x] `keseimbangan-titikberat-06` Bidang setengah lingkaran, 4R/(3π) · **M** · IS · gambar
- [x] `keseimbangan-titikberat-07` Juring lingkaran (pengayaan), 2R sin α / (3α) dengan α setengah sudut pusat · **L** · IS · gambar
- [x] `keseimbangan-titikberat-08` Bidang gabungan bentuk L · **M** · UR · gambar · [SNBT]
- [x] `keseimbangan-titikberat-09` Bidang gabungan bentuk T · **M** · UR · gambar
- [x] `keseimbangan-titikberat-10` Bidang gabungan bentuk H atau U · **M** · UR · gambar
- [x] `keseimbangan-titikberat-11` Bidang berlubang: persegi dengan lubang lingkaran/persegi · **L** · UR · gambar · [SNBT]
- [x] `keseimbangan-titikberat-12` Persegi + segitiga (bentuk rumah) · **M** · IS · gambar
- [x] `keseimbangan-titikberat-13` Persegi + setengah lingkaran · **L** · UR · gambar
- [x] `keseimbangan-titikberat-14` Kerucut pejal, h/4 dari alas · **M** · IS · gambar
- [x] `keseimbangan-titikberat-15` Selimut kerucut, h/3 dari alas · **M** · PG · gambar
- [x] `keseimbangan-titikberat-16` Menjodohkan bangun ruang (setengah bola pejal 3R/8, kulit R/2, limas, kerucut) dengan letak titik beratnya · **M** · JD · gambar
- [x] `keseimbangan-titikberat-17` Limas pejal, h/4 dari alas · **D** · IS · gambar
- [x] `keseimbangan-titikberat-18` Silinder pejal + kerucut pejal · **L** · UR · gambar
- [x] `keseimbangan-titikberat-19` Silinder pejal + setengah bola pejal · **L** · UR · gambar
- [x] `keseimbangan-titikberat-20` Menentukan dimensi agar titik berat tepat di sambungan · **H** · UR · gambar · [OSN-K]
- [x] `keseimbangan-titikberat-21` Titik berat dari percobaan menggantung (garis tegak/benang bandul) · **M** · DP · gambar
- [x] `keseimbangan-titikberat-22` Pembuktian titik berat segitiga di h/3 (perpotongan garis berat) · **L** · PB · gambar
- [x] `keseimbangan-titikberat-23` Urutkan tinggi titik berat beberapa bangun ruang setinggi sama · **M** · RK · gambar
- [x] `keseimbangan-titikberat-24` Titik berat bisa berada di luar benda (cincin, bumerang, huruf L) · **D** · KO · gambar

### B9. Jenis keseimbangan dan stabilitas (`jenis`)

- [x] `keseimbangan-jenis-01` Menjodohkan keadaan (bola di mangkuk, di puncak, di lantai) dengan stabil/labil/netral · **D** · JD · gambar
- [x] `keseimbangan-jenis-02` Benda tidak terguling selama proyeksi titik berat di dalam alas · **M** · KO · gambar
- [x] `keseimbangan-jenis-03` Sudut kemiringan maksimum sebelum benda terguling, tan θ = (b/2)/h (h = tinggi titik berat) · **M** · IS · gambar
- [x] `keseimbangan-jenis-04` Setengah bola + kerucut: syarat stabil h < √3 R · **L** · UR · gambar · [OSN-K]
- [x] `keseimbangan-jenis-05` Setengah bola + silinder: syarat stabil h < R/√2 · **L** · UR · gambar
- [x] `keseimbangan-jenis-06` Tumpukan balok menjorok (pengayaan): jorokan maksimum L/2, L/4, L/6, … · **H** · UR · gambar · [OSN-K]
- [x] `keseimbangan-jenis-07` Menara Pisa dan boneka "tak bisa jatuh" · **M** · KO · gambar
- [x] `keseimbangan-jenis-08` Pernyataan tentang jenis keseimbangan dan perubahan energi potensial · **M** · BS
- [x] `keseimbangan-jenis-09` Urutkan kestabilan beberapa benda/kendaraan · **M** · RK · gambar
- [x] `keseimbangan-jenis-10` Stabilitas bus tingkat/kapal: pernyataan yang benar · **M** · PGK · gambar · [AKM]

---

## C. ELASTISITAS (`elastisitas`)

### C1. Tegangan, regangan, modulus Young (`tegangan`)

- [x] `elastisitas-tegangan-01` Tegangan σ = F/A (penampang lingkaran, konversi mm² → m²) · **D** · IS
- [x] `elastisitas-tegangan-02` Regangan ε = ΔL/L₀ · **D** · IS
- [x] `elastisitas-tegangan-03` Modulus Young dari F, A, L₀, ΔL · **D** · IS
- [x] `elastisitas-tegangan-04` Pertambahan panjang ΔL = FL₀/(AE) · **M** · UR · gambar
- [x] `elastisitas-tegangan-05` Perbandingan dua kawat (bahan, panjang, diameter berbeda) · **M** · PG · [SNBT]
- [x] `elastisitas-tegangan-06` Diameter minimum agar tidak melampaui batas elastis · **L** · UR
- [x] `elastisitas-tegangan-07` Beban maksimum dari tegangan patah · **M** · IS
- [x] `elastisitas-tegangan-08` Menjodohkan besaran (σ, ε, E) dengan satuan dan dimensinya · **D** · JD
- [x] `elastisitas-tegangan-09` Kawat panjang menggantung karena beratnya sendiri (pengayaan), ΔL = ρgL²/(2E) · **H** · PB · [OSN-K]
- [x] `elastisitas-tegangan-10` Dua kawat berbeda disambung seri menahan beban: ΔL total · **L** · UR · gambar
- [x] `elastisitas-tegangan-11` Batang digantung dua kawat berbeda bahan: posisi beban agar tetap horizontal · **H** · UR · gambar · [OSN-K]
- [x] `elastisitas-tegangan-12` Senar gitar/piano ditegangkan · **M** · SC
- [x] `elastisitas-tegangan-13` Pernyataan tentang tegangan, regangan, dan modulus (E tidak bergantung dimensi) · **D** · BS
- [x] `elastisitas-tegangan-14` Data percobaan beban vs ΔL kawat → modulus Young · **L** · DP · grafik
- [x] `elastisitas-tegangan-15` Urutkan pertambahan panjang beberapa kawat · **M** · RK

### C2. Grafik tegangan–regangan (`kurva`)

- [x] `elastisitas-kurva-01` Menjodohkan titik/daerah pada grafik (batas proporsional, batas elastis, titik luluh, plastis, patah) · **D** · JD · grafik
- [x] `elastisitas-kurva-02` Membaca modulus Young dari kemiringan grafik σ–ε · **M** · GR · grafik
- [x] `elastisitas-kurva-03` Membandingkan dua bahan dari grafik (lebih kaku, lebih kuat, lebih ulet) · **M** · PGK · grafik · [AKM]
- [x] `elastisitas-kurva-04` Bahan ulet vs getas · **D** · KO · grafik
- [x] `elastisitas-kurva-05` Pernyataan tentang grafik tegangan–regangan · **M** · BS · grafik
- [x] `elastisitas-kurva-06` Grafik F–ΔL vs σ–ε: kemiringan F–ΔL = EA/L₀ · **L** · GR · grafik
- [x] `elastisitas-kurva-07` Beban dilepas di daerah plastis: deformasi permanen · **L** · KO · grafik

### C3. Hukum Hooke (`hooke`)

- [x] `elastisitas-hooke-01` F = kΔx · **D** · IS
- [x] `elastisitas-hooke-02` Menentukan k dari grafik F–Δx · **D** · GR · grafik
- [x] `elastisitas-hooke-03` Kawat sebagai pegas, k = EA/L₀ · **M** · IS
- [x] `elastisitas-hooke-04` Data percobaan → k dengan regresi linear · **M** · DP · grafik
- [x] `elastisitas-hooke-05` Batas berlakunya hukum Hooke (grafik mulai melengkung) · **M** · KO · grafik
- [x] `elastisitas-hooke-06` Panjang akhir pegas (bukan pertambahan panjang) · **D** · PG
- [x] `elastisitas-hooke-07` Satuan k dan konversi N/cm → N/m · **D** · IS
- [x] `elastisitas-hooke-08` Pegas ditarik di kedua ujung dengan gaya F: gaya pegas F, bukan 2F · **L** · KO · gambar
- [x] `elastisitas-hooke-09` Urutkan konstanta beberapa pegas dari grafik F–Δx · **D** · RK · grafik
- [x] `elastisitas-hooke-10` Penurunan k = EA/L₀ dari modulus Young · **M** · PB

### C4. Susunan pegas (`susunan`)

- [x] `elastisitas-susunan-01` Dua pegas seri · **D** · IS · gambar
- [x] `elastisitas-susunan-02` Dua pegas paralel · **D** · IS · gambar
- [x] `elastisitas-susunan-03` Campuran: paralel lalu seri · **M** · UR · gambar · [SNBT]
- [x] `elastisitas-susunan-04` Campuran kompleks 4–5 pegas · **L** · UR · gambar
- [x] `elastisitas-susunan-05` n pegas identik seri vs paralel · **D** · PG · gambar
- [x] `elastisitas-susunan-06` Pegas dipotong menjadi n bagian sama, k' = nk · **M** · IS
- [x] `elastisitas-susunan-07` Pegas dipotong lalu potongannya disusun paralel · **L** · UR · gambar
- [x] `elastisitas-susunan-08` Pertambahan panjang tiap pegas dalam susunan seri · **M** · UR · gambar
- [x] `elastisitas-susunan-09` Gaya pada tiap pegas dalam susunan paralel (k berbeda, batang tetap horizontal) · **M** · UR · gambar
- [x] `elastisitas-susunan-10` Paralel dengan beban tidak di tengah: posisi beban agar batang horizontal · **H** · UR · gambar · [OSN-K]
- [x] `elastisitas-susunan-11` Menjodohkan gambar susunan dengan k totalnya · **M** · JD · gambar
- [x] `elastisitas-susunan-12` Urutkan k total beberapa susunan · **M** · RK · gambar
- [x] `elastisitas-susunan-13` Pembuktian rumus seri, 1/k = 1/k₁ + 1/k₂ · **M** · PB
- [x] `elastisitas-susunan-14` Benda di antara dua pegas yang terikat ke dinding: mengapa setara paralel · **L** · KO · gambar
- [x] `elastisitas-susunan-15` Data percobaan pegas tunggal, seri, paralel → bandingkan k · **L** · DP · grafik

### C5. Pegas dalam kondisi khusus (`khusus`)

- [x] `elastisitas-khusus-01` Pegas vertikal dengan beban: posisi keseimbangan · **D** · IS · gambar
- [x] `elastisitas-khusus-02` Pegas di bidang miring licin, Δx = mg sin θ / k · **M** · IS · gambar
- [x] `elastisitas-khusus-03` Pegas dalam lift dipercepat ke atas/ke bawah · **M** · UR · gambar · [SNBT]
- [x] `elastisitas-khusus-04` Neraca pegas dalam lift: berat semu · **M** · SC · gambar
- [x] `elastisitas-khusus-05` Dua beban dan dua pegas digantung berurutan · **L** · UR · gambar
- [x] `elastisitas-khusus-06` Pegas di bidang miring kasar: rentang posisi seimbang karena gesek statis · **H** · UR · gambar · [OSN-K]
- [x] `elastisitas-khusus-07` Timbangan badan di dalam lift: pernyataan yang benar · **M** · PGK · gambar · [AKM]

### C6. Energi potensial pegas (`energi`)

- [x] `elastisitas-energi-01` Ep = ½kx² · **D** · IS
- [x] `elastisitas-energi-02` Ep = ½FΔx dari gaya dan pertambahan panjang · **D** · IS
- [x] `elastisitas-energi-03` Usaha dari x₁ ke x₂: ½k(x₂² − x₁²), bukan ½k(x₂ − x₁)² · **M** · UR
- [x] `elastisitas-energi-04` Luas di bawah grafik F–x (termasuk grafik tidak linear) · **M** · GR · grafik
- [x] `elastisitas-energi-05` Energi per satuan volume ½σε (pengayaan) · **L** · IS
- [x] `elastisitas-energi-06` Pegas melontarkan balok di lantai licin: kecepatan lepas · **M** · IS · gambar
- [x] `elastisitas-energi-07` Pelontar pegas ke bidang miring: jarak/tinggi maksimum · **L** · UR · gambar
- [x] `elastisitas-energi-08` Benda dijatuhkan ke pegas: kompresi maksimum · **L** · UR · gambar · [SNBT]
- [x] `elastisitas-energi-09` Pegas melontarkan balok di lantai kasar: jarak berhenti · **L** · UR · gambar
- [x] `elastisitas-energi-10` Ketapel: energi karet → kecepatan batu (karet dianggap pegas, pendekatan) · **M** · SC · gambar
- [x] `elastisitas-energi-11` Kecepatan maksimum benda yang jatuh ke pegas (terjadi di x = mg/k) · **H** · UR · gambar · [OSN-K]
- [x] `elastisitas-energi-12` Energi pegas seri vs paralel pada gaya yang sama · **L** · KO
- [x] `elastisitas-energi-13` Pernyataan tentang energi potensial pegas · **D** · BS
- [x] `elastisitas-energi-14` Urutkan energi potensial beberapa pegas · **M** · RK · grafik

### C7. Getaran pegas (`getaran`)

- [x] `elastisitas-getaran-01` Periode dan frekuensi, T = 2π√(m/k) · **D** · IS
- [x] `elastisitas-getaran-02` Periode susunan seri/paralel · **M** · IS · gambar
- [x] `elastisitas-getaran-03` Perbandingan periode jika m atau k diubah · **D** · PG
- [x] `elastisitas-getaran-04` Data T² vs m → k dengan regresi · **L** · DP · grafik
- [x] `elastisitas-getaran-05` Grafik x–t: membaca amplitudo dan periode · **M** · GR · grafik
- [x] `elastisitas-getaran-06` Pegas dipotong: periode baru · **M** · IS
- [x] `elastisitas-getaran-07` Periode tidak bergantung pada amplitudo maupun g · **M** · KO
- [x] `elastisitas-getaran-08` Penurunan T = 2π√(m/k) dari a = −(k/m)x · **L** · PB
- [x] `elastisitas-getaran-09` Suspensi mobil: frekuensi getar setelah penumpang naik · **M** · SC · gambar

### C8. Pengayaan (`pengayaan`)

- [x] `elastisitas-pengayaan-01` Modulus geser, G = (F/A)/(Δx/h) · **L** · IS · gambar
- [x] `elastisitas-pengayaan-02` Modulus bulk, B = −Δp/(ΔV/V) · **L** · IS
- [x] `elastisitas-pengayaan-03` Rasio Poisson: perubahan diameter kawat yang ditarik · **H** · UR
- [x] `elastisitas-pengayaan-04` Tegangan termal rel kereta, σ = EαΔT · **L** · SC · gambar
- [x] `elastisitas-pengayaan-05` Menjodohkan jenis modulus dengan jenis deformasinya · **M** · JD · gambar
- [x] `elastisitas-pengayaan-06` Elastisitas tulang dan otot: tegangan pada tulang paha · **M** · SC

### C9. Aplikasi kontekstual (`konteks`)

- [x] `elastisitas-konteks-01` Suspensi motor: turunnya jok saat diduduki · **D** · SC · gambar
- [x] `elastisitas-konteks-02` Bungee jumping: panjang tali maksimum agar tidak menyentuh tanah · **H** · UR · gambar · [OSN-K]
- [x] `elastisitas-konteks-03` Tali panjat dinamis: gaya maksimum saat menahan jatuh (energi) · **L** · SC · gambar
- [x] `elastisitas-konteks-04` Kabel lift/jembatan: diameter minimum dengan faktor keamanan · **L** · SC
- [x] `elastisitas-konteks-05` Kasur pegas: n pegas paralel menopang orang · **M** · SC · gambar
- [x] `elastisitas-konteks-06` Kalibrasi skala timbangan pegas dari data · **M** · DP · grafik
- [x] `elastisitas-konteks-07` Memilih bahan berdasarkan tabel E dan tegangan patah · **M** · PGK · [AKM]
- [x] `elastisitas-konteks-08` Karet ketapel bukan pegas ideal (grafik melengkung, histeresis) · **L** · KO · grafik

---

## D. Generator kuis (≥ 4 per subtopik)

Semua angka acak dibuat "bersih" dan divalidasi (tanpa pembagi nol, akar negatif, sudut tak valid). Diuji 500× per generator.

| Subtopik                | Generator                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| rotasi/torsi            | τ = rF sin θ · torsi resultan batang (2–3 gaya) · gaya agar Στ = 0 · lengan momen              |
| rotasi/inersia          | sistem partikel · benda tegar dari tabel · sumbu sejajar · benda gabungan · urutkan I (RK)     |
| rotasi/kinematika       | rpm ↔ rad/s · GMBB ω/θ · jumlah putaran pengereman · a total · roda bersinggungan              |
| rotasi/newton           | α = τ/I · katrol bermassa satu beban · Atwood katrol bermassa · meja + katrol · silinder jatuh |
| rotasi/gelinding        | a bidang miring · gaya gesek perlu · μ minimum · balapan (RK) · waktu tempuh                   |
| rotasi/energi           | EK rotasi · v dasar bidang miring · W = τΔθ · P = τω · rasio EK (PG)                           |
| rotasi/momentum         | L = Iω · skater · piringan digabung + ΔEK · impuls sudut · benda jatuh ke piringan             |
| rotasi/grafik           | luas ω–t · kemiringan ω–t · luas τ–t · B–S konseptual                                          |
| keseimbangan/syarat     | B–S syarat · gaya penyeimbang · pilih poros (PG) · PGK                                         |
| keseimbangan/partikel   | dua tali simetris · tali horizontal + miring · Lami · bidang miring + tali                     |
| keseimbangan/batang     | normal dua penyangga · jungkat-jungkit · orang berjalan di papan · papan menonjol              |
| keseimbangan/engsel     | T tali batang horizontal · gaya engsel · bisep · beban maksimum T_max                          |
| keseimbangan/tangga     | μ minimum · sudut minimum · posisi orang maksimum · gaya dinding                               |
| keseimbangan/guling     | tinggi dorong maksimum · terguling vs tergelincir · gaya menggulingkan · roda anak tangga      |
| keseimbangan/tuas       | gaya kuasa tuas · jenis tuas (PG) · KM katrol · takal                                          |
| keseimbangan/titikberat | sistem partikel · bidang gabungan L/T · bidang berlubang · bangun ruang gabungan               |
| keseimbangan/jenis      | jenis keseimbangan (PG) · sudut terguling · syarat stabil setengah bola + kerucut · RK         |
| elastisitas/tegangan    | σ · ε · E · ΔL · perbandingan dua kawat · diameter minimum                                     |
| elastisitas/kurva       | E dari kemiringan · identifikasi daerah (PG) · B–S · bandingkan bahan                          |
| elastisitas/hooke       | F = kΔx · k dari grafik · k = EA/L₀ · panjang akhir                                            |
| elastisitas/susunan     | seri · paralel · campuran · pegas dipotong · Δx tiap pegas                                     |
| elastisitas/khusus      | pegas vertikal · bidang miring · lift · neraca dalam lift                                      |
| elastisitas/energi      | ½kx² · usaha x₁→x₂ · pelontar · kompresi maksimum benda jatuh                                  |
| elastisitas/getaran     | T dan f · susunan · perbandingan T · pegas dipotong                                            |
| elastisitas/pengayaan   | modulus geser · bulk · tegangan termal · Poisson                                               |
| elastisitas/konteks     | suspensi · kasur pegas · kabel faktor keamanan · ketapel                                       |

## E. Pemetaan lab ↔ soal

| Lab                      | Preset soal                                        |
| ------------------------ | -------------------------------------------------- |
| Kunci pas & torsi        | rotasi-torsi-02, -05, -12, -14                     |
| Momen inersia builder    | rotasi-inersia-02, -03, -10, -15                   |
| Katrol bermassa          | rotasi-newton-03, -04, -05, -06                    |
| Balapan menggelinding    | rotasi-gelinding-02, -04, -09; rotasi-energi-04    |
| Kursi putar/skater       | rotasi-momentum-04, -05, -12                       |
| Jungkat-jungkit/batang   | keseimbangan-batang-01 s.d. -05                    |
| Batang berengsel + tali  | keseimbangan-engsel-01, -02, -04, -09              |
| Tangga                   | keseimbangan-tangga-01 s.d. -04                    |
| Pencari titik berat      | keseimbangan-titikberat-08, -11, -13, -21          |
| Tergelincir vs terguling | keseimbangan-guling-01, -02, -07                   |
| Uji tarik virtual        | elastisitas-tegangan-04, -06; elastisitas-kurva-01 |
| Percobaan hukum Hooke    | elastisitas-hooke-02, -04; elastisitas-konteks-06  |
| Susunan pegas builder    | elastisitas-susunan-01 s.d. -04, -08               |
| Pelontar pegas           | elastisitas-energi-06, -07, -09                    |
| Osilasi pegas            | elastisitas-getaran-01, -02, -05                   |

## F. Ringkasan cakupan

Dihitung otomatis dari daftar di atas (jumlah bentuk soal per level dan format).

| Materi          | Bentuk soal |   D |   M |   L |   H |  PG | PGK |  BS |  JD |  IS |  UR |  SC |  GR |  DP |  KO |  PB |  RK | Gambar | Grafik |
| --------------- | ----------: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | -----: | -----: |
| Dinamika Rotasi |         117 |  28 |  50 |  28 |  11 |   4 |   4 |   3 |   4 |  26 |  38 |   7 |   7 |   2 |  11 |   5 |   6 |     70 |      9 |
| Keseimbangan    |          98 |  21 |  44 |  25 |   8 |   4 |   3 |   3 |   4 |  22 |  34 |   6 |   2 |   3 |  10 |   3 |   4 |     89 |      3 |
| Elastisitas     |          91 |  22 |  38 |  24 |   7 |   4 |   3 |   3 |   4 |  21 |  20 |  10 |   5 |   5 |   8 |   4 |   4 |     38 |     19 |

**Total: 306 bentuk soal** (Dinamika Rotasi 117, Keseimbangan 98, Elastisitas 91).

Subtopik: Dinamika Rotasi 8, Keseimbangan 9, Elastisitas 9.

Aturan yang sudah dicek: id unik, nomor urut kontinu per subtopik, setiap materi ≥ 60 bentuk soal, memakai keempat level dan kedua belas format.

## G. Penurunan rumus (revisi #5)

Rumus kunci yang punya penurunan langkah demi langkah (`src/content/<materi>/turunan.ts`, tautan `#/<materi>/turunan/<id>`). Dicentang = rumus akhir cocok dengan tabel rumus, cek dimensi ada, dan cek numerik independen lolos di `tests/turunan.test.ts`. `+K` = ada versi kalkulus (pengayaan).

### Dinamika Rotasi

- [x] `rotasi-v-omega-r` Kecepatan linear · subtopik `kinematika`
- [x] `rotasi-at-alpha-r` Percepatan tangensial · subtopik `kinematika`
- [x] `rotasi-as-omega2r` Percepatan sentripetal · subtopik `kinematika` · +K
- [x] `rotasi-sumbu-sejajar` Teorema sumbu sejajar · subtopik `inersia`
- [x] `rotasi-batang-ujung` Momen inersia batang (sumbu di ujung) · subtopik `inersia` · +K
- [x] `rotasi-newton-rotasi` Hukum II Newton rotasi · subtopik `newton`
- [x] `rotasi-atwood` Katrol bermassa (Atwood) · subtopik `newton`
- [x] `rotasi-gelinding-a` Percepatan menggelinding · subtopik `gelinding`
- [x] `rotasi-gelinding-fs` Gaya gesek menggelinding · subtopik `gelinding`
- [x] `rotasi-gelinding-mu` Syarat menggelinding tanpa slip · subtopik `gelinding`
- [x] `rotasi-ek-rot` Energi kinetik rotasi · subtopik `energi`
- [x] `rotasi-v-dasar` Kelajuan di dasar bidang miring · subtopik `energi`
- [x] `rotasi-usaha` Usaha rotasi · subtopik `energi`
- [x] `rotasi-daya` Daya rotasi · subtopik `energi`
- [x] `rotasi-kekekalan-l` Kekekalan momentum sudut · subtopik `momentum`

### Keseimbangan

- [x] `kes-syarat` Syarat keseimbangan rotasi · subtopik `syarat`
- [x] `kes-lami` Aturan Lami · subtopik `partikel`
- [x] `kes-tangga-mu` Tangga (dinding licin) · subtopik `tangga`
- [x] `kes-gelincir` Mulai tergelincir · subtopik `guling`
- [x] `kes-guling` Mulai terguling (kotak homogen) · subtopik `guling`
- [x] `kes-segitiga` Bidang segitiga · subtopik `titikberat` · +K
- [x] `kes-setengah-lingkaran` Bidang setengah lingkaran · subtopik `titikberat` · +K
- [x] `kes-busur` Busur setengah lingkaran · subtopik `titikberat` · +K
- [x] `kes-lubang` Bidang berlubang (pengurangan) · subtopik `titikberat`

### Elastisitas

- [x] `ela-delta-l` Pertambahan panjang kawat · subtopik `tegangan`
- [x] `ela-k-kawat` Konstanta kawat · subtopik `hooke`
- [x] `ela-seri` Pegas seri · subtopik `susunan`
- [x] `ela-paralel` Pegas paralel · subtopik `susunan`
- [x] `ela-potong` Pegas dipotong n bagian · subtopik `susunan`
- [x] `ela-ep` Energi potensial pegas · subtopik `energi` · +K
- [x] `ela-u` Energi per volume · subtopik `energi`
- [x] `ela-periode` Periode getaran pegas · subtopik `getaran` · +K
