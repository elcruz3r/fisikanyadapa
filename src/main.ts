// Titik masuk aplikasi. Fase 0: halaman fondasi sementara untuk memastikan
// bundel (Vite + KaTeX + font) bekerja. Shell, router, dan design system
// dibangun di Fase 2.
import '@fontsource-variable/roboto-flex/full.css';
import 'katex/dist/katex.min.css';
import './styles/base.css';
import katex from 'katex';

const app = document.querySelector<HTMLDivElement>('#app');

if (app) {
  const formula = katex.renderToString(
    '\\tau = rF\\sin\\theta \\qquad I = \\textstyle\\sum m r^2 \\qquad F = k\\,\\Delta x',
    {
      throwOnError: false,
      displayMode: true,
    },
  );
  app.innerHTML = `
    <main class="placeholder">
      <p class="eyebrow">Fase 0 · Fondasi</p>
      <h1>Lab Fisika</h1>
      <p class="sub">Dinamika Rotasi · Keseimbangan Benda Tegar · Elastisitas</p>
      <div class="formula">${formula}</div>
      <p class="note">Aplikasi sedang dibangun. Konten dan lab akan muncul di fase berikutnya.</p>
    </main>`;
}
