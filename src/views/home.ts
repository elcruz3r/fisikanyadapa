/** Beranda (versi sementara; versi lengkap dibangun di Fase 6). */
import { icon } from '../core/icons';
import { shapeSVG } from '../core/shapes';
import { rt } from '../core/tex';
import { TOPICS } from '../content/topics';
import { href } from '../router';

export function render(el: HTMLElement): void {
  const cards = TOPICS.map(
    (t) => `<a class="topic-card t-${t.key}" href="${href(t.id)}">
      <span class="num">MATERI ${t.no}</span><h3>${t.name}</h3><p>${t.desc}</p>
      <span class="foot"><span class="arr">${icon('arrow_forward')}</span>Buka materi</span>${shapeSVG(t.shape, 'shape')}</a>`,
  ).join('');
  el.innerHTML = `
    <section class="hero t-home">
      <div>
        <div class="eyebrow">Fisika SMA · Fase F</div>
        <h1>Lab Fisika</h1>
        <p class="sub">${rt('Dinamika rotasi, keseimbangan benda tegar, dan elastisitas. Putar, seimbangkan, dan tarik benda langsung di lab, lalu kerjakan soal dari setiap bentuk yang biasa keluar di ujian, mulai dari $\\tau = rF\\sin\\theta$ sampai $F = k\\,\\Delta x$.')}</p>
        <div class="row"><a class="btn fill lg" href="${href('rotasi')}">${icon('play_arrow')}Mulai belajar</a></div>
      </div>
      <div class="hero-art">${shapeSVG('cookie12')}</div>
    </section>
    <section class="sec">
      <div class="sec-h"><div><div class="eyebrow">Pilih materi</div><h2>Tiga materi, satu lab</h2></div>
      <p>Konten materi, lab, dan bank soal sedang dibangun bertahap.</p></div>
      <div class="grid g3">${cards}</div>
    </section>
    <section class="sec">
      <div class="note">${icon('construction')}<span>Untuk pengembang: semua komponen dan contoh diagram ada di <a href="${href('dev', 'kitchen-sink')}">halaman kitchen sink</a>.</span></div>
    </section>`;
}
