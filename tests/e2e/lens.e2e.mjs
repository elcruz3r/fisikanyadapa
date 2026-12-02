/* global process, Buffer */
/**
 * E2E lensa di Chrome sungguhan (revisi #5 §A4). Jalankan dev server lalu:
 *   npm run test:e2e            (BASE=http://localhost:5173 bawaan)
 * Untuk tiap viewport × tema × rute:
 *  1. setiap bar berlensa: lensa diam ⊂ kapsul (inset ≥ 3 px; rail desktop = pil, ≥ 0) dan
 *     pusat lensa di dalam item ber-id aktif; rute tanpa item di bar itu → lensa tersembunyi;
 *  2. seret sentuh (tahan lalu geser) dari item pertama ke terakhir lalu lewat ujung:
 *     kotak visual lensa di dalam kapsul (karet ≤ 12 px lewat ujung), 0 setelah dilepas;
 *  3. selama seret: ikon salinan (dibagi pembesaran m) tepat di ikon asli (< 0,5 px) dan
 *     item asli di bawah lensa dilubangi mask;
 *  4. screenshot setiap kasus ke docs/referensi/revisi-5/hasil/.
 * Playwright tidak dipasang (izin dependensi ditolak); penggerak = CDP bawaan Node (cdp.mjs).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, sleep } from './cdp.mjs';

const BASE = process.env.BASE ?? 'http://localhost:5173';
const OUT = process.env.OUT ?? 'docs/referensi/revisi-5/hasil';
const QUICK = process.env.QUICK === '1';
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = QUICK
  ? [[360, 800]]
  : [
      [360, 800],
      [390, 844],
      [412, 915],
      [768, 1024],
      [1280, 800],
    ];
const THEMES = QUICK ? ['light'] : ['light', 'dark'];
const ROUTES = [
  '',
  'rotasi/materi',
  'rotasi/latihan',
  'keseimbangan/materi',
  'keseimbangan/latihan',
  'elastisitas/materi',
  'elastisitas/latihan',
  'kuis',
  'rumus',
  'glosarium',
  'tabel',
  'progres',
];
const DRAG_ROUTES = ['', 'elastisitas/materi', 'rotasi/latihan'];

/** dipasang di halaman: membaca geometri semua bar berlensa */
const PAGE_QA = `window.__qa = {
  bars() {
    return [...document.querySelectorAll('.has-lens')].filter((t) => t.offsetWidth && !t.closest('[hidden]'));
  },
  name(t) {
    return t.id === 'rail' ? 'bottombar' : t.classList.contains('tp-tabs') ? 'segmented' : 'link-bagian';
  },
  expectId(t) {
    if (t.id === 'rail') return t.querySelector('.navbtn[aria-current="page"]')?.dataset.lensItem ?? null;
    if (t.classList.contains('tp-tabs')) return t.querySelector('[aria-selected="true"]')?.dataset.lensItem ?? null;
    return t.querySelector('a[aria-current]')?.dataset.lensItem ?? null;
  },
  inner(t) {
    const r = t.getBoundingClientRect();
    return { l: r.left + t.clientLeft, t: r.top + t.clientTop, r: r.left + t.clientLeft + t.clientWidth, b: r.top + t.clientTop + t.clientHeight };
  },
  items(t) {
    return [...t.querySelectorAll('[data-lens-item]')].filter((i) => !i.closest('.lg-lens') && i.offsetWidth);
  },
  rest(t) {
    const lens = t.querySelector(':scope > .lg-lens');
    const id = this.expectId(t);
    const item = id ? this.items(t).find((i) => i.dataset.lensItem === id) : null;
    const part = item && t.id === 'rail' && innerWidth > 760 ? item.querySelector('.pill') : item;
    const lr = lens.getBoundingClientRect();
    const ir = part?.getBoundingClientRect();
    return { bar: this.name(t), id, visible: !!item, op: getComputedStyle(lens).opacity, lens: [lr.left, lr.top, lr.right, lr.bottom],
      inner: this.inner(t), item: ir ? [ir.left, ir.top, ir.right, ir.bottom] : null, desktopRail: t.id === 'rail' && innerWidth > 760 };
  },
  drag(t) {
    const lens = t.querySelector(':scope > .lg-lens');
    const lr = lens.getBoundingClientRect();
    const mag = lens.querySelector('.lg-mag');
    const out = { lens: [lr.left, lr.right], inner: this.inner(t), lifted: lens.classList.contains('lg-drag'), clone: [], holes: [] };
    if (!mag) return out;
    const lt = /translate\\(([-\\d.]+)px, ([-\\d.]+)px\\)(?: scale\\(([-\\d.]+), ([-\\d.]+)\\))?/.exec(lens.style.transform);
    const mt = /scale\\(([-\\d.]+), ([-\\d.]+)\\)/.exec(mag.style.transform);
    if (!lt || !mt) return out;
    const a = +(lt[3] ?? 1), b = +(lt[4] ?? 1);
    const mx = +mt[1] * a, my = +mt[2] * b;
    const tr = t.getBoundingClientRect();
    const ox = tr.left + t.clientLeft - t.scrollLeft, oy = tr.top + t.clientTop - t.scrollTop;
    const w = parseFloat(lens.style.width), h = parseFloat(lens.style.height);
    const cx = ox + +lt[1] + w / 2, cy = oy + +lt[2] + h / 2;
    out.m = [mx, my];
    const clones = [...mag.children];
    // salinan dibuat untuk SEMUA item (urutan DOM), termasuk yang tersembunyi
    const every = [...t.querySelectorAll('[data-lens-item]')].filter((i) => !i.closest('.lg-lens'));
    this.items(t).forEach((it) => {
      const i = every.indexOf(it);
      const ir = it.getBoundingClientRect();
      if (!(lr.right > ir.left && lr.left < ir.right)) return;
      // ikon yang tampil (item aktif bisa punya varian ikon tersembunyi)
      const vis = (n) => [...(n?.querySelectorAll('svg') ?? [])].map((s) => s.getBoundingClientRect()).find((r) => r.width > 0);
      const io = vis(it);
      const co = vis(clones[i]);
      if (io && co) {
        const ux = (co.left + co.width / 2 - cx) / mx + cx;
        const uy = (co.top + co.height / 2 - cy) / my + cy;
        out.clone.push({ id: it.dataset.lensItem, dx: ux - (io.left + io.width / 2), dy: uy - (io.top + io.height / 2) });
      }
      const mi = getComputedStyle(it).maskImage || getComputedStyle(it).webkitMaskImage;
      out.holes.push({ id: it.dataset.lensItem, hole: it.classList.contains('lg-hole') && !!mi && mi !== 'none' });
    });
    return out;
  },
};`;

