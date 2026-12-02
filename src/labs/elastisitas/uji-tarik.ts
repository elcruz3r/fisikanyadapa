/**
 * Lab uji tarik virtual: kawat dijepit di kiri dan ditarik gaya F ke kanan
 * (kendali beban). E, tegangan luluh, dan tegangan patah diambil dari tabel
 * bahan (content/elastisitas/bahan.ts, nilai pendekatan). Bentuk kurva di
 * luar batas elastis adalah MODEL ilustratif:
 * - bahan ulet: linear sampai σ_luluh, lalu pengerasan regangan
 *   σ = σ_y + (σ_p − σ_y)(1 − (1 − t)³) sampai σ_patah pada regangan ε_putus;
 * - bahan getas (luluh null): linear sampai patah;
 * - karet: kurva S, σ = E(ε − cε² + dε³), patah pada ε = 5 (500%).
 * Beban dilepas dari daerah plastis → garis turun sejajar garis elastis,
 * menyisakan regangan permanen.
 */
import { bahan, type Bahan } from '../../content/elastisitas/bahan';
import { $, reducedMotion } from '../../core/dom';
import { icon } from '../../core/icons';
import { mountPlot, type Annot, type Pt, type Region, type Series } from '../../core/plot';
import type { SceneItem } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { tex } from '../../core/tex';
import { bindSeg, bindSliders, ctrlCard, readRow, seg, slider, toggle } from '../../core/ui';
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
const TOL = 1e-9;

const MATS = ['baja', 'tembaga', 'aluminium', 'kuningan', 'kaca', 'nilon', 'karet'];
/** Regangan saat putus untuk bahan ulet (MODEL ilustratif, bukan nilai tabel). */
const EPS_PUTUS: Record<string, number> = { baja: 0.2, tembaga: 0.35, aluminium: 0.15, kuningan: 0.3 };
/**
 * Eksponen pengerasan p pada σ = σ_y + (σ_p − σ_y)(1 − (1 − t)^p) (MODEL). Tembaga dikalibrasi agar
 * kurvanya melewati titik P (ε = 5×10⁻³; σ = 132 MPa) seperti contoh soal elastisitas-kurva-07.
 */
const HARD: Record<string, number> = { baja: 3, aluminium: 3, kuningan: 3 };
const P07 = { e: 5e-3, s: 132e6 };
function hardP(id: string, sy: number, su: number, ey: number, eu: number): number {
  if (id !== 'tembaga') return HARD[id] ?? 3;
  return Math.log(1 - (P07.s - sy) / (su - sy)) / Math.log(1 - (P07.e - ey) / (eu - ey));
}
/** Regangan putus model karet. */
const KARET_EU = 5;
const KARET_C = 0.3;

type Kind = 'ulet' | 'getas' | 'karet';

interface Model {
  b: Bahan;
  kind: Kind;
  E: number;
  sy: number | null;
  su: number;
  ey: number;
  eu: number;
  /** σ(ε) pada pembebanan pertama (monoton). */
  sig: (e: number) => number;
  /** ε(σ) pada pembebanan pertama. */
  eps: (s: number) => number;
}

function model(id: string): Model {
  const b = bahan(id);
  const E = b.E;
  const su = b.patah;
  if (id === 'karet') {
    // σ = E(ε − cε² + dε³) dengan σ(ε_u) = σ_patah; monoton bila c² < 3d
    const eu = KARET_EU;
    const c = KARET_C;
    const d = (su / E - eu + c * eu * eu) / eu ** 3;
    const ok = c * c < 3 * d;
    const sig = ok ? (e: number) => E * (e - c * e * e + d * e ** 3) : (e: number) => E * e;
    const euUse = ok ? eu : su / E;
    const eps = (s: number) => {
      if (s <= 0) return 0;
      let lo = 0;
      let hi = euUse;
      for (let i = 0; i < 60; i++) {
        const m = (lo + hi) / 2;
        if (sig(m) < s) lo = m;
        else hi = m;
      }
      return (lo + hi) / 2;
    };
    return { b, kind: 'karet', E, sy: null, su, ey: euUse, eu: euUse, sig, eps };
  }
  if (b.luluh === null || !EPS_PUTUS[id]) {
    const eu = su / E;
    return { b, kind: 'getas', E, sy: null, su, ey: eu, eu, sig: (e) => E * e, eps: (s) => s / E };
  }
  const sy = b.luluh;
  const ey = sy / E;
  const eu = EPS_PUTUS[id];
  const p = hardP(id, sy, su, ey, eu);
  return {
    b,
    kind: 'ulet',
    E,
    sy,
    su,
    ey,
    eu,
    sig: (e) => {
      if (e <= ey) return E * e;
      const t = Math.min(1, (e - ey) / (eu - ey));
      return sy + (su - sy) * (1 - (1 - t) ** p);
    },
    eps: (s) => {
      if (s <= sy) return s / E;
      const q = Math.min(1, (s - sy) / (su - sy));
      return ey + (eu - ey) * (1 - (1 - q) ** (1 / p));
    },
  };
}

