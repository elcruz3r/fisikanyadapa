/**
 * Lab pencari titik berat: susun bangun datar (persegi panjang, segitiga,
 * lingkaran, setengah lingkaran) di kertas berpetak cm, jadikan bagian mana pun
 * lubang (luas negatif), lalu gantung benda dari titik mana pun seperti
 * percobaan benang bandul di lab sekolah. Perpotongan dua garis tegak = titik berat.
 */
import { $, $$, reducedMotion } from '../../core/dom';
import { icon } from '../../core/icons';
import { geom, toWorld, type SceneItem, type V2 } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { tex } from '../../core/tex';
import { bindSeg, bindSliders, ctrlCard, seg, slider, toggle } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;
const { add, sub, mul, rotate, arcPts, rectPts, cross, dot, len } = geom;

type Kind = 'rect' | 'tri' | 'circ' | 'semi';

interface Part {
  kind: Kind;
  /** Titik acuan (cm): pojok kiri bawah persegi panjang, tengah alas segitiga, pusat (setengah) lingkaran. */
  x: number;
  y: number;
  /** Lebar / alas / jari-jari (cm). */
  a: number;
  /** Tinggi persegi panjang atau segitiga (cm). */
  b: number;
  /** Geser puncak segitiga dari tengah alas (cm). */
  c: number;
  /** Arah puncak/lengkung: 0 atas, 90 kiri, 180 bawah, 270 kanan (derajat). */
  rot: number;
  hole: boolean;
}

interface Line {
  /** Titik gantung dalam koordinat benda (cm). */
  p: V2;
  name: string;
}

const MAX = 6;
const NAME: Record<Kind, string> = {
  rect: 'Persegi panjang',
  tri: 'Segitiga',
  circ: 'Lingkaran',
  semi: 'Setengah lingkaran',
};
const SHORT: Record<Kind, string> = { rect: 'Persegi', tri: 'Segitiga', circ: 'Lingkaran', semi: '½ lingkaran' };
const LETTERS = 'ABCDEFGH';
const LINE_COL = ['var(--fN)', 'var(--fF)', 'var(--fv)'];

const P = (kind: Kind, x: number, y: number, a: number, b = 0, o: Partial<Part> = {}): Part => ({
  kind,
  x,
  y,
  a,
  b,
  c: 0,
  rot: 0,
  hole: false,
  ...o,
});

/** Contoh bawaan: bidang bentuk L. */
const DEFAULT = (): Part[] => [P('rect', 0, 0, 2, 6), P('rect', 2, 0, 4, 2)];

function polyOf(p: Part): V2[] {
  const o: V2 = [p.x, p.y];
  if (p.kind === 'rect') return rectPts(p.x, p.y, p.a, p.b);
  if (p.kind === 'circ') return arcPts(o, p.a, 0, 360, 72).slice(0, -1);
  const loc: V2[] =
    p.kind === 'tri'
      ? [
          [-p.a / 2, 0],
          [p.a / 2, 0],
          [p.c, p.b],
        ]
      : arcPts([0, 0], p.a, 0, 180, 48);
  return loc.map((q) => add(rotate(q, p.rot), o));
}

/** Luas bertanda (lubang negatif) dan titik berat tiap bagian — rumus eksak. */
function propsOf(p: Part): { A: number; c: V2 } {
  let A: number;
  let c: V2;
  if (p.kind === 'rect') {
    A = p.a * p.b;
    c = [p.x + p.a / 2, p.y + p.b / 2];
  } else if (p.kind === 'tri') {
    A = (p.a * p.b) / 2;
    c = add(rotate([p.c / 3, p.b / 3], p.rot), [p.x, p.y]);
  } else if (p.kind === 'circ') {
    A = Math.PI * p.a ** 2;
    c = [p.x, p.y];
  } else {
    A = (Math.PI * p.a ** 2) / 2;
    c = add(rotate([0, (4 * p.a) / (3 * Math.PI)], p.rot), [p.x, p.y]);
  }
  return { A: p.hole ? -A : A, c };
}

/** Titik-titik khas tiap bagian (calon lubang gantungan). */
function keyPts(p: Part): V2[] {
  const o: V2 = [p.x, p.y];
  if (p.kind === 'rect') return rectPts(p.x, p.y, p.a, p.b);
  if (p.kind === 'circ') return [0, 90, 180, 270].map((d) => add(o, geom.polar(p.a, d)));
  const loc: V2[] =
    p.kind === 'tri'
      ? [
          [-p.a / 2, 0],
          [p.a / 2, 0],
          [p.c, p.b],
        ]
      : [
          [-p.a, 0],
          [p.a, 0],
          [0, p.a],
        ];
  return loc.map((q) => add(rotate(q, p.rot), o));
}

