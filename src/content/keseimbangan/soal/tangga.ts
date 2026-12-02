/** B5. Tangga — 9 bentuk soal (docs/outline-bank-soal.md). */
import type { SceneItem, V2 } from '../../../core/scene';
import type { Example } from '../../types';

const r = String.raw;
const g = 10;
const DEG = Math.PI / 180;

/**
 * Tangga bersandar: kaki A di (0, 0) pada lantai, ujung atas B menempel dinding di sebelah kanan.
 * θ = sudut tangga terhadap lantai (di kaki A). Satuan dunia = meter.
 */
interface LadderOpt {
  L: number;
  /** cos θ dan sin θ (pakai nilai pas, mis. 0,6 dan 0,8). */
  c: number;
  s: number;
  wallRough?: boolean;
  floorRough?: boolean;
  angle?: string;
  base?: string;
  height?: string;
  len?: string;
  mass?: boolean;
  /** Posisi label B relatif terhadap titik B. */
  bLab?: V2;
}
function ladder(o: LadderOpt): { items: SceneItem[]; A: V2; B: V2; M: V2; at: (d: number) => V2 } {
  const B: V2 = [o.L * o.c, o.L * o.s];
  const A: V2 = [0, 0];
  const at = (d: number): V2 => [d * o.c, d * o.s];
  const items: SceneItem[] = [
    { t: 'wall', x: B[0], y1: B[1] + 0.7, side: 'right', rough: !!o.wallRough },
    { t: 'floor', y: 0, x0: -3, x1: B[0], rough: o.floorRough ?? true },
    { t: 'rod', a: A, b: B, w: 9, mass: o.mass ?? true, label: o.len },
    { t: 'label', p: [-0.28, 0.3], tex: 'A' },
    { t: 'label', p: [B[0] + (o.bLab?.[0] ?? -0.12), B[1] + (o.bLab?.[1] ?? 0.32)], tex: 'B' },
    { t: 'angle', c: A, from: 0, to: Math.atan2(o.s, o.c) / DEG, r: 36, label: o.angle ?? r`\theta` },
  ];
  if (o.base) items.push({ t: 'dim', a: A, b: [B[0], 0], off: -30, label: o.base });
  if (o.height) items.push({ t: 'dim', a: [B[0], 0], b: B, off: -38, label: o.height });
  return { items, A, B, M: at(o.L / 2), at };
}

/* tangga-01: L = 5 m, 20 kg, kaki 3 m dari dinding (cos θ = 0,6; sin θ = 0,8) */
const T1 = ladder({ L: 5, c: 0.6, s: 0.8, base: r`3\un{m}`, height: r`4\un{m}`, len: r`5\un{m}` });
const k1 = 0.008; // m per N untuk panjang panah

/* tangga-02: L = 6,5 m, kaki 2,5 m dari dinding, tinggi 6 m */
const T2 = ladder({
  L: 6.5,
  c: 2.5 / 6.5,
  s: 6 / 6.5,
  base: r`2{,}5\un{m}`,
  height: r`6\un{m}`,
  len: r`6{,}5\un{m}`,
});

/* tangga-03: L = 4 m, 15 kg, μ = 0,5 → θ_min = 45° */
const T3 = ladder({ L: 4, c: Math.SQRT1_2, s: Math.SQRT1_2, angle: r`\theta_\text{min}`, len: r`4\un{m}` });

/* tangga-04: L = 5 m, kaki 3 m dari dinding, tangga 10 kg, orang 50 kg, μ = 0,5 */
const T4 = ladder({ L: 5, c: 0.6, s: 0.8, base: r`3\un{m}`, height: r`4\un{m}` });
const P4 = T4.at(3);
const k4 = 0.0025;

/* tangga-05: dinding & lantai kasar, μ₁ = μ₂ = 0,5, θ_min: tan θ = 0,75 */
const T5 = ladder({ L: 5, c: 0.8, s: 0.6, wallRough: true, angle: r`\theta_\text{min}`, bLab: [-0.2, -0.55] });
const k5 = 0.007;

/* tangga-07: tangga lipat. Kaki A (0,0), E (3,0), puncak C (1,5; 2); tali B–D setinggi 0,4 m (0,5 m dari kaki). */
const A7: V2 = [0, 0];
const C7: V2 = [1.5, 2];
const E7: V2 = [3, 0];
const B7: V2 = [0.3, 0.4];
const D7: V2 = [2.7, 0.4];
const P7: V2 = [1.2, 1.6];
const k7 = 0.0022;

/* tangga-08: dinding licin, lantai kasar */
const T8 = ladder({ L: 5, c: 0.6, s: 0.8 });

/* tangga-09: data tangga-04 — f(x) = (w_t·1,5 + w_o·0,6x)/4 */
const f9 = (x: number) => (100 * 1.5 + 500 * 0.6 * x) / 4;

