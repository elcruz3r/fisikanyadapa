/** Daftar lab Elastisitas (dimuat malas per lab). */
import type { LabDef } from '../../content/types';

const r = String.raw;

export const LABS: LabDef[] = [
  {
    id: 'uji-tarik',
    subs: ['tegangan', 'kurva'],
    title: 'Uji tarik virtual',
    icon: 'straighten',
    desc: r`Pilih bahan, panjang, diameter, dan beban. Kawat memanjang dan grafik $\sigma$–$\varepsilon$ tergambar langsung sampai putus.`,
    load: () => import('./uji-tarik'),
  },
  {
    id: 'hooke',
    subs: ['hooke'],
    title: 'Percobaan hukum Hooke',
    icon: 'expand',
    desc: r`Gantung beban satu per satu, ukur pertambahan panjang, isi tabel, lalu tentukan $k$ dengan regresi.`,
    load: () => import('./hooke'),
  },
  {
    id: 'susunan',
    subs: ['susunan'],
    title: 'Susunan pegas',
    icon: 'linear_scale',
    desc: r`Rangkai pegas seri, paralel, atau campuran. Hitung $k$ total dan pertambahan panjang tiap pegas.`,
    load: () => import('./susunan'),
  },
  {
    id: 'pelontar',
    subs: ['energi'],
    title: 'Pelontar pegas',
    icon: 'bolt',
    desc: r`Tekan pegas, lepaskan balok. Lihat energi $E_p$ berubah menjadi $E_k$, di lantai licin, kasar, atau bidang miring.`,
    load: () => import('./pelontar'),
  },
  {
    id: 'osilasi',
    subs: ['getaran'],
    title: 'Osilasi pegas',
    icon: 'waves',
    desc: r`Massa bergetar di ujung pegas. Ukur periode dari grafik $x$–$t$ dan bandingkan dengan $2\pi\sqrt{m/k}$.`,
    load: () => import('./osilasi'),
  },
];
