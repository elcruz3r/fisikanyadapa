/**
 * Kamus simbol tunggal (revisi #5 §B1). Setiap rumus/konsep mencantumkan `syms` (kunci kamus)
 * secara eksplisit; tidak ditebak dari TeX.
 *
 * Satu huruf bisa berarti lain di konteks lain. Dua cara menjaganya tetap benar:
 * - kunci berbeda untuk arti berbeda di materi yang sama (`theta_rF` sudut antara r dan F,
 *   `theta_rot` posisi sudut, `theta_miring` kemiringan bidang);
 * - override per materi (`OVERRIDE`): kunci yang sama diartikan lain di materi itu
 *   (mis. `k` = faktor bentuk inersia di Rotasi, konstanta pegas di Elastisitas;
 *   `E` = modulus Young di Elastisitas, energi di tempat lain).
 * Satuan memakai macro satuan yang sudah ada (src/core/tex.ts); kosong = tanpa satuan.
 */
import type { TopicId } from './topics';

export interface Simbol {
  /** TeX simbol, mis. '\\omega', 'a_s' */
  tex: string;
  /** nama ramah siswa, mis. 'kecepatan sudut' */
  nama: string;
  /** satuan SI dalam TeX (macro), mis. '\\rads'; kosong = tak bersatuan */
  satuan?: string;
  jenis?: 'vektor' | 'skalar' | 'konstanta';
  catatan?: string;
}

const r = String.raw;

