/**
 * Kuis campuran #/kuis: soal parametrik dari ketiga materi sekaligus. Siswa
 * memilih materi/subtopik dan jumlah soal; skor terbaik disimpan dengan kunci
 * 'campuran'. "Pelajari lagi" membuka kartu konsep subtopik di halaman materi.
 */
import { loadTopic } from '../content';
import { TOPICS } from '../content/topics';
import type { Generator } from '../content/types';
import { $ } from '../core/dom';
import { icon } from '../core/icons';
import { secHead } from '../core/ui';
import { progress } from '../progress';
import { go, href } from '../router';
import { pageHero } from './pagehero';
import { mountQuiz } from './quizrun';

export async function render(el: HTMLElement): Promise<void> {
  el.innerHTML = `<p class="empty">${icon('autorenew', { cls: 'spin' })}<br>Memuat soal…</p>`;
  const all = await Promise.all(TOPICS.map(async (t) => ({ t, b: await loadTopic(t.id) })));
  const gens: Generator[] = all.flatMap(({ b }) => b.gens);
  const subNames: Record<string, string> = {};
  for (const { t, b } of all) for (const s of b.content.subs) subNames[t.id + '/' + s.id] = s.name;
  const best = progress.bestScore('campuran');
  const subCount = Object.keys(subNames).length;

  el.innerHTML = `
    ${pageHero({
      eyebrow: 'Kuis campuran',
      title: 'Uji semua materi',
      sub: 'Soal acak dari dinamika rotasi, keseimbangan benda tegar, dan elastisitas dalam satu kuis. Cocok untuk persiapan ulangan akhir bab atau ujian.',
      shape: 'burst',
      icon: 'quiz',
      stats: [
        [gens.length, 'jenis soal'],
        [subCount, 'subtopik'],
        ...(best != null ? ([[best, 'skor terbaik']] as [number, string][]) : []),
      ],
    })}
    <section class="sec">
      ${secHead('Atur kuis', 'Pilih materi dan jumlah soal', 'Angka diacak setiap kali. Soal yang salah ditampilkan di ulasan, lengkap dengan tautan ke konsepnya.')}
      <div id="quiz"></div>
    </section>
    <section class="sec">
      <div class="note">${icon('lightbulb')}<span>Ingin berlatih satu soal per layar dengan pembahasan lengkap? Buka <b>Latihan Acak</b> di tab Latihan tiap materi: ${TOPICS.map((t) => `<a href="${href(t.id, 'acak')}">${t.short}</a>`).join(' · ')}.</span></div>
    </section>`;

  mountQuiz($('#quiz', el)!, {
    key: 'campuran',
    gens,
    subNames,
    topics: TOPICS.map((t) => ({ id: t.id, name: t.short })),
    onSub: (sub, topic) => go(topic, 'konsep', sub),
  });
}
