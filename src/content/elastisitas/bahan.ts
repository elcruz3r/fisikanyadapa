/**
 * Tabel sifat mekanik bahan (nilai pendekatan dari tabel buku fisika SMA/
 * Giancoli). Dipakai bersama oleh contoh soal, generator, dan lab agar angka
 * konsisten. Semua nilai di sini adalah PENDEKATAN; nilai nyata bergantung
 * pada paduan dan perlakuan bahan.
 */
export interface Bahan {
  id: string;
  nama: string;
  /** Modulus Young (Pa). */
  E: number;
  /** Tegangan patah / kekuatan tarik (Pa). */
  patah: number;
  /** Batas elastis / tegangan luluh (Pa); null bila bahan getas (patah tanpa daerah plastis berarti). */
  luluh: number | null;
  /** Modulus geser (Pa), bila tersedia. */
  G?: number;
  /** Modulus bulk (Pa), bila tersedia. */
  B?: number;
  /** Koefisien muai panjang (1/K), bila tersedia. */
  alpha?: number;
  /** Massa jenis (kg/m³), bila tersedia. */
  rho?: number;
}

export const BAHAN: Bahan[] = [
  { id: 'baja', nama: 'Baja', E: 200e9, patah: 500e6, luluh: 250e6, G: 80e9, B: 140e9, alpha: 12e-6, rho: 7800 },
  { id: 'besi', nama: 'Besi', E: 100e9, patah: 170e6, luluh: null, G: 40e9, B: 90e9, alpha: 12e-6, rho: 7800 },
  { id: 'tembaga', nama: 'Tembaga', E: 110e9, patah: 220e6, luluh: 70e6, G: 40e9, B: 140e9, alpha: 17e-6, rho: 8900 },
  { id: 'kuningan', nama: 'Kuningan', E: 100e9, patah: 250e6, luluh: 200e6, G: 35e9, B: 80e9, alpha: 19e-6, rho: 8500 },
  { id: 'aluminium', nama: 'Aluminium', E: 70e9, patah: 200e6, luluh: 95e6, G: 25e9, B: 70e9, alpha: 24e-6, rho: 2700 },
  { id: 'kaca', nama: 'Kaca', E: 65e9, patah: 50e6, luluh: null, G: 26e9, B: 50e9, alpha: 9e-6, rho: 2500 },
  { id: 'tulang', nama: 'Tulang (tarik)', E: 15e9, patah: 130e6, luluh: null },
  { id: 'nilon', nama: 'Nilon', E: 5e9, patah: 500e6, luluh: null, rho: 1150 },
  { id: 'karet', nama: 'Karet', E: 0.01e9, patah: 15e6, luluh: null, rho: 1100 },
];

export const bahan = (id: string): Bahan => {
  const b = BAHAN.find((x) => x.id === id);
  if (!b) throw new Error('Bahan tidak dikenal: ' + id);
  return b;
};

/** Modulus bulk air (Pa), pendekatan. */
export const B_AIR = 2.0e9;
