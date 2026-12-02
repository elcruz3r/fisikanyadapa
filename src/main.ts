// Titik masuk aplikasi: gaya global, shell, dan router.
import '@fontsource-variable/roboto-flex/wdth.css';
import '@fontsource/roboto-mono/400.css';
import '@fontsource/roboto-mono/700.css';
import 'katex/dist/katex.min.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/glass.css';
import './styles/components.css';
import './styles/math.css';

import { $, runCleanup, toast } from './core/dom';
import { initGlass, recheckGlass } from './core/glass';
import { progress } from './progress';
import { topicById } from './content/topics';
import { currentPath, parseHash } from './router';
import { resolveRoute, type ViewModule } from './views/routes';
import { mountShell, setChrome } from './views/shell';

let token = 0;
let first = true;
let curMod: ViewModule | null = null;
let curKey = '';

async function route(): Promise<void> {
  const my = ++token;
  const path = currentPath();
  const v = resolveRoute(path);
  const key = v.nav + '|' + (path[0] ?? '');
  // Pindah di dalam halaman yang sama (mis. membuka soal lain di materi yang sama).
  if (curMod?.update && key === curKey && curMod.update($('#view')!, path)) return;
  runCleanup();
  curMod = null;
  setChrome(v);
  let mod;
  try {
    mod = await v.load();
  } catch (e) {
    console.error(e);
    toast('Gagal memuat halaman. Periksa koneksi lalu muat ulang.');
    return;
  }
  if (my !== token) return; // sudah pindah halaman lagi
  // Wadah baru tiap halaman: listener yang dipasang halaman lama pada wadahnya ikut terbuang
  // (sebelumnya #view dipakai ulang sehingga handler klik menumpuk antarmateri).
  const old = $('#view')!;
  const el = old.cloneNode(false) as HTMLElement;
  old.replaceWith(el);
  el.className = 'content ' + v.cls;
  const scrolled = await mod.render(el, path);
  if (my !== token) return;
  curMod = mod;
  curKey = key;
  el.classList.remove('view');
  void el.offsetWidth;
  el.classList.add('view');
  // Halaman materi dengan tautan dalam (soal, lab, kuis) mengatur scroll sendiri.
  if (!scrolled) window.scrollTo({ top: 0 });
  recheckGlass();
  // Fokus ke wadah halaman (pembaca layar), kecuali halaman sudah memfokuskan elemennya sendiri.
  if (!first && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
  first = false;
}

/** Simpan halaman materi terakhir (untuk tombol "Lanjutkan" di #/progres). */
function rememberPlace(hash: string): void {
  const p = parseHash(hash);
  if (!topicById(p[0] ?? '') || progress.data.ui.last === hash) return;
  progress.update((d) => {
    d.ui.last = hash;
  });
  progress.flush();
}

const app = $('#app');
if (app) {
  initGlass();
  mountShell(app);
  window.addEventListener('hashchange', (e) => {
    rememberPlace(new URL(e.oldURL).hash);
    void route();
  });
  window.addEventListener('pagehide', () => rememberPlace(location.hash));
  void route();
  if (!progress.persistent) toast('Progres tidak bisa disimpan di browser ini.');
}

// Offline setelah kunjungan pertama (lihat scripts/sw.js). Hanya di build produksi.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
