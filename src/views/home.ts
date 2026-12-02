/**
 * Beranda: pencarian, tombol Lanjutkan + runtun (bila sudah ada progres), tiga kartu
 * materi dengan progres, dan pintasan ke halaman global. Ringan: tidak memuat konten
 * materi (jumlah soal/lab dari TopicMeta).
 */
import { TOPICS, topicById } from '../content/topics';
import { GLOSARIUM } from '../content/glosarium';
import { $, esc } from '../core/dom';
import { icon, type IconName } from '../core/icons';
import { shapeSVG } from '../core/shapes';
import { rt } from '../core/tex';
import { progress } from '../progress';
import { streakOf } from '../progress/stats';
import { href, parseHash } from '../router';

const ALAT: { path: string; cls: string; icon: IconName; title: string; desc: string }[] = [
  {
    path: 'kuis',
    cls: 't-kuis',
    icon: 'quiz',
    title: 'Kuis campuran',
    desc: 'Soal acak dari ketiga materi dengan pembahasan dan rekomendasi.',
  },
  {
    path: 'rumus',
    cls: 't-rum',
    icon: 'function',
    title: 'Ringkasan rumus',
    desc: 'Semua rumus, simbol, satuan, dan dimensi. Siap cetak.',
  },
  {
    path: 'tabel',
    cls: 't-tab',
    icon: 'table',
    title: 'Tabel nilai',
    desc: 'Momen inersia, titik berat bangun, dan sifat bahan.',
  },
  {
    path: 'glosarium',
    cls: 't-glo',
    icon: 'dictionary',
    title: 'Glosarium',
    desc: `${GLOSARIUM.length} istilah Indonesia–Inggris dengan definisi singkat.`,
  },
  {
    path: 'progres',
    cls: 't-home',
    icon: 'monitoring',
    title: 'Progres',
    desc: 'Runtun harian, riwayat kuis, soal yang ditandai.',
  },
];

const PLACE: Record<string, string> = {
  soal: 'bank soal',
  acak: 'latihan acak',
  kuis: 'kuis',
  lab: 'lab',
  konsep: 'konsep',
  rumus: 'rumus',
  latihan: 'tab Latihan',
  materi: 'tab Materi',
};

function topicStats(id: string) {
  const d = progress.data;
  const pre = id + '-';
  const studied = d.studied.filter((x) => x.startsWith(pre)).length;
  const tried = Object.keys(d.attempts).filter((x) => x.startsWith(pre)).length;
  return { studied, tried, best: d.best[id] ?? null };
}

