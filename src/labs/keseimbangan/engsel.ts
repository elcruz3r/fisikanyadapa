/**
 * Lab batang berengsel + tali: batang mendatar berengsel di dinding, ditahan
 * tali miring dari titik tambat x_T ke dinding. Tegangan tali dari Στ = 0
 * terhadap engsel; gaya engsel H, V, dan resultan R dari ΣF = 0. Bila
 * T > T_maks tali putus dan batang berayun jatuh (Στ = Iα terhadap engsel).
 */
import { $, reducedMotion } from '../../core/dom';
import { icon } from '../../core/icons';
import type { SceneItem, V2 } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { tex } from '../../core/tex';
import { bindSliders, ctrlCard, readRow, setSlider, slider } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;
const g = 10;
const DEG = Math.PI / 180;
const EPS = 1e-9;
/** Sudut akhir batang setelah tali putus (bersandar ke dinding). */
const FALL = -80 * DEG;

/** sin/cos dengan pendekatan buku SMA untuk 37° dan 53°. */
function trig(deg: number): { s: number; c: number; approx: boolean } {
  if (deg === 37) return { s: 0.6, c: 0.8, approx: true };
  if (deg === 53) return { s: 0.8, c: 0.6, approx: true };
  return { s: Math.sin(deg * DEG), c: Math.cos(deg * DEG), approx: false };
}

interface Cfg {
  L: number;
  th: number;
  xT: number;
  x: number;
  m: number;
  M: number;
  Tmax: number;
}