const fails = [];
const fail = (ctx, msg) => {
  fails.push(`${ctx}: ${msg}`);
  console.log(`  ✗ ${ctx}: ${msg}`);
};

const b = await launch(9341);
const { send, evaluate } = b;
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(r.data, 'base64'));
};
const touch = (type, x, y) =>
  send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 2, radiusY: 2 }],
  });

const checkRest = (ctx, r) => {
  if (!r.visible) {
    if (r.op !== '0') fail(ctx, `${r.bar}: item "${r.id}" tidak ada di bar ini tetapi lensa tampil (opacity ${r.op})`);
    return;
  }
  if (r.op !== '1') return fail(ctx, `${r.bar}: lensa tidak tampil untuk "${r.id}"`);
  const k = r.desktopRail ? -0.5 : 2.5;
  const [l, t, rr, bb] = r.lens;
  if (l < r.inner.l + k || rr > r.inner.r - k || t < r.inner.t + k || bb > r.inner.b - k)
    fail(
      ctx,
      `${r.bar}: lensa [${l.toFixed(1)},${t.toFixed(1)},${rr.toFixed(1)},${bb.toFixed(1)}] keluar kapsul [${Object.values(r.inner).map((v) => v.toFixed(1))}] (inset < 3)`,
    );
  const cx = (l + rr) / 2;
  const cy = (t + bb) / 2;
  const [il, it, ir, ib] = r.item;
  if (cx < il || cx > ir || cy < it || cy > ib) fail(ctx, `${r.bar}: pusat lensa tidak di atas item "${r.id}"`);
};

