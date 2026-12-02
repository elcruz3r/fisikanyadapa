/**
 * Bagian "Liquid Glass" di #/dev/kitchen-sink: kaca di atas latar berwarna yang bisa
 * digeser, tombol tekan, kapsul aksi + menu morph, toolbar dengan lensa seret, dropdown
 * morph, bottom sheet, dan simulasi preferensi. Bandingkan dengan gambar di
 * docs/referensi/liquid-glass/.
 */
import { $, onCleanup, toast } from '../../core/dom';
import {
  adapt,
  glassOnScreen,
  glassState,
  onGlassChange,
  recheckGlass,
  refract,
  simulate,
  spring,
  SPRINGS,
} from '../../core/glass';
import { icon } from '../../core/icons';
import { lens } from '../../core/lens';
import { shapeSVG } from '../../core/shapes';
import { bindSeg, readRow, secHead, seg } from '../../core/ui';
import { dropdown } from '../dropdown';

/** Tiga keadaan simulasi: ikuti sistem, paksa mati, paksa nyala. */
const MODES = (off: string, on: string) => [
  { value: 'sys', label: 'Ikuti sistem' },
  { value: 'off', label: off },
  { value: 'on', label: on },
];
const pick = (v: string): boolean | undefined => (v === 'sys' ? undefined : v === 'on');

export function glassSection(): string {
  const item = (ic: Parameters<typeof icon>[0], label: string) =>
    `<button class="lg-item" type="button" aria-label="${label}">${icon(ic)}</button>`;
  const tool = (ic: Parameters<typeof icon>[0], label: string, on = false) =>
    `<button class="lg-item" type="button" data-lens-item="${ic}" aria-label="${label}" aria-pressed="${on}">${icon(ic)}</button>`;
  return `<section class="sec t-ela" id="ks-kaca">
    ${secHead('Liquid Glass', 'Kaca untuk lapisan kontrol', 'Seret latar di bawah kaca (atau fokuskan panggung lalu tekan panah). Tekan tombol kaca: membesar dan menjadi terang, lalu kembali dengan pegas. Tombol ⋯ berubah bentuk menjadi menu; lensa toolbar bisa diseret. Tepi kaca membiaskan latar hanya di Chromium.')}
    <div class="lgd" id="lgd" tabindex="0" role="group" aria-label="Panggung uji kaca. Seret latar atau tekan panah untuk menggesernya.">
      <div class="lgd-wall" aria-hidden="true">
        <div class="lgd-lines"></div>
        <i class="lgd-blob b1"></i><i class="lgd-blob b2"></i><i class="lgd-blob b3"></i><i class="lgd-blob b4"></i>
        <i class="lgd-panel p1"></i><i class="lgd-panel p2"></i>
        <b class="lgd-word w1">Liquid Glass</b><b class="lgd-word w2">τ = r × F</b><b class="lgd-word w3">Momen gaya</b>
        <div class="lgd-shape">${shapeSVG('cookie12')}</div>
      </div>
      <div class="lgd-top">
        <button class="glass lg-btn lg-circle" type="button" aria-label="Kembali">${icon('arrow_back')}</button>
        <span class="lgd-gap"></span>
        <div class="glass lg-cap lgd-group" role="group" aria-label="Aksi">
          ${item('share', 'Bagikan')}${item('bookmark', 'Simpan')}<button class="lg-item" type="button" id="lgd-more">${icon('more_horiz')}</button>
        </div>
        <button class="glass lg-btn lg-circle lg-accent" type="button" aria-label="Selesai">${icon('check')}</button>
      </div>
      <div class="glass lg-cap lgd-bar" role="toolbar" aria-label="Alat (pilih satu)">
        ${tool('table_rows', 'Tabel', true)}${tool('check_circle', 'Daftar periksa')}${tool('straighten', 'Ukur')}${tool('edit_note', 'Tulis')}
      </div>
    </div>
    <div class="card lgd-ctl">
      <div class="lgd-sw">
        ${seg('lgd-tr', 'Transparansi (reduced transparency)', MODES('Kaca', 'Padat'), 'sys')}
        ${seg('lgd-mo', 'Gerak (reduced motion)', MODES('Penuh', 'Dikurangi'), 'sys')}
      </div>
      <div class="readout" id="lgd-read" aria-live="polite"></div>
    </div>
    <div class="card lgd-dd">
      <p>Dropdown tumbuh dari tombolnya dan menyusut kembali (isi buram → tajam). Di layar &lt; 600 px dropdown menjadi bottom sheet; tombol kanan selalu bottom sheet.</p>
      <div class="lgd-dd-row" id="lgd-dd"></div>
    </div>
  </section>`;
}

