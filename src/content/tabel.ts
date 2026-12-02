/**
 * Tabel nilai #/tabel: momen inersia benda standar dan titik berat bangun standar
 * (nilai buku fisika SMA). Koefisien numerik `k` dihitung ulang dengan integrasi
 * numerik di tests/tabel.test.ts. Sifat bahan memakai BAHAN (elastisitas/bahan.ts).
 */
const r = String.raw;
import type { IconName } from '../core/icons';

export interface InersiaRow {
  id: string;
  benda: string;
  sumbu: string;
  /** Rumus (TeX). */
  rumus: string;
  /** Koefisien I = k·M·(ukuran)², bila berbentuk demikian. */
  k?: number;
  /** Lab yang memperagakan (id lab rotasi). */
  lab?: string;
}

export const INERSIA: InersiaRow[] = [
  { id: 'partikel', benda: 'Partikel (massa titik)', sumbu: 'berjarak $r$ dari sumbu', rumus: r`$I = mr^2$`, k: 1 },
  {
    id: 'cincin',
    benda: 'Cincin tipis / silinder berongga tipis',
    sumbu: 'sumbu simetri (melalui pusat, tegak lurus bidang cincin)',
    rumus: r`$I = MR^2$`,
    k: 1,
    lab: 'balapan',
  },
  {
    id: 'cincin-d',
    benda: 'Cincin tipis',
    sumbu: 'diameter',
    rumus: r`$I = \tfrac12 MR^2$`,
    k: 1 / 2,
  },
  {
    id: 'silinder',
    benda: 'Silinder pejal / piringan',
    sumbu: 'sumbu simetri',
    rumus: r`$I = \tfrac12 MR^2$`,
    k: 1 / 2,
    lab: 'balapan',
  },
  {
    id: 'silinder-tebal',
    benda: 'Silinder berongga tebal (jari-jari $R_1$ dan $R_2$)',
    sumbu: 'sumbu simetri',
    rumus: r`$I = \tfrac12 M\left(R_1^2 + R_2^2\right)$`,
  },
  {
    id: 'bola',
    benda: 'Bola pejal',
    sumbu: 'diameter',
    rumus: r`$I = \tfrac25 MR^2$`,
    k: 2 / 5,
    lab: 'balapan',
  },
  {
    id: 'bola-berongga',
    benda: 'Bola berongga tipis',
    sumbu: 'diameter',
    rumus: r`$I = \tfrac23 MR^2$`,
    k: 2 / 3,
    lab: 'balapan',
  },
  {
    id: 'batang-pusat',
    benda: 'Batang tipis panjang $L$',
    sumbu: 'melalui pusat, tegak lurus batang',
    rumus: r`$I = \tfrac{1}{12} ML^2$`,
    k: 1 / 12,
    lab: 'inersia',
  },
  {
    id: 'batang-ujung',
    benda: 'Batang tipis panjang $L$',
    sumbu: 'melalui ujung, tegak lurus batang',
    rumus: r`$I = \tfrac13 ML^2$`,
    k: 1 / 3,
    lab: 'inersia',
  },
  {
    id: 'pelat',
    benda: 'Pelat persegi panjang $a \times b$',
    sumbu: 'melalui pusat, tegak lurus pelat',
    rumus: r`$I = \tfrac{1}{12} M\left(a^2 + b^2\right)$`,
  },
  {
    id: 'pelat-sisi',
    benda: 'Pelat persegi panjang $a \times b$',
    sumbu: 'melalui pusat, sejajar sisi $b$',
    rumus: r`$I = \tfrac{1}{12} Ma^2$`,
    k: 1 / 12,
  },
];

export interface TitikBeratRow {
  id: string;
  kelompok: 'garis' | 'bidang' | 'selimut' | 'pejal';
  bangun: string;
  /** Letak titik berat (TeX). */
  letak: string;
  /** Koefisien y₀ = k·(ukuran) dari alas/pusat, bila berbentuk demikian. */
  k?: number;
}

export const KELOMPOK_TB: Record<TitikBeratRow['kelompok'], { nama: string; icon: IconName }> = {
  garis: { nama: 'Benda berbentuk garis (kawat)', icon: 'horizontal_rule' },
  bidang: { nama: 'Benda berbentuk bidang (luas)', icon: 'change_history' },
  selimut: { nama: 'Selimut / kulit ruang', icon: 'layers' },
  pejal: { nama: 'Benda pejal (volume)', icon: 'stacks' },
};

export const TITIK_BERAT: TitikBeratRow[] = [
  {
    id: 'garis',
    kelompok: 'garis',
    bangun: 'Garis lurus panjang $l$',
    letak: r`$y_0 = \tfrac12 l$ (di tengah)`,
    k: 1 / 2,
  },
  {
    id: 'busur',
    kelompok: 'garis',
    bangun: 'Busur lingkaran',
    letak: r`$y_0 = \dfrac{\text{tali busur}}{\text{busur}}\,R$ dari pusat`,
  },
  {
    id: 'busur-setengah',
    kelompok: 'garis',
    bangun: 'Busur setengah lingkaran',
    letak: r`$y_0 = \dfrac{2R}{\pi}$ dari pusat`,
    k: 2 / Math.PI,
  },
  {
    id: 'persegi',
    kelompok: 'bidang',
    bangun: 'Persegi, persegi panjang, jajar genjang',
    letak: r`perpotongan diagonal, $y_0 = \tfrac12 t$`,
    k: 1 / 2,
  },
  {
    id: 'segitiga',
    kelompok: 'bidang',
    bangun: 'Segitiga tinggi $t$',
    letak: r`$y_0 = \tfrac13 t$ dari alas`,
    k: 1 / 3,
  },
  {
    id: 'juring',
    kelompok: 'bidang',
    bangun: 'Juring lingkaran',
    letak: r`$y_0 = \dfrac23\,\dfrac{\text{tali busur}}{\text{busur}}\,R$ dari pusat`,
  },
  {
    id: 'setengah-lingkaran',
    kelompok: 'bidang',
    bangun: 'Setengah lingkaran',
    letak: r`$y_0 = \dfrac{4R}{3\pi}$ dari pusat`,
    k: 4 / (3 * Math.PI),
  },
  {
    id: 'selimut-kerucut',
    kelompok: 'selimut',
    bangun: 'Selimut kerucut / limas tinggi $t$',
    letak: r`$y_0 = \tfrac13 t$ dari alas`,
    k: 1 / 3,
  },
  {
    id: 'selimut-silinder',
    kelompok: 'selimut',
    bangun: 'Selimut silinder / prisma tinggi $t$',
    letak: r`$y_0 = \tfrac12 t$`,
    k: 1 / 2,
  },
  {
    id: 'kulit-setengah-bola',
    kelompok: 'selimut',
    bangun: 'Kulit setengah bola',
    letak: r`$y_0 = \tfrac12 R$ dari pusat`,
    k: 1 / 2,
  },
  {
    id: 'kerucut',
    kelompok: 'pejal',
    bangun: 'Kerucut / limas pejal tinggi $t$',
    letak: r`$y_0 = \tfrac14 t$ dari alas`,
    k: 1 / 4,
  },
  {
    id: 'setengah-bola',
    kelompok: 'pejal',
    bangun: 'Setengah bola pejal',
    letak: r`$y_0 = \tfrac38 R$ dari pusat`,
    k: 3 / 8,
  },
  {
    id: 'silinder-pejal',
    kelompok: 'pejal',
    bangun: 'Silinder, prisma, kubus, balok pejal',
    letak: r`$y_0 = \tfrac12 t$`,
    k: 1 / 2,
  },
];