export const SOAL: Example[] = [
  {
    id: 'keseimbangan-tangga-01',
    sub: 'tangga',
    lv: 2,
    form: 'UR',
    type: 'Semua gaya pada tangga (dinding licin, lantai kasar)',
    q: r`Tangga homogen AB panjangnya $5\un{m}$ dan massanya $20\un{kg}$. Ujung atas B bersandar pada dinding licin, sedangkan kaki A berada di lantai kasar sejauh $3\un{m}$ dari dinding. Tangga diam. (a) Gambarkan semua gaya yang bekerja pada tangga. (b) Hitung gaya normal dinding, gaya normal lantai, dan gaya gesek lantai. (c) Berapa besar gaya total yang diberikan lantai pada tangga? ($g = 10\mss$)`,
    scene: {
      aria: 'Tangga 5 m bersandar pada dinding licin, kaki 3 m dari dinding, ujung atas 4 m di atas lantai',
      items: [
        ...T1.items,
        { t: 'force', at: T1.M, vec: [0, -200 * k1], kind: 'w', label: r`w` },
        { t: 'force', at: T1.A, vec: [0, 200 * k1], kind: 'N', label: r`N_A` },
        { t: 'force', at: T1.A, vec: [75 * k1, 0], kind: 'f', label: r`f_A` },
        { t: 'force', at: T1.B, vec: [-75 * k1, 0], kind: 'N', label: r`N_B` },
      ],
    },
    hideFbd: true,
    known: [
      [r`Panjang $L$`, r`$5\un{m}$`],
      [r`Massa $m$`, r`$20\un{kg}$, $w = mg = 200\un{N}$`],
      [r`Jarak kaki ke dinding`, r`$3\un{m}$ (tinggi B $= \sqrt{5^2 - 3^2} = 4\un{m}$)`],
      [r`$g$`, r`$10\mss$`],
    ],
    asked: [r`Diagram gaya`, r`$N_B$, $N_A$, $f_A$`, r`Gaya total lantai $R_A$`],
    steps: [
      r`<b>Gaya-gaya:</b> berat $w = 200\un{N}$ di tengah tangga (ke bawah); gaya normal lantai $N_A$ (ke atas) dan gaya gesek lantai $f_A$ (mendatar) di A; gaya normal dinding $N_B$ di B, mendatar menjauhi dinding. Dinding licin, jadi tidak ada gesekan di B.`,
      r`Arah $f_A$: tanpa gesekan kaki tangga akan terdorong menjauhi dinding, jadi gesekan mengarah <b>ke dinding</b>.`,
      r`$\Sigma F_y = 0$: $N_A - w = 0 \Rightarrow N_A = 200\un{N}$.`,
      r`$\Sigma\tau_A = 0$ (poros di A, sehingga $N_A$ dan $f_A$ tidak bertorsi). Lengan momen $N_B$ = tinggi B $= 4\un{m}$; lengan momen $w$ = jarak mendatar A ke tengah tangga $= 1{,}5\un{m}$:`,
      r`$N_B(4) - (200)(1{,}5) = 0 \Rightarrow N_B = \dfrac{300}{4} = 75\un{N}$.`,
      r`$\Sigma F_x = 0$: $f_A - N_B = 0 \Rightarrow f_A = 75\un{N}$ (ke arah dinding).`,
      r`(c) $R_A = \sqrt{N_A^2 + f_A^2} = \sqrt{200^2 + 75^2} \approx 213{,}6\un{N}$.`,
    ],
    answer: r`$N_B = 75\un{N}$ (mendatar, menjauhi dinding); $N_A = 200\un{N}$ (ke atas); $f_A = 75\un{N}$ (ke arah dinding); gaya total lantai $R_A \approx 214\un{N}$.`,
    numeric: { value: 75, unit: 'N' },
    check: [
      { value: 20 * g, expect: 200, label: 'N_A' },
      { value: (20 * g * 1.5) / 4, expect: 75, label: 'N_B' },
      { value: (20 * g * 1.5) / 4, expect: 75, label: 'f_A' },
      { value: Math.hypot(200, 75), expect: 213.6, label: 'R_A' },
    ],
    quick: r`Rumus cepat $f = N_B = \dfrac{w}{2\tan\theta} = \dfrac{200}{2(4/3)} = 75\un{N}$ ✓. Lantai harus punya $\mu_s \ge \dfrac{75}{200} = 0{,}375$.`,
    mistakes: r`Memakai lengan momen berat $= 2{,}5\un{m}$ (setengah panjang tangga) sehingga $N_B = 125\un{N}$. Lengan momen adalah jarak <b>mendatar</b> dari poros ke garis kerja berat. Kesalahan lain: menggambar gesekan lantai menjauhi dinding.`,
  },
  {
    id: 'keseimbangan-tangga-02',
    sub: 'tangga',
    lv: 3,
    form: 'UR',
    type: 'Koefisien gesek lantai minimum',
    src: 'SNBT',
    q: r`Tangga homogen bermassa $12\un{kg}$ dan panjang $6{,}5\un{m}$ bersandar pada dinding licin dengan kaki tangga $2{,}5\un{m}$ dari dinding. (a) Tunjukkan bahwa koefisien gesek statis lantai minimum agar tangga tidak tergelincir adalah $\mu_\text{min} = \dfrac{1}{2\tan\theta}$, dengan $\theta$ sudut tangga terhadap lantai. (b) Hitung $\mu_\text{min}$ dan gaya gesek lantai saat itu. ($g = 10\mss$)`,
    scene: {
      aria: 'Tangga 6,5 m bersandar pada dinding licin, kaki 2,5 m dari dinding, ujung atas 6 m di atas lantai',
      items: [
        ...T2.items,
        { t: 'force', at: T2.M, vec: [0, -1.2], kind: 'w', label: r`w` },
        { t: 'force', at: T2.A, vec: [0, 1.2], kind: 'N', label: r`N_A` },
        { t: 'force', at: T2.A, vec: [0.6, 0], kind: 'f', label: r`f` },
        { t: 'force', at: T2.B, vec: [-0.6, 0], kind: 'N', label: r`N_B` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$m$, $w$`, r`$12\un{kg}$, $w = 120\un{N}$`],
      [r`$L$`, r`$6{,}5\un{m}$`],
      [r`Jarak kaki ke dinding`, r`$2{,}5\un{m}$, tinggi B $= \sqrt{6{,}5^2 - 2{,}5^2} = 6\un{m}$`],
      [r`Dinding`, r`licin (hanya gaya normal $N_B$)`],
    ],
    asked: [r`Bukti $\mu_\text{min} = \dfrac{1}{2\tan\theta}$`, r`$\mu_\text{min}$ dan $f$`],
    steps: [
      r`$\Sigma F_y = 0$: $N_A = w$. $\quad\Sigma F_x = 0$: $f = N_B$.`,
      r`$\Sigma\tau_A = 0$: lengan $N_B$ adalah $L\sin\theta$, lengan $w$ adalah $\tfrac12 L\cos\theta$: $\;N_B\,L\sin\theta = w\cdot\tfrac12 L\cos\theta \Rightarrow N_B = \dfrac{w}{2\tan\theta}$.`,
      r`Tidak tergelincir: $f \le \mu_s N_A \Rightarrow \dfrac{w}{2\tan\theta} \le \mu_s w \Rightarrow \mu_s \ge \dfrac{1}{2\tan\theta}$. Jadi $\mu_\text{min} = \dfrac{1}{2\tan\theta}$. $\blacksquare$`,
      r`(b) $\tan\theta = \dfrac{6}{2{,}5} = 2{,}4 \Rightarrow \mu_\text{min} = \dfrac{1}{2(2{,}4)} = \dfrac{1}{4{,}8} \approx 0{,}208$.`,
      r`$f = N_B = \dfrac{120}{4{,}8} = 25\un{N}$ (sama dengan $\mu_\text{min} N_A = 0{,}208 \times 120$).`,
    ],
    answer: r`$\mu_\text{min} = \dfrac{1}{2\tan\theta} \approx 0{,}21$; gaya gesek lantai $f = 25\un{N}$ ke arah dinding.`,
    numeric: { value: 5 / 24, tol: 0.02 },
    check: [
      { value: 6 / 2.5, expect: 2.4, label: 'tan θ' },
      { value: 1 / (2 * (6 / 2.5)), expect: 0.208, label: 'μ_min' },
      { value: (12 * g) / (2 * (6 / 2.5)), expect: 25, label: 'f' },
    ],
    quick: r`Massa dan panjang tangga hilang dari $\mu_\text{min}$; hanya sudut yang menentukan. Kasus batas: tangga tegak ($\theta \to 90^\circ$) butuh $\mu \to 0$, tangga hampir rebah ($\theta \to 0$) butuh $\mu \to \infty$ ✓.`,
    mistakes: r`Menulis $\mu_\text{min} = \dfrac{\tan\theta}{2}$ (lengan momen tertukar sinus/kosinus), atau lupa faktor $\tfrac12$ karena berat bekerja di tengah tangga.`,
  },
  {
    id: 'keseimbangan-tangga-03',
    sub: 'tangga',
    lv: 3,
    form: 'IS',
    type: 'Sudut minimum tangga terhadap lantai',
    q: r`Tangga homogen sepanjang $4\un{m}$ bermassa $15\un{kg}$ disandarkan pada dinding licin. Koefisien gesek statis antara kaki tangga dan lantai $0{,}5$. Berapa sudut terkecil tangga terhadap lantai agar tangga tidak tergelincir, dan berapa jarak terjauh kaki tangga dari dinding? ($g = 10\mss$)`,
    scene: {
      aria: 'Tangga 4 m bersandar pada dinding licin pada sudut minimum terhadap lantai',
      items: [
        ...T3.items,
        { t: 'force', at: T3.M, vec: [0, -1.1], kind: 'w', label: r`w` },
        { t: 'force', at: T3.A, vec: [0, 1.1], kind: 'N', label: r`N_A` },
        { t: 'force', at: T3.A, vec: [0.75, 0], kind: 'f', label: r`f_\text{maks}` },
        { t: 'force', at: T3.B, vec: [-0.75, 0], kind: 'N', label: r`N_B` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$L$, $m$`, r`$4\un{m}$, $15\un{kg}$ ($w = 150\un{N}$)`],
      [r`$\mu_s$`, r`$0{,}5$`],
      [r`Dinding`, r`licin`],
    ],
    asked: [r`$\theta_\text{min}$`, r`Jarak kaki terjauh dari dinding`],
    steps: [
      r`Pada sudut minimum tangga tepat akan tergelincir: $f = f_\text{maks} = \mu_s N_A = \mu_s w$.`,
      r`$\Sigma\tau_A = 0$ memberi $N_B = \dfrac{w}{2\tan\theta}$, dan $\Sigma F_x = 0$ memberi $f = N_B$.`,
      r`$\mu_s w = \dfrac{w}{2\tan\theta_\text{min}} \Rightarrow \tan\theta_\text{min} = \dfrac{1}{2\mu_s} = \dfrac{1}{2(0{,}5)} = 1 \Rightarrow \theta_\text{min} = 45^\circ$.`,
      r`Jarak kaki terjauh: $x = L\cos 45^\circ = 4(0{,}707) \approx 2{,}83\un{m}$.`,
      r`Saat itu $f = N_B = (0{,}5)(150) = 75\un{N}$.`,
    ],
    answer: r`$\theta_\text{min} = 45^\circ$; kaki tangga paling jauh $\approx 2{,}83\un{m}$ dari dinding.`,
    numeric: { value: 45, unit: r`^\circ` },
    check: [
      { value: 1 / (2 * 0.5), expect: 1, label: 'tan θ_min' },
      { value: Math.atan(1 / (2 * 0.5)) / DEG, expect: 45, label: 'θ_min' },
      { value: 4 * Math.cos(Math.atan(1 / (2 * 0.5))), expect: 2.83, label: 'x maks' },
      { value: 0.5 * 15 * g, expect: 75, label: 'f' },
    ],
    quick: r`Massa tangga tidak berpengaruh pada $\theta_\text{min}$. Bila $\mu_s$ lebih besar, $\tan\theta_\text{min}$ lebih kecil: tangga boleh lebih landai ✓.`,
    mistakes: r`Memakai syarat benda di bidang miring $\tan\theta = \mu_s$ sehingga $\theta \approx 26{,}6^\circ$. Tangga bukan balok di bidang miring; syaratnya datang dari keseimbangan torsi.`,
  },
  {
    id: 'keseimbangan-tangga-04',
    sub: 'tangga',
    lv: 3,
    form: 'UR',
    type: 'Orang menaiki tangga: posisi maksimum',
    q: r`Tangga homogen sepanjang $5\un{m}$ bermassa $10\un{kg}$ bersandar pada dinding licin dengan kaki tangga $3\un{m}$ dari dinding. Koefisien gesek statis lantai $0{,}5$. Seorang anak bermassa $50\un{kg}$ menaiki tangga perlahan. Sampai jarak berapa (diukur sepanjang tangga dari kaki) anak itu dapat naik sebelum tangga mulai tergelincir? Berapa tinggi kakinya dari lantai saat itu? ($g = 10\mss$)`,
    scene: {
      aria: 'Tangga 5 m bersandar pada dinding licin; seorang anak berdiri di tangga sejauh x dari kaki tangga',
      items: [
        ...T4.items,
        { t: 'person', p: P4, h: 1 },
        { t: 'dim', a: T4.A, b: P4, off: 26, label: 'x' },
        { t: 'force', at: T4.M, vec: [0, -100 * k4], kind: 'w', label: r`w_t` },
        { t: 'force', at: P4, vec: [0, -500 * k4], kind: 'w', label: r`w_o` },
        { t: 'force', at: T4.A, vec: [0, 600 * k4], kind: 'N', label: r`N_A` },
        { t: 'force', at: T4.A, vec: [300 * k4, 0], kind: 'f', label: r`f` },
        { t: 'force', at: T4.B, vec: [-300 * k4, 0], kind: 'N', label: r`N_B` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$L$, $\cos\theta$, $\sin\theta$`, r`$5\un{m}$; $\tfrac35 = 0{,}6$; $\tfrac45 = 0{,}8$ (tinggi B $= 4\un{m}$)`],
      [r`$w_t$`, r`$100\un{N}$ (tangga)`],
      [r`$w_o$`, r`$500\un{N}$ (anak)`],
      [r`$\mu_s$`, r`$0{,}5$`],
    ],
    asked: [r`Jarak $x$ sepanjang tangga`, r`Tinggi kaki anak`],
    steps: [
      r`$\Sigma F_y = 0$: $N_A = w_t + w_o = 600\un{N}$ (tidak bergantung posisi anak).`,
      r`Tepat akan tergelincir: $f = \mu_s N_A = (0{,}5)(600) = 300\un{N}$, dan $\Sigma F_x = 0$ memberi $N_B = f = 300\un{N}$.`,
      r`$\Sigma\tau_A = 0$: $N_B(4) = w_t(2{,}5 \times 0{,}6) + w_o(x \times 0{,}6)$`,
      r`$(300)(4) = (100)(1{,}5) + (500)(0{,}6)x \Rightarrow 1200 = 150 + 300x \Rightarrow x = 3{,}5\un{m}$.`,
      r`Tinggi kaki anak: $x\sin\theta = 3{,}5 \times 0{,}8 = 2{,}8\un{m}$.`,
    ],
    answer: r`Anak dapat naik sampai $x = 3{,}5\un{m}$ dari kaki tangga (kakinya $2{,}8\un{m}$ di atas lantai); lebih tinggi lagi, tangga tergelincir.`,
    numeric: { value: 3.5, unit: 'm' },
    check: [
      { value: (10 + 50) * g, expect: 600, label: 'N_A' },
      { value: 0.5 * 600, expect: 300, label: 'f maks' },
      { value: (0.5 * 600 * 4 - 100 * 2.5 * 0.6) / (500 * 0.6), expect: 3.5, label: 'x' },
      { value: 3.5 * 0.8, expect: 2.8, label: 'tinggi' },
    ],
    quick: r`$x = 3{,}5\un{m} < L = 5\un{m}$, masuk akal. Bila $\mu_s$ dinaikkan menjadi $0{,}6$: $x = \dfrac{1440 - 150}{300} = 4{,}3\un{m}$, lebih tinggi ✓.`,
    mistakes: r`Memakai jarak sepanjang tangga ($x$) langsung sebagai lengan momen berat anak. Lengan momen berat adalah jarak <b>mendatar</b> $x\cos\theta$.`,
    tips: r`Pada keadaan "tepat akan tergelincir", tulis $f = \mu_s N$. Pada keadaan biasa, $f$ belum tentu maksimum.`,
  },
  {
    id: 'keseimbangan-tangga-05',
    sub: 'tangga',
    lv: 4,
    form: 'UR',
    type: 'Dinding dan lantai sama-sama kasar',
    src: 'OSN-K',
    q: r`Tangga homogen bermassa $20\un{kg}$ bersandar pada dinding <b>kasar</b> dan lantai <b>kasar</b>. Koefisien gesek statis lantai $\mu_1 = 0{,}5$ dan dinding $\mu_2 = 0{,}5$. (a) Turunkan sudut minimum tangga terhadap lantai, $\tan\theta_\text{min} = \dfrac{1 - \mu_1\mu_2}{2\mu_1}$. (b) Hitung $\theta_\text{min}$ serta semua gaya kontak saat itu. (c) Bandingkan dengan dinding licin. ($g = 10\mss$)`,
    scene: {
      aria: 'Tangga bersandar pada dinding kasar dan lantai kasar pada sudut minimum',
      items: [
        ...T5.items,
        { t: 'force', at: T5.M, vec: [0, -200 * k5], kind: 'w', label: r`w` },
        { t: 'force', at: T5.A, vec: [0, 160 * k5], kind: 'N', label: r`N_1` },
        { t: 'force', at: T5.A, vec: [80 * k5, 0], kind: 'f', label: r`f_1` },
        { t: 'force', at: T5.B, vec: [-80 * k5, 0], kind: 'N', label: r`N_2` },
        { t: 'force', at: T5.B, vec: [0, 40 * k5], kind: 'f', label: r`f_2` },
      ],
    },
    hideFbd: true,
    known: [
      [r`$w$`, r`$200\un{N}$`],
      [r`$\mu_1$ (lantai), $\mu_2$ (dinding)`, r`$0{,}5$; $0{,}5$`],
      [r`$L$`, r`sembarang (akan saling menghapus)`],
    ],
    asked: [
      r`Rumus $\tan\theta_\text{min}$`,
      r`$\theta_\text{min}$, $N_1$, $f_1$, $N_2$, $f_2$`,
      r`Perbandingan dengan dinding licin`,
    ],
    steps: [
      r`<b>Gaya:</b> di lantai $N_1$ (ke atas) dan $f_1$ (ke dinding); di dinding $N_2$ (menjauhi dinding) dan $f_2$ (<b>ke atas</b>, karena ujung atas cenderung merosot turun); berat $w$ di tengah.`,
      r`Pada sudut minimum tangga tepat akan tergelincir. Kaki bergeser menjauhi dinding dan ujung atas merosot <b>bersamaan</b> (tangga tegar), jadi kedua gesekan mencapai nilai maksimum sekaligus: $f_1 = \mu_1N_1$, $f_2 = \mu_2N_2$. (Di luar keadaan batas, soal ini statis tak tentu.)`,
      r`$\Sigma F_x = 0$: $N_2 = f_1 = \mu_1N_1$.`,
      r`$\Sigma F_y = 0$: $N_1 + f_2 = w \Rightarrow N_1 + \mu_1\mu_2N_1 = w \Rightarrow N_1 = \dfrac{w}{1 + \mu_1\mu_2}$.`,
      r`$\Sigma\tau_A = 0$: $N_2L\sin\theta + f_2L\cos\theta = w\cdot\tfrac12 L\cos\theta$. Bagi dengan $L\cos\theta$: $\mu_1N_1\tan\theta + \mu_1\mu_2N_1 = \tfrac12 w$.`,
      r`Substitusi $N_1$: $\mu_1\tan\theta + \mu_1\mu_2 = \tfrac12(1 + \mu_1\mu_2) \Rightarrow \tan\theta_\text{min} = \dfrac{1 - \mu_1\mu_2}{2\mu_1}$. $\blacksquare$`,
      r`(b) $\tan\theta_\text{min} = \dfrac{1 - 0{,}25}{1} = 0{,}75 \Rightarrow \theta_\text{min} \approx 37^\circ$ (pendekatan).`,
      r`$N_1 = \dfrac{200}{1{,}25} = 160\un{N}$; $f_1 = N_2 = 0{,}5 \times 160 = 80\un{N}$; $f_2 = 0{,}5 \times 80 = 40\un{N}$. Cek: $N_1 + f_2 = 200\un{N}$ ✓.`,
      r`(c) Dinding licin ($\mu_2 = 0$): $\tan\theta_\text{min} = \dfrac{1}{2\mu_1} = 1 \Rightarrow 45^\circ$. Gesekan dinding ikut menahan ujung atas, sehingga tangga boleh lebih landai ($37^\circ < 45^\circ$).`,
    ],
    answer: r`$\tan\theta_\text{min} = \dfrac{1 - \mu_1\mu_2}{2\mu_1} = 0{,}75$, jadi $\theta_\text{min} \approx 37^\circ$; $N_1 = 160\un{N}$, $f_1 = N_2 = 80\un{N}$, $f_2 = 40\un{N}$. Dengan dinding licin $\theta_\text{min} = 45^\circ$.`,
    numeric: { value: 37, unit: r`^\circ`, tol: 0.02 },
    check: [
      { value: (1 - 0.5 * 0.5) / (2 * 0.5), expect: 0.75, label: 'tan θ_min' },
      { value: Math.atan(0.75) / DEG, expect: 37, label: 'θ_min' },
      { value: 200 / (1 + 0.25), expect: 160, label: 'N_1' },
      { value: 0.5 * 160, expect: 80, label: 'f_1 = N_2' },
      { value: 0.5 * 80, expect: 40, label: 'f_2' },
      // Στ_A dengan sin θ = 0,6 dan cos θ = 0,8 (per satuan panjang tangga): N₂ sin θ + f₂ cos θ − ½ w cos θ = 0
      { value: 80 * 0.6 + 40 * 0.8 - 0.5 * 200 * 0.8, expect: 0, tol: 1e-9, label: 'Στ_A' },
    ],
    quick: r`Kasus batas $\mu_2 = 0$ kembali ke rumus dinding licin $\dfrac{1}{2\mu_1}$ ✓. Bila $\mu_1\mu_2 = 1$, $\tan\theta_\text{min} = 0$: tangga dapat diam pada sudut berapa pun.`,
    mistakes: r`Menggambar gesekan dinding ke bawah, atau menganggap $N_1 = w$ seperti pada dinding licin. Di sini gesekan dinding ikut menopang sebagian berat, jadi $N_1 < w$.`,
  },
  {
    id: 'keseimbangan-tangga-06',
    sub: 'tangga',
    lv: 2,
    form: 'KO',
    type: 'Mengapa tangga mudah tergelincir saat orang di atas',
    q: r`Pekerja sering merasa tangga aman saat mulai naik, tetapi tangga justru tergelincir ketika ia hampir sampai di atas. Jelaskan dengan konsep torsi dan gaya gesek mengapa hal ini terjadi (tangga bersandar pada dinding licin, lantai kasar).`,
    known: [
      [r`Dinding licin`, r`hanya $N_B$ mendatar`],
      [r`Lantai kasar`, r`$N_A$ dan $f \le \mu_sN_A$`],
    ],
    asked: [r`Alasan fisis`],
    steps: [
      r`$\Sigma F_y = 0$: $N_A = w_t + w_o$. Gaya normal lantai <b>tidak berubah</b> di mana pun orang berdiri, sehingga gesekan maksimum $f_\text{maks} = \mu_s(w_t + w_o)$ juga tetap.`,
      r`$\Sigma\tau_A = 0$: $N_B L\sin\theta = w_t\tfrac{L}{2}\cos\theta + w_o\,x\cos\theta$. Makin tinggi orang ($x$ besar), makin besar torsi beratnya terhadap kaki tangga, sehingga dinding harus mendorong lebih kuat ($N_B$ naik).`,
      r`$\Sigma F_x = 0$: gesekan yang <b>dibutuhkan</b> $f = N_B$ ikut naik sebanding dengan $x$.`,
      r`Contoh (data soal tangga-04): $f = \dfrac{150 + 300x}{4}$, yaitu $37{,}5\un{N}$ saat $x = 0$ dan $412{,}5\un{N}$ saat $x = 5\un{m}$, sedangkan $f_\text{maks} = 300\un{N}$. Tangga aman di bawah, tetapi tergelincir sebelum puncak.`,
    ],
    answer: r`Gesekan yang tersedia tetap ($\mu_sN_A$, karena $N_A$ = berat total), tetapi gesekan yang dibutuhkan ($= N_B$) bertambah saat orang naik karena torsi beratnya terhadap kaki tangga makin besar. Begitu kebutuhan melampaui $\mu_sN_A$, tangga tergelincir.`,
    check: [
      { value: (100 * 1.5 + 500 * 0.6 * 0) / 4, expect: 37.5, label: 'f(0)' },
      { value: (100 * 1.5 + 500 * 0.6 * 5) / 4, expect: 412.5, label: 'f(5)' },
    ],
    tips: r`Cara aman: tangga dibuat lebih tegak (kira-kira $75^\circ$), kaki diberi karet, atau ada orang lain yang menahan kaki tangga. Semua itu menambah gesekan tersedia atau mengurangi gesekan yang dibutuhkan.`,
    mistakes: r`Mengira gaya normal lantai berkurang saat orang naik. $N_A$ tetap; yang berubah adalah gesekan yang dibutuhkan.`,
  },
  {
    id: 'keseimbangan-tangga-07',
    sub: 'tangga',
    lv: 4,
    form: 'UR',
    type: 'Tangga lipat (huruf A) dengan tali penghubung',
    q: r`Tangga lipat berbentuk huruf A terdiri atas dua kaki AC dan EC, masing-masing sepanjang $2{,}5\un{m}$, yang dihubungkan engsel di C. Kedua kaki diikat tali mendatar BD; titik B dan D masing-masing berjarak $0{,}5\un{m}$ dari kaki tangga (diukur sepanjang kaki). Kaki tangga A dan E berjarak $3\un{m}$ di lantai licin. Seorang tukang bermassa $60\un{kg}$ berdiri pada kaki AC sejauh $2\un{m}$ dari A (diukur sepanjang kaki). Massa tangga diabaikan. Tentukan (a) gaya normal lantai di A dan E, (b) tegangan tali, dan (c) besar gaya engsel C pada kaki EC. ($g = 10\mss$)`,
    scene: {
      aria: 'Tangga lipat huruf A: kaki AC dan EC sepanjang 2,5 m, engsel di puncak C, tali mendatar BD dekat kaki, orang berdiri di kaki kiri',
      items: [
        { t: 'floor', y: 0, x0: -0.8, x1: 3.8, rough: false, label: 'licin' },
        { t: 'rod', a: A7, b: C7, w: 8, mass: false },
        { t: 'rod', a: E7, b: C7, w: 8, mass: false },
        { t: 'rope', pts: [B7, D7] },
        { t: 'pivot', p: C7, kind: 'engsel' },
        { t: 'person', p: P7, h: 0.8 },
        { t: 'label', p: [-0.18, 0.22], tex: 'A' },
        { t: 'label', p: [3.18, 0.22], tex: 'E' },
        { t: 'label', p: [1.5, 2.3], tex: 'C' },
        { t: 'label', p: [0.47, 0.22], tex: 'B' },
        { t: 'label', p: [2.53, 0.22], tex: 'D' },
        { t: 'dim', a: A7, b: E7, off: -26, label: r`3\un{m}` },
        { t: 'force', at: A7, vec: [0, 360 * k7], kind: 'N', label: r`N_A` },
        { t: 'force', at: E7, vec: [0, 240 * k7], kind: 'N', label: r`N_E` },
        { t: 'force', at: P7, vec: [0, -0.6], kind: 'w', label: r`w` },
        { t: 'force', at: B7, vec: [225 * k7, 0], kind: 'T', label: r`T` },
        { t: 'force', at: D7, vec: [-225 * k7, 0], kind: 'T', label: r`T` },
      ],
    },
    hideFbd: true,
    known: [
      [
        r`Panjang tiap kaki`,
        r`$2{,}5\un{m}$; kaki berjarak $3\un{m}$ ($\cos\theta = 0{,}6$, $\sin\theta = 0{,}8$, tinggi C $= 2\un{m}$)`,
      ],
      [r`Tali BD`, r`$0{,}5\un{m}$ dari kaki: tinggi $0{,}5 \times 0{,}8 = 0{,}4\un{m}$`],
      [r`Orang`, r`$w = 600\un{N}$, $2\un{m}$ dari A: posisi mendatar $1{,}2\un{m}$, tinggi $1{,}6\un{m}$`],
      [r`Lantai`, r`licin (hanya gaya normal)`],
    ],
    asked: [r`$N_A$, $N_E$`, r`Tegangan tali $T$`, r`Gaya engsel pada EC`],
    steps: [
      r`<b>Seluruh tangga</b> sebagai satu benda: tegangan tali dan gaya engsel adalah gaya dalam, jadi tidak muncul.`,
      r`$\Sigma\tau_A = 0$: $N_E(3) - (600)(1{,}2) = 0 \Rightarrow N_E = 240\un{N}$. $\quad\Sigma F_y = 0$: $N_A = 600 - 240 = 360\un{N}$.`,
      r`<b>Kaki EC saja</b>: gaya $N_E$ di E (ke atas), tegangan $T$ di D (mendatar ke arah kaki AC), dan gaya engsel di C. Ambil torsi terhadap C agar gaya engsel hilang.`,
      r`Lengan $N_E$ terhadap C = jarak mendatar $1{,}5\un{m}$; lengan $T$ = jarak tegak C ke tali $= 2 - 0{,}4 = 1{,}6\un{m}$. Keduanya berlawanan arah putar: $N_E(1{,}5) = T(1{,}6) \Rightarrow T = \dfrac{360}{1{,}6} = 225\un{N}$.`,
      r`Gaya engsel pada EC dari $\Sigma F = 0$: $H = T = 225\un{N}$ (mendatar, menjauhi AC) dan $V = N_E = 240\un{N}$ (ke bawah). Besarnya $\sqrt{225^2 + 240^2} \approx 329\un{N}$.`,
      r`<b>Cek dengan kaki AC</b> (torsi terhadap C): $N_A(1{,}5) = T(1{,}6) + w(1{,}5 - 1{,}2) \Rightarrow 540 = 360 + 180$ ✓.`,
    ],
    answer: r`(a) $N_A = 360\un{N}$, $N_E = 240\un{N}$; (b) $T = 225\un{N}$; (c) gaya engsel pada EC $\approx 329\un{N}$ (komponen $225\un{N}$ mendatar dan $240\un{N}$ ke bawah).`,
    numeric: { value: 225, unit: 'N' },
    check: [
      { value: (600 * 1.2) / 3, expect: 240, label: 'N_E' },
      { value: 600 - (600 * 1.2) / 3, expect: 360, label: 'N_A' },
      { value: (240 * 1.5) / (2 - 0.5 * 0.8), expect: 225, label: 'T' },
      { value: Math.hypot(225, 240), expect: 329, label: 'gaya engsel' },
      { value: 360 * 1.5 - (225 * 1.6 + 600 * 0.3), expect: 0, tol: 1e-9, label: 'cek kaki AC' },
    ],
    quick: r`Bila orang berdiri tepat di puncak (simetris), $N_A = N_E = 300\un{N}$ dan $T = \dfrac{300 \times 1{,}5}{1{,}6} \approx 281\un{N}$. Tali makin rendah (lengan $T$ makin panjang), tegangannya makin kecil ✓.`,
    mistakes: r`Memasukkan tegangan tali ke persamaan seluruh tangga, atau mengira lantai licin tetap memberi gaya mendatar. Tanpa tali, kaki tangga akan terbuka karena lantai licin tidak memberi gesekan.`,
  },
  {
    id: 'keseimbangan-tangga-08',
    sub: 'tangga',
    lv: 1,
    form: 'BS',
    type: 'Pernyataan tentang diagram gaya tangga',
    q: r`Tangga homogen bersandar diam pada dinding licin; kakinya di lantai kasar (lihat gambar). Tentukan benar atau salah setiap pernyataan tentang gaya-gaya pada tangga.`,
    opts: [
      r`Gaya dari dinding pada tangga arahnya mendatar, menjauhi dinding.`,
      r`Gaya gesek lantai pada kaki tangga mengarah menjauhi dinding.`,
      r`Besar gaya normal lantai sama dengan berat tangga.`,
      r`Besar gaya gesek lantai sama dengan besar gaya normal dinding.`,
      r`Karena dinding licin, dinding tidak memberi gaya apa pun pada tangga.`,
    ],
    ans: [1, 0, 1, 1, 0],
    scene: {
      aria: 'Tangga bersandar pada dinding licin dengan kaki di lantai kasar',
      items: [
        ...T8.items,
        { t: 'force', at: T8.M, vec: [0, -1.4], kind: 'w', label: r`w` },
        { t: 'force', at: T8.A, vec: [0, 1.4], kind: 'N', label: r`N_A` },
        { t: 'force', at: T8.A, vec: [0.75, 0], kind: 'f', label: r`f` },
        { t: 'force', at: T8.B, vec: [-0.75, 0], kind: 'N', label: r`N_B` },
      ],
    },
    hideFbd: true,
    known: [],
    asked: [r`Benar/salah tiap pernyataan`],
    steps: [
      r`(1) <b>Benar.</b> Permukaan licin hanya memberi gaya normal, yaitu tegak lurus permukaan dinding: mendatar, mendorong tangga menjauhi dinding.`,
      r`(2) <b>Salah.</b> $N_B$ mendorong tangga menjauhi dinding, jadi gesekan lantai harus mengarah <b>ke</b> dinding agar $\Sigma F_x = 0$.`,
      r`(3) <b>Benar.</b> Hanya $N_A$ dan $w$ yang tegak, jadi $\Sigma F_y = 0$ memberi $N_A = w$.`,
      r`(4) <b>Benar.</b> Hanya $f$ dan $N_B$ yang mendatar, jadi $f = N_B$.`,
      r`(5) <b>Salah.</b> Licin berarti tanpa gesekan, bukan tanpa gaya. Tanpa $N_B$ torsi berat tidak terimbangi dan tangga roboh.`,
    ],
    answer: r`B, S, B, B, S`,
    tips: r`Hitung gaya pada tangga: ada empat (berat, normal lantai, gesek lantai, normal dinding). Bila dinding juga kasar, menjadi lima.`,
  },
  {
    id: 'keseimbangan-tangga-09',
    sub: 'tangga',
    lv: 2,
    form: 'GR',
    type: 'Grafik gesek lantai yang dibutuhkan terhadap posisi orang',
    q: r`Tangga homogen sepanjang $5\un{m}$ bersandar pada dinding licin dengan kaki $3\un{m}$ dari dinding. Seorang anak menaiki tangga; grafik menunjukkan gaya gesek lantai yang <b>dibutuhkan</b> $f$ terhadap jarak anak dari kaki tangga $x$ (sepanjang tangga). Garis putus-putus adalah gesekan statis maksimum lantai, $300\un{N}$, dan gaya normal lantai $600\un{N}$. Tentukan (a) koefisien gesek statis lantai, (b) jarak $x$ saat tangga mulai tergelincir, (c) berat tangga dan berat anak dari grafik.`,
    plot: {
      aria: 'Grafik f terhadap x: garis lurus naik dari 37,5 N di x = 0 ke 412,5 N di x = 5 m; garis putus-putus mendatar di 300 N memotong garis pada x = 3,5 m',
      x: { label: 'x', unit: 'm', min: 0, max: 5 },
      y: { label: 'f', unit: 'N', min: 0, max: 450 },
      series: [
        { kind: 'line', f: f9, label: r`f_\text{perlu}` },
        {
          kind: 'line',
          pts: [
            [0, 300],
            [5, 300],
          ],
          dash: true,
          label: r`f_\text{maks}`,
        },
      ],
      annots: [
        { x: 0, y: f9(0), label: '37,5', dx: 22, dy: -10 },
        { x: 5, y: f9(5), label: '412,5', dx: -26, dy: -10 },
        { x: 3.5, y: 300, label: '(3,5; 300)', dx: 30, dy: 16 },
      ],
    },
    known: [
      [r`Grafik`, r`$f(0) = 37{,}5\un{N}$, $f(5) = 412{,}5\un{N}$; $f_\text{maks} = 300\un{N}$`],
      [r`$N_A$`, r`$600\un{N}$`],
      [r`Geometri`, r`$\cos\theta = 0{,}6$, $\sin\theta = 0{,}8$, tinggi B $= 4\un{m}$`],
    ],
    asked: [r`$\mu_s$`, r`$x$ saat mulai tergelincir`, r`$w_t$ dan $w_o$`],
    steps: [
      r`(a) $\mu_s = \dfrac{f_\text{maks}}{N_A} = \dfrac{300}{600} = 0{,}5$.`,
      r`(b) Garis $f$ memotong $f_\text{maks}$: kemiringan $\dfrac{412{,}5 - 37{,}5}{5} = 75\un{N/m}$, jadi $f = 37{,}5 + 75x = 300 \Rightarrow x = 3{,}5\un{m}$.`,
      r`(c) Dari $\Sigma\tau_A = 0$ dengan $f = N_B$: $f(4) = w_t(1{,}5) + w_o(0{,}6x) \Rightarrow f = \dfrac{1{,}5\,w_t}{4} + \dfrac{0{,}6\,w_o}{4}x$.`,
      r`Titik potong sumbu: $\dfrac{1{,}5\,w_t}{4} = 37{,}5 \Rightarrow w_t = 100\un{N}$. Kemiringan: $\dfrac{0{,}6\,w_o}{4} = 75 \Rightarrow w_o = 500\un{N}$.`,
      r`Cek: $w_t + w_o = 600\un{N} = N_A$ ✓.`,
    ],
    answer: r`(a) $\mu_s = 0{,}5$; (b) $x = 3{,}5\un{m}$; (c) $w_t = 100\un{N}$ dan $w_o = 500\un{N}$.`,
    numeric: { value: 3.5, unit: 'm' },
    check: [
      { value: 300 / 600, expect: 0.5, label: 'μ' },
      { value: (300 - f9(0)) / ((f9(5) - f9(0)) / 5), expect: 3.5, label: 'x' },
      { value: (f9(0) * 4) / 1.5, expect: 100, label: 'w_t' },
      { value: (((f9(5) - f9(0)) / 5) * 4) / 0.6, expect: 500, label: 'w_o' },
    ],
    quick: r`Grafik lurus karena torsi berat anak sebanding dengan $x$. Titik potong sumbu tidak nol karena tangga sendiri sudah butuh gesekan ✓.`,
    mistakes: r`Membaca $x$ saat $f = 412{,}5\un{N}$ (ujung grafik) sebagai batas, atau mengira $\mu_s = 300/412{,}5$.`,
  },
];
