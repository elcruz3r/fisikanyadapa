/** B7. Tuas dan pesawat sederhana — 9 bentuk soal (docs/outline-bank-soal.md). */
import type { SceneItem, V2 } from '../../../core/scene';
import type { Example } from '../../types';

const r = String.raw;
const g = 10;

/* tuas-08: takal empat tali penahan. Katrol r = 0,25; atas T1 (1,25; 3), T2 (2,25; 3); bawah B1 (0,75; 1,5), B2 (1,75; 1,5). */
function takalScene(): SceneItem[] {
  const top = 3.8;
  const seg = (x: number, y0: number, y1: number): SceneItem => ({
    t: 'rope',
    pts: [
      [x, y0],
      [x, y1],
    ],
  });
  return [
    { t: 'ceiling', y: top, x0: 0.1, x1: 2.9 },
    seg(0.5, top, 1.5),
    seg(1, 1.5, 3),
    seg(1.5, 3, 1.5),
    seg(2, 1.5, 3),
    seg(2.5, 3, 0.75),
    { t: 'line', a: [0.75, 1.5], b: [1.75, 1.5], width: 5 },
    { t: 'line', a: [1.25, 1.5], b: [1.25, 0.95], width: 3 },
    { t: 'pulley', c: [1.25, 3], r: 0.25, hang: [1.25, top] },
    { t: 'pulley', c: [2.25, 3], r: 0.25, hang: [2.25, top] },
    { t: 'pulley', c: [0.75, 1.5], r: 0.25 },
    { t: 'pulley', c: [1.75, 1.5], r: 0.25 },
    { t: 'block', c: [1.25, 0.6], w: 0.9, h: 0.7, label: r`800\un{N}` },
    { t: 'force', at: [2.5, 0.75], vec: [0, -0.55], kind: 'F', label: r`F` },
  ];
}

/* tuas-09: neraca lengan tak sama, lengan kiri a = 0,95 b (gambar: 3,8 dan 4) */
function panScene(): SceneItem[] {
  const pan = (x: number): SceneItem[] => [
    { t: 'line', a: [x, 0], b: [x - 0.8, -1.8], width: 1.4 },
    { t: 'line', a: [x, 0], b: [x + 0.8, -1.8], width: 1.4 },
    { t: 'line', a: [x - 0.9, -1.8], b: [x + 0.9, -1.8], width: 4 },
  ];
  return [
    { t: 'floor', y: -3.4, x0: -5.4, x1: 5.4 },
    { t: 'line', a: [0, -0.7], b: [0, -3.4], width: 6 },
    ...pan(-3.8),
    ...pan(4),
    { t: 'rod', a: [-3.8, 0], b: [4, 0], w: 7, mass: false },
    { t: 'pivot', p: [0, 0], kind: 'tumpu' },
    { t: 'block', c: [-3.8, -1.4], w: 1, h: 0.8, label: 'm' },
    { t: 'block', c: [4, -1.5], w: 0.9, h: 0.6, tint: false, label: r`m_1` },
    { t: 'dim', a: [-3.8, 0], b: [0, 0], off: 24, label: 'a' },
    { t: 'dim', a: [0, 0], b: [4, 0], off: 24, label: 'b' },
  ];
}

/* tuas-07: gunting, satuan gambar = 2 cm */
const S7 = 0.225;
const blade1: [V2, V2] = [
  [-4, -4 * S7],
  [5, 5 * S7],
];
const blade2: [V2, V2] = [
  [-4, 4 * S7],
  [5, -5 * S7],
];

