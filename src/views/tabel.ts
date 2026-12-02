/**
 * Tabel nilai #/tabel[/<bagian>]: momen inersia benda standar, titik berat bangun
 * standar, dan sifat mekanik bahan umum (nilai pendekatan buku SMA). Siap cetak.
 * Bagian: inersia | titikberat | bahan.
 */
import { BAHAN } from '../content/elastisitas/bahan';
import { INERSIA, KELOMPOK_TB, TITIK_BERAT, type TitikBeratRow } from '../content/tabel';
import { $, esc } from '../core/dom';
import { icon } from '../core/icons';
import { rt } from '../core/tex';
import { href } from '../router';
import { pageHero } from './pagehero';

const SEC: Record<string, string> = { inersia: '#tb-inersia', titikberat: '#tb-tb', bahan: '#tb-bahan' };

const num = (v: number | null | undefined, div: number, digits = 2) =>
  v == null ? '–' : (v / div).toLocaleString('id-ID', { maximumFractionDigits: digits });

function inersiaHtml(): string {
  return `<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">Momen inersia benda standar bermassa M</caption><thead><tr><th scope="col">Benda</th><th scope="col">Sumbu putar</th><th scope="col">Momen inersia</th><th scope="col" class="no-print">Lab</th></tr></thead><tbody>${INERSIA.map(
    (b) =>
      `<tr id="tb-i-${b.id}"><th scope="row">${rt(b.benda)}</th><td>${rt(b.sumbu)}</td><td>${rt(b.rumus)}</td><td class="no-print">${b.lab ? `<a href="${href('rotasi', 'lab', b.lab)}" aria-label="Buka lab untuk ${esc(b.benda.replace(/\$[^$]*\$/g, '').trim())}">${icon('science')}</a>` : ''}</td></tr>`,
  ).join('')}</tbody></table></div>
  <p class="hint">${rt('Untuk sumbu lain yang sejajar sumbu melalui pusat massa: $I = I_\\text{pm} + Md^2$ (teorema sumbu sejajar). Bentuk $I = kMR^2$: $k$ makin kecil berarti massa makin terkumpul dekat sumbu, sehingga benda lebih mudah diputar dan lebih cepat menggelinding.')}</p>`;
}

function titikBeratHtml(): string {
  const groups = Object.entries(KELOMPOK_TB) as [TitikBeratRow['kelompok'], (typeof KELOMPOK_TB)['garis']][];
  return `<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">Titik berat bangun standar</caption><thead><tr><th scope="col">Bangun</th><th scope="col">Letak titik berat</th></tr></thead>${groups
    .map(
      ([k, g]) =>
        `<tbody><tr class="tb-grp"><th scope="colgroup" colspan="2">${icon(g.icon)}${esc(g.nama)}</th></tr>${TITIK_BERAT.filter(
          (x) => x.kelompok === k,
        )
          .map((x) => `<tr id="tb-t-${x.id}"><th scope="row">${rt(x.bangun)}</th><td>${rt(x.letak)}</td></tr>`)
          .join('')}</tbody>`,
    )
    .join('')}</table></div>
  <p class="hint">${rt('Titik berat benda gabungan: $x_0 = \\dfrac{\\sum A_i x_i}{\\sum A_i}$ (bidang), $\\dfrac{\\sum V_i x_i}{\\sum V_i}$ (ruang), atau $\\dfrac{\\sum l_i x_i}{\\sum l_i}$ (garis). Lubang dihitung sebagai luas/volume negatif.')} <a href="${href('keseimbangan', 'konsep', 'titikberat')}">Baca konsep titik berat</a></p>`;
}

function bahanHtml(): string {
  return `<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">Sifat mekanik bahan, nilai pendekatan</caption><thead><tr><th scope="col">Bahan</th><th scope="col">${rt('$E$')} (GPa)</th><th scope="col">${rt('$\\sigma_\\text{patah}$')} (MPa)</th><th scope="col">Batas elastis (MPa)</th><th scope="col">${rt('$G$')} (GPa)</th><th scope="col">${rt('$B$')} (GPa)</th><th scope="col">${rt('$\\alpha$')} (${rt('$10^{-6}\\,\\un{K^{-1}}$')})</th><th scope="col">${rt('$\\rho$')} (${rt('$\\un{kg/m^3}$')})</th></tr></thead><tbody>${BAHAN.map(
    (b) =>
      `<tr id="tb-b-${b.id}"><th scope="row">${esc(b.nama)}</th><td>${num(b.E, 1e9)}</td><td>${num(b.patah, 1e6, 0)}</td><td>${b.luluh == null ? 'getas' : num(b.luluh, 1e6, 0)}</td><td>${num(b.G, 1e9)}</td><td>${num(b.B, 1e9)}</td><td>${num(b.alpha, 1e-6, 0)}</td><td>${num(b.rho, 1, 0)}</td></tr>`,
  ).join('')}</tbody></table></div>
  <p class="hint">${icon('info')}Nilai pendekatan dari tabel buku fisika; nilai nyata bergantung pada paduan, suhu, dan perlakuan bahan. "Getas" = patah hampir tanpa daerah plastis. Dipakai konsisten di soal, generator, dan lab elastisitas.</p>`;
}