/** Angka "bagus" 1, 2, 5 × 10ⁿ di atas x. */
function niceUp(x: number): number {
  const p = 10 ** Math.floor(Math.log10(x));
  const m = x / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

/** Panjang tampilan relatif (dibesar-besarkan, tidak berskala). */
const vis = (e: number) => 0.55 * Math.pow(Math.max(0, e) / KARET_EU, 0.3);

interface Cfg {
  mat: string;
  L0: number;
  d: number;
  F: number;
  zoom?: boolean;
  /** Setelah dibebani F, beban dilepas lagi ke nol (memperlihatkan regangan permanen). */
  unload?: boolean;
}

export function mount(outer: HTMLElement): () => void {
  const host = document.createElement('div');
  outer.append(host);

  let mat = 'baja';
  let M = model(mat);
  let L0 = 2;
  let dmm = 1;
  let F = 0;
  let sMax = 0;
  let epsP = 0;
  let eNow = 0;
  let broken = false;
  let brokeAt = 0;
  let zoom = false;
  let ghost = false;
  let path: Pt[] = [[0, 0]];
  let raf = 0;
  let snapRaf = 0;
  let rampTarget = 0;
  let rampRate = 0;
  let rampAfter: (() => void) | null = null;
  let lastT = 0;

  labLayout(host, {
    stage: `<div id="ut-scene"></div>
      <div class="simbar" role="group" aria-label="Kendali beban">
        <button class="btn tonal sm" type="button" id="ut-add">${icon('add')}Tambah beban</button>
        <button class="btn tonal sm" type="button" id="ut-sub">${icon('remove')}Kurangi</button>
        <button class="btn fill sm" type="button" id="ut-auto">${icon('play_arrow')}Tarik sampai putus</button>
        <button class="btn tonal sm" type="button" id="ut-off">${icon('expand')}Lepas beban</button>
        <button class="btn text sm" type="button" id="ut-new">${icon('replay')}Kawat baru</button>
      </div>
      <div class="lab-status" id="ut-status" aria-live="polite"></div>
      <div id="ut-plot" style="margin-top:8px"></div>
      <p class="hint">${icon('info')}<span>Pemanjangan kawat di gambar dibesar-besarkan dan tidak berskala; angka di panel adalah nilai sebenarnya. E, tegangan luluh, dan tegangan patah dari tabel bahan (nilai pendekatan). Bentuk kurva plastis dan regangan saat putus adalah model sederhana.</span></p>`,
    panel:
      ctrlCard(
        'tune',
        'Kawat uji',
        seg(
          'ut-mat',
          'Bahan',
          MATS.map((id) => ({ value: id, label: bahan(id).nama })),
          mat,
        ) +
          `<p class="hint" id="ut-matinfo"></p>` +
          slider({
            id: 'ut-L',
            label: `Panjang awal ${tex('L_0')}`,
            aria: 'Panjang awal kawat',
            min: 0.5,
            max: 5,
            step: 0.1,
            value: L0,
            unit: 'm',
          }) +
          slider({
            id: 'ut-d',
            label: `Diameter ${tex('d')}`,
            aria: 'Diameter kawat',
            min: 0.2,
            max: 5,
            step: 0.1,
            value: dmm,
            unit: 'mm',
          }),
      ) +
      ctrlCard(
        'weight',
        'Beban',
        slider({
          id: 'ut-F',
          label: `Gaya tarik ${tex('F')}`,
          aria: 'Gaya tarik pada kawat',
          min: 0,
          max: 500,
          step: 2,
          value: 0,
          unit: 'N',
        }) +
          seg(
            'ut-zoom',
            'Skala sumbu regangan',
            [
              { value: 'penuh', label: 'Sampai putus' },
              { value: 'elastis', label: 'Perbesar daerah elastis' },
            ],
            'penuh',
          ) +
          toggle('ut-ghost', 'Tampilkan kurva acuan bahan', false),
      ) +
      `<div class="ctrl"><h4>${icon('calculate')}Perhitungan</h4><div id="ut-read" class="readout"></div></div>`,
    observe: [
      r`Bebani kawat baja sedikit demi sedikit lalu lepas sebelum melewati batas elastis. Apakah kawat kembali ke panjang semula? Ulangi setelah masuk daerah plastis: ke mana grafik turun?`,
      r`Ganti diameter kawat dengan bahan yang sama. Mengapa gaya patah berubah, tetapi tegangan patah dan kemiringan grafik $\sigma$–$\varepsilon$ tetap?`,
      r`Bandingkan kaca, tembaga, dan karet. Mana yang paling kaku, mana yang ulet, dan mana yang getas?`,
    ],
    presets: [
      {
        label: 'Contoh tegangan-04: kawat baja 2 m, d = 2 mm, beban 50 kg',
        ex: 'elastisitas-tegangan-04',
        apply: () => preset({ mat: 'baja', L0: 2, d: 2, F: 500, zoom: true }),
      },
      {
        label: 'Contoh tegangan-06: diameter minimum untuk beban 100 kg',
        ex: 'elastisitas-tegangan-06',
        apply: () =>
          preset({
            mat: 'baja',
            L0: 2,
            d: Math.sqrt((4 * 1000) / (Math.PI * bahan('baja').luluh!)) * 1e3,
            F: 1000,
            zoom: true,
          }),
      },
      {
        label: 'Contoh kurva-01: uji tarik baja sampai putus',
        ex: 'elastisitas-kurva-01',
        apply: () => preset({ mat: 'baja', L0: 1, d: 1, F: Infinity }),
      },
      {
        label: 'Contoh kurva-07: tembaga ditarik ke P lalu beban dilepas',
        ex: 'elastisitas-kurva-07',
        apply: () => preset({ mat: 'tembaga', L0: 2, d: 1, F: P07.s * Math.PI * 0.25e-6, unload: true, zoom: true }),
      },
    ],
    reset: () => preset({ mat: 'baja', L0: 2, d: 1, F: 0 }),
  });

  const sc = mountScene($('#ut-scene', host)!, { items: [] }, { fbdToggle: true, zoom: false });
  const pl = mountPlot($('#ut-plot', host)!, { x: { label: r`\varepsilon` }, y: { label: r`\sigma` }, series: [] });
  const inp = (id: string) => $<HTMLInputElement>('#' + id, host)!;

  bindSliders(host, (v, id) => {
    if (id === 'ut-L') L0 = v['ut-L'];
    else if (id === 'ut-d') {
      dmm = v['ut-d'];
      newSpecimen(true);
    } else if (id === 'ut-F') {
      stopRamp();
      moveTo(v['ut-F']);
    }
    draw();
  });
  bindSeg(host, 'ut-mat', (v) => {
    mat = v;
    M = model(mat);
    newSpecimen(true);
    draw();
  });
  bindSeg(host, 'ut-zoom', (v) => {
    zoom = v === 'elastis';
    draw();
  });
  inp('ut-ghost').addEventListener('change', () => {
    ghost = inp('ut-ghost').checked;
    draw();
  });

  const area = () => (Math.PI * (dmm * 1e-3) ** 2) / 4;
  const Fpatah = () => M.su * area();
  const Fstep = () => niceUp(Fpatah() / 20) / 2;

  /** Atur jangkauan slider F menurut gaya patah kawat ini. */
  function fitSliderF() {
    const el = inp('ut-F');
    const max = niceUp(Fpatah() * 1.15);
    const step = niceUp(max / 250);
    el.max = String(max);
    el.step = String(step / 2 >= 1 ? step / 2 : step);
    if (F > max) F = max;
  }

  /** Tampilkan nilai keadaan (bukan nilai slider yang dibulatkan ke step). */
  function syncOut(id: string, val: number, unit: string, o: Parameters<typeof fmt>[1] = {}) {
    const el = inp(id);
    el.value = String(val);
    const txt = fmt(val, o) + ' ' + unit;
    const out = host.querySelector(`#${id}-o`);
    if (out) out.textContent = txt;
    el.setAttribute('aria-valuetext', txt);
    const min = Number(el.min);
    const max = Number(el.max);
    el.style.setProperty('--fill', ((Math.min(max, val) - min) / (max - min || 1)) * 100 + '%');
  }

  /** Pasang kawat baru (bahan/diameter berubah). Bila `keep`, beban sekarang langsung dipasang lagi. */
  function newSpecimen(keep: boolean) {
    stopRamp();
    cancelAnimationFrame(snapRaf);
    snapRaf = 0;
    broken = false;
    sMax = 0;
    epsP = 0;
    eNow = 0;
    path = [[0, 0]];
    fitSliderF();
    const target = keep ? F : 0;
    F = 0;
    if (target > 0) moveTo(target, false);
  }

  /** Regangan pada tegangan s sepanjang garis bongkar-muat (s ≤ σ_maks yang pernah dicapai). */
  const reloadEps = (s: number) => (M.kind === 'ulet' ? epsP + s / M.E : M.eps(s));

  const push = (e: number, s: number) => {
    path.push([e * 100, s / 1e6]);
    if (path.length > 4000) path = path.filter((_, i) => i % 2 === 0 || i === path.length - 1);
  };

  /** Ubah beban ke Fn dan rekam jejak σ–ε (kendali beban). */
  function moveTo(Fn: number, anim = true) {
    if (broken) return;
    Fn = Math.max(0, Fn);
    const A = area();
    const s0 = F / A;
    const s1 = Fn / A;
    if (s1 >= s0) {
      const sA = Math.min(s1, Math.max(s0, sMax));
      if (sA > s0) {
        const n = M.kind === 'ulet' ? 1 : 40;
        for (let i = 1; i <= n; i++) {
          const s = s0 + ((sA - s0) * i) / n;
          push(reloadEps(s), s);
        }
      }
      if (s1 > sMax) {
        const sTop = Math.min(s1, M.su);
        const e0 = M.eps(Math.max(s0, sMax));
        const e1 = M.eps(sTop);
        const n = Math.max(
          2,
          Math.ceil(((e1 - e0) / M.eu) * 160),
          Math.ceil(((sTop - Math.max(s0, sMax)) / M.su) * 60),
        );
        for (let i = 1; i <= n; i++) {
          const e = e0 + ((e1 - e0) * i) / n;
          push(e, i === n ? sTop : M.sig(e));
        }
        sMax = sTop;
        if (M.kind === 'ulet' && sTop > (M.sy ?? Infinity)) epsP = M.eps(sTop) - sTop / M.E;
        if (s1 >= M.su * (1 - TOL)) {
          F = Fn;
          eNow = M.eu;
          snap(anim);
          return;
        }
      }
    } else {
      const n = M.kind === 'ulet' ? 1 : 40;
      for (let i = 1; i <= n; i++) {
        const s = s0 + ((s1 - s0) * i) / n;
        push(reloadEps(s), s);
      }
    }
    F = Fn;
    eNow = F > 0 || epsP > 0 ? reloadEps(F / A) : 0;
  }

  /* ---------- animasi ---------- */

  function stopRamp() {
    cancelAnimationFrame(raf);
    raf = 0;
    rampAfter = null;
    paintAuto();
  }

  /** Naikkan/turunkan beban bertahap ke target dengan laju (N/s). */
  function ramp(target: number, dur: number, after: (() => void) | null = null) {
    stopRamp();
    if (broken) return;
    if (reducedMotion() || dur <= 0) {
      moveTo(target, true);
      draw();
      after?.();
      return;
    }
    rampTarget = target;
    rampRate = Math.max(Math.abs(target - F) / dur, 1e-9);
    rampAfter = after;
    lastT = performance.now();
    raf = requestAnimationFrame(tickRamp);
    paintAuto();
  }

  function tickRamp(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const dir = Math.sign(rampTarget - F);
    let next = F + dir * rampRate * dt;
    if ((dir > 0 && next >= rampTarget) || (dir < 0 && next <= rampTarget) || dir === 0) next = rampTarget;
    moveTo(next, true);
    draw();
    if (!broken && next !== rampTarget) raf = requestAnimationFrame(tickRamp);
    else {
      const a = rampAfter;
      rampAfter = null;
      paintAuto();
      a?.();
    }
  }

  /** Kawat putus: potongan kanan + penjepit terlempar, potongan kiri memendek (pegas balik elastis). */
  function snap(anim: boolean) {
    broken = true;
    stopRamp();
    brokeAt = performance.now();
    if (!anim || reducedMotion()) {
      brokeAt = -1e9;
      return;
    }
    const tick = () => {
      draw();
      if (performance.now() - brokeAt < 1400) snapRaf = requestAnimationFrame(tick);
      else snapRaf = 0;
    };
    snapRaf = requestAnimationFrame(tick);
  }

  function paintAuto() {
    const b = $('#ut-auto', host);
    if (!b) return;
    const on = raf !== 0 && rampTarget > F;
    b.innerHTML = on ? `${icon('pause')}Jeda` : `${icon('play_arrow')}Tarik sampai putus`;
  }

  /* ---------- tombol ---------- */

  $('#ut-add', host)!.addEventListener('click', () => ramp(F + Fstep(), 0.35));
  $('#ut-sub', host)!.addEventListener('click', () => ramp(Math.max(0, F - Fstep()), 0.35));
  $('#ut-off', host)!.addEventListener('click', () => ramp(0, 0.8));
  $('#ut-auto', host)!.addEventListener('click', () => {
    if (raf && rampTarget > F) {
      stopRamp();
      draw();
      return;
    }
    ramp(Fpatah(), Math.max(1.5, 6 * (1 - F / Fpatah())));
  });
  $('#ut-new', host)!.addEventListener('click', () => {
    F = 0;
    newSpecimen(false);
    draw();
  });

  function preset(c: Cfg) {
    stopRamp();
    mat = c.mat;
    M = model(mat);
    L0 = c.L0;
    dmm = c.d;
    zoom = !!c.zoom;
    host
      .querySelectorAll<HTMLButtonElement>('#ut-mat button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === mat)));
    host
      .querySelectorAll<HTMLButtonElement>('#ut-zoom button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === (zoom ? 'elastis' : 'penuh'))));
    F = 0;
    newSpecimen(false);
    const target = Math.min(c.F, Fpatah());
    draw();
    if (target <= 0) return;
    ramp(target, Math.min(3, 0.8 + 3 * (target / Fpatah())), c.unload ? () => ramp(0, 1) : null);
  }

  /* ---------- gambar ---------- */

  function draw() {
    const Lv0 = 1.6 + 0.3 * L0;
    const y = 0;
    const wpx = 2 + 1.2 * dmm;
    const col = broken ? 'var(--fF)' : M.kind === 'ulet' && sMax > M.sy! * (1 + TOL) ? 'var(--fa)' : 'var(--c)';
    const items: SceneItem[] = [{ t: 'wall', x: 0, y0: -0.55, y1: 0.55, side: 'left' }];
    const xe = Lv0 * (1 + vis(eNow));
    const grip = (x: number) =>
      items.push(
        { t: 'block', c: [x + 0.17, y], w: 0.34, h: 0.46, tint: false },
        { t: 'pivot', p: [x, y], kind: 'poros' },
      );
    if (!broken) {
      // leher (necking) mendekati titik putus pada bahan ulet
      const neck = M.kind === 'ulet' && eNow > M.ey ? Math.max(0, (eNow - M.ey) / (M.eu - M.ey) - 0.55) / 0.45 : 0;
      if (neck > 0) {
        const xm = 0.6 * xe;
        const h = 0.08 * xe;
        items.push(
          { t: 'line', a: [0, y], b: [xm - h, y], color: col, width: wpx },
          { t: 'line', a: [xm - h, y], b: [xm + h, y], color: col, width: Math.max(1.2, wpx * (1 - 0.6 * neck)) },
          { t: 'line', a: [xm + h, y], b: [xe, y], color: col, width: wpx },
        );
      } else items.push({ t: 'line', a: [0, y], b: [xe, y], color: col, width: wpx });
      grip(xe);
      if (F > 0)
        items.push({
          t: 'force',
          at: [xe + 0.34, y],
          vec: [0.3 + 0.8 * Math.min(1, F / Fpatah()), 0],
          kind: 'F',
          label: '{F}',
        });
      // penanda panjang awal dan ukuran
      items.push({ t: 'line', a: [Lv0, -0.32], b: [Lv0, 0.36], dash: true, color: 'var(--ol)', width: 1.3 });
      items.push({ t: 'dim', a: [0, -0.32], b: [Lv0, -0.32], label: `L_0 = ${fmtTex(L0)}\\un{m}`, off: -6 });
      if (eNow > 0)
        items.push({
          t: 'dim',
          a: [Lv0, 0.36],
          b: [xe, 0.36],
          label: `\\Delta L = ${dlTex(eNow * L0)}`,
          off: 6,
        });
    } else {
      // potongan kiri: memendek ke regangan permanen (pegas balik elastis)
      const tt = (performance.now() - brokeAt) / 1000;
      const xb = 0.6 * Lv0 * (1 + vis(M.eu));
      const left = 0.6 * Lv0 * (1 + vis(M.kind === 'ulet' ? M.eu - M.su / M.E : 0));
      const k = Math.min(1, tt / 0.12);
      const xl = xb + (left - xb) * k;
      items.push({ t: 'line', a: [0, y], b: [xl, y], color: col, width: wpx });
      const rightLen = 0.4 * Lv0 * (1 + vis(M.eu));
      const shift = tt < 3 ? 14 * tt * tt : 99;
      const x0r = xb + 0.06 + shift;
      if (x0r < 7) {
        items.push({ t: 'line', a: [x0r, y], b: [x0r + rightLen, y], color: col, width: wpx });
        grip(x0r + rightLen);
      }
      items.push({ t: 'label', p: [xb + 0.05, 0.38], tex: r`\text{putus!}`, color: 'var(--fF)', size: 14 });
      items.push({ t: 'line', a: [Lv0, -0.32], b: [Lv0, 0.3], dash: true, color: 'var(--ol)', width: 1.3 });
      items.push({ t: 'dim', a: [0, -0.32], b: [Lv0, -0.32], label: `L_0 = ${fmtTex(L0)}\\un{m}`, off: -6 });
    }
    sc.update({
      w: vw($('#ut-scene', host)),
      r: [-0.45, 6.6, -1.15, 0.95],
      aria: `Kawat ${M.b.nama.toLowerCase()} panjang ${fmt(L0)} meter, diameter ${fmt(dmm)} milimeter, ditarik gaya ${fmt(F)} newton${broken ? '; kawat putus' : `; pertambahan panjang ${fmt(eNow * L0 * 1000)} milimeter`}`,
      items,
    });
    drawPlot();
    paintRead();
    syncOut('ut-F', F, 'N');
    syncOut('ut-d', dmm, 'mm');
    syncOut('ut-L', L0, 'm');
    for (const id of ['ut-F', 'ut-add', 'ut-sub', 'ut-auto', 'ut-off'])
      $<HTMLButtonElement | HTMLInputElement>('#' + id, host)!.disabled = broken;
    ($('#ut-zoom', host)!.closest('.field') as HTMLElement).hidden = M.kind !== 'ulet';
  }

  /** ΔL dalam satuan yang enak dibaca (mm atau m). */
  function dlTex(dl: number): string {
    return dl < 1 ? `${fmtTex(dl * 1000)}\\un{mm}` : `${fmtTex(dl)}\\un{m}`;
  }

  function drawPlot() {
    const z = zoom && M.kind === 'ulet';
    // mode perbesar: cukup lebar untuk daerah elastis dan jejak yang sudah dilalui
    const eMax = Math.max(...path.map((q) => q[0]));
    const xmax = z ? Math.min(M.eu * 100 * 1.08, Math.max(M.ey * 100 * 3, eMax * 1.3)) : M.eu * 100 * 1.08;
    const ymax = ((z ? Math.min(M.su, Math.max(M.sy! * 1.5, sMax * 1.1)) : M.su) / 1e6) * 1.12;
    const regions: Region[] = [];
    const annots: Annot[] = [];
    if (M.kind === 'ulet') {
      regions.push(
        { x0: 0, x1: M.ey * 100, label: z ? 'elastis' : '', color: 'var(--ok)' },
        { x0: M.ey * 100, x1: M.eu * 100, label: 'plastis', color: 'var(--fa)' },
      );
      annots.push({
        x: M.ey * 100,
        y: M.sy! / 1e6,
        label: r`\text{batas elastis}`,
        color: 'var(--ok)',
        dx: 52,
        dy: 14,
      });
    } else {
      regions.push({
        x0: 0,
        x1: M.eu * 100,
        label: M.kind === 'karet' ? 'elastis (tidak linear)' : 'elastis',
        color: 'var(--ok)',
      });
    }
    if (!z) annots.push({ x: M.eu * 100, y: M.su / 1e6, label: r`\text{patah}`, color: 'var(--fF)', dx: -30, dy: -16 });
    const last = path[path.length - 1];
    if (!broken && (F > 0 || epsP > 0)) annots.push({ x: last[0], y: last[1], label: '', color: 'var(--c)' });
    const series: Series[] = [];
    if (ghost) {
      const pts: Pt[] = [];
      for (let i = 0; i <= 240; i++) {
        const e = (M.eu * i) / 240;
        pts.push([e * 100, M.sig(e) / 1e6]);
      }
      if (M.kind === 'ulet') pts.splice(1, 0, [M.ey * 100, M.sy! / 1e6]);
      pts.sort((a, b) => a[0] - b[0]);
      series.push({ kind: 'line', pts, dash: true, width: 1.6, color: 'var(--ol)', label: 'kurva acuan (model)' });
    }
    series.push({ kind: 'line', pts: path.slice(), color: 'var(--c)', label: 'jejak uji', width: 3 });
    const pw = vw($('#ut-plot', host));
    pl.update({
      w: pw,
      h: Math.round(pw * 0.62),
      x: { label: r`\varepsilon`, unit: '\\%', min: 0, max: xmax },
      y: { label: r`\sigma`, unit: 'MPa', min: 0, max: ymax },
      series,
      regions,
      annots,
      aria: `Grafik tegangan terhadap regangan kawat ${M.b.nama.toLowerCase()}: tegangan sekarang ${fmt(F / area() / 1e6)} megapascal, regangan ${fmt(eNow * 100)} persen${broken ? ', kawat putus' : ''}`,
    });
  }

  function paintRead() {
    const A = area();
    const s = broken ? M.su : F / A;
    const d = dmm * 1e-3;
    const sy = M.sy;
    const plastic = M.kind === 'ulet' && sMax > sy! * (1 + TOL);
    const onLine = M.kind === 'ulet' && plastic && s < sMax * (1 - 1e-6);
    put(
      host,
      '#ut-matinfo',
      `${icon('info')}<span>${M.b.nama}: E = ${fmt(M.E / 1e9)} GPa, ${sy ? `σ<sub>luluh</sub> ≈ ${fmt(sy / 1e6)} MPa, ` : ''}σ<sub>patah</sub> ≈ ${fmt(M.su / 1e6)} MPa (pendekatan). ${M.kind === 'ulet' ? 'Ulet.' : M.kind === 'karet' ? 'Kurva tidak linear (model).' : M.b.id === 'nilon' ? 'Model: hampir linear sampai putus.' : 'Getas.'}</span>`,
    );
    let html =
      formula(r`A = \tfrac14\pi d^2 = \tfrac14\pi(${fmtTex(d)})^2 = ${fmtTex(A)}\un{m^2}`) +
      formula(r`\sigma = \dfrac{F}{A} = \dfrac{${fmtTex(F)}}{${fmtTex(A)}} = ${fmtTex(s)}\Pa`);
    const e = eNow;
    const dl = e * L0;
    if (broken) {
      html += readRow('Keadaan', 'kawat putus (σ mencapai σ<sub>patah</sub>)');
    } else if (M.kind === 'karet') {
      html +=
        readRow('Regangan ε (dari kurva model)', fmt(e) + ` (${fmt(e * 100)}%)`) +
        formula(r`\Delta L = \varepsilon L_0 = (${fmtTex(e)})(${fmtTex(L0)}) = ${dlTex(dl)}`) +
        readRow('σ/ε (tidak tetap, tidak linear)', e > 0 ? fmt(s / e) + ' Pa' : '—');
    } else if (!plastic) {
      html +=
        formula(
          r`\Delta L = \dfrac{F L_0}{A E} = \dfrac{(${fmtTex(F)})(${fmtTex(L0)})}{(${fmtTex(A)})(${fmtTex(M.E)})} = ${dlTex(dl)}`,
        ) +
        formula(r`\varepsilon = \dfrac{\Delta L}{L_0} = ${fmtTex(e)}`) +
        formula(
          e > 0
            ? r`E = \dfrac{\sigma}{\varepsilon} = \dfrac{${fmtTex(s)}}{${fmtTex(e)}} = ${fmtTex(s / e)}\Pa`
            : r`E = \dfrac{\sigma}{\varepsilon} = ${fmtTex(M.E)}\Pa\ \text{(kemiringan garis)}`,
        );
    } else {
      html +=
        readRow('Regangan ε (dari kurva)', fmt(e) + ` (${fmt(e * 100)}%)`) +
        formula(r`\Delta L = \varepsilon L_0 = (${fmtTex(e)})(${fmtTex(L0)}) = ${dlTex(dl)}`) +
        readRow(
          onLine ? 'Garis bongkar-muat: kemiringan' : 'σ/ε (lebih kecil dari E)',
          onLine ? `E = ${fmt(M.E)} Pa` : fmt(e > 0 ? s / e : NaN) + ' Pa',
        ) +
        formula(
          r`\varepsilon_\text{permanen} = ${fmtTex(epsP)} \;\Rightarrow\; \Delta L_\text{permanen} = ${dlTex(epsP * L0)}`,
        );
    }
    const Fy = sy ? sy * A : NaN;
    const dMin = (lim: number) => Math.sqrt((4 * F) / (Math.PI * lim)) * 1e3;
    html +=
      (broken ? '' : readRow('Panjang akhir L = L₀ + ΔL', fmt(L0 + dl, { sig: 5 }) + ' m')) +
      readRow('Beban setara m = F/g', fmt(F / g) + ' kg') +
      (sy ? readRow('Gaya di batas elastis σ<sub>luluh</sub>·A', fmt(Fy) + ' N') : '') +
      readRow('Gaya patah σ<sub>patah</sub>·A', fmt(M.su * A) + ' N') +
      (F > 0
        ? sy
          ? formula(
              r`d_\text{min} = \sqrt{\dfrac{4F}{\pi\sigma_\text{luluh}}} = \sqrt{\dfrac{4(${fmtTex(F)})}{\pi(${fmtTex(sy)})}} = ${fmtTex(dMin(sy))}\un{mm}`,
            )
          : readRow('Diameter minimum agar tidak putus', fmt(dMin(M.su)) + ' mm')
        : '');
    put(host, '#ut-read', html);

    const st = $('#ut-status', host)!;
    if (broken) {
      st.className = 'lab-status bad';
      st.innerHTML = `${icon('warning')}<span>Kawat putus! σ mencapai tegangan patah ${fmt(M.su / 1e6)} MPa (F = ${fmt(M.su * A)} N). Tekan "Kawat baru".</span>`;
    } else if (M.kind === 'ulet' && plastic) {
      st.className = 'lab-status';
      st.innerHTML =
        F > 0
          ? `${icon('warning')}<span>Daerah plastis: kawat sudah berubah bentuk permanen. Bila beban dilepas, tersisa ΔL = ${fmt(epsP * L0 * 1000)} mm.</span>`
          : `${icon('warning')}<span>Beban sudah dilepas, tetapi kawat tidak kembali ke panjang semula: tersisa ΔL = ${fmt(epsP * L0 * 1000)} mm (deformasi permanen).</span>`;
    } else if (sy && Math.abs(s - sy) <= sy * 1e-6) {
      st.className = 'lab-status ok';
      st.innerHTML = `${icon('check_circle')}<span>Tepat di batas elastis: σ = σ<sub>luluh</sub> = ${fmt(sy / 1e6)} MPa.</span>`;
    } else {
      st.className = 'lab-status ok';
      st.innerHTML = `${icon('check_circle')}<span>${M.kind === 'karet' ? 'Karet meregang elastis (tidak linear)' : 'Daerah elastis'}: bila beban dilepas, kawat kembali ke panjang semula.</span>`;
    }
  }

  fitSliderF();
  draw();
  const unRO = onWidth(host, () => draw());
  return () => {
    unRO();
    cancelAnimationFrame(raf);
    cancelAnimationFrame(snapRaf);
    host.remove();
  };
}
