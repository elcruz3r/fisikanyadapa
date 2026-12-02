/**
 * Halaman #/progres: ringkasan per materi dan subtopik, runtun harian,
 * grafik riwayat kuis, daftar soal yang ditandai, tombol "Lanjutkan",
 * serta ekspor/impor/hapus data progres. Semua data hanya ada di browser ini.
 */
import { loadTopic, type TopicBundle } from '../content';
import { TOPICS, type TopicMeta } from '../content/topics';
import { $, coalesce, esc, onCleanup, toast } from '../core/dom';
import { icon } from '../core/icons';
import { mountPlot } from '../core/plot';
import { secHead } from '../core/ui';
import { dayKey, parseExport, progress, type ProgressData } from '../progress';
import { lastDays, streakOf } from '../progress/stats';
import { href, parseHash } from '../router';
import { subStats, subSummaryHtml } from './progsum';

const PRIVASI =
  'Progres hanya tersimpan di browser ini. Tidak dikirim ke server mana pun. Menghapus data browser akan menghapus progres; gunakan Ekspor untuk cadangan.';

type Loaded = { t: TopicMeta; b: TopicBundle };

const fmtDate = (t: number) =>
  new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

function topicOfFlag(key: string, all: Loaded[]): { href: string; title: string; topic: TopicMeta } | null {
  for (const { t, b } of all) {
    const ex = b.content.examples.find((e) => e.id === key);
    if (ex) return { href: href(t.id, 'soal', ex.id), title: ex.type, topic: t };
    const [genId, seed] = key.split('/');
    const g = seed ? b.gens.find((x) => x.id === genId) : undefined;
    if (g) return { href: href(t.id, 'acak', g.id, seed), title: g.name + ' (latihan acak)', topic: t };
  }
  return null;
}

/** Ringkasan isi data progres (untuk konfirmasi impor). */
function describe(d: ProgressData): string {
  return `${d.studied.length} soal dipelajari, ${Object.keys(d.attempts).length} soal bank dicoba, ${Object.keys(d.gen).length} jenis soal acak, ${d.quizHistory.length} kuis, ${Object.keys(d.flags).length} tanda, ${d.days.length} hari aktif`;
}

