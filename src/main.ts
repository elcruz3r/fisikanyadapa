// Titik masuk aplikasi: gaya global, shell, dan router.
import '@fontsource-variable/roboto-flex/full.css';
import '@fontsource/roboto-mono/400.css';
import '@fontsource/roboto-mono/700.css';
import 'katex/dist/katex.min.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/math.css';

import { $, runCleanup, toast } from './core/dom';
import { progress } from './progress';
import { currentPath } from './router';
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
  const el = $('#view')!;
  let mod;
  try {
    mod = await v.load();
  } catch (e) {
    console.error(e);
    toast('Gagal memuat halaman. Periksa koneksi lalu muat ulang.');
    return;
  }
  if (my !== token) return; // sudah pindah halaman lagi
  el.className = 'content ' + v.cls;
  el.innerHTML = '';
  const scrolled = await mod.render(el, path);
  if (my !== token) return;
  curMod = mod;
  curKey = key;
  el.classList.remove('view');
  void el.offsetWidth;
  el.classList.add('view');
  // Halaman materi dengan tautan dalam (soal, lab, kuis) mengatur scroll sendiri.
  if (!scrolled) window.scrollTo({ top: 0 });
  if (!first) el.focus({ preventScroll: true });
  first = false;
}

const app = $('#app');
if (app) {
  mountShell(app);
  window.addEventListener('hashchange', () => void route());
  void route();
  if (!progress.persistent) toast('Progres tidak bisa disimpan di browser ini.');
}