export function render(el: HTMLElement): void {
  const d = progress.data;
  const totalSoal = TOPICS.reduce((n, t) => n + t.soal, 0);
  const totalLab = TOPICS.reduce((n, t) => n + t.lab, 0);
  const last = d.ui.last;
  const lp = last ? parseHash(last) : [];
  const lt = topicById(lp[0] ?? '');
  const st = streakOf(d.days, new Date());
  const hasProgress = !!(lt || d.studied.length || Object.keys(d.attempts).length || d.days.length);

  const cards = TOPICS.map((t) => {
    const s = topicStats(t.id);
    const pct = Math.round((100 * s.studied) / Math.max(1, t.soal));
    return `<a class="topic-card t-${t.key}" href="${href(t.id)}">
      <span class="num">MATERI ${t.no}</span><h3>${esc(t.name)}</h3><p>${esc(t.desc)}</p>
      <span class="tc-meta">${t.soal} soal · ${t.lab} lab${s.best != null ? ` · kuis terbaik ${s.best}` : ''}</span>
      ${
        s.studied || s.tried
          ? `<span class="tc-prog"><span class="progress thin" aria-hidden="true"><i style="width:${pct}%"></i></span><span>${s.studied}/${t.soal} dipelajari${s.tried ? ` · ${s.tried} dicoba` : ''}</span></span>`
          : ''
      }
      <span class="foot"><span class="arr">${icon('arrow_forward')}</span>${s.studied || s.tried ? 'Lanjut belajar' : 'Buka materi'}</span>${shapeSVG(t.shape, 'shape')}</a>`;
  }).join('');

  el.innerHTML = `
    <section class="hero compact t-home home-hero">
      <div>
        <div class="eyebrow">Fisika SMA · Kurikulum Merdeka Fase F</div>
        <h1>Lab Fisika</h1>
        <p class="sub">${rt('Dinamika rotasi, keseimbangan benda tegar, dan elastisitas. Putar, seimbangkan, dan tarik benda langsung di lab, lalu kerjakan soal dari setiap bentuk yang biasa keluar di ujian, mulai dari $\\tau = rF\\sin\\theta$ sampai $F = k\\,\\Delta x$.')}</p>
        <form class="home-search" role="search" id="home-search">
          <label class="search">${icon('search')}<input type="search" id="home-q" placeholder="Cari, mis. katrol atau pegas seri" aria-label="Cari di Lab Fisika" autocomplete="off"></label>
          <button class="btn fill" type="submit">Cari</button>
        </form>
        <div class="row hero-stats">
          <div class="stat"><b>${totalSoal}</b><span>contoh soal</span></div>
          <div class="stat"><b>${totalLab}</b><span>lab interaktif</span></div>
          <div class="stat"><b>${GLOSARIUM.length}</b><span>istilah</span></div>
        </div>
      </div>
      <div class="hero-art">${shapeSVG('cookie12')}<div class="hero-ic">${icon('science')}</div></div>
    </section>

    ${
      hasProgress
        ? `<section class="sec home-cont">
      ${
        lt
          ? `<a class="card home-last t-${lt.key}" href="${esc(last!)}"><span class="hl-ic">${icon('history')}</span><span><span class="eyebrow">Lanjutkan</span><b>${esc(lt.name)}</b><span class="muted">${lp[1] ? esc(PLACE[lp[1]] ?? lp[1]) : 'halaman materi'}</span></span>${icon('arrow_forward')}</a>`
          : ''
      }
      <a class="card home-streak" href="${href('progres')}"><span class="hl-ic">${icon('local_fire_department', { filled: st.current > 0 })}</span><span><span class="eyebrow">Runtun</span><b>${st.current} hari</b><span class="muted">${st.today ? 'Sudah berlatih hari ini' : st.current ? 'Latihan hari ini agar runtun berlanjut' : 'Mulai runtun dengan satu latihan'}</span></span>${icon('arrow_forward')}</a>
    </section>`
        : ''
    }

    <section class="sec">
      <div class="sec-h"><div><div class="eyebrow">Pilih materi</div><h2>Tiga materi, satu lab</h2></div>
      <p>Setiap materi punya peta subtopik, konsep, rumus, lab interaktif, bank soal dengan pembahasan lengkap, latihan acak tanpa batas, dan kuis.</p></div>
      <div class="grid g3">${cards}</div>
    </section>

    <section class="sec">
      <div class="sec-h"><div><div class="eyebrow">Alat belajar</div><h2>Untuk ketiga materi</h2></div></div>
      <div class="home-tools">${ALAT.map(
        (a) =>
          `<a class="home-tool ${a.cls}" href="${href(a.path)}"><span class="ht-ic">${icon(a.icon)}</span><span><b>${a.title}</b><span>${esc(a.desc)}</span></span></a>`,
      ).join('')}</div>
    </section>

    <section class="sec">
      <p class="note">${icon('info')}<span>${rt('Semua angka memakai $g = 10\\mss$ kecuali disebutkan lain. Progres belajarmu hanya tersimpan di browser ini; cadangkan lewat halaman <a href="#/progres">Progres</a>. Tekan <kbd>/</kbd> untuk mencari dari halaman mana pun.')}</span></p>
    </section>`;

  $('#home-search', el)!.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $<HTMLInputElement>('#home-q', el)!.value.trim();
    location.hash = q ? href('cari', q) : href('cari');
  });
}