export async function render(el: HTMLElement): Promise<void> {
  el.innerHTML = `<p class="empty">${icon('autorenew', { cls: 'spin' })}<br>Memuat progres…</p>`;
  const all: Loaded[] = await Promise.all(TOPICS.map(async (t) => ({ t, b: await loadTopic(t.id) })));

  el.innerHTML = `
    <section class="sec">
      ${secHead('Progres belajar', 'Sejauh mana kamu sekarang', 'Ringkasan dari soal bank yang kamu coba, latihan acak, dan kuis di ketiga materi.')}
      <div class="pg-top">
        <div class="card pg-streak" id="pg-streak"></div>
        <div class="card pg-cont" id="pg-cont"></div>
      </div>
    </section>
    <section class="sec">
      ${secHead('Per materi', 'Subtopik yang perlu dilatih', 'Status: Belum mulai · Perlu latihan (akurasi < 60%) · Cukup · Kuasai (akurasi ≥ 85% dari minimal 8 jawaban).')}
      <div class="pg-topics" id="pg-topics"></div>
    </section>
    <section class="sec">
      ${secHead('Riwayat kuis', 'Skor kuis terakhir', 'Hingga 30 kuis terakhir disimpan.')}
      <div class="card" id="pg-quiz"></div>
    </section>
    <section class="sec">
      ${secHead('Untuk diulang', 'Soal yang kamu tandai', 'Tandai soal di bank soal atau latihan acak dengan tombol penanda.')}
      <div class="card" id="pg-flags"></div>
    </section>
    <section class="sec">
      ${secHead('Data', 'Cadangan dan privasi')}
      <div class="card pg-data">
        <p class="note">${icon('info')}<span>${PRIVASI}</span></p>
        <div class="row">
          <button class="btn fill" type="button" id="pg-exp">${icon('download')}Ekspor progres</button>
          <label class="btn tonal" for="pg-file">${icon('upload')}Impor dari file</label>
          <input type="file" id="pg-file" accept="application/json,.json" class="sr-only">
          <button class="btn text danger" type="button" id="pg-del">${icon('delete')}Hapus semua progres</button>
        </div>
        <div id="pg-imp" hidden></div>
        <div id="pg-delbox" hidden>
          <p><b>Semua progres di browser ini akan dihapus</b> dan tidak bisa dikembalikan (kecuali dari file ekspor). Ketik <kbd>HAPUS</kbd> untuk konfirmasi.</p>
          <div class="row"><label class="sr-only" for="pg-delin">Ketik HAPUS</label><input class="num pg-delin" id="pg-delin" autocomplete="off" placeholder="HAPUS"><button class="btn fill danger" type="button" id="pg-delok" disabled>${icon('delete')}Hapus permanen</button><button class="btn text" type="button" id="pg-delno">Batal</button></div>
        </div>
      </div>
    </section>`;

  const paint = () => {
    const d = progress.data;
    const now = new Date();
    /* runtun */
    const st = streakOf(d.days, now);
    const active = new Set(d.days);
    $('#pg-streak', el)!.innerHTML = `
      <div class="pg-fire${st.current ? ' on' : ''}">${icon('local_fire_department', { filled: st.current > 0 })}<div><b>${st.current}</b><span>hari berturut-turut</span></div></div>
      <p>${st.today ? 'Kamu sudah berlatih hari ini.' : st.current ? 'Latihan hari ini untuk menjaga runtunmu.' : 'Mulai runtun baru dengan satu latihan hari ini.'} Terpanjang ${st.best} hari · total ${st.total} hari aktif.</p>
      <div class="pg-cal" role="img" aria-label="Hari aktif dalam 28 hari terakhir: ${lastDays(now, 28).filter((k) => active.has(k)).length} hari">${lastDays(
        now,
        28,
      )
        .map((k) => `<i class="${active.has(k) ? 'on' : ''}${k === dayKey(now) ? ' today' : ''}" title="${k}"></i>`)
        .join('')}</div>`;
    /* lanjutkan */
    const last = d.ui.last;
    const lp = last ? parseHash(last) : [];
    const lt = TOPICS.find((t) => t.id === lp[0]);
    $('#pg-cont', el)!.innerHTML = lt
      ? `<h3>${icon('history')}Lanjutkan</h3><p>Terakhir kamu membuka <b>${esc(lt.name)}</b>${lp[1] ? ` (${esc({ soal: 'bank soal', acak: 'latihan acak', kuis: 'kuis', lab: 'lab', konsep: 'konsep', rumus: 'rumus', latihan: 'tab Latihan', materi: 'tab Materi' }[lp[1]] ?? lp[1])})` : ''}.</p><a class="btn fill" href="${esc(last!)}">${icon('arrow_forward')}Lanjutkan</a>`
      : `<h3>${icon('history')}Mulai</h3><p>Belum ada riwayat. Pilih materi untuk memulai.</p><div class="row">${TOPICS.map((t) => `<a class="btn tonal" href="${href(t.id)}">${esc(t.short)}</a>`).join('')}</div>`;
    /* per materi */
    $('#pg-topics', el)!.innerHTML = all
      .map(({ t, b }) => {
        const stats = subStats(b.content, b.gens, d);
        const n = stats.reduce((a, s) => a + s.n, 0);
        const ok = stats.reduce((a, s) => a + s.ok, 0);
        const best = d.best[t.id];
        return `<details class="card pg-topic t-${t.key}" data-topic="${t.id}">
          <summary><span class="pg-th">${icon(t.icon)}<b>${esc(t.name)}</b></span><span class="pg-tm">${n ? `${n} jawaban · akurasi ${Math.round((100 * ok) / n)}%` : 'belum ada latihan'}${best != null ? ` · kuis terbaik ${best}` : ''}</span></summary>
          <div class="ps">${subSummaryHtml(stats)}</div>
        </details>`;
      })
      .join('');
    /* riwayat kuis */
    const qh = d.quizHistory;
    const qBox = $('#pg-quiz', el)!;
    if (!qh.length)
      qBox.innerHTML = `<p class="empty">${icon('quiz')}<br>Belum ada kuis. Coba kuis di tab Latihan salah satu materi.</p>`;
    else {
      const name = (k: string) => TOPICS.find((t) => t.id === k)?.short ?? (k === 'campuran' ? 'Campuran' : k);
      qBox.innerHTML = `<div class="pg-chart"></div><ol class="pg-qlist" reversed>${qh
        .slice(-5)
        .reverse()
        .map((q) => `<li><b>${q.pct}</b><span>${esc(name(q.key))} · ${q.n} soal · ${fmtDate(q.t)}</span></li>`)
        .join('')}</ol>`;
      mountPlot($('.pg-chart', qBox)!, {
        x: { label: r('kuis ke'), min: 0, max: Math.max(5, qh.length + 1) },
        y: { label: r('skor'), min: 0, max: 100 },
        series: [
          { kind: 'line', pts: qh.map((q, i) => [i + 1, q.pct] as [number, number]) },
          { kind: 'scatter', pts: qh.map((q, i) => [i + 1, q.pct] as [number, number]) },
        ],
        aria: `Grafik skor ${qh.length} kuis terakhir; terakhir ${qh[qh.length - 1].pct}`,
        h: 240,
      });
    }
    /* ditandai */
    const flags = Object.entries(d.flags).sort((a, b) => b[1] - a[1]);
    const fBox = $('#pg-flags', el)!;
    fBox.innerHTML = flags.length
      ? `<ul class="pg-flags">${flags
          .map(([k, t]) => {
            const f = topicOfFlag(k, all);
            if (!f) return '';
            return `<li class="t-${f.topic.key}"><a href="${f.href}">${icon(f.topic.icon)}<span><b>${esc(f.title)}</b><small>${esc(f.topic.short)} · ditandai ${fmtDate(t)}</small></span></a><button class="iconbtn" type="button" data-unflag="${esc(k)}" aria-label="Hapus tanda: ${esc(f.title)}" title="Hapus tanda">${icon('close')}</button></li>`;
          })
          .join('')}</ul>`
      : `<p class="empty">${icon('bookmark')}<br>Belum ada soal yang ditandai.</p>`;
  };
  paint();
  const paintSoon = coalesce(paint);
  const off = progress.on('change', paintSoon);
  onCleanup(() => {
    off();
    paintSoon.cancel();
  });

  /* interaksi */
  el.addEventListener('click', (e) => {
    const t = e.target as Element;
    const uf = t.closest<HTMLElement>('[data-unflag]');
    if (uf) {
      progress.toggleFlag(uf.dataset.unflag!);
      toast('Tanda dihapus');
      return;
    }
    const ls = t.closest<HTMLElement>('[data-latihan-sub]');
    if (ls) {
      // buka bank soal materi itu dengan filter subtopik
      const topic = ls.closest<HTMLElement>('[data-topic]')!.dataset.topic!;
      const sub = ls.dataset.latihanSub!;
      progress.update((d) => {
        d.ui.bank[topic] = { ...(d.ui.bank[topic] ?? {}), sub };
      });
      location.hash = href(topic, 'soal');
    }
  });

  $('#pg-exp', el)!.addEventListener('click', () => {
    const blob = new Blob([progress.exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `lab-fisika-progres-${dayKey(new Date())}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('File progres diunduh');
  });

  const imp = $('#pg-imp', el)!;
  const fileIn = $<HTMLInputElement>('#pg-file', el)!;
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files?.[0];
    fileIn.value = '';
    if (!f) return;
    imp.hidden = false;
    if (f.size > 2_000_000) {
      imp.innerHTML = `<p class="note warn">${icon('warning')}<span>File terlalu besar untuk data progres.</span></p>`;
      return;
    }
    const res = parseExport(await f.text());
    if (!res.ok) {
      imp.innerHTML = `<p class="note warn">${icon('warning')}<span>${esc(res.error)}</span></p>`;
      return;
    }
    imp.innerHTML = `<p>File berisi: ${describe(res.data)}.</p>
      <p class="hint">${icon('info')}<b>Gabungkan</b> menyatukan dengan progres sekarang (nilai terbaik/terbaru dipakai). <b>Ganti</b> menimpa progres sekarang.</p>
      <div class="row"><button class="btn fill" type="button" data-imp="merge">${icon('north_east')}Gabungkan</button><button class="btn tonal" type="button" data-imp="replace">Ganti</button><button class="btn text" type="button" data-imp="">Batal</button></div>`;
    imp.onclick = (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-imp]');
      if (!b) return;
      const mode = b.dataset.imp as 'merge' | 'replace' | '';
      if (mode) {
        progress.importData(res.data, mode);
        toast(mode === 'merge' ? 'Progres digabungkan' : 'Progres diganti dari file');
      }
      imp.hidden = true;
      imp.innerHTML = '';
    };
    $<HTMLElement>('[data-imp="merge"]', imp)!.focus();
  });

  const delBox = $('#pg-delbox', el)!;
  const delIn = $<HTMLInputElement>('#pg-delin', el)!;
  const delOk = $<HTMLButtonElement>('#pg-delok', el)!;
  $('#pg-del', el)!.addEventListener('click', () => {
    delBox.hidden = false;
    delIn.value = '';
    delOk.disabled = true;
    delIn.focus();
  });
  delIn.addEventListener('input', () => (delOk.disabled = delIn.value.trim() !== 'HAPUS'));
  $('#pg-delno', el)!.addEventListener('click', () => (delBox.hidden = true));
  delOk.addEventListener('click', () => {
    if (delIn.value.trim() !== 'HAPUS') return;
    progress.clearAll();
    delBox.hidden = true;
    toast('Semua progres dihapus');
  });
}

/** Label sumbu plot (TeX). */
function r(s: string): string {
  return `\\text{${s}}`;
}
