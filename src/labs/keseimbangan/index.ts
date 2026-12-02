/** Daftar lab Keseimbangan Benda Tegar (dimuat malas per lab). */
import type { LabDef } from '../../content/types';

const r = String.raw;

export const LABS: LabDef[] = [
  {
    id: 'jungkat',
    subs: ['batang', 'syarat'],
    title: 'Jungkat-jungkit & batang',
    icon: 'balance',
    desc: r`Seret beban dan penyangga. Bandingkan $\Sigma\tau$ searah dan berlawanan jarum jam; batang benar-benar berputar bila tidak seimbang.`,
    load: () => import('./jungkat'),
  },
  {
    id: 'engsel',
    subs: ['engsel'],
    title: 'Batang berengsel + tali',
    icon: 'link',
    desc: r`Atur sudut tali, posisi beban, dan massa batang. Lihat tegangan tali dan gaya engsel (komponen dan resultan).`,
    load: () => import('./engsel'),
  },
  {
    id: 'tangga',
    subs: ['tangga'],
    title: 'Tangga bersandar',
    icon: 'stairs',
    desc: r`Atur sudut, koefisien gesek lantai/dinding, dan posisi orang. Apakah tangga aman atau tergelincir?`,
    load: () => import('./tangga'),
  },
  {
    id: 'titikberat',
    subs: ['titikberat'],
    title: 'Pencari titik berat',
    icon: 'my_location',
    desc: r`Susun bentuk dasar, buat lubang, lalu gantung benda dari titik mana pun dengan benang bandul seperti di lab sekolah.`,
    load: () => import('./titikberat'),
  },
  {
    id: 'guling',
    subs: ['guling', 'jenis'],
    title: 'Tergelincir vs terguling',
    icon: 'rotate_right',
    desc: r`Kotak di bidang miring dengan rasio tinggi/lebar dan $\mu$ yang bisa diatur. Mana yang terjadi lebih dulu?`,
    load: () => import('./guling'),
  },
];