export const SOAL: Example[] = [
  {
    id: 'keseimbangan-tuas-01',
    sub: 'tuas',
    lv: 1,
    form: 'IS',
    type: 'Tuas jenis I (linggis): gaya kuasa',
    q: r`Linggis sepanjang $1{,}2\un{m}$ dipakai mengungkit batu yang menekan ujung linggis dengan gaya $600\un{N}$. Batu ganjal (titik tumpu) diletakkan $20\un{cm}$ dari ujung yang menahan batu. Berapa gaya minimum yang harus diberikan di ujung lainnya, dan berapa keuntungan mekanisnya?`,
    scene: {
      aria: 'Linggis 1,2 m dengan titik tumpu 20 cm dari ujung beban; batu di ujung kiri, gaya kuasa di ujung kanan',
      items: [
        { t: 'rod', a: [0, 0], b: [12, 0], w: 9 },
        { t: 'block', c: [0.2, 1.05], w: 2.2, h: 2, label: r`600\un{N}` },
        { t: 'pivot', p: [2, 0], kind: 'tumpu' },
        { t: 'label', p: [2.8, -0.55], tex: 'T', size: 13 },
        { t: 'dim', a: [0, 0], b: [2, 0], off: -44, label: r`20\un{cm}` },
        { t: 'dim', a: [2, 0], b: [12, 0], off: 26, label: r`1\un{m}` },
        { t: 'force', at: [12, 0], vec: [0, -1.6], kind: 'F', label: r`F` },
      ],
    },
    known: [
      [r`Beban $w$`, r`$600\un{N}$`],
      [r`Lengan beban $l_b$`, r`$20\un{cm} = 0{,}2\un{m}$`],
      [r`Lengan kuasa $l_k$`, r`$1{,}2 - 0{,}2 = 1{,}0\un{m}$`],
    ],
    asked: [r`Gaya kuasa $F$`, r`Keuntungan mekanis $KM$`],
    steps: [
      r`Titik tumpu berada di antara beban dan kuasa: tuas jenis I.`,
      r`Torsi terhadap titik tumpu: $F\,l_k = w\,l_b \Rightarrow F = \dfrac{(600)(0{,}2)}{1{,}0} = 120\un{N}$.`,
      r`$KM = \dfrac{w}{F} = \dfrac{l_k}{l_b} = \dfrac{1{,}0}{0{,}2} = 5$.`,
    ],
    answer: r`$F = 120\un{N}$ dan $KM = 5$.`,
    numeric: { value: 120, unit: 'N' },
    check: [
      { value: (600 * 0.2) / (1.2 - 0.2), expect: 120, label: 'F' },
      { value: (1.2 - 0.2) / 0.2, expect: 5, label: 'KM' },
    ],
    quick: r`Gaya kuasa seperlima beban, tetapi ujung linggis harus ditekan $5$ kali lebih jauh daripada naiknya batu: usaha tetap sama ✓.`,
    mistakes: r`Memakai panjang linggis seluruhnya ($1{,}2\un{m}$) sebagai lengan kuasa. Lengan diukur dari titik tumpu.`,
  },
  {
    id: 'keseimbangan-tuas-02',
    sub: 'tuas',
    lv: 1,
    form: 'IS',
    type: 'Tuas jenis II (gerobak dorong)',
    q: r`Gerobak dorong berisi pasir memiliki berat total $900\un{N}$ dengan titik berat $40\un{cm}$ (mendatar) dari poros roda. Pegangan gerobak berjarak mendatar $1{,}2\un{m}$ dari poros roda. Berapa gaya angkat tegak yang diperlukan pada pegangan agar kaki gerobak terangkat dari tanah?`,
    scene: {
      aria: 'Gerobak dorong: roda sebagai titik tumpu, titik berat muatan 40 cm dari poros roda, pegangan 1,2 m dari poros roda',
      r: [-2.8, 14.2, -2.7, 7.6],
      items: [
        { t: 'floor', y: 0, x0: -3, x1: 14 },
        {
          t: 'shape',
          pts: [
            [1.2, 2.35],
            [7.2, 3.55],
            [7.8, 6],
            [0.6, 5],
          ],
        },
        { t: 'rod', a: [0, 2], b: [12, 4.4], w: 6 },
        { t: 'disk', c: [0, 2], r: 2, kind: 'cincin', rot: 1.2 },
        { t: 'pivot', p: [0, 2], kind: 'poros' },
        { t: 'cg', p: [4, 4.4] },
        { t: 'line', a: [4, 0], b: [4, 4.4], dash: true, width: 1.2 },
        { t: 'line', a: [12, 0], b: [12, 4.4], dash: true, width: 1.2 },
        { t: 'dim', a: [0, 0], b: [4, 0], off: -24, label: r`40\un{cm}` },
        { t: 'dim', a: [0, 0], b: [12, 0], off: -52, label: r`1{,}2\un{m}` },
        { t: 'force', at: [4, 4.4], vec: [0, -3], kind: 'w', label: r`w` },
        { t: 'force', at: [12, 4.4], vec: [0, 2], kind: 'F', label: r`F` },
      ],
    },
    known: [
      [r`$w$`, r`$900\un{N}$`],
      [r`$l_b$`, r`$0{,}4\un{m}$`],
      [r`$l_k$`, r`$1{,}2\un{m}$`],
    ],
    asked: [r`Gaya angkat $F$`],
    steps: [
      r`Poros roda adalah titik tumpu; beban berada di antara tumpu dan kuasa: tuas jenis II.`,
      r`$\Sigma\tau_\text{roda} = 0$: $F(1{,}2) = (900)(0{,}4) \Rightarrow F = 300\un{N}$.`,
      r`$KM = \dfrac{1{,}2}{0{,}4} = 3$. Sisanya, $900 - 300 = 600\un{N}$, ditahan tanah lewat roda.`,
    ],
    answer: r`$F = 300\un{N}$ (sepertiga berat total).`,
    numeric: { value: 300, unit: 'N' },
    check: [
      { value: (900 * 0.4) / 1.2, expect: 300, label: 'F' },
      { value: 900 - (900 * 0.4) / 1.2, expect: 600, label: 'gaya di roda' },
    ],
    quick: r`Tuas jenis II selalu punya $KM > 1$ karena lengan kuasa lebih panjang dari lengan beban ✓. Muatan yang diletakkan dekat roda terasa lebih ringan.`,
    mistakes: r`Mengukur jarak sepanjang rangka yang miring. Lengan momen gaya tegak adalah jarak <b>mendatar</b>.`,
  },
  {
    id: 'keseimbangan-tuas-03',
    sub: 'tuas',
    lv: 1,
    form: 'KO',
    type: 'Tuas jenis III: mengapa keuntungan mekanisnya kurang dari 1',
    q: r`Pinset, sekop, dan lengan bawah manusia termasuk tuas jenis III. Pada lengan bawah, otot bisep menempel $4\un{cm}$ dari siku, sedangkan beban di telapak tangan berjarak $32\un{cm}$ dari siku. Jelaskan mengapa keuntungan mekanis tuas jenis III selalu kurang dari 1, dan apa untungnya tubuh kita memakai tuas seperti ini.`,
    scene: {
      aria: 'Tuas jenis III: engsel siku di kiri, gaya otot ke atas 4 cm dari siku, beban di ujung 32 cm dari siku',
      items: [
        { t: 'rod', a: [0, 0], b: [8, 0], w: 10 },
        { t: 'pivot', p: [0, 0], kind: 'engsel' },
        { t: 'label', p: [-0.2, 0.75], tex: r`\text{siku}`, size: 13 },
        { t: 'force', at: [1, 0], vec: [0, 2.2], kind: 'F', label: r`F_\text{otot}` },
        { t: 'force', at: [8, 0], vec: [0, -1], kind: 'w', label: r`w` },
        { t: 'dim', a: [0, 0], b: [1, 0], off: -26, label: r`4\un{cm}` },
        { t: 'dim', a: [0, 0], b: [8, 0], off: -56, label: r`32\un{cm}` },
      ],
    },
    known: [
      [r`$l_k$ (otot)`, r`$4\un{cm}$`],
      [r`$l_b$ (beban)`, r`$32\un{cm}$`],
    ],
    asked: [r`Alasan $KM < 1$`, r`Keuntungannya`],
    steps: [
      r`Pada tuas jenis III, kuasa berada di antara titik tumpu dan beban, sehingga lengan kuasa selalu lebih pendek: $l_k < l_b$.`,
      r`Dari $F\,l_k = w\,l_b$: $KM = \dfrac{w}{F} = \dfrac{l_k}{l_b} < 1$. Gaya otot selalu lebih besar daripada beban.`,
      r`Lengan bawah: $KM = \dfrac{4}{32} = 0{,}125$. Menahan beban $20\un{N}$ (kira-kira $2\un{kg}$) butuh gaya otot $F = 20 \times 8 = 160\un{N}$.`,
      r`Untungnya: perpindahan dan kecepatan diperbesar. Otot cukup memendek $1\un{cm}$ untuk menggerakkan tangan $8\un{cm}$, dan tangan bergerak $8$ kali lebih cepat daripada titik tempel otot. Pada pinset, gerak jari yang lebar menjadi jepitan ujung yang halus dan terkendali.`,
    ],
    answer: r`Karena kuasa terletak di antara tumpu dan beban, $l_k < l_b$ sehingga $KM = l_k/l_b < 1$ (lengan bawah: $KM = 0{,}125$). Tuas jenis III mengorbankan gaya demi jangkauan gerak, kecepatan, dan ketelitian.`,
    check: [
      { value: 4 / 32, expect: 0.125, label: 'KM' },
      { value: (20 * 32) / 4, expect: 160, label: 'F otot' },
    ],
    tips: r`Hafalkan dengan "yang di tengah": jenis I tumpu di tengah, jenis II beban di tengah, jenis III kuasa di tengah.`,
    mistakes: r`Mengira semua pesawat sederhana pasti "meringankan" gaya. Tuas jenis III justru memperberat gaya, tetapi memperbesar gerak.`,
  },
  {
    id: 'keseimbangan-tuas-04',
    sub: 'tuas',
    lv: 1,
    form: 'JD',
    type: 'Menjodohkan alat dengan jenis tuasnya',
    q: r`Jodohkan setiap alat (kiri) dengan jenis tuas dan susunannya yang tepat (kanan). T = titik tumpu, B = beban, K = kuasa.`,
    pairs: [
      [r`Gunting kertas`, r`Jenis I: paku keling (T) berada di antara kertas (B) dan jari (K)`],
      [r`Linggis mencabut paku`, r`Jenis I: ganjal (T) berada di antara paku (B) dan tangan (K)`],
      [
        r`Pembuka tutup botol`,
        r`Jenis II: tutup botol (B) berada di antara bibir pembuka yang bertumpu (T) dan tangan (K)`,
      ],
      [r`Gerobak dorong`, r`Jenis II: muatan (B) berada di antara roda (T) dan pegangan (K)`],
      [r`Pinset`, r`Jenis III: jari (K) berada di antara pangkal pinset (T) dan benda yang dijepit (B)`],
      [
        r`Sekop saat menyendok pasir`,
        r`Jenis III: tangan depan (K) berada di antara tangan belakang (T) dan pasir (B)`,
      ],
    ],
    known: [
      [r`Jenis I`, r`T di tengah`],
      [r`Jenis II`, r`B di tengah`],
      [r`Jenis III`, r`K di tengah`],
    ],
    asked: [r`Pasangan alat–jenis tuas`],
    steps: [
      r`Cari dulu titik tumpunya (bagian yang diam atau menjadi poros), lalu lihat unsur mana yang berada di tengah.`,
      r`Gunting dan linggis: tumpu di tengah → jenis I. $KM$ bisa lebih atau kurang dari 1 tergantung letak tumpu.`,
      r`Pembuka botol dan gerobak: beban di tengah → jenis II, $KM > 1$.`,
      r`Pinset dan sekop: kuasa di tengah → jenis III, $KM < 1$.`,
    ],
    answer: r`Gunting, linggis → jenis I; pembuka botol, gerobak dorong → jenis II; pinset, sekop → jenis III (masing-masing dengan susunan T–B–K di kolom kanan).`,
    tips: r`Contoh lain: jungkat-jungkit (I), pemecah kemiri (II), stapler saat menjepit (II), alat pancing dan sapu (III).`,
  },
  {
    id: 'keseimbangan-tuas-05',
    sub: 'tuas',
    lv: 2,
    form: 'PG',
    type: 'Keuntungan mekanis katrol tetap dan katrol bebas',
    q: r`Beban $400\un{N}$ digantung pada katrol bebas. Salah satu ujung tali diikat ke langit-langit, ujung lainnya melewati katrol tetap lalu ditarik ke bawah (lihat gambar). Massa katrol, massa tali, dan gesekan diabaikan. Gaya tarik minimum dan keuntungan mekanis sistem adalah …`,
    opts: [
      r`$400\un{N}$ dan $KM = 1$`,
      r`$200\un{N}$ dan $KM = 2$`,
      r`$100\un{N}$ dan $KM = 4$`,
      r`$800\un{N}$ dan $KM = 0{,}5$`,
      r`$133\un{N}$ dan $KM = 3$`,
    ],
    ans: 1,
    scene: {
      aria: 'Katrol bebas menahan beban 400 N; tali dari langit-langit melewati katrol bebas lalu katrol tetap dan ditarik ke bawah',
      items: [
        { t: 'ceiling', y: 6, x0: -0.8, x1: 2.4 },
        {
          t: 'rope',
          pts: [
            [0, 6],
            [0, 2.6],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0.8, 2.6],
            [0.8, 5],
          ],
        },
        {
          t: 'rope',
          pts: [
            [1.6, 5],
            [1.6, 1.6],
          ],
        },
        { t: 'pulley', c: [1.2, 5], r: 0.4, hang: [1.2, 6], label: r`\text{tetap}` },
        { t: 'pulley', c: [0.4, 2.6], r: 0.4, hang: [0.4, 1.4], label: r`\text{bebas}` },
        { t: 'block', c: [0.4, 1], w: 1, h: 0.8, label: r`400\un{N}` },
        { t: 'force', at: [1.6, 1.6], vec: [0, -0.9], kind: 'F', label: r`F` },
      ],
    },
    known: [
      [r`$w$`, r`$400\un{N}$`],
      [r`Susunan`, r`1 katrol bebas (2 tali penahan) + 1 katrol tetap`],
    ],
    asked: [r`$F$ dan $KM$`],
    steps: [
      r`Tegangan tali sama di sepanjang tali (katrol licin dan ringan): $T$.`,
      r`Katrol bebas ditahan <b>dua</b> bagian tali yang tegak: $2T = 400 \Rightarrow T = 200\un{N}$.`,
      r`Katrol tetap hanya membelokkan arah tali, tidak mengubah besar gaya: $F = T = 200\un{N}$.`,
      r`$KM = \dfrac{w}{F} = \dfrac{400}{200} = 2$.`,
    ],
    answer: r`<b>B.</b> $200\un{N}$ dan $KM = 2$.`,
    check: [
      { value: 400 / 2, expect: 200, label: 'F' },
      { value: 400 / 200, expect: 2, label: 'KM' },
    ],
    quick: r`Usaha: menaikkan beban $1\un{m}$ membuat kedua tali penahan memendek $1\un{m}$, jadi ujung tali ditarik $2\un{m}$. $F \times 2 = 400 \times 1$ ✓.`,
    mistakes: r`Mengira katrol tetap ikut memperkecil gaya (memilih $100\un{N}$). Katrol tetap $KM = 1$; hanya katrol bebas yang menggandakan.`,
  },
  {
    id: 'keseimbangan-tuas-06',
    sub: 'tuas',
    lv: 2,
    form: 'SC',
    type: 'Timbangan dacin',
    q: r`Pedagang di pasar menimbang beras dengan dacin. Kait beban berjarak $10\un{cm}$ dari kait gantungan (titik tumpu), dan anak dacin bermassa $0{,}5\un{kg}$ dapat digeser di lengan panjang. Massa batang diabaikan. (a) Dacin setimbang ketika anak dacin berada $72\un{cm}$ dari titik tumpu. Berapa massa beras? (b) Lengan panjang hanya $90\un{cm}$. Berapa kapasitas maksimum dacin? (c) Pedagang curang mengikis anak dacinnya menjadi $0{,}45\un{kg}$ tanpa mengubah skala. Bila skala terbaca $3{,}6\un{kg}$, berapa massa beras sebenarnya?`,
    scene: {
      aria: 'Dacin: batang digantung di titik tumpu, beras 10 cm di kiri, anak dacin 0,5 kg di kanan pada jarak 72 cm',
      items: [
        { t: 'ceiling', y: 1.6, x0: -1.4, x1: 1.4 },
        {
          t: 'rope',
          pts: [
            [0, 1.6],
            [0, 0],
          ],
        },
        { t: 'rod', a: [-1.5, 0], b: [9.4, 0], w: 6 },
        { t: 'pivot', p: [0, 0], kind: 'poros' },
        {
          t: 'rope',
          pts: [
            [-1, 0],
            [-1, -1.6],
          ],
        },
        { t: 'block', c: [-1, -2.2], w: 1.5, h: 1.2, label: 'beras' },
        {
          t: 'rope',
          pts: [
            [7.2, 0],
            [7.2, -0.9],
          ],
        },
        { t: 'block', c: [7.2, -1.3], w: 0.8, h: 0.8, tint: false },
        { t: 'label', p: [8.6, -1.3], tex: r`0{,}5\un{kg}`, size: 13 },
        { t: 'dim', a: [-1, 0], b: [0, 0], off: -22, label: r`10\un{cm}` },
        { t: 'dim', a: [0, 0], b: [7.2, 0], off: 24, label: r`72\un{cm}` },
      ],
    },
    known: [
      [r`Lengan beban $l_b$`, r`$10\un{cm}$`],
      [r`Anak dacin $m_a$`, r`$0{,}5\un{kg}$`],
      [r`Lengan anak dacin`, r`(a) $72\un{cm}$; (b) maksimum $90\un{cm}$`],
    ],
    asked: [r`(a) Massa beras`, r`(b) Kapasitas maksimum`, r`(c) Massa sebenarnya bila anak dacin $0{,}45\un{kg}$`],
    steps: [
      r`Torsi terhadap kait gantungan: $m g\,l_b = m_a g\,x \Rightarrow m = m_a\dfrac{x}{l_b}$ ($g$ saling menghapus).`,
      r`(a) $m = 0{,}5 \times \dfrac{72}{10} = 3{,}6\un{kg}$.`,
      r`(b) $m_\text{maks} = 0{,}5 \times \dfrac{90}{10} = 4{,}5\un{kg}$.`,
      r`(c) Skala dibuat untuk $0{,}5\un{kg}$, jadi bacaan $3{,}6\un{kg}$ berarti anak dacin di $72\un{cm}$. Massa sebenarnya $m = 0{,}45 \times \dfrac{72}{10} = 3{,}24\un{kg}$. Pembeli dirugikan $0{,}36\un{kg}$ (10%).`,
    ],
    answer: r`(a) $3{,}6\un{kg}$; (b) $4{,}5\un{kg}$; (c) hanya $3{,}24\un{kg}$, pembeli rugi $0{,}36\un{kg}$.`,
    numeric: { value: 3.6, unit: 'kg' },
    check: [
      { value: (0.5 * 72) / 10, expect: 3.6, label: 'm' },
      { value: (0.5 * 90) / 10, expect: 4.5, label: 'm maks' },
      { value: (0.45 * 72) / 10, expect: 3.24, label: 'm sebenarnya' },
    ],
    quick: r`Setiap $1\un{cm}$ geseran anak dacin setara $0{,}5/10 = 0{,}05\un{kg}$, jadi skala dacin linear ✓. Anak dacin $10\%$ lebih ringan membuat semua hasil $10\%$ lebih kecil dari bacaan.`,
    mistakes: r`Membalik perbandingan lengan ($m = 0{,}5 \times 10/72$). Benda berat harus dekat titik tumpu, anak dacin yang ringan jauh.`,
  },
  {
    id: 'keseimbangan-tuas-07',
    sub: 'tuas',
    lv: 2,
    form: 'KO',
    type: 'Gunting: memotong dekat vs jauh dari engsel',
    q: r`Saat memotong karton tebal, orang biasanya menyelipkan karton sedalam mungkin ke dekat paku keling (engsel) gunting, bukan di ujung bilah. Jelaskan alasannya dengan konsep torsi. Gunakan contoh: tangan menekan dengan gaya $30\un{N}$ pada pegangan $8\un{cm}$ dari engsel, karton dipotong di A ($2\un{cm}$ dari engsel) atau di B ($8\un{cm}$ dari engsel).`,
    scene: {
      aria: 'Gunting dengan engsel di tengah; titik potong A dekat engsel dan B jauh di ujung bilah',
      items: [
        { t: 'rod', a: blade1[0], b: blade1[1], w: 7 },
        { t: 'rod', a: blade2[0], b: blade2[1], w: 7 },
        { t: 'pivot', p: [0, 0], kind: 'poros' },
        { t: 'point', p: [1, 0], label: 'A' },
        { t: 'point', p: [4, 0], label: 'B' },
        { t: 'line', a: [1, 0], b: [4, 0], dash: true, width: 1.2 },
        { t: 'force', at: [-4, 4 * S7 + 1.3], vec: [0, -1.15], kind: 'F', tail: false },
        { t: 'label', p: [-4.55, 4 * S7 + 1], tex: 'F', color: 'var(--fF)' },
        { t: 'force', at: [-4, -4 * S7 - 1.3], vec: [0, 1.15], kind: 'F', tail: false },
        { t: 'label', p: [-4.55, -4 * S7 - 1], tex: 'F', color: 'var(--fF)' },
        { t: 'dim', a: [-4, -3], b: [0, -3], off: 0, label: r`8\un{cm}` },
        { t: 'dim', a: [0, -3], b: [1, -3], off: 0, label: r`2\un{cm}` },
        { t: 'dim', a: [1, -3], b: [4, -3], off: 0, label: r`6\un{cm}` },
      ],
    },
    known: [
      [r`$F$, $l_k$`, r`$30\un{N}$; $8\un{cm}$`],
      [r`Titik potong`, r`A: $2\un{cm}$; B: $8\un{cm}$ dari engsel`],
    ],
    asked: [r`Alasan memotong dekat engsel`],
    steps: [
      r`Setiap bilah gunting adalah tuas jenis I dengan engsel sebagai titik tumpu. Torsi dari tangan tetap: $\tau = F\,l_k = (30)(0{,}08) = 2{,}4\Nm$.`,
      r`Gaya potong pada karton: $F_\text{potong} = \dfrac{\tau}{l_b}$. Makin kecil $l_b$, makin besar gaya potong.`,
      r`Di A: $F_A = \dfrac{2{,}4}{0{,}02} = 120\un{N}$ ($KM = 4$). Di B: $F_B = \dfrac{2{,}4}{0{,}08} = 30\un{N}$ ($KM = 1$).`,
      r`Gaya yang sama dari tangan menghasilkan gaya potong $4$ kali lebih besar di dekat engsel. Itulah sebabnya gunting seng dan gunting dahan punya pegangan panjang dan bilah pendek.`,
    ],
    answer: r`Torsi tangan terhadap engsel tetap, sehingga gaya potong $= \tau/l_b$ makin besar bila karton makin dekat engsel. Contoh: $120\un{N}$ di A dibanding $30\un{N}$ di B.`,
    check: [
      { value: 30 * 0.08, expect: 2.4, label: 'τ' },
      { value: (30 * 0.08) / 0.02, expect: 120, label: 'F_A' },
      { value: (30 * 0.08) / 0.08, expect: 30, label: 'F_B' },
    ],
    tips: r`Gunting kertas berbilah panjang mengutamakan potongan panjang yang cepat (gerak ujung jauh), bukan gaya besar.`,
    mistakes: r`Mengira ujung bilah lebih tajam sehingga lebih mudah memotong. Ketajaman sama; yang berbeda adalah lengan beban.`,
  },
  {
    id: 'keseimbangan-tuas-08',
    sub: 'tuas',
    lv: 2,
    form: 'IS',
    type: 'Katrol majemuk (takal): gaya untuk mengangkat beban',
    q: r`Sebuah takal terdiri atas dua katrol tetap di atas dan dua katrol bebas di bawah, sehingga blok bawah ditahan oleh $4$ bagian tali (lihat gambar). Beban $800\un{N}$ digantung pada blok bawah yang bermassa $2\un{kg}$. Gesekan dan massa tali diabaikan. (a) Berapa gaya tarik untuk mengangkat beban dengan kecepatan tetap? (b) Berapa panjang tali yang harus ditarik untuk menaikkan beban $1\un{m}$? ($g = 10\mss$)`,
    scene: {
      aria: 'Takal dengan dua katrol tetap di atas dan dua katrol bebas di bawah; empat bagian tali menahan blok bawah yang membawa beban 800 N',
      items: takalScene(),
    },
    known: [
      [r`$w$`, r`$800\un{N}$`],
      [r`Blok bawah`, r`$2\un{kg}$ → $20\un{N}$`],
      [r`Tali penahan $n$`, r`$4$`],
    ],
    asked: [r`(a) Gaya tarik $F$`, r`(b) Panjang tali ditarik`],
    steps: [
      r`Kecepatan tetap → setimbang. Tegangan sama di seluruh tali: $T = F$.`,
      r`Blok bawah dan beban ditahan $4$ bagian tali: $4T = 800 + 20 \Rightarrow T = 205\un{N}$, jadi $F = 205\un{N}$.`,
      r`(b) Naik $1\un{m}$ berarti keempat bagian tali masing-masing memendek $1\un{m}$: tali ditarik $4\un{m}$.`,
      r`$KM$ ideal $= 4$; $KM$ nyata $= \dfrac{800}{205} \approx 3{,}9$ karena blok bawah ikut terangkat.`,
    ],
    answer: r`(a) $F = 205\un{N}$; (b) tali ditarik $4\un{m}$.`,
    numeric: { value: 205, unit: 'N' },
    check: [
      { value: (800 + 2 * g) / 4, expect: 205, label: 'F' },
      { value: 4 * 1, expect: 4, label: 'tali ditarik' },
      { value: 800 / ((800 + 2 * g) / 4), expect: 3.9, label: 'KM nyata' },
    ],
    quick: r`Usaha: $F \times 4\un{m} = 820\J = (800 + 20)\un{N} \times 1\un{m}$ ✓.`,
    mistakes: r`Menghitung jumlah katrol (4) lalu membagi dengan $2^4$, atau ikut menghitung bagian tali yang ditarik tangan sebagai tali penahan. Yang dihitung hanya tali yang menopang blok bawah.`,
  },
  {
    id: 'keseimbangan-tuas-09',
    sub: 'tuas',
    lv: 4,
    form: 'PB',
    type: 'Neraca lengan tak sama: massa sebenarnya √(m₁m₂)',
    q: r`Sebuah neraca sama lengan ternyata lengannya sedikit tidak sama panjang ($a \ne b$), meskipun neraca setimbang saat kosong. Benda bermassa $m$ ditimbang di piring kiri dan setimbang dengan anak timbangan $m_1 = 3{,}61\un{kg}$ di piring kanan. Saat benda dipindah ke piring kanan, benda setimbang dengan $m_2 = 4{,}00\un{kg}$ di piring kiri. (a) Buktikan bahwa $m = \sqrt{m_1m_2}$. (b) Hitung $m$ dan perbandingan $a : b$. (c) Seberapa besar kesalahan bila memakai rata-rata $\tfrac12(m_1 + m_2)$?`,
    scene: {
      aria: 'Neraca dengan lengan kiri a sedikit lebih pendek dari lengan kanan b; benda m di piring kiri, anak timbangan m1 di piring kanan',
      r: [-5.4, 5.4, -3.8, 1.5],
      items: panScene(),
    },
    known: [
      [r`Penimbangan 1`, r`benda di kiri (lengan $a$), $m_1 = 3{,}61\un{kg}$ di kanan (lengan $b$)`],
      [r`Penimbangan 2`, r`benda di kanan, $m_2 = 4{,}00\un{kg}$ di kiri`],
      [r`Asumsi`, r`neraca setimbang saat kosong, sehingga yang perlu diseimbangkan hanya beban di piring`],
    ],
    asked: [r`Bukti $m = \sqrt{m_1m_2}$`, r`$m$ dan $a : b$`, r`Kesalahan rata-rata aritmetika`],
    steps: [
      r`Penimbangan 1, torsi terhadap titik tumpu: $m g\,a = m_1 g\,b$ … (1)`,
      r`Penimbangan 2: $m_2 g\,a = m g\,b$ … (2)`,
      r`Bagi (1) dengan (2): $\dfrac{m}{m_2} = \dfrac{m_1}{m} \Rightarrow m^2 = m_1m_2 \Rightarrow m = \sqrt{m_1m_2}$. Lengan $a$, $b$, dan $g$ hilang. $\blacksquare$`,
      r`(b) $m = \sqrt{(3{,}61)(4{,}00)} = \sqrt{14{,}44} = 3{,}8\un{kg}$. Dari (1): $\dfrac{a}{b} = \dfrac{m_1}{m} = \dfrac{3{,}61}{3{,}8} = 0{,}95$, jadi lengan kiri $5\%$ lebih pendek.`,
      r`(c) Rata-rata aritmetika $\tfrac12(3{,}61 + 4{,}00) = 3{,}805\un{kg}$, selisih $0{,}005\un{kg}$ (sekitar $0{,}13\%$). Untuk lengan yang hampir sama, rata-rata biasa sudah sangat dekat, tetapi selalu sedikit <b>lebih besar</b> dari nilai sebenarnya.`,
    ],
    answer: r`$m = \sqrt{m_1m_2} = 3{,}8\un{kg}$; $a : b = 0{,}95 : 1$ ($= 19 : 20$); rata-rata aritmetika ($3{,}805\un{kg}$) lebih besar $\approx 0{,}13\%$.`,
    numeric: { value: 3.8, unit: 'kg' },
    check: [
      { value: Math.sqrt(3.61 * 4), expect: 3.8, label: 'm' },
      { value: 3.61 / Math.sqrt(3.61 * 4), expect: 0.95, label: 'a/b' },
      { value: Math.sqrt(3.61 * 4) / 4, expect: 0.95, label: 'a/b dari (2)' },
      { value: ((3.61 + 4) / 2 - 3.8) / 3.8, expect: 0.0013, tol: 0.05, label: 'galat relatif' },
    ],
    quick: r`Bila $a = b$, $m_1 = m_2 = m$ dan rumus memberi $\sqrt{m^2} = m$ ✓. Rata-rata geometrik selalu $\le$ rata-rata aritmetika, sesuai hasil (c).`,
    mistakes: r`Langsung merata-ratakan kedua hasil, atau menganggap neraca rusak sehingga tidak bisa dipakai. Metode penimbangan ganda (metode Gauss) justru menghapus pengaruh lengan yang tidak sama.`,
    tips: r`Cara lain yang juga menghapus pengaruh lengan: metode tara (Borda). Seimbangkan benda dengan pasir, lalu ganti benda dengan anak timbangan di piring yang sama.`,
  },
];