export function render(el: HTMLElement, path: string[]): boolean {
  el.innerHTML = `
    ${pageHero({
      eyebrow: 'Tabel nilai',
      title: 'Nilai yang sering dipakai',
      sub: 'Momen inersia benda standar, titik berat bangun standar, dan sifat bahan umum dalam satu halaman. Bisa dicetak sebagai lembar contekan resmi untuk latihan.',
      shape: 'clover4',
      icon: 'table',
      stats: [
        [INERSIA.length, 'benda'],
        [TITIK_BERAT.length, 'bangun'],
        [BAHAN.length, 'bahan'],
      ],
      extra: `<div class="row"><button class="btn fill" type="button" id="tb-print">${icon('print')}Cetak / simpan PDF</button></div>`,
    })}
    <nav class="tb-nav no-print" aria-label="Bagian tabel">
      <a class="chip" href="#tb-inersia" data-jump>${icon('autorenew')}Momen inersia</a>
      <a class="chip" href="#tb-tb" data-jump>${icon('my_location')}Titik berat</a>
      <a class="chip" href="#tb-bahan" data-jump>${icon('fitness_center')}Sifat bahan</a>
    </nav>
    <section class="sec t-rot" id="tb-inersia">
      <div class="sec-h"><div><div class="eyebrow">Dinamika rotasi</div><h2>Momen inersia benda standar</h2></div><p>Benda homogen bermassa ${rt('$M$')}. Ukuran: jari-jari ${rt('$R$')}, panjang ${rt('$L$')}, sisi ${rt('$a, b$')}.</p></div>
      ${inersiaHtml()}
    </section>
    <section class="sec t-kes" id="tb-tb">
      <div class="sec-h"><div><div class="eyebrow">Keseimbangan benda tegar</div><h2>Titik berat bangun standar</h2></div><p>Benda homogen. ${rt('$y_0$')} diukur dari alas (atau dari pusat lingkaran/bola) sepanjang sumbu simetri.</p></div>
      ${titikBeratHtml()}
    </section>
    <section class="sec t-ela" id="tb-bahan">
      <div class="sec-h"><div><div class="eyebrow">Elastisitas</div><h2>Sifat mekanik bahan</h2></div><p>Modulus Young ${rt('$E$')}, tegangan patah, batas elastis, modulus geser ${rt('$G$')}, modulus bulk ${rt('$B$')}, koefisien muai ${rt('$\\alpha$')}, dan massa jenis ${rt('$\\rho$')}.</p></div>
      ${bahanHtml()}
    </section>
    <section class="sec">
      <p class="note">${icon('info')}<span>${rt('Percepatan gravitasi yang dipakai di seluruh aplikasi: $g = 10\\mss$ (pendekatan; nilai rata-rata di permukaan Bumi $\\approx 9{,}8\\mss$). Semua rumus ada di <a href="#/rumus">Ringkasan rumus</a>.')}</span></p>
    </section>`;

  el.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-jump]');
    if (!a) return;
    e.preventDefault();
    $(a.getAttribute('href')!, el)?.scrollIntoView({ block: 'start' });
  });
  $('#tb-print', el)!.addEventListener('click', () => window.print());
  return goSection(el, path[1]);
}

function goSection(el: HTMLElement, sec: string | undefined): boolean {
  const target = sec && SEC[sec] ? $(SEC[sec], el) : null;
  if (!target) return false;
  target.scrollIntoView({ block: 'start' });
  return true;
}

export function update(el: HTMLElement, path: string[]): boolean {
  if (!$('#tb-inersia', el)) return false;
  if (!goSection(el, path[1])) window.scrollTo({ top: 0 });
  return true;
}
