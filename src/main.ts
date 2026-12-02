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
import { currentPath } from './router';
import { resolveRoute } from './views/routes';
import { mountShell, setChrome } from './views/shell';

let token = 0;
let first = true;

async function route(): Promise<void> {
  const my = ++token;
  runCleanup();
  const path = currentPath();
  const v = resolveRoute(path);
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
  await mod.render(el, path);
  if (my !== token) return;
  el.classList.remove('view');
  void el.offsetWidth;
  el.classList.add('view');
  // Halaman soal (#/materi/soal/id) mengatur scroll sendiri.
  if (path[1] !== 'soal') window.scrollTo({ top: 0 });
  if (!first) el.focus({ preventScroll: true });
  first = false;
}

const app = $('#app');
if (app) {
  mountShell(app);
  window.addEventListener('hashchange', () => void route());
  void route();
}
