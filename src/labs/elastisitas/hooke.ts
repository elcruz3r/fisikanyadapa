/**
 * Lab percobaan hukum Hooke: beban digantung satu per satu pada pegas
 * vertikal, pertambahan panjang "diukur" dengan mistar (galat acak kecil yang
 * di-seed per sesi, bisa dimatikan), tabel terisi otomatis, grafik F–Δx dengan
 * garis regresi, dan ekspor CSV.
 *
 * Model pegas: F = kΔx sampai batas Hooke Δx_lim (default 20 cm). Di atasnya
 * pegas melunak (MODEL): F = kΔx − k(Δx − Δx_lim)²/(2Δx_lim), sehingga grafik
 * F–Δx melengkung dan mendatar di Δx = 2Δx_lim (pegas rusak di atas F = 1,5kΔx_lim).
 */
import { $, esc, reducedMotion } from '../../core/dom';
import { icon } from '../../core/icons';
import { linreg, mountPlot, type Pt, type Region, type Series } from '../../core/plot';
import type { SceneItem, V2 } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { tex } from '../../core/tex';
import { bindSliders, ctrlCard, readRow, setSlider, slider, toggle } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;

/** Lebar viewBox mengikuti lebar wadah agar label tetap terbaca di layar 360 px. */
const vw = (el: HTMLElement | null) => Math.round(Math.max(300, Math.min(640, (el?.clientWidth ?? 500) - 22)));

/** Gambar ulang hanya bila lebar wadah berubah. */
function onWidth(el: HTMLElement, cb: () => void): () => void {
  if (typeof ResizeObserver === 'undefined') return () => {};
  let last = el.clientWidth;
  const ro = new ResizeObserver(() => {
    if (Math.abs(el.clientWidth - last) < 2) return;
    last = el.clientWidth;
    cb();
  });
  ro.observe(el);
  return () => ro.disconnect();
}
const g = 10;
/** Batas berlakunya hukum Hooke bawaan untuk pegas model (m). */
const XLIM0 = 0.2;
/** Pertambahan panjang maksimum yang diizinkan (pegas rusak di atas ini). */
const XMAX = 0.45;
const MAXN = 12;
/** Panjang pegas tanpa beban di gambar (m). */
const LNAT = 0.12;

/** Pertambahan panjang sebenarnya (m) untuk gaya F pada pegas k; NaN bila pegas rusak. */
export function stretch(F: number, k: number, xl: number): number {
  const Fl = k * xl;
  if (F <= Fl) return F / k;
  const disc = xl * xl - (2 * xl * (F - Fl)) / k;
  if (disc < -1e-12) return NaN;
  return 2 * xl - Math.sqrt(Math.max(0, disc));
}

/** Gaya pegas pada pertambahan panjang x (kebalikan `stretch`). */
export function springForce(x: number, k: number, xl: number): number {
  if (x <= xl) return k * x;
  const y = x - xl;
  return y <= xl ? k * x - (k * y * y) / (2 * xl) : NaN;
}

/** PRNG kecil (mulberry32) untuk galat yang bisa diulang. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(...xs: number[]): number {
  let h = 2166136261;
  for (const x of xs) {
    h ^= Math.round(x * 1000) | 0;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Seed galat: sama selama satu sesi tab (sessionStorage), acak antar-sesi. */
function sessionSeed(): number {
  try {
    const s = sessionStorage.getItem('lab-hooke-seed');
    if (s) return Number(s);
    const v = Math.floor(Math.random() * 9000) + 1000;
    sessionStorage.setItem('lab-hooke-seed', String(v));
    return v;
  } catch {
    return 2024;
  }
}

interface Row {
  m: number;
  F: number;
  /** Δx terukur (m). */
  dx: number;
  over: boolean;
}

interface Cfg {
  k: number;
  /** Massa tiap beban (kg). */
  mb: number;
  /** Jumlah beban digantung (diukur satu per satu). */
  n: number;
  noise?: boolean;
  /** Data contoh soal [F (N), Δx (m)] yang menggantikan pengukuran. */
  data?: [number, number][];
  /** Batas Hooke pegas (m), default 20 cm. */
  xlim?: number;
}

/** Angka CSV: desimal koma, tanpa pemisah ribuan. */
const csvNum = (x: number, dec: number) => x.toFixed(dec).replace('.', ',');

