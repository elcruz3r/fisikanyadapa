/** Daftar lab Dinamika Rotasi (dimuat malas per lab). */
import type { LabDef } from '../../content/types';

const r = String.raw;

export const LABS: LabDef[] = [
  {
    id: 'kunci-pas',
    title: 'Kunci pas & torsi',
    icon: 'construction',
    desc: r`Seret titik tangkap dan ujung panah gaya. Mur baru berputar bila torsi melebihi ambang $\tau_\text{ambang}$.`,
    load: () => import('./kunci-pas'),
  },
  {
    id: 'inersia',
    title: 'Momen inersia builder',
    icon: 'weight',
    desc: r`Tambah dan geser massa titik pada batang, pindahkan sumbu, lalu putar dengan torsi yang sama untuk merasakan perbedaan $\alpha$.`,
    load: () => import('./inersia'),
  },
  {
    id: 'katrol',
    title: 'Katrol bermassa',
    icon: 'settings',
    desc: r`Atur massa beban, massa dan jenis katrol, serta meja licin/kasar. Simulasi waktu nyata dengan grafik $v$–$t$.`,
    load: () => import('./katrol'),
  },
  {
    id: 'balapan',
    title: 'Balapan menggelinding',
    icon: 'flag',
    desc: r`Bola pejal, bola berongga, silinder, cincin, dan balok licin berlomba menuruni bidang miring. Lihat pembagian energinya.`,
    load: () => import('./balapan'),
  },
  {
    id: 'skater',
    title: 'Kursi putar & skater',
    icon: 'sports_gymnastics',
    desc: r`Tarik atau rentangkan lengan: $\omega$ berubah, $L$ tetap, energi kinetik berubah.`,
    load: () => import('./skater'),
  },
];