function inPoly(q: V2, pts: V2[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > q[1] !== yj > q[1] && q[0] < ((xj - xi) * (q[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function niceStep(raw: number): number {
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

/** Kotak pembatas sekumpulan titik. */
function bbox(pts: V2[]): [number, number, number, number] {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  return [x0, x1, y0, y1];
}

/** Perpotongan garis (a, arah da) dan (b, arah db); null bila sejajar. */
function intersect(a: V2, da: V2, b: V2, db: V2): V2 | null {
  const d = cross(da, db);
  if (Math.abs(d) < 1e-9 * len(da) * len(db)) return null;
  const t = cross(sub(b, a), db) / d;
  return add(a, mul(da, t));
}

const wrap180 = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const ptTxt = (p: V2) => `(${fmt(p[0], { dec: 3, trim: true })}; ${fmt(p[1], { dec: 3, trim: true })})`;

export function mount(host: HTMLElement): () => void {
  /* labLayout & bindSliders memasang listener di host bersama; setelah lab diganti
     listener lama tetap ada, jadi semua handler di host dijaga dengan `alive`. */
  let alive = true;
  const on =
    <A extends unknown[]>(f: (...a: A) => void) =>
    (...a: A) => {
      if (alive) f(...a);
    };
  let parts: Part[] = DEFAULT();
  let sel = 0;
  let mode: 'susun' | 'gantung' = 'susun';
  let syncing = false;
  let dragOff: V2 = [0, 0];
  let dragging = false;
  let dragged = 0;
  // mode gantung
  let pin: V2 | null = null; // titik gantung saat ini (koordinat benda)
  let pinName = '';
  let phi = 0; // orientasi benda (derajat)
  let omega = 0; // kecepatan sudut ayunan (derajat/s)
  let phiEq = 0;
  let lines: Line[] = [];
  let raf = 0;
  let last = 0;
  let hangView: [number, number, number, number] | null = null;
  let note = '';
  /** Titik gantung bernama dari contoh soal (menggantikan pilihan otomatis). */
  let fixedPins: { p: V2; name: string }[] | null = null;

  labLayout(host, {
    stage: `<div id="tb-scene"></div><div class="lab-status" id="tb-status" aria-live="polite"></div>`,
    panel:
      ctrlCard(
        'category',
        'Mode',
        seg(
          'tb-mode',
          'Mode lab',
          [
            { value: 'susun', label: 'Susun bentuk' },
            { value: 'gantung', label: 'Gantung benda' },
          ],
          mode,
        ),
      ) +
      `<div id="tb-build">` +
      ctrlCard(
        'layers',
        'Bagian benda',
        `<div class="chips" id="tb-list" role="group" aria-label="Pilih bagian benda"></div>
        <div class="chips" id="tb-add" role="group" aria-label="Tambah bentuk dasar">${(
          ['rect', 'tri', 'circ', 'semi'] as Kind[]
        )
          .map(
            (k) =>
              `<button class="btn tonal sm" type="button" data-add="${k}" aria-label="Tambah ${NAME[k].toLowerCase()}">${icon('add')}${SHORT[k]}</button>`,
          )
          .join('')}</div>
        <div id="tb-edit">
          <p class="hint" id="tb-edit-h"></p>
          ${slider({ id: 'tb-x', label: '<span id="tb-x-l">x</span>', aria: 'Posisi x', min: -30, max: 60, step: 0.5, value: 0, unit: 'cm' })}
          ${slider({ id: 'tb-y', label: '<span id="tb-y-l">y</span>', aria: 'Posisi y', min: -30, max: 60, step: 0.5, value: 0, unit: 'cm' })}
          ${slider({ id: 'tb-a', label: '<span id="tb-a-l">lebar</span>', aria: 'Lebar', min: 0.5, max: 60, step: 0.5, value: 2, unit: 'cm' })}
          <div id="tb-b-w">${slider({ id: 'tb-b', label: '<span id="tb-b-l">tinggi</span>', aria: 'Tinggi', min: 0.5, max: 60, step: 0.5, value: 2, unit: 'cm' })}</div>
          <div id="tb-c-w">${slider({ id: 'tb-c', label: 'Geser puncak dari tengah alas', aria: 'Geser puncak segitiga dari tengah alas', min: -30, max: 30, step: 0.5, value: 0, unit: 'cm' })}</div>
          <div id="tb-rot-w">${seg(
            'tb-rot',
            'Arah puncak/lengkung',
            [
              { value: '0', label: 'Atas' },
              { value: '270', label: 'Kanan' },
              { value: '180', label: 'Bawah' },
              { value: '90', label: 'Kiri' },
            ],
            '0',
          )}</div>
          ${toggle('tb-hole', 'Jadikan lubang (luas negatif)', false)}
          <button class="btn text sm" type="button" id="tb-del">${icon('remove')}Hapus bagian ini</button>
        </div>`,
      ) +
      `</div><div id="tb-hang" hidden>` +
      ctrlCard(
        'my_location',
        'Gantung dari titik',
        `<p class="hint">${icon('touch_app')}<span>Ketuk titik mana pun pada benda di gambar, atau pilih lubang gantungan di bawah. Gantung dari dua titik berbeda.</span></p>
        <div class="chips" id="tb-pins" role="group" aria-label="Lubang gantungan"></div>
        <button class="btn text sm" type="button" id="tb-clear">${icon('replay')}Hapus garis</button>`,
      ) +
      `</div>` +
      `<div class="ctrl"><h4>${icon('calculate')}Perhitungan</h4><div id="tb-read" class="readout"></div></div>`,
    observe: [
      r`Jadikan satu bagian lubang. Ke mana titik berat bergeser: mendekati atau menjauhi lubang?`,
      r`Pada bentuk L, apakah titik berat berada di dalam bendanya? Cek dengan menggantung benda dari dua titik.`,
      r`Gantung dari titik ketiga. Apakah garis tegaknya juga melewati perpotongan dua garis pertama? Mengapa?`,
    ],
    presets: [
      {
        label: 'Contoh 08: bidang L',
        ex: 'keseimbangan-titikberat-08',
        apply: on(() => load([P('rect', 0, 0, 2, 10), P('rect', 2, 0, 6, 2)])),
      },
      {
        label: 'Contoh 11a: lubang persegi',
        ex: 'keseimbangan-titikberat-11',
        apply: on(() => load([P('rect', 0, 0, 12, 12), P('rect', 7, 5, 4, 4, { hole: true })])),
      },
      {
        label: 'Contoh 11b: lubang lingkaran',
        ex: 'keseimbangan-titikberat-11',
        apply: on(() => load([P('rect', 0, 0, 12, 12), P('circ', 9, 7, 2, 0, { hole: true })])),
      },
      {
        label: 'Contoh 13: persegi + ½ lingkaran',
        ex: 'keseimbangan-titikberat-13',
        apply: on(() => load([P('rect', 0, 0, 12, 12), P('semi', 6, 12, 6)])),
      },
      {
        label: 'Contoh 21: gantung di A, B, C',
        ex: 'keseimbangan-titikberat-21',
        apply: on(() => {
          fixedPins = [
            { p: [0, 12], name: 'A' },
            { p: [12, 0], name: 'B' },
            { p: [6, 12], name: 'C' },
          ];
          load([P('rect', 0, 0, 12, 12), P('rect', 6, 6, 6, 6, { hole: true })], 'gantung', true);
        }),
      },
    ],
    reset: on(() => load(DEFAULT())),
  });

  const sceneHost = $('#tb-scene', host)!;
  const sc = mountScene(sceneHost, { items: [] }, { keyStep: 0.5, legend: false, onDrag: onDrag });
  const read = bindSliders(
    host,
    on((v: Record<string, number>, id?: string) => {
      if (syncing || !id || !parts[sel]) return;
      const key = id.slice(3) as 'x' | 'y' | 'a' | 'b' | 'c';
      parts[sel][key] = v[id];
      edited();
    }),
  );

  bindSeg(host, 'tb-mode', (v) => setMode(v as 'susun' | 'gantung'));
  bindSeg(host, 'tb-rot', (v) => {
    if (!parts[sel]) return;
    parts[sel].rot = Number(v);
    edited();
  });
  $<HTMLInputElement>('#tb-hole', host)!.addEventListener('change', (e) => {
    if (!parts[sel]) return;
    parts[sel].hole = (e.target as HTMLInputElement).checked;
    syncCtrls();
    edited();
  });
  host.addEventListener('click', (e) => {
    if (!alive) return;
    const t = e.target as Element;
    const add = t.closest<HTMLElement>('[data-add]');
    if (add) addPart(add.dataset.add as Kind);
    const s = t.closest<HTMLElement>('[data-sel]');
    if (s) select(Number(s.dataset.sel));
    const pinB = t.closest<HTMLElement>('[data-pin]');
    if (pinB) {
      const pp = pinPts().find((q) => q.name === pinB.dataset.pin);
      if (pp) hangAt(pp.p, pp.name);
    }
    if (t.closest('#tb-del')) removePart();
    if (t.closest('#tb-clear')) {
      lines = [];
      note = '';
      draw();
    }
  });
  // ketuk pada gambar: pilih bagian (mode susun) atau gantung dari titik itu (mode gantung)
  sceneHost.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (t.closest('.handle') || t.closest('.tools') || performance.now() - dragged < 250) return;
    const svg = sc.svg();
    if (!svg || !t.closest('svg')) return;
    const w = toWorld(svg, e.clientX, e.clientY);
    if (mode === 'susun') {
      for (let i = parts.length - 1; i >= 0; i--)
        if (inPoly(w, polyOf(parts[i]))) {
          select(i);
          return;
        }
    } else if (pin) {
      const q = add(rotate(w, -phi), pin);
      if (inBody(q)) hangAt(q, '•');
      else {
        note = 'Titik itu di luar benda. Ketuk bagian benda yang padat.';
        paintStatus();
      }
    }
  });

  /* ---------- model ---------- */

  function load(ps: Part[], m: 'susun' | 'gantung' = 'susun', keepPins = false) {
    stopSwing();
    if (!keepPins) fixedPins = null;
    parts = ps.map((p) => ({ ...p }));
    sel = 0;
    lines = [];
    note = '';
    pin = null;
    phi = 0;
    setMode(m, true);
  }

  function setMode(m: 'susun' | 'gantung', force = false) {
    if (m === mode && !force) return;
    mode = m;
    $$('#tb-mode button', host).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === m)));
    $('#tb-build', host)!.hidden = m !== 'susun';
    $('#tb-hang', host)!.hidden = m !== 'gantung';
    stopSwing();
    syncCtrls();
    if (m === 'gantung') {
      // benda dipegang tegak lalu digantung dari lubang pertama
      phi = 0;
      phiEq = 0;
      pin = null;
      const first = pinPts()[0];
      if (first) {
        hangAt(first.p, first.name);
        return;
      }
    }
    draw();
  }

  function edited() {
    fixedPins = null;
    lines = [];
    note = '';
    draw();
  }

  function addPart(k: Kind) {
    if (parts.length >= MAX) {
      note = `Maksimal ${MAX} bagian.`;
      paintStatus();
      return;
    }
    const all = parts.flatMap(polyOf);
    const [, x1, y0] = all.length ? bbox(all) : [0, 0, 0, 0];
    const x = Math.round(x1 * 2) / 2;
    const y = Math.round(y0 * 2) / 2;
    const np =
      k === 'rect'
        ? P('rect', x, y, 4, 2)
        : k === 'tri'
          ? P('tri', x + 2, y, 4, 3)
          : k === 'circ'
            ? P('circ', x + 2, y + 2, 2)
            : P('semi', x + 2, y, 2);
    parts.push(np);
    sel = parts.length - 1;
    syncCtrls();
    edited();
  }

  function removePart() {
    if (!parts[sel]) return;
    parts.splice(sel, 1);
    sel = Math.max(0, Math.min(sel, parts.length - 1));
    syncCtrls();
    edited();
  }

  function select(i: number) {
    if (!parts[i]) return;
    sel = i;
    syncCtrls();
    draw();
  }

  function total() {
    let A = 0;
    let Ax = 0;
    let Ay = 0;
    const rows = parts.map((p) => {
      const q = propsOf(p);
      A += q.A;
      Ax += q.A * q.c[0];
      Ay += q.A * q.c[1];
      return q;
    });
    const G: V2 | null = A > 1e-9 ? [Ax / A, Ay / A] : null;
    return { rows, A, Ax, Ay, G };
  }

  function inBody(q: V2): boolean {
    const solid = parts.some((p) => !p.hole && inPoly(q, polyOf(p)));
    return solid && !parts.some((p) => p.hole && inPoly(q, polyOf(p)));
  }

  /** Lubang gantungan bawaan: titik khas di tepi benda, paling jauh dari titik berat. */
  function pinPts(): { p: V2; name: string }[] {
    const G = total().G;
    if (!G) return [];
    if (fixedPins) return fixedPins;
    const all = parts.flatMap(polyOf);
    const [x0, x1, y0, y1] = bbox(all);
    const eps = Math.max(x1 - x0, y1 - y0) * 0.004;
    const cand: V2[] = [];
    for (const p of parts)
      for (const q of keyPts(p)) {
        if (cand.some((c) => len(sub(c, q)) < eps * 5)) continue;
        let nin = 0;
        for (let k = 0; k < 8; k++) if (inBody(add(q, geom.polar(eps, k * 45 + 22.5)))) nin++;
        if (nin > 0 && len(sub(q, G)) > eps * 20) cand.push(q);
      }
    return cand
      .sort((a, b) => len(sub(b, G)) - len(sub(a, G)))
      .slice(0, LETTERS.length)
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .map((p, i) => ({ p, name: LETTERS[i] }));
  }

  /* ---------- mode gantung ---------- */

  /** Orientasi agar titik berat tepat di bawah titik gantung. */
  function targetPhi(p: V2, G: V2): number {
    const d = sub(G, p);
    return -90 - (Math.atan2(d[1], d[0]) * 180) / Math.PI;
  }

  function hangAt(p: V2, name: string) {
    const G = total().G;
    if (!G) return;
    stopSwing();
    if (len(sub(p, G)) < 1e-3) {
      note = 'Titik itu tepat di titik berat: benda diam pada posisi apa pun (seimbang netral). Pilih titik lain.';
      paintStatus();
      return;
    }
    if (mode !== 'gantung') setMode('gantung');
    pin = p;
    pinName = name;
    note = '';
    let eq = targetPhi(p, G);
    eq = phi + wrap180(eq - phi);
    // benda dipegang miring lalu dilepas (simpangan paling besar 60°)
    const start = eq + Math.max(-60, Math.min(60, phi - eq));
    phiEq = eq;
    if (reducedMotion() || Math.abs(start - eq) < 0.5) {
      phi = eq;
      settle();
      return;
    }
    phi = start;
    omega = 0;
    // jangkauan tetap selama ayunan
    const amp = Math.abs(start - eq);
    const pts: V2[] = [[0, 0]];
    for (let k = -10; k <= 10; k++) pts.push(...bodyPts(eq + (amp * k) / 10));
    hangView = pad(bbox(pts));
    last = performance.now();
    raf = requestAnimationFrame(swing);
    draw();
  }

  function swing(now: number) {
    const dtAll = Math.min(0.05, (now - last) / 1000);
    last = now;
    const w0 = (2 * Math.PI) / 1.3;
    const zeta = 0.35;
    const n = 8;
    for (let i = 0; i < n; i++) {
      const dt = dtAll / n;
      const acc = (-(w0 ** 2) * Math.sin(((phi - phiEq) * Math.PI) / 180) * 180) / Math.PI - 2 * zeta * w0 * omega;
      omega += acc * dt;
      phi += omega * dt;
    }
    if (Math.abs(phi - phiEq) < 0.2 && Math.abs(omega) < 2) {
      raf = 0;
      phi = phiEq;
      settle();
      return;
    }
    draw();
    raf = requestAnimationFrame(swing);
  }

  function stopSwing() {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
    phi = phiEq;
    hangView = null;
    recordLine();
  }

  /** Benda diam: catat garis tegak (dalam koordinat benda). */
  function settle() {
    hangView = null;
    recordLine();
    draw();
  }

  function recordLine() {
    if (pin && !lines.some((l) => len(sub(l.p, pin!)) < 1e-6)) {
      lines.push({ p: pin, name: pinName });
      if (lines.length > 3) lines.shift();
    }
  }

  /** Titik-titik benda dalam tampilan gantung untuk orientasi f. */
  function bodyPts(f: number): V2[] {
    const pp = pin ?? [0, 0];
    return parts.flatMap(polyOf).map((q) => rotate(sub(q, pp), f));
  }

  function pad(b: [number, number, number, number]): [number, number, number, number] {
    const s = Math.max(b[1] - b[0], b[3] - b[2]) * 0.12 + 0.5;
    return [b[0] - s, b[1] + s, b[2] - s, b[3] + s];
  }

  /* ---------- kontrol ---------- */

  function syncCtrls() {
    const p = parts[sel];
    const list = $('#tb-list', host)!;
    list.innerHTML = parts.length
      ? parts
          .map(
            (q, i) =>
              `<button type="button" class="chip" data-sel="${i}" aria-pressed="${i === sel}">${i + 1} · ${SHORT[q.kind]}${q.hole ? ' (lubang)' : ''}</button>`,
          )
          .join('')
      : `<p class="hint">Belum ada bagian. Tambahkan bentuk dasar.</p>`;
    $$<HTMLButtonElement>('[data-add]', host).forEach((b) => (b.disabled = parts.length >= MAX));
    $('#tb-edit', host)!.hidden = !p;
    if (!p) return;
    syncing = true;
    const lbl: Record<Kind, [string, string, string, string]> = {
      rect: ['x pojok kiri bawah', 'y pojok kiri bawah', 'Lebar', 'Tinggi'],
      tri: ['x tengah alas', 'y tengah alas', 'Alas', 'Tinggi'],
      circ: ['x pusat', 'y pusat', 'Jari-jari R', ''],
      semi: ['x pusat (tengah diameter)', 'y pusat (tengah diameter)', 'Jari-jari R', ''],
    };
    const L = lbl[p.kind];
    (['x', 'y', 'a', 'b'] as const).forEach((k, i) => {
      put(host, `#tb-${k}-l`, L[i]);
      $(`#tb-${k}`, host)?.setAttribute('aria-label', `${L[i]} bagian ${sel + 1}`);
    });
    (['x', 'y', 'a', 'b', 'c'] as const).forEach((k) => {
      const inp = $<HTMLInputElement>(`#tb-${k}`, host)!;
      inp.value = String(p[k]);
    });
    $('#tb-b-w', host)!.hidden = p.kind === 'circ' || p.kind === 'semi';
    $('#tb-c-w', host)!.hidden = p.kind !== 'tri';
    $('#tb-rot-w', host)!.hidden = p.kind !== 'tri' && p.kind !== 'semi';
    $$('#tb-rot button', host).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === p.rot)));
    $<HTMLInputElement>('#tb-hole', host)!.checked = p.hole;
    put(
      host,
      '#tb-edit-h',
      `${icon('edit_note')}Mengatur bagian ${sel + 1}: ${NAME[p.kind].toLowerCase()}${p.hole ? ' (lubang)' : ''}. Seret titik bulat di gambar untuk memindahkannya.`,
    );
    read();
    syncing = false;
  }

  function onDrag(id: string, w: V2, phase: 'start' | 'move' | 'end') {
    const p = parts[sel];
    if (id !== 'ref' || !p || mode !== 'susun') return;
    if (phase === 'start') {
      dragOff = sub([p.x, p.y], w);
      dragging = true;
      return;
    }
    // keyboard mengirim 'end' tanpa 'start': posisi baru langsung
    const target = dragging ? add(w, dragOff) : w;
    p.x = Math.round(target[0] * 2) / 2;
    p.y = Math.round(target[1] * 2) / 2;
    dragged = performance.now();
    if (phase === 'end') dragging = false;
    syncCtrls();
    edited();
  }

  /* ---------- gambar ---------- */

  function draw() {
    const T = total();
    if (mode === 'susun') drawBuild(T);
    else drawHang(T);
    paintRead(T);
    paintStatus();
    if (mode === 'gantung') paintPins();
  }

  function drawBuild(T: ReturnType<typeof total>) {
    const all: V2[] = [[0, 0], ...parts.flatMap(polyOf)];
    if (T.G) all.push(T.G);
    const [bx0, bx1, by0, by1] = bbox(all);
    const span = Math.max(bx1 - bx0, by1 - by0, 4);
    const step = Math.max(1, niceStep(span / 8));
    const x0 = Math.floor(bx0 / step) * step - step;
    const x1 = Math.ceil(bx1 / step) * step + step;
    const y0 = Math.floor(by0 / step) * step - step;
    const y1 = Math.ceil(by1 / step) * step + step;
    const u = 480 / (x1 - x0);
    const items: SceneItem[] = [];
    parts.forEach((p) => {
      if (p.hole) return;
      items.push(p.kind === 'circ' ? { t: 'shape', circle: [[p.x, p.y], p.a] } : { t: 'shape', pts: polyOf(p) });
    });
    parts.forEach((p) => {
      if (!p.hole) return;
      items.push(
        p.kind === 'circ'
          ? { t: 'shape', circle: [[p.x, p.y], p.a], hole: true }
          : { t: 'shape', pts: polyOf(p), hole: true },
      );
    });
    // kertas berpetak (di atas benda, seperti plastik transparan berpetak)
    const every = (x1 - x0) / step > 14 ? 2 : 1;
    for (let k = Math.round(x0 / step); k * step <= x1 + 1e-9; k++) {
      const x = k * step;
      items.push({ t: 'line', a: [x, y0], b: [x, y1], color: 'var(--grid)', width: 1 });
      if (k % every === 0 && Math.abs(x) > 1e-9 && x > x0 + 1e-9 && x < x1 - 1e-9)
        items.push({ t: 'label', p: [x, -13 / u], tex: fmt(x), color: 'var(--onv)', size: 11 });
    }
    for (let k = Math.round(y0 / step); k * step <= y1 + 1e-9; k++) {
      const y = k * step;
      items.push({ t: 'line', a: [x0, y], b: [x1, y], color: 'var(--grid)', width: 1 });
      if (k % every === 0 && Math.abs(y) > 1e-9 && y > y0 + 1e-9 && y < y1 - 1e-9)
        items.push({ t: 'label', p: [-14 / u, y], tex: fmt(y), color: 'var(--onv)', size: 11 });
    }
    items.push(
      { t: 'line', a: [x0, 0], b: [x1, 0], color: 'var(--axis)', width: 1.6 },
      { t: 'line', a: [0, y0], b: [0, y1], color: 'var(--axis)', width: 1.6 },
      { t: 'label', p: [x1 - 30 / u, 12 / u], tex: 'x (cm)', color: 'var(--onv)', size: 12 },
      { t: 'label', p: [30 / u, y1 - 10 / u], tex: 'y (cm)', color: 'var(--onv)', size: 12 },
      { t: 'label', p: [-10 / u, -11 / u], tex: 'O', color: 'var(--onv)', size: 11 },
    );
    // garis tepi bagian terpilih
    const sp = parts[sel];
    if (sp) {
      const poly = polyOf(sp);
      poly.forEach((q, i) =>
        items.push({ t: 'line', a: q, b: poly[(i + 1) % poly.length], color: 'var(--on)', width: 2.4 }),
      );
    }
    T.rows.forEach((q, i) =>
      items.push({ t: 'point', p: q.c, label: String(i + 1), color: parts[i].hole ? 'var(--bad)' : 'var(--onv)' }),
    );
    if (T.G) {
      items.push(
        { t: 'line', a: T.G, b: [T.G[0], 0], dash: true, color: 'var(--c)', width: 1.6 },
        { t: 'line', a: T.G, b: [0, T.G[1]], dash: true, color: 'var(--c)', width: 1.6 },
        { t: 'cg', p: T.G, label: 'Z' },
      );
    }
    sc.update({
      r: [x0, x1, y0, y1],
      aria: `Kertas berpetak sentimeter berisi ${parts.length} bagian benda. ${T.G ? `Titik berat gabungan di ${ptTxt(T.G)} sentimeter.` : 'Titik berat belum terdefinisi.'}`,
      items,
      handles: sp
        ? [{ id: 'ref', p: [sp.x, sp.y], label: `Posisi bagian ${sel + 1} (${NAME[sp.kind]}); panah untuk menggeser` }]
        : [],
    });
  }

  function drawHang(T: ReturnType<typeof total>) {
    if (!pin || !T.G) {
      sc.update({ r: [-1, 1, -1, 1], aria: 'Belum ada benda untuk digantung', items: [], handles: [] });
      return;
    }
    const pp = pin;
    const W = (q: V2): V2 => rotate(sub(q, pp), phi);
    const bp = bodyPts(phi);
    const reach = Math.max(...bp.map((q) => len(q)));
    const bobY = -reach * 1.1;
    const v0 = hangView ?? pad(bbox(bp));
    const view: [number, number, number, number] = [
      v0[0],
      v0[1],
      Math.min(v0[2], bobY - reach * 0.08),
      Math.max(v0[3], reach * 0.15),
    ];
    const u = 480 / (view[1] - view[0]);
    const items: SceneItem[] = [{ t: 'ceiling', y: view[3] - 4 / u, x0: -reach * 0.3, x1: reach * 0.3 }];
    items.push({ t: 'line', a: [0, view[3] - 4 / u], b: [0, 0], color: 'var(--onv)', width: 2.5 });
    parts.forEach((p) => {
      if (p.hole) return;
      items.push(
        p.kind === 'circ' ? { t: 'shape', circle: [W([p.x, p.y]), p.a] } : { t: 'shape', pts: polyOf(p).map(W) },
      );
    });
    parts.forEach((p) => {
      if (!p.hole) return;
      items.push(
        p.kind === 'circ'
          ? { t: 'shape', circle: [W([p.x, p.y]), p.a], hole: true }
          : { t: 'shape', pts: polyOf(p).map(W), hole: true },
      );
    });
    // garis yang sudah digambar di benda (ikut berputar bersama benda)
    lines.forEach((l, i) => {
      const d = sub(T.G!, l.p);
      const ud = mul(d, 1 / len(d));
      const ts = parts.flatMap(polyOf).map((q) => dot(sub(q, l.p), ud));
      const a = add(l.p, mul(ud, Math.min(...ts)));
      const b = add(l.p, mul(ud, Math.max(...ts)));
      items.push({ t: 'line', a: W(a), b: W(b), color: LINE_COL[i % 3], width: 2.4 });
      items.push({
        t: 'label',
        p: add(geom.lerp(W(a), W(b), 0.82), mul(geom.perp(geom.unit(sub(W(b), W(a)))), 0.06 * reach)),
        tex: `garis ${i + 1}`,
        color: LINE_COL[i % 3],
        size: 12,
      });
    });
    // benang bandul + beban
    items.push(
      { t: 'line', a: [0, 0], b: [0, bobY], dash: true, color: 'var(--onv)', width: 1.6 },
      { t: 'shape', circle: [[0, bobY], reach * 0.035], tint: false },
    );
    pinPts().forEach((q) => items.push({ t: 'point', p: W(q.p), label: q.name, color: 'var(--onv)' }));
    items.push({ t: 'pivot', p: [0, 0], kind: 'poros' });
    const X = cgFromLines();
    if (X) items.push({ t: 'cg', p: W(X), label: 'Z' });
    sc.update({
      r: view,
      aria: `Benda digantung dari titik ${pinName} dengan benang bandul tegak. ${lines.length} garis tegak sudah digambar${X ? '; perpotongannya adalah titik berat' : ''}.`,
      items,
      handles: [],
    });
  }

  /** Perpotongan dua garis tegak pertama yang tidak sejajar (koordinat benda). */
  function cgFromLines(): V2 | null {
    const G = total().G;
    if (!G || lines.length < 2) return null;
    for (let i = 0; i < lines.length; i++)
      for (let j = i + 1; j < lines.length; j++) {
        const X = intersect(lines[i].p, sub(G, lines[i].p), lines[j].p, sub(G, lines[j].p));
        if (X) return X;
      }
    return null;
  }

  function paintPins() {
    const pts = pinPts();
    put(
      host,
      '#tb-pins',
      pts
        .map(
          (q) =>
            `<button type="button" class="chip" data-pin="${q.name}" aria-pressed="${pin !== null && len(sub(q.p, pin)) < 1e-6}" aria-label="Gantung dari titik ${q.name} ${ptTxt(q.p)} cm">${q.name}</button>`,
        )
        .join('') || `<p class="hint">Benda belum punya luas positif.</p>`,
    );
  }

  function paintRead(T: ReturnType<typeof total>) {
    const n = (v: number) => fmtTex(v, { dec: 3, trim: true });
    const rows = T.rows
      .map(
        (q, i) =>
          `<tr><td>${i + 1} · ${SHORT[parts[i].kind]}${parts[i].hole ? ' (lubang)' : ''}</td><td>${tex(n(q.A))}</td><td>${tex(n(q.c[0]))}</td><td>${tex(n(q.c[1]))}</td></tr>`,
      )
      .join('');
    const table = `<div class="tbl-wrap tb-tbl"><table class="tbl compact"><thead><tr><th scope="col">Bagian</th><th scope="col">${tex(r`A_i\,(\mathrm{cm^2})`)}</th><th scope="col">${tex(r`x_i\,(\mathrm{cm})`)}</th><th scope="col">${tex(r`y_i\,(\mathrm{cm})`)}</th></tr></thead><tbody>${rows}<tr><td><b>Jumlah</b></td><td>${tex(n(T.A))}</td><td></td><td></td></tr></tbody></table></div>`;
    const sum = (k: 0 | 1) =>
      T.rows
        .map((q, i) => {
          const s = q.A < 0 ? '-' : i ? '+' : '';
          return `${s}(${n(Math.abs(q.A))})(${n(q.c[k])})`;
        })
        .join('');
    const den = T.rows.map((q, i) => (q.A < 0 ? '-' : i ? '+' : '') + n(Math.abs(q.A))).join('');
    let f: string;
    if (T.G && parts.length) {
      f =
        formula(r`x_0 = \dfrac{\Sigma A_i x_i}{\Sigma A_i} = \dfrac{${sum(0)}}{${den}} = ${n(T.G[0])}\un{cm}`) +
        formula(r`y_0 = \dfrac{\Sigma A_i y_i}{\Sigma A_i} = \dfrac{${sum(1)}}{${den}} = ${n(T.G[1])}\un{cm}`);
    } else
      f = `<div class="lab-status bad">${icon('error')}Luas total ${tex(r`\Sigma A_i \le 0`)}: titik berat tidak terdefinisi.</div>`;
    const X = mode === 'gantung' ? cgFromLines() : null;
    put(
      host,
      '#tb-read',
      table +
        f +
        `<p class="hint">${icon('info')}<span>Segitiga: ${tex(r`\tfrac13 t`)} dari alas · setengah lingkaran: ${tex(r`\tfrac{4R}{3\pi}`)} dari diameter · lubang: luas negatif.</span></p>` +
        (X
          ? `<div class="lab-status ok">${icon('check_circle')}Perpotongan garis: ${ptTxt(X)} cm, sama dengan hasil ${tex(r`\Sigma A_i x_i/\Sigma A_i`)}.</div>`
          : ''),
    );
  }

  function paintStatus() {
    const st = $('#tb-status', host)!;
    const T = total();
    let cls = '';
    let msg: string;
    if (note) {
      cls = 'bad';
      msg = icon('warning') + note;
    } else if (!T.G) {
      cls = 'bad';
      msg = icon('error') + 'Tambahkan bagian padat: luas total harus positif.';
    } else if (mode === 'susun') {
      const inside = inBody(T.G);
      msg = `${icon('my_location')}Titik berat Z ${ptTxt(T.G)} cm${inside ? '' : ' — di luar bahan benda!'}`;
      cls = '';
    } else if (raf) {
      msg = `${icon('autorenew')}Benda berayun di titik ${pinName}…`;
    } else if (lines.length < 2) {
      msg = `${icon('touch_app')}Garis tegak dari titik ${pinName} sudah digambar. Gantung dari titik lain.`;
    } else {
      cls = 'ok';
      msg = `${icon('check_circle')}${lines.length} garis tegak berpotongan di satu titik: titik berat Z.`;
    }
    st.className = 'lab-status ' + cls;
    st.innerHTML = msg;
  }

  syncCtrls();
  draw();
  return () => {
    alive = false;
    cancelAnimationFrame(raf);
  };
}