export function mount(outer: HTMLElement): () => void {
  // elemen akar baru: listener yang dipasang ke host ikut hilang saat lab diganti
  const host = document.createElement('div');
  outer.append(host);
  let phi = 0;
  let omega = 0;
  let raf = 0;
  let timer = 0;
  let lastT = 0;

  labLayout(host, {
    stage: `<div id="eg-scene"></div><div class="lab-status" id="eg-status" aria-live="polite"></div><p class="hint" id="eg-hint"></p>`,
    panel:
      ctrlCard(
        'tune',
        'Batang & tali',
        slider({
          id: 'eg-L',
          label: `Panjang batang ${tex('L')}`,
          aria: 'Panjang batang',
          min: 1,
          max: 6,
          step: 0.5,
          value: 4,
          unit: 'm',
        }) +
          slider({
            id: 'eg-th',
            label: `Sudut tali dengan batang ${tex('\\theta')}`,
            aria: 'Sudut tali dengan batang',
            min: 10,
            max: 70,
            step: 1,
            value: 37,
            unit: '°',
          }) +
          slider({
            id: 'eg-xT',
            label: `Titik tambat tali dari engsel ${tex('x_T')}`,
            aria: 'Jarak titik tambat tali dari engsel',
            min: 0.5,
            max: 4,
            step: 0.1,
            value: 4,
            unit: 'm',
          }) +
          slider({
            id: 'eg-M',
            label: `Massa batang ${tex('M')}`,
            aria: 'Massa batang',
            min: 0,
            max: 100,
            step: 1,
            value: 10,
            unit: 'kg',
          }) +
          slider({
            id: 'eg-Tmax',
            label: `Kekuatan tali ${tex('T_\\text{maks}')}`,
            aria: 'Tegangan maksimum tali',
            min: 100,
            max: 5000,
            step: 50,
            value: 1000,
            unit: 'N',
          }),
      ) +
      ctrlCard(
        'weight',
        'Beban',
        slider({
          id: 'eg-m',
          label: `Massa beban ${tex('m')}`,
          aria: 'Massa beban',
          min: 0,
          max: 200,
          step: 1,
          value: 20,
          unit: 'kg',
        }) +
          slider({
            id: 'eg-x',
            label: `Posisi beban dari engsel ${tex('x')}`,
            aria: 'Jarak beban dari engsel',
            min: 0,
            max: 4,
            step: 0.1,
            value: 4,
            unit: 'm',
          }),
      ) +
      `<div class="ctrl"><h4>${icon('calculate')}Perhitungan</h4><div id="eg-read" class="readout"></div></div>`,
    observe: [
      r`Perbesar sudut tali $\theta$. Mengapa tegangan tali makin kecil, dan apa yang terjadi pada komponen $H$?`,
      r`Geser beban mendekati engsel. Kapan komponen vertikal gaya engsel $V$ berubah arah?`,
      r`Turunkan $T_\text{maks}$, lalu cari posisi beban terjauh sebelum tali putus. Cocokkan dengan nilai $x_\text{maks}$ di panel.`,
    ],
    presets: [
      {
        label: 'Contoh engsel-01: tegangan tali',
        ex: 'keseimbangan-engsel-01',
        apply: () => preset({ L: 2, th: 30, xT: 2, x: 2, m: 6, M: 4, Tmax: 1000 }),
      },
      {
        label: 'Contoh engsel-02: komponen & resultan gaya engsel',
        ex: 'keseimbangan-engsel-02',
        apply: () => preset({ L: 4, th: 37, xT: 4, x: 4, m: 9, M: 6, Tmax: 1000 }),
      },
      {
        label: 'Contoh engsel-04: batang bermassa + beban di ujung',
        ex: 'keseimbangan-engsel-04',
        apply: () => preset({ L: 3, th: 53, xT: 3, x: 3, m: 15, M: 10, Tmax: 1000 }),
      },
      {
        label: 'Contoh engsel-09: posisi beban terjauh',
        ex: 'keseimbangan-engsel-09',
        apply: () => preset({ L: 4, th: 30, xT: 4, x: 2, m: 30, M: 10, Tmax: 400 }),
      },
    ],
    reset: () => preset({ L: 4, th: 37, xT: 4, x: 4, m: 20, M: 10, Tmax: 1000 }),
  });

  const sc = mountScene($('#eg-scene', host)!, { items: [] }, { fbdToggle: true, zoom: false });
  const inp = (id: string) => $<HTMLInputElement>('#' + id, host)!;
  let Lcur = 4;
  const read = bindSliders(host, (_v, id) => {
    if (id === 'eg-L') fitL();
    update();
  });

  /** Batas slider posisi mengikuti panjang batang (yang berada di ujung tetap di ujung). */
  function fitL() {
    const L = Number(inp('eg-L').value);
    for (const id of ['eg-x', 'eg-xT']) {
      const el = inp(id);
      const atEnd = Math.abs(Number(el.value) - Lcur) < 1e-9;
      el.max = String(L);
      if (atEnd || Number(el.value) > L) el.value = String(L);
    }
    Lcur = L;
  }

  function preset(c: Cfg) {
    setSlider(host, 'eg-L', c.L);
    setSlider(host, 'eg-th', c.th);
    setSlider(host, 'eg-xT', c.xT);
    setSlider(host, 'eg-x', c.x);
    setSlider(host, 'eg-m', c.m);
    setSlider(host, 'eg-M', c.M);
    setSlider(host, 'eg-Tmax', c.Tmax);
  }

  function physics() {
    const v = read();
    const L = v['eg-L'];
    const th = v['eg-th'];
    const xT = Math.min(v['eg-xT'], L);
    const x = Math.min(v['eg-x'], L);
    const m = v['eg-m'];
    const M = v['eg-M'];
    const Tmax = v['eg-Tmax'];
    const t = trig(th);
    const w = m * g;
    const wb = M * g;
    const T = (w * x + (wb * L) / 2) / (xT * t.s);
    const H = T * t.c;
    const V = w + wb - T * t.s;
    const R = Math.hypot(H, V);
    const ang = Math.atan2(V, H) / DEG;
    const broken = T > Tmax + 1e-9;
    const xMax = w > EPS ? (Tmax * xT * t.s - (wb * L) / 2) / w : NaN;
    const tau0 = -(w * x + (wb * L) / 2); // torsi berat terhadap engsel (berlawanan jarum jam +)
    const I = (M * L * L) / 3 + m * x * x;
    return { L, th, xT, x, m, M, Tmax, t, w, wb, T, H, V, R, ang, broken, xMax, tau0, I };
  }

  function stopAnim() {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    raf = 0;
    timer = 0;
    omega = 0;
  }

  function update() {
    stopAnim();
    phi = 0;
    const p = physics();
    draw();
    if (!p.broken) return;
    if (reducedMotion() || p.I < EPS) {
      phi = FALL;
      draw();
      return;
    }
    timer = window.setTimeout(() => {
      timer = 0;
      lastT = performance.now();
      raf = requestAnimationFrame(tick);
    }, 450);
  }

  /** Batang berayun jatuh terhadap engsel: α = τ cos φ / I. */
  function tick(now: number) {
    raf = 0;
    const p = physics();
    let left = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    let done = false;
    while (left > 1e-9 && !done) {
      const dt = Math.min(1 / 240, left);
      left -= dt;
      omega += ((p.tau0 * Math.cos(phi)) / p.I) * dt;
      phi += omega * dt;
      if (phi <= FALL) {
        phi = FALL;
        done = true;
      }
    }
    draw();
    if (!done) raf = requestAnimationFrame(tick);
  }

  function draw() {
    const p = physics();
    const { L, xT, x } = p;
    const cs = Math.cos(phi);
    const sn = Math.sin(phi);
    const P = (s: number): V2 => [s * cs, s * sn];
    const hT = xT * Math.tan(p.th * DEG);
    const flat = phi === 0;
    const hang = 0.12 * L;
    const bs = Math.min(0.14 * L, Math.max(0.06 * L, 0.09 * L * Math.cbrt(Math.max(p.m, 1) / 20)));
    const maxF = Math.max(p.T, p.R, p.w + p.wb, EPS);
    const k = (0.3 * L) / maxF;
    const top = hT + 0.12 * L;
    const yLow = p.broken ? -(L * Math.sin(-FALL) + hang + bs + 0.1 * L) : -(hang + bs + 0.35 * L);
    const items: SceneItem[] = [{ t: 'wall', x: 0, y0: yLow, y1: top, side: 'left' }];
    items.push({ t: 'rod', a: P(0), b: P(L), w: 12, mass: p.M > 0, tint: true });
    // tali
    if (!p.broken) items.push({ t: 'rope', pts: [P(xT), [0, hT]] });
    else {
      const piece = 0.18 * L;
      items.push({
        t: 'rope',
        pts: [
          [0, hT],
          [0.04 * L, hT - piece],
        ],
      });
      items.push({ t: 'rope', pts: [P(xT), [P(xT)[0] + 0.04 * L, P(xT)[1] - piece]] });
    }
    items.push({ t: 'pivot', p: [0, 0], kind: 'engsel' });
    // beban tergantung
    const bc: V2 = [P(x)[0], P(x)[1] - hang - bs / 2];
    if (p.m > 0) {
      items.push({ t: 'rope', pts: [P(x), [bc[0], bc[1] + bs / 2]] });
      items.push({ t: 'block', c: bc, w: bs, h: bs, label: '{m}' });
    }
    if (flat) {
      items.push({ t: 'angle', c: [xT, 0], from: 180, to: [0, hT], label: r`\theta`, r: 34 });
      const yd = -(hang + bs) - 0.06 * L;
      if (x > 0.05) items.push({ t: 'dim', a: [0, yd], b: [x, yd], label: `x = ${fmtTex(x)}\\un{m}`, off: -6 });
      items.push({ t: 'dim', a: [0, 0], b: [xT, 0], label: `x_T = ${fmtTex(xT)}\\un{m}`, off: 22 });
    }
    // gaya
    if (p.m > 0) items.push({ t: 'force', at: bc, vec: [0, -p.w * k], kind: 'w', label: '{w}' });
    if (p.M > 0) items.push({ t: 'force', at: P(L / 2), vec: [0, -p.wb * k], kind: 'w', label: 'w_b' });
    if (flat && !p.broken) {
      items.push({ t: 'force', at: [xT, 0], vec: [-p.T * p.t.c * k, p.T * p.t.s * k], kind: 'T', label: '{T}' });
      if (p.H * k > 0.02 * L)
        items.push({ t: 'force', at: [0, 0], vec: [p.H * k, 0], kind: 'F', label: '{H}', dashed: true, tail: false });
      if (Math.abs(p.V) * k > 0.02 * L)
        items.push({ t: 'force', at: [0, 0], vec: [0, p.V * k], kind: 'F', label: '{V}', dashed: true, tail: false });
      if (p.R > EPS) items.push({ t: 'force', at: [0, 0], vec: [p.H * k, p.V * k], kind: 'F', label: '{R}' });
    }
    sc.update({
      r: [-0.32 * L, 1.18 * L, yLow, top + 0.05 * L],
      aria: `Batang ${fmt(L)} meter berengsel di dinding, tali bersudut ${fmt(p.th)} derajat ditambat ${fmt(xT)} meter dari engsel, beban ${fmt(p.m)} kilogram di ${fmt(x)} meter; tegangan tali ${fmt(p.T, { sig: 3 })} newton${p.broken ? ', tali putus' : ''}`,
      items,
    });
    paintRead(p);
  }

  function paintRead(p: ReturnType<typeof physics>) {
    const s = fmtTex(p.t.s);
    const c = fmtTex(p.t.c);
    put(
      host,
      '#eg-read',
      formula(r`\Sigma\tau_\text{engsel} = 0:\; T\sin\theta\,x_T = w\,x + w_b\tfrac{L}{2}`) +
        formula(
          r`T = \dfrac{(${fmtTex(p.w)})(${fmtTex(p.x)}) + (${fmtTex(p.wb)})(${fmtTex(p.L / 2)})}{(${fmtTex(p.xT)})(${s})} = ${fmtTex(p.T)}\N`,
        ) +
        formula(r`H = T\cos\theta = (${fmtTex(p.T)})(${c}) = ${fmtTex(p.H)}\N`) +
        formula(
          r`V = w + w_b - T\sin\theta = ${fmtTex(p.w)} + ${fmtTex(p.wb)} - (${fmtTex(p.T)})(${s}) = ${fmtTex(p.V)}\N`,
        ) +
        formula(r`R = \sqrt{H^2 + V^2} = ${fmtTex(p.R)}\N`) +
        readRow(
          'Arah R',
          Math.abs(p.V) < 1e-9
            ? 'mendatar, menjauhi dinding'
            : `${fmt(Math.abs(p.ang), { dec: 1 })}° ${p.V > 0 ? 'di atas' : 'di bawah'} horizontal`,
        ) +
        readRow('V', Math.abs(p.V) < 1e-9 ? '0 (engsel hanya mendorong mendatar)' : p.V > 0 ? 'ke atas' : 'ke bawah') +
        readRow(
          `Posisi beban terjauh (T = ${fmt(p.Tmax)} N)`,
          !Number.isFinite(p.xMax)
            ? '— (tanpa beban)'
            : p.xMax < 0
              ? 'tali putus walau tanpa beban'
              : p.xMax >= p.L
                ? `${fmt(p.xMax)} m ≥ L: aman di mana saja`
                : fmt(p.xMax) + ' m dari engsel',
        ),
    );
    const st = $('#eg-status', host)!;
    st.className = 'lab-status ' + (p.broken ? 'bad' : 'ok');
    st.innerHTML = p.broken
      ? `${icon('warning')}<span>Tali putus! T yang dibutuhkan ${fmt(p.T)} N &gt; T<sub>maks</sub> = ${fmt(p.Tmax)} N</span>`
      : `${icon('check_circle')}<span>${Math.abs(p.T - p.Tmax) < 1e-6 ? 'Tali tepat akan putus' : 'Tali aman'}: T = ${fmt(p.T)} N ≤ T<sub>maks</sub> = ${fmt(p.Tmax)} N</span>`;
    put(
      host,
      '#eg-hint',
      p.t.approx
        ? `${icon('info')}Pendekatan buku: sin ${p.th}° = ${fmt(p.t.s)}, cos ${p.th}° = ${fmt(p.t.c)}. Gaya engsel digambar putus-putus (komponen) dan utuh (resultan R).`
        : `${icon('info')}Gaya engsel digambar putus-putus (komponen H dan V) dan utuh (resultan R). Untuk 37° dan 53° lab memakai pendekatan sin 37° = 0,6.`,
    );
  }

  update();
  return () => {
    stopAnim();
    host.remove();
  };
}