export function bindGlass(host: HTMLElement): void {
  const stage = $('#lgd', host);
  if (!stage) return;
  const wall = $('.lgd-wall', stage)!;
  const panes = [...stage.querySelectorAll<HTMLElement>('.glass')];
  const offs = [
    ...panes.filter((g) => !g.classList.contains('lg-accent')).map((g) => refract(g)),
    ...panes.filter((g) => !g.classList.contains('lg-accent')).map((g) => adapt(g)),
  ];

  // ---- menu ⋯: tumbuh dari kapsul grup ----
  const group = $('.lgd-group', stage)!;
  const more = dropdown({
    id: 'lgd-more',
    label: 'Lainnya',
    options: [
      { value: 'copy', label: 'Salin tautan', icon: 'content_copy' },
      { value: 'print', label: 'Cetak', icon: 'print' },
      { value: 'flag', label: 'Laporkan', icon: 'flag' },
      { value: 'del', label: 'Hapus', icon: 'delete' },
    ],
    value: '',
    trigger: $<HTMLButtonElement>('#lgd-more', stage)!,
    from: () => group,
    sheet: false,
    paint: (b) => b.setAttribute('aria-label', 'Lainnya'),
    onChange(v) {
      toast(`Dipilih: ${v}`);
      more.set('');
    },
  });

  // ---- toolbar: satu alat aktif, lensa bisa diseret ----
  const bar = $('.lgd-bar', stage)!;
  bar.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('[aria-pressed]');
    if (b) bar.querySelectorAll('[aria-pressed]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  const barLens = lens(bar, {
    activeId: () => bar.querySelector('[aria-pressed="true"]')?.getAttribute('data-lens-item') ?? null,
    drag: () => true,
    pick: (b) => b.click(),
    arrows: true,
    attrs: ['aria-pressed'],
  });

  // ---- dropdown & bottom sheet ----
  const row = $('#lgd-dd', host)!;
  const levels = ['Semua', 'Dasar', 'Menengah', 'Olimpiade'].map((l) => ({ value: l.toLowerCase(), label: l }));
  row.append(
    dropdown({ id: 'lgd-lv', label: 'Level', options: levels, value: 'semua', onChange: () => {} }).el,
    dropdown({
      id: 'lgd-sh',
      label: 'Sheet',
      options: [
        { value: 'semua', label: 'Semua materi', icon: 'category' },
        { value: 'rotasi', label: 'Dinamika rotasi', icon: 'autorenew', meta: '17/117' },
        { value: 'seimbang', label: 'Keseimbangan', icon: 'balance', meta: '4/96' },
        { value: 'elastis', label: 'Elastisitas', icon: 'expand', meta: '0/93' },
      ],
      value: 'semua',
      sheet: true,
      onChange: () => {},
    }).el,
  );

  // ---- geser latar ----
  let wx = -260;
  let wy = -120;
  const clamp = () => {
    wx = Math.min(0, Math.max(stage.clientWidth - wall.offsetWidth, wx));
    wy = Math.min(0, Math.max(stage.clientHeight - wall.offsetHeight, wy));
    wall.style.transform = `translate(${wx}px, ${wy}px)`;
  };
  clamp();
  let drag: { id: number; x: number; y: number } | null = null;
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('.glass')) return;
    drag = { id: e.pointerId, x: e.clientX - wx, y: e.clientY - wy };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('drag');
  });
  stage.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    wx = e.clientX - drag.x;
    wy = e.clientY - drag.y;
    clamp();
    recheckGlass();
  });
  const end = () => {
    drag = null;
    stage.classList.remove('drag');
    paint();
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('keydown', (e) => {
    if (e.target !== stage) return;
    const d = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
    if (!d) return;
    e.preventDefault();
    wx += d[0];
    wy += d[1];
    clamp();
    recheckGlass();
    setTimeout(paint, 200);
  });

  // ---- simulasi preferensi + status ----
  bindSeg(host, 'lgd-tr', (v) => simulate({ solid: pick(v) }));
  bindSeg(host, 'lgd-mo', (v) => simulate({ still: pick(v) }));
  const read = $('#lgd-read', host)!;
  const press = spring(...SPRINGS.press);
  const paint = () => {
    const s = glassState();
    const dense = panes.filter((g) => g.classList.contains('lg-dense')).length;
    read.innerHTML =
      readRow('Refraksi tepi (SVG)', s.refract ? 'aktif' : `mati: ${s.why}`) +
      readRow('Kaca padat', s.solid ? 'ya' : 'tidak') +
      readRow('Gerak dikurangi', s.still ? 'ya' : 'tidak') +
      readRow('Tint pekat otomatis', dense ? `${dense} kaca` : 'tidak perlu') +
      readRow('Kaca di layar', `${glassOnScreen()} (anggaran ±6)`) +
      readRow('Pegas tekan', `${press.duration} ms`);
  };
  const mo = new MutationObserver(paint);
  panes.forEach((g) => mo.observe(g, { attributes: true, attributeFilter: ['class'] }));
  const unsub = onGlassChange(paint);
  addEventListener('resize', clamp);
  paint();

  onCleanup(() => {
    offs.forEach((f) => f());
    barLens.destroy();
    mo.disconnect();
    unsub();
    removeEventListener('resize', clamp);
    simulate({ still: undefined, solid: undefined });
  });
}
