/** C7. Getaran pegas — 9 bentuk soal (docs/outline-bank-soal.md). */
import { linreg, type Pt } from '../../../core/plot';
import type { Example } from '../../types';

const r = String.raw;
const PI = Math.PI;
const g = 10;
const per = (m: number, k: number) => 2 * PI * Math.sqrt(m / k);

// elastisitas-getaran-01 (preset lab Osilasi pegas): m = 0,4 kg, k = 40 N/m, A = 3 cm
const M01 = 0.4;
const K01 = 40;
const T01 = per(M01, K01);

// elastisitas-getaran-02 (preset lab Osilasi pegas): k1 = 50 N/m, k2 = 200 N/m, m = 0,4 kg
const K1_02 = 50;
const K2_02 = 200;
const M02 = 0.4;
const KS02 = 1 / (1 / K1_02 + 1 / K2_02);
const KP02 = K1_02 + K2_02;

// elastisitas-getaran-04: data T terhadap m
const M04 = [0.1, 0.2, 0.3, 0.4, 0.5];
const T04 = [0.47, 0.64, 0.79, 0.9, 1.0];
const P04: Pt[] = M04.map((m, i) => [m, T04[i] ** 2]);
const F04 = linreg(P04);
const K04 = (4 * PI ** 2) / F04.m;
const fmt2 = (x: number) => x.toFixed(2).replace('.', ',');
const fmt3 = (x: number) => x.toFixed(3).replace('.', ',');

// elastisitas-getaran-05 (preset lab Osilasi pegas): m = 0,2 kg, A = 5 cm, T = 0,4 s → k = 5π² N/m
const M05 = 0.2;
const A05 = 0.05;
const T05 = 0.4;
const K05 = (4 * PI ** 2 * M05) / T05 ** 2;

// elastisitas-getaran-09: mobil
const M09 = 1200;
const K09 = 4 * 30000;
const DM09 = 4 * 75;