export function mount(outer: HTMLElement): () => void {
  const host = document.createElement('div');
  outer.append(host);

  const seed = sessionSeed();
  let noise = true;
  let hideK = false;
  let nLoad = 0;
  let rows: Row[] = [];
  let fromData = false;
  let xd = 0;
  let vd = 0;
  let raf = 0;
  let lastT = 0;
  let csvUrl = '';
  let note = '';
  let xlim = XLIM0;

  labLayout(host, {
    stage: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;align-items:start">
        <div id="hk-scene"></div><div id="hk-plot"></div>
      </div>
      <div class="simbar" role="group" aria-label="Beban">
        <button class="btn fill sm" type="button" id="hk-add">${icon('add')}Gantung beban &amp; ukur</button>
        <button class="btn tonal sm" type="button" id="hk-del">${icon('remove')}Ambil beban</button>
        <button class="btn text sm" type="button" id="hk-clear">${icon('replay')}Ulangi percobaan</button>
      </div>
      <div class="lab-status" id="hk-status" aria-live="polite"></div>
      <div id="hk-table" style="margin-top:10px"></div>
      <div class="simbar"><a class="btn tonal sm" id="hk-csv" download="percobaan-hooke.csv">${icon('download')}Unduh tabel (CSV)</a><span class="hint">Kolom dipisah titik koma (;), desimal koma: langsung terbaca di Excel/Sheets berbahasa Indonesia.</span></div>
      <p class="hint">${icon('info')}<span id="hk-lim"></span></p>`,
    panel:
      ctrlCard(
        'tune',
        'Pegas & beban',
        slider({
          id: 'hk-k',
          label: `Konstanta pegas asli ${tex('k')}`,
          aria: 'Konstanta pegas asli',
          min: 10,
          max: 500,
          step: 5,
          value: 50,
          unit: 'N/m',
        }) +
          slider({
            id: 'hk-mb',
            label: `Massa tiap beban ${tex('m')}`,
            aria: 'Massa tiap beban',
            min: 10,
            max: 1000,
            step: 10,
            value: 100,
            unit: 'g',
          }) +
          toggle('hk-noise', 'Galat pengukuran acak', true) +
          toggle('hk-hide', 'Sembunyikan k asli (mode tantangan)', false) +
          `<p class="hint" id="hk-seed"></p>`,
      ) + `<div class="ctrl"><h4>${icon('calculate')}Analisis data</h4><div id="hk-read" class="readout"></div></div>`,
    observe: [
      r`Matikan galat, lalu gantung beban satu per satu. Apakah $F/\Delta x$ selalu sama? Nyalakan galat: mengapa regresi lebih baik daripada memakai satu titik saja?`,
      r`Terus tambah beban sampai jarum melewati garis merah pada mistar. Bagaimana bentuk grafik $F$–$\Delta x$, dan mengapa titik-titik itu tidak boleh dipakai untuk menghitung $k$?`,
      r`Ganti massa tiap beban tanpa mengganti pegas. Apakah kemiringan grafik ikut berubah?`,
    ],
    presets: [
      {
        label: 'Contoh hooke-02: beban 0,5–2 kg, k dari grafik',
        ex: 'elastisitas-hooke-02',
        apply: () => preset({ k: 250, mb: 0.5, n: 4, noise: false }),
      },
      {
        label: 'Contoh hooke-04: data percobaan → regresi',
        ex: 'elastisitas-hooke-04',
        apply: () =>
          preset({
            k: 50,
            mb: 0.05,
            n: 5,
            data: [1.1, 1.9, 3.1, 4.0, 4.9].map((cm, i) => [(i + 1) * 0.05 * g, cm / 100]),
          }),
      },
      {
        label: 'Contoh konteks-06: kalibrasi neraca pegas',
        ex: 'elastisitas-konteks-06',
        apply: () =>
          preset({
            k: 25,
            mb: 0.05,
            n: 6,
            data: [2.1, 3.9, 6.1, 8.0, 9.9, 12.1].map((cm, i) => [(i + 1) * 0.05 * g, cm / 100]),
          }),
      },
      {
        label: 'Contoh hooke-05: batas berlakunya hukum Hooke',
        ex: 'elastisitas-hooke-05',
        apply: () => preset({ k: 200, mb: 0.2, n: 6, noise: false, xlim: 0.04 }),
      },
    ],
    reset: () => preset({ k: 50, mb: 0.1, n: 0, noise: true }),
  });

  const sceneEl = $('#hk-scene', host)!;
  const sc = mountScene(sceneEl, { items: [] }, { fbdToggle: true, zoom: true });
  const pl = mountPlot($('#hk-plot', host)!, { x: { label: r`\Delta x` }, y: { label: 'F' }, series: [] });
  const chk = (id: string) => $<HTMLInputElement>('#' + id, host)!;
  let quiet = false;

  const read = bindSliders(host, () => {
    if (quiet) return;
    // pegas atau beban lain = percobaan baru
    clearAll('Pegas atau massa beban diganti: percobaan dimulai ulang.');
  });
  const K = () => read()['hk-k'];
  const MB = () => read()['hk-mb'] / 1000;

  chk('hk-noise').addEventListener('change', () => {
    noise = chk('hk-noise').checked;
    remeasure();
  });
  chk('hk-hide').addEventListener('change', () => {
    hideK = chk('hk-hide').checked;
    paint();
  });

  /** Ukur Δx untuk beban ke-i (1-based). Galat bergantung pada seed, i, k, dan m sehingga bisa diulang. */
  function measure(i: number): Row {
    const k = K();
    const m = i * MB();
    const F = m * g;
    const x = stretch(F, k, xlim);
    let dx = x;
    if (noise) {
      const rnd = rng(hash(seed, i, k, MB()));
      const u1 = Math.max(rnd(), 1e-12);
      const u2 = rnd();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const sd = 0.0008 + 0.012 * x;
      // dibaca pada mistar berskala 1 mm
      dx = Math.max(0.001, Math.round((x + z * sd) * 1000) / 1000);
    }
    return { m, F, dx, over: x > xlim + 1e-12 };
  }

  function remeasure() {
    if (!fromData) rows = Array.from({ length: nLoad }, (_, i) => measure(i + 1));
    paint();
  }

  function clearAll(msg = '') {
    nLoad = 0;
    rows = [];
    fromData = false;
    note = msg;
    settle();
  }

  function preset(c: Cfg) {
    stopAnim();
    quiet = true;
    setSlider(host, 'hk-k', c.k);
    setSlider(host, 'hk-mb', c.mb * 1000);
    quiet = false;
    noise = !!c.noise && !c.data;
    xlim = c.xlim ?? XLIM0;
    chk('hk-noise').checked = noise;
    note = '';
    if (c.data) {
      fromData = true;
      nLoad = c.data.length;
      rows = c.data.map(([F, dx]) => ({ m: F / g, F, dx, over: dx > xlim + 1e-12 }));
    } else {
      fromData = false;
      nLoad = c.n;
      rows = Array.from({ length: nLoad }, (_, i) => measure(i + 1));
    }
    xd = 0;
    vd = 0;
    settle();
  }

  /* ---------- animasi beban turun-naik lalu diam ---------- */

  function stopAnim() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  const target = () => {
    const x = stretch(nLoad * MB() * g, K(), xlim);
    return Number.isFinite(x) ? x : 2 * xlim;
  };

  function settle() {
    stopAnim();
    if (reducedMotion()) {
      xd = target();
      vd = 0;
      paint();
      return;
    }
    lastT = performance.now();
    raf = requestAnimationFrame(tick);
    paint();
  }

  function tick(now: number) {
    raf = 0;
    let left = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const xt = target();
    const w = 11;
    while (left > 1e-9) {
      const dt = Math.min(1 / 240, left);
      left -= dt;
      vd += (-w * w * (xd - xt) - 2 * 0.22 * w * vd) * dt;
      xd += vd * dt;
    }
    if (Math.abs(xd - xt) < 2e-4 && Math.abs(vd) < 2e-3) {
      xd = xt;
      vd = 0;
      drawScene();
      return;
    }
    drawScene();
    raf = requestAnimationFrame(tick);
  }

  $('#hk-add', host)!.addEventListener('click', () => {
    if (fromData) {
      // data contoh soal diganti percobaan sendiri dengan beban yang sama
      fromData = false;
      nLoad = 0;
      rows = [];
    }
    const next = stretch((nLoad + 1) * MB() * g, K(), xlim);
    if (nLoad >= MAXN || !(next <= XMAX)) {
      note =
        nLoad >= MAXN
          ? `Gantungan penuh (${MAXN} beban).`
          : Number.isFinite(next)
            ? `Beban tidak ditambah: pegas akan teregang ${fmt(next * 100)} cm, melewati ujung mistar.`
            : 'Beban tidak ditambah: gaya sebesar itu akan merusak pegas secara permanen.';
      paint();
      return;
    }
    note = '';
    nLoad++;
    rows.push(measure(nLoad));
    settle();
  });
  $('#hk-del', host)!.addEventListener('click', () => {
    if (nLoad <= 0) return;
    note = '';
    nLoad--;
    rows = rows.slice(0, nLoad);
    settle();
  });
  $('#hk-clear', host)!.addEventListener('click', () => clearAll());

  /* ---------- gambar ---------- */

  function drawScene() {
    const k = K();
    const F = nLoad * MB() * g;
    const ext = Math.max(0, xd);
    const yEnd = -LNAT - ext;
    const items: SceneItem[] = [{ t: 'ceiling', y: 0, x0: -0.2, x1: 0.2 }];
    items.push({ t: 'spring', a: [0, 0], b: [0, yEnd], coils: 14, width: 11, label: 'k' });
    // gantungan + beban bertumpuk
    const hb = 0.016;
    const wb = 0.09;
    const top = yEnd - 0.025;
    items.push({
      t: 'rope',
      pts: [
        [0, yEnd],
        [0, top],
      ],
    });
    items.push({ t: 'line', a: [-0.05, top], b: [0.05, top], width: 3, color: 'var(--on)' });
    for (let i = 0; i < nLoad; i++)
      items.push({ t: 'block', c: [0, top - hb / 2 - i * hb], w: wb, h: hb * 0.92, tint: true });
    // mistar: nol di ujung pegas tanpa beban
    const rx = -0.2;
    items.push({ t: 'line', a: [rx, -LNAT + 0.01], b: [rx, -LNAT - XMAX - 0.01], width: 2, color: 'var(--ol)' });
    for (let c = 0; c <= XMAX * 100 + 1e-9; c++) {
      const y = -LNAT - c / 100;
      const L = c % 10 === 0 ? 0.035 : c % 5 === 0 ? 0.024 : 0.013;
      items.push({ t: 'line', a: [rx, y], b: [rx + L, y], width: c % 5 === 0 ? 1.6 : 1, color: 'var(--ol)' });
      if (c % 10 === 0) items.push({ t: 'label', p: [rx - 0.04, y], tex: String(c), size: 15, color: 'var(--onv)' });
    }
    items.push({ t: 'label', p: [rx - 0.04, -LNAT + 0.035], tex: r`\text{cm}`, size: 14, color: 'var(--onv)' });
    // batas Hooke pada mistar
    items.push({
      t: 'line',
      a: [rx + 0.04, -LNAT - xlim],
      b: [rx + 0.12, -LNAT - xlim],
      width: 1.6,
      dash: true,
      color: 'var(--fF)',
    });
    // penunjuk bacaan
    items.push({ t: 'line', a: [rx + 0.005, yEnd], b: [-0.012, yEnd], dash: true, width: 1.4, color: 'var(--c)' });
    if (ext > 0.004) items.push({ t: 'dim', a: [0.11, -LNAT], b: [0.11, yEnd], label: r`\Delta x`, off: -8 });
    // gaya
    if (F > 0) {
      const s = 0.22 / Math.max(k * XMAX, 1e-9);
      const cm: V2 = [0, top - (nLoad * hb) / 2];
      items.push({ t: 'force', at: [0, yEnd], vec: [0, Math.max(0.03, k * ext * s)], kind: 'F', label: 'F_p' });
      items.push({ t: 'force', at: [0.07, cm[1]], vec: [0, -Math.max(0.03, F * s)], kind: 'w', label: 'w' });
    }
    sc.update({
      w: vw(sceneEl),
      r: [-0.3, 0.3, -LNAT - XMAX - MAXN * 0.016 - 0.07, 0.1],
      aria: `Pegas digantung dengan ${nLoad} beban (${fmt(nLoad * MB())} kilogram, gaya ${fmt(F)} newton); mistar menunjukkan pertambahan panjang ${fmt(ext * 100, { dec: 1 })} sentimeter`,
      items,
    });
  }

  function paint() {
    drawScene();
    const k = K();
    const used = rows.filter((x) => !x.over);
    const over = rows.filter((x) => x.over);
    const pts: Pt[] = used.map((x) => [x.dx * 100, x.F]);
    const fit = used.length >= 2 ? linreg(used.map((x) => [x.dx, x.F])) : null;
    const series: Series[] = [];
    if (used.length) series.push({ kind: 'scatter', pts, color: 'var(--c)', label: 'data (daerah Hooke)' });
    if (over.length)
      series.push({
        kind: 'scatter',
        pts: over.map((x) => [x.dx * 100, x.F]),
        color: 'var(--fF)',
        label: 'di luar batas Hooke',
      });
    if (used.length >= 2) series.push({ kind: 'regression', pts, color: 'var(--c)', label: 'garis regresi' });
    if (!hideK && !fromData)
      series.push({
        kind: 'line',
        // kurva sebenarnya F(Δx) model pegas
        f: (cm) => springForce(cm / 100, k, xlim),
        dash: true,
        width: 1.6,
        color: 'var(--ol)',
        label: 'pegas sebenarnya',
      });
    const xMaxData = Math.max(0, ...rows.map((x) => x.dx * 100));
    const xmax = Math.max(10, over.length ? xlim * 100 * 1.6 : 0, xMaxData * 1.15);
    const yMaxData = Math.max(0, ...rows.map((x) => x.F));
    const regions: Region[] = over.length
      ? [{ x0: xlim * 100, x1: xmax, label: 'lewat batas Hooke', color: 'var(--fF)' }]
      : [];
    const pw = vw($('#hk-plot', host));
    pl.update({
      w: pw,
      h: Math.round(pw * 0.75),
      x: { label: r`\Delta x`, unit: 'cm', min: 0, max: xmax },
      y: { label: 'F', unit: 'N', min: 0, max: Math.max(1, yMaxData * 1.15) },
      series,
      regions,
      aria: `Grafik gaya terhadap pertambahan panjang, ${rows.length} titik data${fit ? `, kemiringan regresi ${fmt(fit.m)} newton per meter` : ''}`,
    });
    paintTable();
    paintRead(fit, used.length);
    paintCsv();
    $<HTMLButtonElement>('#hk-del', host)!.disabled = nLoad <= 0;
    put(
      host,
      '#hk-lim',
      `Batas berlakunya hukum Hooke pegas ini (model): Δx ≈ ${fmt(xlim * 100)} cm (garis merah pada mistar). Mistar berskala 1 mm; galat acak meniru kesalahan membaca mistar.`,
    );
    put(
      host,
      '#hk-seed',
      noise && !fromData
        ? `${icon('info')}<span>Galat acak memakai seed sesi #${seed}: pengukuran yang sama memberi hasil yang sama selama tab ini terbuka.</span>`
        : `${icon('info')}<span>${fromData ? 'Data dari contoh soal (bukan hasil pengukuran lab).' : 'Tanpa galat: Δx = F/k persis (di daerah Hooke).'}</span>`,
    );
  }

  function paintTable() {
    if (!rows.length) {
      put(
        host,
        '#hk-table',
        `<p class="hint">${icon('touch_app')}Tekan "Gantung beban &amp; ukur" untuk mengisi tabel.</p>`,
      );
      return;
    }
    const body = rows
      .map(
        (x, i) =>
          `<tr${x.over ? ' style="color:var(--fF)"' : ''}><td>${i + 1}${x.over ? ' ×' : ''}</td><td>${fmt(x.m)}</td><td>${fmt(x.F)}</td><td>${fmt(x.dx * 100, { dec: 1 })}</td><td>${fmt(x.F / x.dx, { dec: 1 })}</td></tr>`,
      )
      .join('');
    put(
      host,
      '#hk-table',
      `<div class="tbl-wrap tb-tbl"><table class="tbl compact"><caption class="sr-only">Tabel data percobaan hukum Hooke</caption><thead><tr><th scope="col">No</th><th scope="col">${tex(r`m\,(\mathrm{kg})`)}</th><th scope="col">${tex(r`F\,(\mathrm{N})`)}</th><th scope="col">${tex(r`\Delta x\,(\mathrm{cm})`)}</th><th scope="col">${tex(r`F/\Delta x\,(\mathrm{N/m})`)}</th></tr></thead><tbody>${body}</tbody></table></div>` +
        (rows.some((x) => x.over)
          ? `<p class="hint">${icon('warning')}Baris bertanda × berada di luar batas hukum Hooke dan tidak dipakai regresi.</p>`
          : ''),
    );
  }

  function paintRead(fit: ReturnType<typeof linreg> | null, n: number) {
    const k = K();
    let html = '';
    if (fit && Number.isFinite(fit.m)) {
      const used = rows.filter((x) => !x.over);
      const Sx = used.reduce((s, x) => s + x.dx, 0);
      const Sy = used.reduce((s, x) => s + x.F, 0);
      const Sxx = used.reduce((s, x) => s + x.dx * x.dx, 0);
      const Sxy = used.reduce((s, x) => s + x.dx * x.F, 0);
      const t = (v: number) => fmtTex(v);
      html +=
        formula(r`k = \dfrac{n\Sigma x F - \Sigma x\,\Sigma F}{n\Sigma x^2 - (\Sigma x)^2}`) +
        formula(
          r`k = \dfrac{${n}(${t(Sxy)}) - (${t(Sx)})(${t(Sy)})}{${n}(${t(Sxx)}) - (${t(Sx)})^2} = ${fmtTex(fit.m, { sig: 3 })}\Npm`,
        ) +
        readRow('k dari regresi', fmt(fit.m, { sig: 3 }) + ' N/m') +
        readRow(
          'Titik potong b (idealnya ≈ 0)',
          fmt(Math.abs(fit.b) < 1e-9 * Math.max(1, Sy) ? 0 : fit.b, { sig: 2 }) + ' N',
        ) +
        readRow('Koefisien determinasi R²', fmt(fit.r2, { dec: 4 }));
      if (!fromData)
        html += hideK
          ? readRow('k asli', 'disembunyikan')
          : readRow('k asli', fmt(k) + ' N/m') +
            readRow(
              'Selisih regresi vs asli',
              fmt(Math.round((Math.abs(fit.m - k) / k) * 1000) / 10, { dec: 1 }) + '%',
            );
    } else {
      html += formula(r`F = k\,\Delta x \;\Rightarrow\; k = \dfrac{F}{\Delta x}`);
      if (rows.length === 1 && !rows[0].over)
        html += formula(
          r`k \approx \dfrac{${fmtTex(rows[0].F)}}{${fmtTex(rows[0].dx)}} = ${fmtTex(rows[0].F / rows[0].dx, { sig: 3 })}\Npm`,
        );
      html += `<p class="hint">${icon('info')}Regresi butuh minimal 2 titik di daerah Hooke.</p>`;
      if (!fromData) html += readRow('k asli', hideK ? 'disembunyikan' : fmt(k) + ' N/m');
    }
    if (!fromData)
      html += readRow(
        'Gaya batas Hooke (model)',
        hideK ? `saat Δx ≈ ${fmt(xlim * 100)} cm` : `${fmt(k * xlim)} N (Δx = ${fmt(xlim * 100)} cm)`,
      );
    put(host, '#hk-read', html);

    const st = $('#hk-status', host)!;
    const last = rows[rows.length - 1];
    if (note) {
      st.className = 'lab-status' + (note.startsWith('Beban tidak') ? ' bad' : '');
      st.innerHTML = `${icon('info')}<span>${esc(note)}</span>`;
    } else if (last?.over) {
      st.className = 'lab-status bad';
      st.innerHTML = `${icon('warning')}<span>Lewat batas hukum Hooke: pertambahan panjang tidak lagi sebanding dengan gaya (grafik melengkung).</span>`;
    } else if (last) {
      st.className = 'lab-status ok';
      st.innerHTML = `${icon('check_circle')}<span>Beban ${rows.length}: F = ${fmt(last.F)} N, terbaca Δx = ${fmt(last.dx * 100, { dec: 1 })} cm.</span>`;
    } else {
      st.className = 'lab-status';
      st.innerHTML = `${icon('info')}<span>Pegas tanpa beban: jarum menunjuk 0 cm.</span>`;
    }
  }

  function paintCsv() {
    const a = $<HTMLAnchorElement>('#hk-csv', host)!;
    if (csvUrl) URL.revokeObjectURL(csvUrl);
    csvUrl = '';
    if (!rows.length) {
      a.removeAttribute('href');
      a.setAttribute('aria-disabled', 'true');
      a.style.opacity = '0.5';
      return;
    }
    const lines = [
      'No;Massa m (kg);Gaya F (N);Pertambahan panjang (cm);Pertambahan panjang (m);F/Δx (N/m);Di luar batas Hooke',
      ...rows.map((x, i) =>
        [
          i + 1,
          csvNum(x.m, 3),
          csvNum(x.F, 3),
          csvNum(x.dx * 100, 1),
          csvNum(x.dx, 4),
          csvNum(x.F / x.dx, 2),
          x.over ? 'ya' : 'tidak',
        ].join(';'),
      ),
    ];
    csvUrl = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }));
    a.href = csvUrl;
    a.removeAttribute('aria-disabled');
    a.style.opacity = '';
  }

  paint();
  const unRO = onWidth(host, () => paint());
  return () => {
    unRO();
    stopAnim();
    if (csvUrl) URL.revokeObjectURL(csvUrl);
    host.remove();
  };
}
