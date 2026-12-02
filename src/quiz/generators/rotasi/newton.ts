/** Generator kuis subtopik `newton` (Στ = Iα, katrol bermassa). */
import type { Generator } from '../../../content/types';
import { numOptions } from '../../checker';
import { BODIES, gen, n, r } from './common';

const G = 10;
/** Koefisien k dalam TeX untuk ditulis di depan M (k = 1 tidak ditulis). */
const ck = (k: number, tex: string): string => (k === 1 ? '' : tex);
/** Katrol: cincin tipis (k = 1) atau silinder pejal (k = ½). */
const PULLEYS = [BODIES[0], BODIES[1]] as const;

/** Jenis katrol untuk soal urutan; kM dinyatakan sebagai kelipatan M. */
const URUT = [
  { name: 'katrol yang massanya dapat diabaikan', kM: 0 },
  { name: r`katrol silinder pejal bermassa $M$`, kM: 0.5 },
  { name: r`katrol cincin tipis bermassa $M$`, kM: 1 },
  { name: r`katrol silinder pejal bermassa $3M$`, kM: 1.5 },
] as const;

export const GENS: Generator[] = [
  gen('newton', 'newton-alpha', 'Percepatan sudut dari torsi', 1, (g) => {
    const p = g.int(0, 1);
    const b = PULLEYS[p];
    const M = g.step(1, 10, 0.5);
    const Rcm = g.step(10, 50, 5);
    const R = Rcm / 100;
    const tau = g.step(0.5, 10, 0.5);
    const I = b.k * M * R * R;
    const alpha = tau / I;
    return {
      kind: 'num',
      q: r`Roda berbentuk ${b.name} bermassa $${n(M)}\un{kg}$ dan berjari-jari $${n(Rcm)}\un{cm}$ dapat berputar bebas pada porosnya. Torsi konstan $${n(tau)}\Nm$ bekerja pada roda. Berapa percepatan sudutnya?`,
      value: alpha,
      unit: r`rad/s^2`,
      explain: r`$I = ${b.tex}MR^2 = ${b.tex}(${n(M)})(${n(R)})^2 = ${n(I)}\kgm2$, lalu $\alpha = \dfrac{\tau}{I} = \dfrac{${n(tau)}}{${n(I)}} = ${n(alpha)}\radss$.`,
      solution: {
        known: [
          [r`Roda`, r`${b.name}, $M = ${n(M)}\un{kg}$`],
          [r`Jari-jari $R$`, r`$${n(Rcm)}\un{cm} = ${n(R)}\un{m}$`],
          [r`Torsi $\tau$`, r`$${n(tau)}\Nm$`],
        ],
        asked: [r`Percepatan sudut $\alpha$`],
        steps: [
          r`Hukum II Newton untuk rotasi: $\Sigma\tau = I\alpha$. Hitung dulu momen inersia roda.`,
          r`$I = ${ck(b.k, b.tex)}MR^2 = ${ck(b.k, b.tex)}(${n(M)}\un{kg})(${n(R)}\un{m})^2 = ${n(I)}\kgm2$`,
          r`$\alpha = \dfrac{\tau}{I} = \dfrac{${n(tau)}\Nm}{${n(I)}\kgm2} = ${n(alpha)}\radss$`,
        ],
        answer: r`$\alpha = ${n(alpha)}\radss$`,
        quick: r`Satuan $\dfrac{\un{N\,m}}{\un{kg\,m^2}} = \dfrac{\un{kg\,m^2/s^2}}{\un{kg\,m^2}} = \un{1/s^2} = \radss$ ✓ (radian tak berdimensi).`,
        mistakes: r`Lupa mengubah $${n(Rcm)}\un{cm}$ menjadi $${n(R)}\un{m}$ atau lupa mengkuadratkan $R$, sehingga $I$ dan $\alpha$ meleset jauh.`,
      },
      params: { k: b.k, M, R, tau },
    };
  }),
  gen('newton', 'newton-katrol', 'Katrol bermassa dengan satu beban', 2, (g) => {
    const p = g.int(0, 1);
    const b = PULLEYS[p];
    const m = g.int(1, 6);
    const M = g.int(1, 8);
    const a = (m * G) / (m + b.k * M);
    const o = numOptions(g, a, r`m/s^2`, [G, (m * G) / (m + M), (m * G) / (m + 0.5 * M), (m * G) / (m + 2 * M)], 4, 3);
    return {
      kind: 'mc',
      q: r`Tali ringan dililitkan pada katrol ${b.name} bermassa $${M}\un{kg}$ yang berporos licin. Ujung tali diikat beban $${m}\un{kg}$, lalu beban dilepas. Percepatan beban adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`Beban: $mg - T = ma$. Katrol: $TR = I\dfrac{a}{R} \Rightarrow T = ${b.tex}Ma$. Jumlahkan: $a = \dfrac{mg}{m + ${b.tex}M} = \dfrac{${m * G}}{${m} + ${n(b.k * M)}} = ${n(a, 3)}\mss$. Jangan lupa suku $kM$ di penyebut.`,
      solution: {
        known: [
          [r`Massa beban $m$`, r`$${m}\un{kg}$`],
          [r`Katrol`, r`${b.name}, $M = ${M}\un{kg}$, $I = ${ck(b.k, b.tex)}MR^2$`],
          [r`$g$`, r`$10\mss$`],
        ],
        asked: [r`Percepatan beban $a$`],
        steps: [
          r`Beban (translasi): $mg - T = ma$.`,
          r`Katrol (rotasi), tali tidak slip sehingga $\alpha = a/R$: $TR = I\dfrac{a}{R} = (${ck(b.k, b.tex)}MR^2)\dfrac{a}{R} \Rightarrow T = ${ck(b.k, b.tex)}Ma$.`,
          r`Jumlahkan kedua persamaan: $mg = (m + ${ck(b.k, b.tex)}M)a \Rightarrow a = \dfrac{mg}{m + ${ck(b.k, b.tex)}M}$`,
          r`$a = \dfrac{(${m}\un{kg})(10\mss)}{${m}\un{kg} + ${n(b.k * M)}\un{kg}} = ${n(a, 3)}\mss$`,
        ],
        answer: r`$a = ${n(a, 3)}\mss$`,
        quick: r`$a$ harus lebih kecil daripada $g = 10\mss$ karena tali menahan beban agar katrol ikut berputar ✓. Jari-jari katrol saling menghapus.`,
        mistakes: r`Mengabaikan massa katrol sehingga mendapat $a = g$, atau memakai $m + M$ di penyebut tanpa faktor $k$ (untuk ${b.name} $k = ${b.tex}$).`,
      },
      params: { m, M, k: b.k },
    };
  }),
  gen('newton', 'newton-atwood', 'Percepatan mesin Atwood dengan katrol bermassa', 3, (g) => {
    const p = g.int(0, 1);
    const b = PULLEYS[p];
    const m1 = g.int(1, 5);
    const m2 = m1 + g.int(1, 5);
    const M = g.int(1, 8);
    const a = ((m2 - m1) * G) / (m1 + m2 + b.k * M);
    return {
      kind: 'num',
      q: r`Mesin Atwood memakai katrol ${b.name} bermassa $${M}\un{kg}$. Beban yang tergantung $m_1 = ${m1}\un{kg}$ dan $m_2 = ${m2}\un{kg}$; tali tidak slip. Berapa percepatan beban? ($g = 10\mss$)`,
      value: a,
      unit: r`m/s^2`,
      explain: r`$a = \dfrac{(m_2 - m_1)g}{m_1 + m_2 + kM} = \dfrac{(${m2} - ${m1})(10)}{${m1} + ${m2} + ${n(b.k * M)}} = ${n(a)}\mss$, dengan $k = ${b.tex}$ untuk ${b.name}.`,
      solution: {
        known: [
          [r`Beban`, r`$m_1 = ${m1}\un{kg}$, $m_2 = ${m2}\un{kg}$`],
          [r`Katrol`, r`${b.name}, $M = ${M}\un{kg}$, $I = ${ck(b.k, b.tex)}MR^2$`],
          [r`$g$`, r`$10\mss$`],
        ],
        asked: [r`Percepatan beban $a$`],
        steps: [
          r`$m_2$ lebih berat sehingga turun dan $m_1$ naik. Tegangan tali di kedua sisi berbeda ($T_1$ dan $T_2$) karena katrol bermassa.`,
          r`$m_2$: $m_2g - T_2 = m_2a$. $\;m_1$: $T_1 - m_1g = m_1a$. $\;$Katrol: $(T_2 - T_1)R = I\dfrac{a}{R} \Rightarrow T_2 - T_1 = ${ck(b.k, b.tex)}Ma$.`,
          r`Jumlahkan ketiganya: $a = \dfrac{(m_2 - m_1)g}{m_1 + m_2 + ${ck(b.k, b.tex)}M}$`,
          r`$a = \dfrac{(${m2} - ${m1})(10)}{${m1} + ${m2} + ${n(b.k * M)}} = ${n(a)}\mss$`,
        ],
        answer: r`$a = ${n(a)}\mss$`,
        quick: r`Bila katrol tak bermassa, $a = ${n(((m2 - m1) * G) / (m1 + m2))}\mss$. Katrol bermassa memperkecil percepatan, dan memang $${n(a)} \lt ${n(((m2 - m1) * G) / (m1 + m2))}$ ✓.`,
        mistakes: r`Lupa suku $kM$ di penyebut (menganggap katrol tak bermassa), atau salah memilih $k$: untuk ${b.name} $k = ${b.tex}$.`,
      },
      params: { m1, m2, M, k: b.k },
    };
  }),
  gen('newton', 'newton-tegangan', 'Tegangan tali pada Atwood bermassa', 3, (g) => {
    const p = g.int(0, 1);
    const b = PULLEYS[p];
    const m1 = g.int(1, 5);
    const m2 = m1 + g.int(1, 5);
    const M = g.int(1, 8);
    const which = g.int(1, 2);
    const a = ((m2 - m1) * G) / (m1 + m2 + b.k * M);
    const T = which === 1 ? m1 * (G + a) : m2 * (G - a);
    return {
      kind: 'num',
      q: r`Mesin Atwood memakai katrol ${b.name} bermassa $${M}\un{kg}$ dengan beban $m_1 = ${m1}\un{kg}$ dan $m_2 = ${m2}\un{kg}$. Berapa tegangan tali di sisi beban $m_${which}$? ($g = 10\mss$)`,
      value: T,
      unit: 'N',
      explain: r`$a = \dfrac{(m_2 - m_1)g}{m_1 + m_2 + kM} = ${n(a)}\mss$. ${
        which === 1
          ? r`$m_1$ naik: $T_1 = m_1(g + a) = ${m1}(10 + ${n(a)}) = ${n(T)}\un{N}$.`
          : r`$m_2$ turun: $T_2 = m_2(g - a) = ${m2}(10 - ${n(a)}) = ${n(T)}\un{N}$.`
      } Tegangan kedua sisi berbeda karena katrolnya bermassa.`,
      solution: {
        known: [
          [r`Beban`, r`$m_1 = ${m1}\un{kg}$, $m_2 = ${m2}\un{kg}$`],
          [r`Katrol`, r`${b.name}, $M = ${M}\un{kg}$ ($k = ${b.tex}$)`],
          [r`$g$`, r`$10\mss$`],
        ],
        asked: [r`Tegangan tali $T_${which}$ di sisi $m_${which}$`],
        steps: [
          r`Hitung percepatan dulu: $a = \dfrac{(m_2 - m_1)g}{m_1 + m_2 + kM} = \dfrac{(${m2} - ${m1})(10)}{${m1} + ${m2} + ${n(b.k * M)}} = ${n(a)}\mss$.`,
          which === 1
            ? r`Tinjau $m_1$ yang dipercepat ke atas: $T_1 - m_1g = m_1a \Rightarrow T_1 = m_1(g + a)$.`
            : r`Tinjau $m_2$ yang dipercepat ke bawah: $m_2g - T_2 = m_2a \Rightarrow T_2 = m_2(g - a)$.`,
          which === 1
            ? r`$T_1 = (${m1}\un{kg})(10 + ${n(a)})\mss = ${n(T)}\un{N}$`
            : r`$T_2 = (${m2}\un{kg})(10 - ${n(a)})\mss = ${n(T)}\un{N}$`,
        ],
        answer: r`$T_${which} = ${n(T)}\un{N}$`,
        quick:
          which === 1
            ? r`$T_1$ harus lebih besar daripada berat $m_1$ ($${n(m1 * G)}\un{N}$) karena $m_1$ dipercepat ke atas ✓.`
            : r`$T_2$ harus lebih kecil daripada berat $m_2$ ($${n(m2 * G)}\un{N}$) karena $m_2$ dipercepat ke bawah ✓.`,
        mistakes: r`Menganggap tegangan tali sama di kedua sisi. Itu hanya berlaku bila katrol tak bermassa; di sini $T_2 - T_1 = kMa$.`,
      },
      params: { m1, m2, M, k: b.k, which },
    };
  }),
  gen('newton', 'newton-meja', 'Beban di meja + katrol bermassa', 3, (g) => {
    // ulangi sampai gaya penggerak cukup besar (sistem pasti bergerak)
    const draw = () => ({ m1: g.int(2, 8), m2: g.int(1, 6), mu: g.step(0, 0.4, 0.05) });
    let d = draw();
    while (d.m2 - d.mu * d.m1 < 0.5) d = draw();
    const { m1, m2, mu } = d;
    const M = g.int(2, 6);
    const drive = (m2 - mu * m1) * G;
    const a = drive / (m1 + m2 + 0.5 * M);
    const o = numOptions(
      g,
      a,
      r`m/s^2`,
      [drive / (m1 + m2), (m2 * G) / (m1 + m2 + 0.5 * M), drive / (m1 + m2 + M), (m2 * G) / (m1 + m2)],
      4,
      3,
    );
    const surf = mu === 0 ? 'licin' : r`kasar ($\mu_k = ${n(mu)}$)`;
    return {
      kind: 'mc',
      q: r`Balok $m_1 = ${m1}\un{kg}$ di meja ${surf} dihubungkan tali mendatar melalui katrol silinder pejal bermassa $${M}\un{kg}$ di tepi meja ke balok tergantung $m_2 = ${m2}\un{kg}$. Setelah dilepas sistem bergerak. Percepatannya adalah … ($g = 10\mss$)`,
      ...o,
      explain: r`$a = \dfrac{m_2g - \mu_km_1g}{m_1 + m_2 + \tfrac12 M} = \dfrac{${n(m2 * G)} - ${n(mu * m1 * G)}}{${m1} + ${m2} + ${n(0.5 * M)}} = ${n(a, 3)}\mss$. Katrol pejal menambah $\tfrac12 M$ pada penyebut.`,
      solution: {
        known: [
          [r`Balok di meja`, r`$m_1 = ${m1}\un{kg}$, meja ${surf}`],
          [r`Balok tergantung`, r`$m_2 = ${m2}\un{kg}$`],
          [r`Katrol`, r`silinder pejal, $M = ${M}\un{kg}$ ($I = \tfrac12 MR^2$)`],
          [r`$g$`, r`$10\mss$`],
        ],
        asked: [r`Percepatan sistem $a$`],
        steps: [
          r`Gaya penggerak sistem adalah berat $m_2$ dikurangi gesekan pada $m_1$: $m_2g - \mu_km_1g = ${n(m2 * G)} - ${n(mu * m1 * G)} = ${n(drive)}\un{N}$.`,
          r`Yang ikut dipercepat: $m_1$, $m_2$, dan katrol. Dari $(T_2 - T_1)R = \tfrac12 MR^2\dfrac{a}{R}$, katrol berperan seperti tambahan massa $\tfrac12 M = ${n(0.5 * M)}\un{kg}$.`,
          r`$a = \dfrac{m_2g - \mu_km_1g}{m_1 + m_2 + \tfrac12 M} = \dfrac{${n(drive)}\un{N}}{(${m1} + ${m2} + ${n(0.5 * M)})\un{kg}} = ${n(a, 3)}\mss$`,
        ],
        answer: r`$a = ${n(a, 3)}\mss$`,
        quick: r`Bila katrol tak bermassa, $a = ${n(drive / (m1 + m2), 3)}\mss$. Katrol bermassa menambah inersia, jadi $a$ harus lebih kecil: $${n(a, 3)} \lt ${n(drive / (m1 + m2), 3)}$ ✓.`,
        mistakes: r`Lupa gesekan pada $m_1$, atau lupa $\tfrac12 M$ di penyebut. Massa katrol menambah inersia (penyebut), bukan gaya penggerak (pembilang).`,
      },
      params: { m1, m2, M, mu },
    };
  }),
  gen('newton', 'newton-batang', 'Batang berengsel dilepas mendatar', 4, (g) => {
    const L = g.step(0.5, 3, 0.1);
    const m = g.step(0.5, 5, 0.5);
    const ask = g.int(0, 1); // 0: α, 1: percepatan ujung
    const alpha = (3 * G) / (2 * L);
    const value = ask === 0 ? alpha : alpha * L;
    return {
      kind: 'num',
      q: r`Batang homogen bermassa $${n(m)}\un{kg}$ dan panjang $${n(L)}\un{m}$ berengsel di salah satu ujungnya, ditahan mendatar lalu dilepas. Berapa ${ask === 0 ? 'percepatan sudut batang' : 'percepatan ujung bebas batang'} sesaat setelah dilepas? ($g = 10\mss$)`,
      value,
      unit: ask === 0 ? r`rad/s^2` : r`m/s^2`,
      explain: r`$mg\dfrac{L}{2} = \tfrac13 mL^2\alpha \Rightarrow \alpha = \dfrac{3g}{2L} = ${n(alpha)}\radss$${ask === 1 ? r`; ujung: $a = \alpha L = \tfrac32 g = 15\mss$` : ''}. Massa batang tidak berpengaruh.`,
      solution: {
        known: [
          [r`Batang homogen`, r`$m = ${n(m)}\un{kg}$, $L = ${n(L)}\un{m}$, berengsel di satu ujung`],
          [r`Keadaan awal`, r`mendatar, dilepas dari diam`],
          [r`$g$`, r`$10\mss$`],
        ],
        asked: [
          ask === 0
            ? r`Percepatan sudut $\alpha$ sesaat setelah dilepas`
            : r`Percepatan ujung bebas $a$ sesaat setelah dilepas`,
        ],
        steps: [
          r`Sesaat setelah dilepas, torsi terhadap engsel hanya berasal dari berat yang bekerja di tengah batang: $\tau = mg\dfrac{L}{2}$. Gaya engsel tidak bertorsi karena lengannya nol.`,
          r`Momen inersia batang terhadap ujungnya: $I = \tfrac13 mL^2$.`,
          r`$\tau = I\alpha \Rightarrow mg\dfrac{L}{2} = \tfrac13 mL^2\alpha \Rightarrow \alpha = \dfrac{3g}{2L} = \dfrac{3(10)}{2(${n(L)})} = ${n(alpha)}\radss$`,
          ...(ask === 1
            ? [
                r`Ujung bebas berjarak $L$ dari engsel: $a = \alpha L = (${n(alpha)}\radss)(${n(L)}\un{m}) = ${n(alpha * L)}\mss$`,
              ]
            : []),
        ],
        answer: ask === 0 ? r`$\alpha = ${n(alpha)}\radss$` : r`$a = ${n(value)}\mss$`,
        quick:
          ask === 0
            ? r`Massa saling menghapus, jadi $m = ${n(m)}\un{kg}$ tidak dipakai ✓. Batang yang lebih panjang berputar lebih lambat ($\alpha \propto 1/L$).`
            : r`Hasil $a = \tfrac32 g$ tidak bergantung pada $m$ maupun $L$. Nilainya memang lebih besar dari $g$: koin yang diletakkan di ujung batang akan tertinggal ✓.`,
        mistakes: r`Memakai $I = \tfrac1{12}mL^2$ (sumbu di tengah), padahal batang berputar terhadap engsel di ujung; atau memakai lengan $L$ alih-alih $\tfrac{L}{2}$ untuk berat.`,
      },
      params: { L, m, ask },
    };
  }),
  gen('newton', 'newton-bs', 'Katrol bermassa (benar–salah)', 2, (g) => {
    const p = g.int(0, 1);
    const b = PULLEYS[p];
    const other = PULLEYS[1 - p];
    const m1 = g.int(1, 5);
    const m2 = m1 + g.int(1, 5);
    const M = g.int(1, 8);
    const a = ((m2 - m1) * G) / (m1 + m2 + b.k * M);
    const aWrong = ((m2 - m1) * G) / (m1 + m2);
    const aShown = g.sign() > 0 ? a : aWrong;
    return {
      kind: 'bs',
      q: r`Mesin Atwood dengan beban $m_1 = ${m1}\un{kg}$ dan $m_2 = ${m2}\un{kg}$ memakai katrol ${b.name} bermassa $${M}\un{kg}$; tali tidak slip. Tentukan benar atau salah. ($g = 10\mss$)`,
      stmts: [
        r`Percepatan beban sekitar $${n(aShown, 3)}\mss$.`,
        r`Tegangan tali di sisi $m_2$ lebih besar daripada di sisi $m_1$.`,
        r`Bila katrol diganti ${other.name} yang massa dan jari-jarinya sama, percepatan beban bertambah.`,
        r`Bila jari-jari katrol diperbesar dua kali (massa dan bentuk tetap), percepatan beban berkurang.`,
      ],
      ans: [aShown === a, true, other.k < b.k, false],
      explain: r`(1) $a = \dfrac{(m_2 - m_1)g}{m_1 + m_2 + kM} = \dfrac{(${m2} - ${m1})(10)}{${m1} + ${m2} + ${n(b.k * M)}} = ${n(a, 3)}\mss$, jadi pernyataan 1 ${aShown === a ? 'benar' : r`salah ($${n(aWrong, 3)}\mss$ didapat bila massa katrol diabaikan)`}. (2) Katrol bermassa perlu torsi untuk dipercepat searah tarikan $m_2$, jadi $T_2 - T_1 = kMa \gt 0$: benar. (3) Katrol ${other.name} punya $k = ${other.tex}$, ${other.k < b.k ? 'lebih kecil' : 'lebih besar'} daripada $k = ${b.tex}$, sehingga penyebut ${other.k < b.k ? 'mengecil dan $a$ bertambah: benar' : 'membesar dan $a$ berkurang: salah'}. (4) Katrol hanya muncul lewat $I/R^2 = kM$, sehingga jari-jari saling menghapus dan $a$ tidak berubah: salah.`,
      params: { m1, m2, M, k: b.k, k2: other.k, aShown },
    };
  }),
  gen('newton', 'newton-urut', 'Urutkan percepatan untuk berbagai katrol', 4, (g) => {
    const m1 = g.int(1, 4);
    const m2 = m1 + g.int(1, 4);
    const M = g.int(1, 4);
    const order = g.shuffle([0, 1, 2, 3]);
    const acc = (t: number) => ((m2 - m1) * G) / (m1 + m2 + URUT[t].kM * M);
    const ans = order.map((_, i) => i).sort((i, j) => acc(order[j]) - acc(order[i]));
    return {
      kind: 'order',
      q: r`Mesin Atwood dengan $m_1 = ${m1}\un{kg}$ dan $m_2 = ${m2}\un{kg}$ dicoba dengan empat katrol berjari-jari sama ($M = ${M}\un{kg}$). Urutkan percepatan beban dari yang <b>terbesar</b>.`,
      items: order.map((t) => URUT[t].name),
      ans,
      explain: r`$a = \dfrac{(m_2 - m_1)g}{m_1 + m_2 + kM}$. Pembilangnya sama untuk semua katrol, jadi makin kecil "massa setara" katrol $kM$, makin besar $a$. Nilai $kM$: katrol tak bermassa $0$; silinder pejal bermassa $M$: $\tfrac12 M$; cincin bermassa $M$: $M$; silinder pejal bermassa $3M$: $\tfrac12(3M) = \tfrac32 M$. Urutan dari terbesar: tak bermassa ($${n(acc(0), 3)}\mss$), silinder pejal $M$ ($${n(acc(1), 3)}\mss$), cincin $M$ ($${n(acc(2), 3)}\mss$), silinder pejal $3M$ ($${n(acc(3), 3)}\mss$). Jari-jari tidak berpengaruh karena saling menghapus.`,
      params: { m1, m2, M, p0: order[0], p1: order[1], p2: order[2], p3: order[3] },
    };
  }),
];