export const SOAL: Example[] = [
  {
    id: 'elastisitas-getaran-01',
    sub: 'getaran',
    lv: 1,
    form: 'IS',
    type: 'Periode dan frekuensi getaran pegas',
    q: r`Sebuah beban bermassa $400\un{g}$ digantung pada pegas yang konstantanya $40\Npm$. Beban ditarik ke bawah sejauh $3\un{cm}$ dari posisi seimbang lalu dilepas sehingga bergetar naik-turun. Tentukan periode dan frekuensi getarannya, serta banyak getaran yang terjadi dalam $10\un{s}$.`,
    known: [
      [r`Massa beban $m$`, r`$400\un{g} = 0{,}4\un{kg}$`],
      [r`Konstanta pegas $k$`, r`$40\Npm$`],
      [r`Amplitudo $A$`, r`$3\un{cm}$ (tidak diperlukan untuk periode)`],
      [r`Selang waktu $t$`, r`$10\un{s}$`],
    ],
    asked: [r`Periode $T$`, r`Frekuensi $f$`, r`Banyak getaran $n$ dalam $10\un{s}$`],
    steps: [
      r`$T = 2\pi\sqrt{\dfrac{m}{k}} = 2\pi\sqrt{\dfrac{0{,}4}{40}} = 2\pi\sqrt{0{,}01} = 2\pi(0{,}1) = 0{,}2\pi\un{s} \approx 0{,}628\un{s}$`,
      r`$f = \dfrac{1}{T} = \dfrac{1}{0{,}2\pi} = \dfrac{5}{\pi}\un{Hz} \approx 1{,}59\un{Hz}$`,
      r`$n = f\,t = (1{,}59\un{Hz})(10\un{s}) \approx 15{,}9$ getaran (hampir 16 getaran penuh).`,
    ],
    answer: r`$T = 0{,}2\pi\un{s} \approx 0{,}628\un{s}$, $f = 5/\pi\un{Hz} \approx 1{,}59\un{Hz}$, dan sekitar $15{,}9$ getaran dalam $10\un{s}$.`,
    numeric: { value: 0.628, unit: 's' },
    check: [
      { value: T01, expect: 0.628, label: 'T' },
      { value: 1 / T01, expect: 1.59, label: 'f' },
      { value: (1 / T01) * 10, expect: 15.9, label: 'n' },
    ],
    quick: r`Satuan: $\sqrt{\un{kg}/(\un{N/m})} = \sqrt{\un{kg\,m}/(\un{kg\,m/s^2})} = \un{s}$ ✓. Bentuk lain: $\omega = \sqrt{k/m} = 10\rads$, jadi $T = 2\pi/\omega = 0{,}628\un{s}$ ✓.`,
    mistakes: r`Memakai massa dalam gram ($m = 400$) sehingga $T \approx 19{,}9\un{s}$, atau menganggap amplitudo $3\un{cm}$ ikut memengaruhi periode.`,
  },
  {
    id: 'elastisitas-getaran-02',
    sub: 'getaran',
    lv: 2,
    form: 'IS',
    type: 'Periode beban pada susunan pegas seri dan paralel',
    q: r`Dua pegas dengan $k_1 = 50\Npm$ dan $k_2 = 200\Npm$ dipakai untuk menggantung beban $0{,}4\un{kg}$ dengan dua cara seperti gambar: (a) disusun seri, (b) disusun paralel dengan batang penghubung ringan yang tetap mendatar. Beban disimpangkan sedikit lalu dilepas. Tentukan periode getaran pada masing-masing susunan dan perbandingannya.`,
    scene: {
      aria: 'Kiri: dua pegas k1 dan k2 disambung seri menggantung beban m. Kanan: dua pegas k1 dan k2 berdampingan (paralel) menggantung batang ringan yang memikul beban m.',
      r: [-1.2, 4.6, -3.6, 0.6],
      items: [
        { t: 'ceiling', y: 0, x0: -0.6, x1: 0.6 },
        { t: 'spring', a: [0, 0], b: [0, -1.1], coils: 8, label: r`k_1` },
        { t: 'point', p: [0, -1.1] },
        { t: 'spring', a: [0, -1.1], b: [0, -2.2], coils: 8, label: r`k_2` },
        { t: 'block', c: [0, -2.5], w: 0.6, h: 0.6, label: 'm' },
        { t: 'label', p: [0, -3.3], tex: '(a) seri' },
        { t: 'ceiling', y: 0, x0: 2.4, x1: 4 },
        { t: 'spring', a: [2.7, 0], b: [2.7, -1.5], coils: 9, label: r`k_1` },
        { t: 'spring', a: [3.7, 0], b: [3.7, -1.5], coils: 9, label: r`k_2` },
        { t: 'rod', a: [2.55, -1.5], b: [3.85, -1.5], w: 8 },
        {
          t: 'rope',
          pts: [
            [3.2, -1.5],
            [3.2, -2.2],
          ],
        },
        { t: 'block', c: [3.2, -2.5], w: 0.6, h: 0.6, label: 'm' },
        { t: 'label', p: [3.2, -3.3], tex: '(b) paralel' },
      ],
    },
    known: [
      [r`$k_1,\ k_2$`, r`$50\Npm$ dan $200\Npm$`],
      [r`Massa beban $m$`, r`$0{,}4\un{kg}$`],
    ],
    asked: [r`Periode seri $T_s$ dan paralel $T_p$`, r`Perbandingan $T_s : T_p$`],
    steps: [
      r`Seri: $\dfrac{1}{k_s} = \dfrac{1}{50} + \dfrac{1}{200} = \dfrac{4 + 1}{200} \Rightarrow k_s = 40\Npm$`,
      r`$T_s = 2\pi\sqrt{\dfrac{0{,}4}{40}} = 2\pi(0{,}1) = 0{,}2\pi \approx 0{,}628\un{s}$`,
      r`Paralel: $k_p = 50 + 200 = 250\Npm$`,
      r`$T_p = 2\pi\sqrt{\dfrac{0{,}4}{250}} = 2\pi\sqrt{0{,}0016} = 2\pi(0{,}04) = 0{,}08\pi \approx 0{,}251\un{s}$`,
      r`$\dfrac{T_s}{T_p} = \sqrt{\dfrac{k_p}{k_s}} = \sqrt{\dfrac{250}{40}} = \sqrt{6{,}25} = 2{,}5$`,
    ],
    answer: r`$T_s \approx 0{,}628\un{s}$, $T_p \approx 0{,}251\un{s}$, dan $T_s : T_p = 5 : 2$.`,
    numeric: { value: 0.628, unit: 's' },
    check: [
      { value: KS02, expect: 40, label: 'k_s' },
      { value: per(M02, KS02), expect: 0.628, label: 'T_s' },
      { value: per(M02, KP02), expect: 0.251, label: 'T_p' },
      { value: per(M02, KS02) / per(M02, KP02), expect: 2.5, label: 'T_s/T_p' },
    ],
    quick: r`Seri lebih lunak daripada pegas terlunak ($40 < 50$), paralel lebih kaku daripada pegas terkaku ($250 > 200$) ✓. Pegas lebih lunak → getaran lebih lambat → periode seri lebih panjang ✓.`,
    mistakes: r`Menjumlahkan $k$ pada susunan seri (rumus paralel), atau lupa akar sehingga perbandingannya ditulis $6{,}25$.`,
  },
  {
    id: 'elastisitas-getaran-03',
    sub: 'getaran',
    lv: 1,
    form: 'PG',
    type: 'Perbandingan periode bila m dan k diubah',
    q: r`Beban bermassa $m$ yang digantung pada pegas dengan konstanta $k$ bergetar dengan periode $T$. Jika massa beban dijadikan $2m$ dan pegasnya diganti pegas lain yang konstantanya $\tfrac12 k$, periode getarannya menjadi …`,
    opts: [r`$\tfrac12 T$`, r`$T$`, r`$\sqrt2\,T$`, r`$2T$`, r`$4T$`],
    ans: 3,
    known: [
      [r`Massa`, r`$m \to 2m$`],
      [r`Konstanta pegas`, r`$k \to \tfrac12 k$`],
    ],
    asked: [r`Periode baru $T'$`],
    steps: [
      r`$T \propto \sqrt{\dfrac{m}{k}}$, sehingga $\dfrac{T'}{T} = \sqrt{\dfrac{m'/k'}{m/k}} = \sqrt{\dfrac{2m}{m}\cdot\dfrac{k}{\tfrac12 k}} = \sqrt{2 \times 2} = 2$`,
      r`$T' = 2T$`,
    ],
    answer: r`<b>D.</b> $2T$`,
    check: [{ value: Math.sqrt((2 / 1) * (1 / 0.5)), expect: 2, label: "T'/T" }],
    quick: r`Kedua perubahan sama-sama memperlambat getaran (beban lebih berat, pegas lebih lunak), jadi periode pasti bertambah. Opsi A dan B langsung gugur ✓.`,
    mistakes: r`Lupa akar sehingga memilih $4T$ (opsi E), atau menganggap "massa dua kali dan $k$ setengah kali saling meniadakan" sehingga memilih $T$.`,
  },
  {
    id: 'elastisitas-getaran-04',
    sub: 'getaran',
    lv: 3,
    form: 'DP',
    type: 'Data T² terhadap m → konstanta pegas dengan regresi',
    q: r`Dalam percobaan getaran pegas, beberapa beban digantung bergantian pada pegas yang sama. Untuk tiap beban, waktu 10 getaran diukur dengan stopwatch lalu dibagi 10 sehingga diperoleh periode $T$:
<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>$m$ (kg)</th>${M04.map((m) => `<td>${fmt2(m)}</td>`).join('')}</tr></thead><tbody><tr><th>$T$ (s)</th>${T04.map((t) => `<td>${fmt2(t)}</td>`).join('')}</tr><tr><th>$T^2$ (s²)</th>${P04.map(([, y]) => `<td>${fmt3(y)}</td>`).join('')}</tr></tbody></table></div>
Buat grafik $T^2$ terhadap $m$, tentukan kemiringannya dengan regresi linear, lalu hitung konstanta pegas. Mengapa garisnya tidak tepat melalui titik asal?`,
    plot: {
      aria: 'Data T kuadrat terhadap m: lima titik hampir segaris dari (0,1; 0,22) sampai (0,5; 1,00), garis terbaik berkemiringan sekitar 1,96 s²/kg dan memotong sumbu T² sedikit di atas nol',
      x: { label: 'm', unit: 'kg', min: 0, max: 0.6 },
      y: { label: r`T^2`, unit: 's^2', min: 0, max: 1.2 },
      series: [
        { kind: 'scatter', pts: P04, label: 'Data' },
        { kind: 'regression', pts: P04, label: 'Garis lurus terbaik', color: 'var(--fF)' },
      ],
    },
    known: [
      [r`Data`, r`lima pasang $(m, T^2)$ pada tabel`],
      [r`Model`, r`$T^2 = \dfrac{4\pi^2}{k}\,m$`],
    ],
    asked: [r`Kemiringan grafik $T^2$–$m$`, r`Konstanta pegas $k$`],
    steps: [
      r`Kuadratkan rumus periode: $T^2 = \dfrac{4\pi^2}{k}\,m$. Jadi grafik $T^2$ terhadap $m$ berupa garis lurus dengan kemiringan $\dfrac{4\pi^2}{k}$.`,
      r`Regresi linear lima data memberi kemiringan $\approx 1{,}96\un{s^2/kg}$ dan titik potong $\approx 0{,}025\un{s^2}$.`,
      r`$k = \dfrac{4\pi^2}{\text{kemiringan}} = \dfrac{39{,}48}{1{,}96} \approx 20{,}2\Npm$`,
      r`Titik potong kecil tetapi positif: pegas sendiri punya massa dan ikut bergetar, sehingga massa yang "dirasakan" sedikit lebih besar daripada $m$. Kira-kira $m_\text{ef} = \dfrac{0{,}025}{1{,}96} \approx 0{,}013\un{kg}$ (sekitar sepertiga massa pegas).`,
    ],
    answer: r`Kemiringan $\approx 1{,}96\un{s^2/kg}$, sehingga $k \approx 20\Npm$. Garis tidak melalui titik asal karena massa pegas ikut bergetar (dan ada ketidakpastian pengukuran waktu).`,
    numeric: { value: 20.2, unit: 'N/m', tol: 0.03 },
    check: [
      { value: F04.m, expect: 1.96, label: 'kemiringan' },
      { value: F04.b, expect: 0.025, label: 'titik potong', tol: 0.05 },
      { value: K04, expect: 20.2, label: 'k' },
      { value: (4 * PI ** 2 * M04[4]) / T04[4] ** 2, expect: 19.7, label: 'k dari satu titik' },
    ],
    quick: r`Cek kasar dengan satu titik: $m = 0{,}5\un{kg}$, $T = 1{,}00\un{s}$ → $k = 4\pi^2(0{,}5)/1 \approx 19{,}7\Npm$, dekat dengan hasil regresi ✓.`,
    mistakes: r`Menggambar $T$ (bukan $T^2$) terhadap $m$. Grafik $T$–$m$ melengkung ($T \propto \sqrt m$), sehingga kemiringannya tidak bermakna. Kesalahan lain: menganggap kemiringan sama dengan $k$, padahal kemiringan $= 4\pi^2/k$.`,
    tips: r`Mengukur waktu 10 getaran lalu membaginya dengan 10 mengurangi pengaruh waktu reaksi saat menekan stopwatch.`,
  },
  {
    id: 'elastisitas-getaran-05',
    sub: 'getaran',
    lv: 2,
    form: 'GR',
    type: 'Grafik x–t: amplitudo, periode, dan konstanta pegas',
    q: r`Grafik menunjukkan simpangan $x$ beban bermassa $0{,}2\un{kg}$ yang bergetar pada ujung pegas, diukur dari posisi seimbang. Dari grafik, tentukan (a) amplitudo, periode, dan frekuensi, (b) konstanta pegas, (c) kelajuan maksimum beban.`,
    plot: {
      aria: 'Grafik simpangan x terhadap waktu t berbentuk kosinus: mulai dari 5 cm pada t = 0, kembali ke puncak 5 cm pada t = 0,4 s dan 0,8 s, lembah −5 cm pada t = 0,2 s dan 0,6 s',
      x: { label: 't', unit: 's', min: 0, max: 1 },
      y: { label: 'x', unit: 'cm', min: -6, max: 6 },
      series: [{ kind: 'line', f: (t) => 100 * A05 * Math.cos((2 * PI * t) / T05), n: 300 }],
      annots: [{ x: 0.4, y: 5, label: r`(0{,}4\un{s};\ 5\un{cm})`, dy: -16 }],
    },
    known: [
      [r`Massa beban $m$`, r`$0{,}2\un{kg}$`],
      [r`Dari grafik`, r`puncak $x = 5\un{cm}$; puncak berulang pada $t = 0$, $0{,}4\un{s}$, $0{,}8\un{s}$`],
    ],
    asked: [r`$A$, $T$, $f$`, r`Konstanta pegas $k$`, r`Kelajuan maksimum $v_\text{maks}$`],
    steps: [
      r`(a) Amplitudo = simpangan terbesar: $A = 5\un{cm} = 0{,}05\un{m}$. Periode = jarak waktu antara dua puncak berurutan: $T = 0{,}4 - 0 = 0{,}4\un{s}$. Frekuensi $f = 1/T = 2{,}5\un{Hz}$.`,
      r`(b) Dari $T = 2\pi\sqrt{m/k}$: $k = \dfrac{4\pi^2 m}{T^2} = \dfrac{4\pi^2(0{,}2)}{(0{,}4)^2} = 5\pi^2 \approx 49{,}3\Npm$`,
      r`(c) $\omega = \dfrac{2\pi}{T} = 5\pi\rads$, sehingga $v_\text{maks} = \omega A = (5\pi)(0{,}05) = 0{,}25\pi \approx 0{,}785\ms$. Kelajuan maksimum terjadi saat beban melewati posisi seimbang ($x = 0$, misalnya $t = 0{,}1\un{s}$).`,
    ],
    answer: r`$A = 5\un{cm}$, $T = 0{,}4\un{s}$, $f = 2{,}5\un{Hz}$; $k = 5\pi^2 \approx 49{,}3\Npm$; $v_\text{maks} \approx 0{,}785\ms$.`,
    numeric: { value: 49.3, unit: 'N/m' },
    check: [
      { value: 1 / T05, expect: 2.5, label: 'f' },
      { value: K05, expect: 49.3, label: 'k' },
      { value: ((2 * PI) / T05) * A05, expect: 0.785, label: 'v maks' },
    ],
    quick: r`Cek balik: $2\pi\sqrt{0{,}2/49{,}3} \approx 0{,}400\un{s}$ ✓. Energi: $\tfrac12 kA^2 = \tfrac12(49{,}3)(0{,}05)^2 \approx 0{,}062\J$ sama dengan $\tfrac12 m v_\text{maks}^2 = \tfrac12(0{,}2)(0{,}785)^2 \approx 0{,}062\J$ ✓.`,
    mistakes: r`Membaca amplitudo sebagai jarak puncak ke lembah ($10\un{cm}$), atau membaca periode sebagai jarak puncak ke lembah ($0{,}2\un{s}$). Keduanya hanya setengah getaran.`,
  },
  {
    id: 'elastisitas-getaran-06',
    sub: 'getaran',
    lv: 2,
    form: 'IS',
    type: 'Pegas dipotong: periode baru',
    q: r`Sebuah beban yang digantung pada pegas bergetar dengan periode $0{,}8\un{s}$. Pegas itu kemudian dipotong menjadi empat bagian sama panjang, dan beban yang sama digantung pada salah satu potongan. Tentukan periode dan frekuensi getaran yang baru.`,
    known: [
      [r`Periode awal $T_0$`, r`$0{,}8\un{s}$`],
      [r`Jumlah potongan $n$`, r`$4$ (dipakai satu potongan)`],
    ],
    asked: [r`Periode baru $T'$`, r`Frekuensi baru $f'$`],
    steps: [
      r`Pegas utuh dapat dipandang sebagai 4 potongan identik yang disusun seri: $\dfrac{1}{k} = \dfrac{4}{k'} \Rightarrow k' = 4k$.`,
      r`$\dfrac{T'}{T_0} = \sqrt{\dfrac{k}{k'}} = \sqrt{\dfrac{1}{4}} = \dfrac12$`,
      r`$T' = \tfrac12(0{,}8) = 0{,}4\un{s}$ dan $f' = \dfrac{1}{0{,}4} = 2{,}5\un{Hz}$`,
    ],
    answer: r`$T' = 0{,}4\un{s}$ dan $f' = 2{,}5\un{Hz}$.`,
    numeric: { value: 0.4, unit: 's' },
    check: [
      { value: 0.8 / Math.sqrt(4), expect: 0.4, label: "T'" },
      { value: Math.sqrt(4) / 0.8, expect: 2.5, label: "f'" },
    ],
    quick: r`Potongan pegas lebih kaku (lilitannya lebih sedikit), jadi getarannya lebih cepat dan periodenya harus lebih kecil ✓.`,
    mistakes: r`Menganggap potongan pegas lebih lunak ($k' = k/4$) sehingga $T' = 1{,}6\un{s}$, atau lupa akar sehingga $T' = 0{,}2\un{s}$.`,
  },
  {
    id: 'elastisitas-getaran-07',
    sub: 'getaran',
    lv: 2,
    form: 'KO',
    type: 'Periode tidak bergantung pada amplitudo maupun g',
    q: r`Tiga percobaan memakai pegas dan beban yang sama: (1) di Bumi, beban disimpangkan $2\un{cm}$; (2) di Bumi, beban disimpangkan $4\un{cm}$; (3) di Bulan ($g \approx 1{,}6\mss$, pendekatan), beban disimpangkan $2\un{cm}$. Dinda berpendapat $T_2 > T_1$ karena beban menempuh jarak lebih jauh. Raka berpendapat $T_3 > T_1$ karena gravitasi Bulan lebih lemah. Siapa yang benar? Jelaskan.`,
    known: [],
    asked: [r`Urutan $T_1$, $T_2$, $T_3$ beserta alasannya`],
    steps: [
      r`<b>Amplitudo.</b> Pada simpangan $4\un{cm}$, gaya pemulih awal juga dua kali lebih besar ($F = -kx$), sehingga beban dipercepat lebih kuat dan bergerak lebih cepat. Jarak dua kali, laju rata-rata dua kali → waktunya sama. Itulah sebabnya $T = 2\pi\sqrt{m/k}$ tidak memuat $A$.`,
      r`<b>Gravitasi.</b> Gravitasi hanya menggeser posisi seimbang: di Bumi pegas memanjang $mg/k$, di Bulan lebih sedikit. Diukur dari posisi seimbang yang baru, gaya total pada beban tetap $-k\,y$ (berat dan gaya pegas awal saling meniadakan), jadi percepatannya tetap $a = -\tfrac{k}{m}y$.`,
      r`Karena $m$ dan $k$ sama pada ketiga percobaan, $T_1 = T_2 = T_3$. Dinda dan Raka sama-sama keliru.`,
      r`Bandingkan dengan bandul sederhana, $T = 2\pi\sqrt{L/g}$: di sana gaya pemulih berasal dari gravitasi, sehingga periode bandul memang lebih panjang di Bulan.`,
    ],
    answer: r`$T_1 = T_2 = T_3$. Periode getaran pegas hanya bergantung pada $m$ dan $k$, tidak pada amplitudo (selama masih dalam batas elastis) maupun pada $g$.`,
    quick: r`Kasus batas: tanpa gravitasi sama sekali (di stasiun luar angkasa), pegas mendatar tetap bergetar dengan $T = 2\pi\sqrt{m/k}$. Justru begitulah astronaut "menimbang" massa tubuhnya.`,
    mistakes: r`Menyamakan pegas dengan bandul. Pada bandul gravitasi adalah penyebab gaya pemulih, pada pegas gaya pemulihnya berasal dari pegas sendiri.`,
  },
  {
    id: 'elastisitas-getaran-08',
    sub: 'getaran',
    lv: 3,
    form: 'PB',
    type: 'Penurunan T = 2π√(m/k) dari a = −(k/m)x',
    q: r`Turunkan rumus periode getaran pegas $T = 2\pi\sqrt{m/k}$ mulai dari hukum Hooke dan hukum II Newton. Tunjukkan juga bahwa hasilnya sama untuk pegas vertikal.`,
    known: [
      [r`Hukum Hooke`, r`$F = -kx$ ($x$ diukur dari posisi seimbang)`],
      [r`Hukum II Newton`, r`$\Sigma F = ma$`],
    ],
    asked: [r`Bukti $T = 2\pi\sqrt{m/k}$`],
    steps: [
      r`<b>Pegas mendatar (lantai licin).</b> Satu-satunya gaya mendatar adalah gaya pegas: $ma = -kx \Rightarrow a = -\dfrac{k}{m}\,x$. Percepatan sebanding dengan simpangan dan arahnya selalu menuju posisi seimbang.`,
      r`<b>Pegas vertikal.</b> Di posisi seimbang $k\,\Delta x_0 = mg$. Bila beban berada $y$ di bawah posisi itu: $\Sigma F = mg - k(\Delta x_0 + y) = -ky$. Jadi $a = -\dfrac{k}{m}\,y$, bentuknya sama persis.`,
      r`<b>Bayangan gerak melingkar.</b> Titik yang bergerak melingkar beraturan (jari-jari $A$, kecepatan sudut $\omega$) memiliki proyeksi $x = A\cos\omega t$. Percepatan sentripetalnya $\omega^2 A$ menuju pusat, dan proyeksinya $a = -\omega^2 A\cos\omega t = -\omega^2 x$.`,
      r`(Cara turunan: $x = A\cos\omega t \Rightarrow v = -A\omega\sin\omega t \Rightarrow a = -A\omega^2\cos\omega t = -\omega^2 x$.)`,
      r`Bandingkan $a = -\dfrac{k}{m}x$ dengan $a = -\omega^2 x$: $\omega^2 = \dfrac{k}{m} \Rightarrow \omega = \sqrt{\dfrac{k}{m}}$.`,
      r`Satu getaran = satu putaran penuh ($2\pi$ rad): $T = \dfrac{2\pi}{\omega} = 2\pi\sqrt{\dfrac{m}{k}}$ dan $f = \dfrac{1}{2\pi}\sqrt{\dfrac{k}{m}}$.`,
    ],
    answer: r`Dari $ma = -kx$ diperoleh $a = -\tfrac{k}{m}x$, yang cocok dengan gerak harmonik $a = -\omega^2 x$ bila $\omega = \sqrt{k/m}$, sehingga $T = 2\pi/\omega = 2\pi\sqrt{m/k}$. Pada pegas vertikal gravitasi hanya menggeser posisi seimbang, sehingga rumusnya sama.`,
    quick: r`Dimensi: $\sqrt{[M]/([M][T]^{-2})} = [T]$ ✓. Kasus batas: $k \to \infty$ (pegas sangat kaku) → $T \to 0$; $m \to 0$ → $T \to 0$. Masuk akal.`,
    mistakes: r`Menulis $F = kx$ tanpa tanda minus. Tanpa tanda minus percepatan menjauhi posisi seimbang dan benda tidak akan bergetar.`,
  },
  {
    id: 'elastisitas-getaran-09',
    sub: 'getaran',
    lv: 2,
    form: 'SC',
    type: 'Suspensi mobil: frekuensi getar setelah penumpang naik',
    q: r`Badan sebuah mobil bermassa $1200\un{kg}$ ditopang empat pegas suspensi yang identik, masing-masing $k = 30\,000\Npm$ (peredam diabaikan). (a) Tentukan frekuensi getar naik-turun badan mobil saat kosong. (b) Empat penumpang yang masing-masing bermassa $75\un{kg}$ naik. Berapa badan mobil turun dan berapa frekuensi getarnya sekarang? ($g = 10\mss$)`,
    scene: {
      aria: 'Badan mobil ditopang dua pegas suspensi (tampak samping) di atas roda; dua penumpang di atas badan mobil',
      r: [-2.8, 2.8, -0.3, 3.2],
      items: [
        { t: 'floor', y: 0, x0: -2.6, x1: 2.6 },
        { t: 'disk', c: [-1.4, 0.38], r: 0.38, kind: 'cincin' },
        { t: 'disk', c: [1.4, 0.38], r: 0.38, kind: 'cincin' },
        { t: 'spring', a: [-1.4, 0.38], b: [-1.4, 1.4], coils: 7, label: 'k' },
        { t: 'spring', a: [1.4, 0.38], b: [1.4, 1.4], coils: 7, label: 'k' },
        { t: 'block', c: [0, 1.7], w: 4, h: 0.6, label: r`1200\un{kg}` },
        { t: 'person', p: [-0.5, 2], h: 0.9 },
        { t: 'person', p: [0.5, 2], h: 0.9 },
      ],
    },
    known: [
      [r`Massa badan mobil $m_0$`, r`$1200\un{kg}$`],
      [r`Pegas`, r`4 buah paralel, masing-masing $30\,000\Npm$`],
      [r`Penumpang $\Delta m$`, r`$4 \times 75 = 300\un{kg}$`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`$f_0$ (kosong)`, r`Penurunan badan mobil $\Delta x$`, r`$f$ (berpenumpang)`],
    steps: [
      r`Keempat pegas menopang badan mobil bersama-sama (paralel): $k_\text{tot} = 4(30\,000) = 120\,000\Npm$.`,
      r`(a) $f_0 = \dfrac{1}{2\pi}\sqrt{\dfrac{k_\text{tot}}{m_0}} = \dfrac{1}{2\pi}\sqrt{\dfrac{120\,000}{1200}} = \dfrac{10}{2\pi} \approx 1{,}59\un{Hz}$`,
      r`(b) Tambahan berat $300 \times 10 = 3000\un{N}$ ditahan pegas: $\Delta x = \dfrac{3000}{120\,000} = 0{,}025\un{m} = 2{,}5\un{cm}$.`,
      r`$f = \dfrac{1}{2\pi}\sqrt{\dfrac{120\,000}{1500}} = \dfrac{\sqrt{80}}{2\pi} \approx 1{,}42\un{Hz}$`,
    ],
    answer: r`(a) $f_0 \approx 1{,}59\un{Hz}$; (b) badan mobil turun $2{,}5\un{cm}$ dan frekuensinya menjadi $\approx 1{,}42\un{Hz}$.`,
    numeric: { value: 1.42, unit: 'Hz' },
    check: [
      { value: Math.sqrt(K09 / M09) / (2 * PI), expect: 1.59, label: 'f0' },
      { value: (DM09 * g) / K09, expect: 0.025, label: 'Δx' },
      { value: Math.sqrt(K09 / (M09 + DM09)) / (2 * PI), expect: 1.42, label: 'f' },
    ],
    quick: r`Perbandingan cepat: $f/f_0 = \sqrt{1200/1500} \approx 0{,}894$, dan $1{,}59 \times 0{,}894 \approx 1{,}42\un{Hz}$ ✓. Frekuensi sekitar $1$–$2\un{Hz}$ memang khas suspensi mobil yang nyaman.`,
    mistakes: r`Memakai satu pegas saja ($k = 30\,000\Npm$) padahal berat ditopang keempatnya, atau menganggap frekuensi tidak berubah karena "pegasnya sama".`,
    tips: r`Mobil yang penuh muatan bergoyang lebih lambat ($f$ kecil) tetapi turun lebih dalam. Peredam (<i>shock absorber</i>) dipasang agar goyangan cepat hilang.`,
  },
];