export const SIMBOL: Record<string, Simbol> = {
  /* ---- umum ---- */
  F: { tex: 'F', nama: 'gaya', satuan: r`\N`, jenis: 'vektor' },
  m: { tex: 'm', nama: 'massa', satuan: r`\kg` },
  M: { tex: 'M', nama: 'massa benda tegar', satuan: r`\kg` },
  g: {
    tex: 'g',
    nama: 'percepatan gravitasi',
    satuan: r`\mss`,
    jenis: 'konstanta',
    catatan: r`$g = 10\mss$ (pendekatan)`,
  },
  w: { tex: 'w', nama: 'berat ($w = mg$)', satuan: r`\N`, jenis: 'vektor' },
  t: { tex: 't', nama: 'waktu', satuan: r`\s` },
  Dt: { tex: r`\Delta t`, nama: 'selang waktu', satuan: r`\s` },
  R: { tex: 'R', nama: 'jari-jari', satuan: r`\m` },
  r: { tex: 'r', nama: 'jarak dari poros ke titik tangkap gaya', satuan: r`\m` },
  v: { tex: 'v', nama: 'kecepatan (kelajuan) linear', satuan: r`\ms`, jenis: 'vektor' },
  a: { tex: 'a', nama: 'percepatan linear', satuan: r`\mss`, jenis: 'vektor' },
  W: { tex: 'W', nama: 'usaha', satuan: r`\J` },
  P: { tex: 'P', nama: 'daya', satuan: r`\W` },
  E: { tex: 'E', nama: 'energi', satuan: r`\J` },
  k: { tex: 'k', nama: 'konstanta pegas', satuan: r`\Npm`, jenis: 'konstanta' },
  T: { tex: 'T', nama: 'tegangan tali', satuan: r`\N`, jenis: 'vektor' },
  x: { tex: 'x', nama: 'jarak / posisi', satuan: r`\m` },
  h: { tex: 'h', nama: 'tinggi', satuan: r`\m` },
  A: { tex: 'A', nama: 'luas penampang', satuan: r`\un{m^2}` },
  n: { tex: 'n', nama: 'banyak bagian', jenis: 'skalar' },
  L: { tex: 'L', nama: 'panjang', satuan: r`\m` },
  sum: { tex: r`\Sigma`, nama: 'jumlah semua (sigma)', catatan: 'dijumlahkan dengan memperhatikan tanda' },

  /* ---- rotasi ---- */
  tau: {
    tex: r`\tau`,
    nama: 'momen gaya (torsi)',
    satuan: r`\Nm`,
    jenis: 'vektor',
    catatan: '+ berlawanan arah jarum jam, − searah jarum jam',
  },
  Stau: { tex: r`\Sigma\tau`, nama: 'torsi resultan (jumlah semua torsi)', satuan: r`\Nm`, jenis: 'vektor' },
  theta_rF: { tex: r`\theta`, nama: 'sudut antara vektor posisi $\\vb{r}$ dan gaya $\\vb{F}$', satuan: r`^\circ` },
  d_lengan: { tex: 'd', nama: 'lengan momen (jarak tegak lurus poros ke garis kerja gaya)', satuan: r`\m` },
  M_kopel: { tex: 'M', nama: 'momen kopel', satuan: r`\Nm` },
  I: { tex: 'I', nama: 'momen inersia', satuan: r`\kgm2` },
  m_i: { tex: 'm_i', nama: 'massa partikel ke-$i$', satuan: r`\kg` },
  r_i: { tex: 'r_i', nama: 'jarak partikel ke-$i$ dari sumbu putar', satuan: r`\m` },
  I_pm: { tex: r`I_\text{pm}`, nama: 'momen inersia terhadap sumbu melalui pusat massa', satuan: r`\kgm2` },
  d_sumbu: { tex: 'd', nama: 'jarak antara dua sumbu sejajar', satuan: r`\m` },
  k_g: { tex: 'k_g', nama: 'jari-jari girasi', satuan: r`\m` },
  omega: { tex: r`\omega`, nama: 'kecepatan sudut', satuan: r`\rads`, jenis: 'vektor' },
  omega0: { tex: r`\omega_0`, nama: 'kecepatan sudut awal', satuan: r`\rads` },
  Domega: { tex: r`\Delta\omega`, nama: 'perubahan kecepatan sudut', satuan: r`\rads` },
  alpha: { tex: r`\alpha`, nama: 'percepatan sudut', satuan: r`\radss`, jenis: 'vektor' },
  theta_rot: { tex: r`\theta`, nama: 'posisi sudut (sudut tempuh)', satuan: r`\un{rad}` },
  Dtheta: { tex: r`\Delta\theta`, nama: 'perpindahan sudut', satuan: r`\un{rad}` },
  f_putar: { tex: 'f', nama: 'frekuensi putaran', satuan: r`\un{Hz}` },
  a_t: { tex: 'a_t', nama: 'percepatan tangensial', satuan: r`\mss` },
  a_s: { tex: 'a_s', nama: 'percepatan sentripetal (ke pusat)', satuan: r`\mss` },
  theta_miring: { tex: r`\theta`, nama: 'sudut kemiringan bidang', satuan: r`^\circ` },
  f_s: { tex: 'f_s', nama: 'gaya gesek statis', satuan: r`\N` },
  mu_s: { tex: r`\mu_s`, nama: 'koefisien gesek statis', jenis: 'konstanta' },
  EK_rot: { tex: r`EK_\text{rot}`, nama: 'energi kinetik rotasi', satuan: r`\J` },
  EK: { tex: 'EK', nama: 'energi kinetik total (translasi + rotasi)', satuan: r`\J` },
  L_sudut: { tex: 'L', nama: 'momentum sudut', satuan: r`\un{kg\,m^2/s}`, jenis: 'vektor' },
  DL_sudut: { tex: r`\Delta L`, nama: 'perubahan momentum sudut', satuan: r`\un{kg\,m^2/s}` },
  r_perp: { tex: r`r_\perp`, nama: 'jarak tegak lurus garis gerak ke poros', satuan: r`\m` },
  I1w1: { tex: r`I_1,\ \omega_1`, nama: 'momen inersia & kecepatan sudut awal', catatan: 'keadaan 1 (sebelum)' },
  I2w2: { tex: r`I_2,\ \omega_2`, nama: 'momen inersia & kecepatan sudut akhir', catatan: 'keadaan 2 (sesudah)' },

  m12: { tex: 'm_1, m_2', nama: 'massa beban ringan dan beban berat', satuan: r`\kg` },

  /* ---- keseimbangan ---- */
  SFx: { tex: r`\Sigma F_x`, nama: 'resultan gaya arah mendatar', satuan: r`\N` },
  SFy: { tex: r`\Sigma F_y`, nama: 'resultan gaya arah tegak', satuan: r`\N` },
  F_i: { tex: 'F_1, F_2, F_3', nama: 'tiga gaya yang bertemu di satu titik', satuan: r`\N` },
  alpha_i: {
    tex: r`\alpha_1, \alpha_2, \alpha_3`,
    nama: 'sudut di hadapan masing-masing gaya',
    catatan: 'sudut antara dua gaya yang lain',
  },
  theta_tali: { tex: r`\theta`, nama: 'sudut tali terhadap garis vertikal', satuan: r`^\circ` },
  m_x: { tex: 'm_1, x_1, m_2, x_2', nama: 'massa anak & jaraknya dari titik tumpu', catatan: 'kiri (1) dan kanan (2)' },
  mu_min: { tex: r`\mu_\text{min}`, nama: 'koefisien gesek minimum agar tidak tergelincir' },
  theta_tangga: { tex: r`\theta`, nama: 'sudut tangga terhadap lantai', satuan: r`^\circ` },
  b_alas: { tex: 'b', nama: 'lebar alas benda', satuan: r`\m` },
  h_kotak: { tex: 'h', nama: 'tinggi benda (kotak homogen)', satuan: r`\m` },
  KM: { tex: 'KM', nama: 'keuntungan mekanis', catatan: 'tanpa satuan' },
  l_k: { tex: 'l_k', nama: 'lengan kuasa (poros ke gaya kuasa)', satuan: r`\m` },
  l_b: { tex: 'l_b', nama: 'lengan beban (poros ke beban)', satuan: r`\m` },
  F_kuasa: { tex: 'F', nama: 'gaya kuasa', satuan: r`\N` },
  x0: { tex: 'x_0', nama: 'koordinat titik berat (mendatar)', satuan: r`\m` },
  y0: { tex: 'y_0', nama: 'koordinat titik berat (tegak), diukur dari alas/diameter', satuan: r`\m` },
  A_i: { tex: 'A_i', nama: 'luas bagian ke-$i$ (atau panjang/volume, sesuai bendanya)', satuan: r`\un{m^2}` },
  x_i: { tex: r`x_i,\ y_i`, nama: 'titik berat bagian ke-$i$', satuan: r`\m` },
  h_tinggi: { tex: 'h', nama: 'tinggi bangun (diukur dari alas)', satuan: r`\m` },
  theta_maks: { tex: r`\theta_\text{maks}`, nama: 'sudut miring terbesar sebelum terguling', satuan: r`^\circ` },
  h_tb: { tex: r`h_\text{tb}`, nama: 'tinggi titik berat dari alas', satuan: r`\m` },
  A12: { tex: 'A_1, A_2', nama: 'luas bidang utuh dan luas lubang', satuan: r`\un{m^2}` },
  x12_tb: { tex: 'x_1, x_2', nama: 'titik berat bidang utuh dan titik berat lubang', satuan: r`\m` },
  N_AB: { tex: 'N_A, N_B', nama: 'gaya normal (reaksi) tumpuan A dan B', satuan: r`\N` },
  Sw: { tex: r`\Sigma w`, nama: 'jumlah semua berat', satuan: r`\N` },
  Stau_A: { tex: r`\Sigma\tau_A`, nama: 'jumlah torsi terhadap titik A', satuan: r`\Nm` },
  Stau_e: { tex: r`\Sigma\tau_\text{engsel}`, nama: 'jumlah torsi terhadap engsel', satuan: r`\Nm` },
  L_batang: { tex: 'L', nama: 'panjang batang', satuan: r`\m` },
  theta_batang: { tex: r`\theta`, nama: 'sudut antara tali dan batang', satuan: r`^\circ` },
  w_b: { tex: 'w_b', nama: 'berat batang (di tengah batang)', satuan: r`\N` },
  x_beban: { tex: 'x', nama: 'jarak beban dari engsel', satuan: r`\m` },
  N1N2: { tex: 'N_1, N_2', nama: 'gaya normal lantai dan dinding', satuan: r`\N` },
  f_lantai: { tex: 'f', nama: 'gaya gesek lantai', satuan: r`\N` },
  mu: { tex: r`\mu`, nama: 'koefisien gesek', jenis: 'konstanta' },

  /* ---- elastisitas ---- */
  sigma: { tex: r`\sigma`, nama: 'tegangan (gaya per luas)', satuan: r`\Pa` },
  epsilon: { tex: r`\varepsilon`, nama: 'regangan', catatan: 'tanpa satuan (perbandingan dua panjang)' },
  DL: { tex: r`\Delta L`, nama: 'pertambahan panjang', satuan: r`\m` },
  L0: { tex: 'L_0', nama: 'panjang mula-mula', satuan: r`\m` },
  Dx: { tex: r`\Delta x`, nama: 'pertambahan panjang (simpangan) pegas', satuan: r`\m` },
  x_pegas: { tex: 'x', nama: 'simpangan pegas dari posisi setimbang', satuan: r`\m` },
  k_s: { tex: 'k_s', nama: 'konstanta pengganti seri', satuan: r`\Npm` },
  k_p: { tex: 'k_p', nama: 'konstanta pengganti paralel', satuan: r`\Npm` },
  k_i: { tex: 'k_i', nama: 'konstanta pegas ke-$i$', satuan: r`\Npm` },
  k_aksen: { tex: "k'", nama: 'konstanta tiap potongan pegas', satuan: r`\Npm` },
  E_p: { tex: 'E_p', nama: 'energi potensial pegas', satuan: r`\J` },
  x12: { tex: 'x_1, x_2', nama: 'simpangan awal dan akhir', satuan: r`\m` },
  u: { tex: 'u', nama: 'energi per satuan volume', satuan: r`\un{J/m^3}` },
  T_periode: { tex: 'T', nama: 'periode (waktu satu getaran)', satuan: r`\s` },
  f_getar: { tex: 'f', nama: 'frekuensi getaran', satuan: r`\un{Hz}` },
  G: { tex: 'G', nama: 'modulus geser', satuan: r`\Pa` },
  Dx_geser: { tex: r`\Delta x`, nama: 'pergeseran sisi atas', satuan: r`\m` },
  h_tebal: { tex: 'h', nama: 'tebal benda (jarak dua sisi yang digeser)', satuan: r`\m` },
  B: { tex: 'B', nama: 'modulus bulk', satuan: r`\Pa` },
  Dp: { tex: r`\Delta p`, nama: 'perubahan tekanan', satuan: r`\Pa` },
  DV_V: { tex: r`\Delta V/V`, nama: 'perubahan volume relatif', catatan: 'tanpa satuan' },
  nu: { tex: r`\nu`, nama: 'rasio Poisson', catatan: 'tanpa satuan' },
  Dd_d: { tex: r`\Delta d/d`, nama: 'perubahan diameter relatif', catatan: 'tanpa satuan' },
  alpha_muai: { tex: r`\alpha`, nama: 'koefisien muai panjang', satuan: r`\un{/K}`, jenis: 'konstanta' },
  DT: { tex: r`\Delta T`, nama: 'perubahan suhu', satuan: r`\un{K}` },
};

/** Arti per materi untuk kunci yang sama (arti berbeda di konteks berbeda). */
export const OVERRIDE: Partial<Record<TopicId, Record<string, Partial<Simbol>>>> = {
  rotasi: {
    k: {
      nama: 'faktor bentuk momen inersia ($I = kMR^2$)',
      satuan: undefined,
      catatan: 'cincin 1, silinder pejal ½, bola pejal ⅖',
    },
  },
  elastisitas: {
    E: {
      nama: 'modulus Young (modulus elastis)',
      satuan: r`\Pa`,
      jenis: 'konstanta',
      catatan: 'sifat bahan, bukan energi',
    },
    F: { nama: 'gaya tarik', satuan: r`\N` },
    L: { nama: 'panjang', satuan: r`\m` },
  },
  keseimbangan: {
    T: { nama: 'tegangan tali', satuan: r`\N` },
  },
};

/** Simbol untuk kunci di materi tertentu (override diterapkan). */
export function simbol(key: string, topic?: TopicId): Simbol | undefined {
  const base = SIMBOL[key];
  const o = topic ? OVERRIDE[topic]?.[key] : undefined;
  if (!base) return undefined;
  return o ? { ...base, ...o } : base;
}
