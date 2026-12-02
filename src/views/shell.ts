/** Shell aplikasi: navigation rail / bottom bar, top bar dengan blur, tombol tema. */
import { $, $$ } from '../core/dom';
import { icon } from '../core/icons';
import { shapeSVG } from '../core/shapes';
import { href } from '../router';
import { store } from '../store';
import { NAV, type ViewDef } from './routes';

type Theme = 'light' | 'dark';

const sysDark = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;

function currentTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === 'dark' || t === 'light' ? t : sysDark() ? 'dark' : 'light';
}

function paintThemeBtn(): void {
  const btn = $('#themeBtn');
  if (!btn) return;
  const dark = currentTheme() === 'dark';
  btn.innerHTML = icon(dark ? 'light_mode' : 'dark_mode');
  btn.setAttribute('aria-label', dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
  btn.title = btn.getAttribute('aria-label')!;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
  if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
}

export function mountShell(root: HTMLElement): void {
  const items = NAV.map(
    (n) =>
      `<a class="navbtn ${n.cls}${n.extra ? ' extra' : ''}" href="${href(...n.path)}" data-nav="${n.id}">` +
      `<span class="pill">${icon(n.icon)}</span><span>${n.label}</span></a>`,
  );
  // pemisah sebelum menu tambahan (desktop)
  const firstExtra = NAV.findIndex((n) => n.extra);
  if (firstExtra > 0) items.splice(firstExtra, 0, '<span class="sep" aria-hidden="true"></span>');

  root.innerHTML = `
    <a class="skip" href="#view">Lewati ke konten</a>
    <div class="app">
      <nav class="rail" aria-label="Navigasi utama">
        <a class="brand" href="${href()}" aria-label="Lab Fisika, ke beranda">${shapeSVG('cookie12')}${icon('science', { filled: true })}</a>
        ${items.join('')}
      </nav>
      <div class="main">
        <header class="topbar">
          <div class="crumb" id="crumb"></div>
          <div class="grow"></div>
          <button class="iconbtn" id="themeBtn" type="button"></button>
        </header>
        <main id="view" class="content" tabindex="-1"></main>
      </div>
    </div>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  $('#themeBtn')!.addEventListener('click', () => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('theme', next);
    paintThemeBtn();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', paintThemeBtn);
  paintThemeBtn();

  // Cetak selalu dengan tema terang: hemat tinta dan kontras di kertas.
  let before: string | undefined;
  window.addEventListener('beforeprint', () => {
    before = document.documentElement.dataset.theme;
    document.documentElement.dataset.theme = 'light';
  });
  window.addEventListener('afterprint', () => {
    if (before) document.documentElement.dataset.theme = before;
    else delete document.documentElement.dataset.theme;
  });
}

export function setChrome(v: ViewDef): void {
  $$('.navbtn').forEach((b) => {
    if (b.dataset.nav === v.nav) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  document.body.className = v.cls;
  const crumb = $('#crumb');
  if (crumb) crumb.innerHTML = `${icon(v.icon, { filled: true })}<b>${v.title}</b>`;
  document.title = v.nav === 'beranda' ? 'Lab Fisika · Rotasi, Keseimbangan, Elastisitas' : `${v.title} · Lab Fisika`;
}