let cases = 0;
for (const theme of THEMES) {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] });
  for (const [w, h] of VIEWPORTS) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 840 });
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    for (const route of ROUTES) {
      const ctx = `${theme} ${w}×${h} #/${route}`;
      await send('Page.navigate', { url: `${BASE}/#/${route}` });
      await sleep(1800);
      await evaluate(`scrollTo(0, 0); ${PAGE_QA}`);
      await sleep(900);
      const rests = await evaluate('window.__qa.bars().map((t) => window.__qa.rest(t))');
      for (const r of rests) checkRest(ctx, r);
      cases++;
      await shot(`diam-${(route || 'beranda').replace('/', '-')}-${theme}-${w}`);
      if (!DRAG_ROUTES.includes(route)) continue;

      /* ---- seret ---- */
      const bars =
        await evaluate(`window.__qa.bars().map((t, i) => ({ i, name: window.__qa.name(t), drag: t.classList.contains('lg-draggable') && !(t.id === 'rail' && innerWidth > 760),
        pts: window.__qa.items(t).map((it) => { const r = it.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, it.dataset.lensItem]; }) }))`);
      for (const bar of bars) {
        if (!bar.drag || bar.pts.length < 2) continue;
        const dctx = `${ctx} seret ${bar.name}`;
        // halaman segar untuk setiap bar (seret bisa berpindah rute/bagian)
        await send('Page.navigate', { url: `${BASE}/#/${route}` });
        await sleep(1800);
        await evaluate(`scrollTo(0, 0); ${PAGE_QA}`);
        await sleep(700);
        const pts = await evaluate(
          `(() => { const t = window.__qa.bars()[${bar.i}]; return window.__qa.items(t).map((it) => { const r = it.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, it.dataset.lensItem]; }); })()`,
        );
        const inner = await evaluate(`window.__qa.inner(window.__qa.bars()[${bar.i}])`);
        const [x0, y0] = pts[0];
        await touch('touchStart', x0, y0);
        await sleep(320); // tahan → lensa terangkat
        const last = pts[pts.length - 1][0];
        const path = [];
        for (let k = 1; k <= 14; k++) path.push([x0 + ((last - x0) * k) / 14, false]);
        for (const d of [30, 70, 140]) path.push([Math.min(last + d, inner.r + d), true]);
        let shotDone = false;
        for (const [x, beyond] of path) {
          await touch('touchMove', x, y0);
          await sleep(50);
          const d = await evaluate(`window.__qa.drag(window.__qa.bars()[${bar.i}])`);
          if (!d.lifted) fail(dctx, `lensa tidak terangkat saat diseret (x=${x.toFixed(0)})`);
          // jauh dari ujung: lensa terangkat harus utuh di dalam kapsul; dekat/lewat ujung boleh
          // karet ≤ 12 px (kotak visual terangkat lebih lebar dari item, jadi karet bisa aktif
          // walau jari masih di atas item terakhir)
          const lw = d.lens[1] - d.lens[0];
          const near = beyond || x - d.inner.l < lw || d.inner.r - x < lw;
          const tol = near ? 12.5 : 0.75;
          if (d.lens[0] < d.inner.l - tol || d.lens[1] > d.inner.r + tol)
            fail(
              dctx,
              `kotak visual lensa [${d.lens.map((v) => v.toFixed(1))}] keluar kapsul [${d.inner.l.toFixed(1)}, ${d.inner.r.toFixed(1)}] (toleransi ${tol})`,
            );
          for (const c of d.clone)
            if (Math.abs(c.dx) >= 0.5 || Math.abs(c.dy) >= 0.5)
              fail(dctx, `ikon salinan "${c.id}" meleset ${c.dx.toFixed(2)}, ${c.dy.toFixed(2)} px dari asli`);
          for (const hh of d.holes)
            if (!hh.hole) fail(dctx, `item asli "${hh.id}" di bawah lensa tidak dilubangi mask`);
          // screenshot saat lensa di atas Elastisitas (bottom bar) / tengah seretan
          const over = pts.find((p) => Math.abs(p[0] - x) < 12);
          if (
            !shotDone &&
            over &&
            (bar.name !== 'bottombar' || over[2] === 'elastisitas') &&
            (bar.name === 'bottombar' || over !== pts[0])
          ) {
            await shot(`seret-${bar.name}-${(route || 'beranda').replace('/', '-')}-${theme}-${w}`);
            shotDone = true;
          }
        }
        await shot(`seret-ujung-${bar.name}-${(route || 'beranda').replace('/', '-')}-${theme}-${w}`);
        await touch('touchEnd');
        await sleep(1600);
        await evaluate(PAGE_QA);
        const after = await evaluate(
          `window.__qa.bars().filter((t) => window.__qa.name(t) === '${bar.name}').map((t) => window.__qa.rest(t))`,
        );
        for (const r of after) checkRest(`${dctx} (dilepas)`, r);
        cases++;
      }
    }
  }
}
await b.close();
writeFileSync(join(OUT, 'e2e.json'), JSON.stringify({ cases, fails }, null, 1));
console.log(`\n${cases} kasus, ${fails.length} gagal`);
process.exit(fails.length ? 1 : 0);
