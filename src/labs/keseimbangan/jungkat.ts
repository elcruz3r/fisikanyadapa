/**
 * Lab jungkat-jungkit & batang: beban (0–3) dan tumpuan/penyangga bisa
 * diseret. Mode "Jungkat-jungkit" (satu tumpuan) atau "Dua penyangga"
 * (N_A dan N_B; bila salah satu harus negatif, batang terguling). Bila tidak
 * seimbang, batang benar-benar berputar (Στ = Iα terhadap tumpuan) sampai
 * ujungnya menyentuh tanah.
 */
import { $, reducedMotion } from '../../core/dom';
import { icon } from '../../core/icons';
import type { SceneItem, V2 } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { tex } from '../../core/tex';
import { bindSeg, bindSliders, ctrlCard, readRow, seg, setSlider, slider } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;
const g = 10;
const DEG = Math.PI / 180;
const EPS = 1e-6;
const MAXN = 3;
const SUB = ['₁', '₂', '₃'];
/** Sudut miring maksimum batang di gambar. */
const TILT_MAX = 50 * DEG;

type Mode = 'jungkat' | 'dua';

interface Cfg {
  mode: Mode;
  L: number;
  /** Massa batang (kg); 0 = diabaikan. */
  M: number;
  loads: { x: number; m: number }[];
  /** Posisi tumpuan (mode jungkat) dari ujung kiri. */
  xp?: number;
  /** Posisi penyangga A dan B (mode dua penyangga). */
  A?: number;
  B?: number;
}

const snap = (x: number) => Math.round(x * 20) / 20;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Bar horizontal untuk membandingkan torsi. */
function bars(rows: { label: string; value: number; color: string }[], unit: string): string {
  const mx = Math.max(...rows.map((x) => x.value), EPS);
  return `<div class="ebars">${rows
    .map(
      (x) =>
        `<div class="ebar" style="grid-template-columns:9em minmax(0,1fr) 5.8em"><span class="el">${x.label}</span><span class="et"><i style="width:${(100 * x.value) / mx}%;background:${x.color}"></i></span><b>${fmt(x.value)} ${unit}</b></div>`,
    )
    .join('')}</div>`;
}

export function mount(outer: HTMLElement): () => void {
  // elemen akar baru: listener yang dipasang ke host ikut hilang saat lab diganti
  const host = document.createElement('div');
  outer.append(host);
  let mode: Mode = 'jungkat';
  let rodMass = false;
  let xs = [0.5, 3, 2];
  let n = 2;
  let xp = 2;
  let xA = 0.5;
  let xB = 3.5;
  let Lcur = 4;
  let held = false;
  let active = 0;
  let phi = 0;
  let omega = 0;
  let raf = 0;
  let timer = 0;
  let lastT = 0;
  let quiet = false;

  const massSlider = (i: number, v: number) =>
    `<div id="jk-m${i}-wrap">${slider({
      id: 'jk-m' + i,
      label: `Massa beban ${tex(`m_${i}`)}`,
      aria: `Massa beban ${i}`,
      min: 0.5,
      max: 120,
      step: 0.5,
      value: v,
      unit: 'kg',
    })}</div>`;

  labLayout(host, {
    stage: `<div id="jk-scene"></div><div class="simbar"><button class="btn tonal sm" type="button" id="jk-add">${icon('add')}Beban</button><button class="btn tonal sm" type="button" id="jk-del">${icon('remove')}Beban</button><button class="btn tonal sm" type="button" id="jk-hold" aria-pressed="false">${icon('pan_tool')}Tahan batang</button></div><div class="lab-status" id="jk-status" aria-live="polite"></div><p class="hint">${icon('touch_app')}Seret beban dan tumpuan/penyangga (atau fokuskan lalu tekan panah; Shift = langkah besar). Tinggi tumpuan hanya untuk gambar.</p>`,
    panel:
      ctrlCard(
        'tune',
        'Susunan',
        seg(
          'jk-mode',
          'Tumpuan',
          [
            { value: 'jungkat', label: 'Jungkat-jungkit' },
            { value: 'dua', label: 'Dua penyangga' },
          ],
          mode,
        ) +
          slider({
            id: 'jk-L',
            label: `Panjang batang ${tex('L')}`,
            aria: 'Panjang batang',
            min: 1,
            max: 12,
            step: 0.5,
            value: Lcur,
            unit: 'm',
          }) +
          seg(
            'jk-rod',
            'Massa batang',
            [
              { value: 'ringan', label: 'Diabaikan' },
              { value: 'berat', label: 'Bermassa' },
            ],
            'ringan',
          ) +
          `<div id="jk-M-wrap">${slider({
            id: 'jk-M',
            label: `Massa batang ${tex('M')}`,
            aria: 'Massa batang',
            min: 1,
            max: 100,
            step: 1,
            value: 20,
            unit: 'kg',
          })}</div>`,
      ) +
      ctrlCard('weight', 'Beban', massSlider(1, 30) + massSlider(2, 20) + massSlider(3, 10)) +
      `<div class="ctrl"><h4>${icon('balance')}<span id="jk-bars-h">Perbandingan torsi</span></h4><div id="jk-bars"></div></div>` +
      `<div class="ctrl"><h4>${icon('calculate')}Perhitungan</h4><div id="jk-read" class="readout"></div></div>`,
    observe: [
      r`Pada jungkat-jungkit, geser tumpuan mendekati beban yang lebih berat. Mengapa batang bisa seimbang walau massanya berbeda?`,
      r`Pada mode dua penyangga, geser satu beban melewati penyangga B. Kapan $N_A$ menjadi nol, dan apa yang terjadi sesudahnya?`,
      r`Nyalakan "bermassa". Di titik mana berat batang bekerja, dan berapa lengan momennya terhadap tumpuan?`,
    ],
    presets: [
      {
        label: 'Contoh batang-01: batang di dua penyangga',
        ex: 'keseimbangan-batang-01',
        apply: () => preset({ mode: 'dua', L: 6, M: 30, loads: [], A: 0, B: 4 }),
      },
      {
        label: 'Contoh batang-02: dua penyangga + peti',
        ex: 'keseimbangan-batang-02',
        apply: () => preset({ mode: 'dua', L: 5, M: 20, loads: [{ x: 4, m: 60 }], A: 0, B: 5 }),
      },
      {
        label: 'Contoh batang-03: posisi anak agar seimbang',
        ex: 'keseimbangan-batang-03',
        apply: () =>
          preset({
            mode: 'jungkat',
            L: 3,
            M: 0,
            loads: [
              { x: 0, m: 30 },
              { x: 2.5, m: 45 },
            ],
            xp: 1.5,
          }),
      },
      {
        label: 'Contoh batang-04: jungkat bermassa, tumpuan tak di tengah',
        ex: 'keseimbangan-batang-04',
        apply: () =>
          preset({
            mode: 'jungkat',
            L: 4,
            M: 20,
            loads: [
              { x: 0, m: 40 },
              { x: 4, m: 20 },
            ],
            xp: 1.5,
          }),
      },
      {
        label: 'Contoh batang-05 (a): anak 2 m dari A',
        ex: 'keseimbangan-batang-05',
        apply: () => preset({ mode: 'dua', L: 6, M: 30, loads: [{ x: 2, m: 60 }], A: 0, B: 4 }),
      },
      {
        label: 'Contoh batang-05 (c): beban penyeimbang di A',
        ex: 'keseimbangan-batang-05',
        apply: () =>
          preset({
            mode: 'dua',
            L: 6,
            M: 30,
            loads: [
              { x: 6, m: 60 },
              { x: 0, m: 22.5 },
            ],
            A: 0,
            B: 4,
          }),
      },
    ],
    reset: () =>
      preset({
        mode: 'jungkat',
        L: 4,
        M: 0,
        loads: [
          { x: 0.5, m: 30 },
          { x: 3, m: 20 },
        ],
        xp: 2,
      }),
  });

  const sceneEl = $('#jk-scene', host)!;
  const sc = mountScene(
    sceneEl,
    { items: [] },
    {
      fbdToggle: true,
      keyStep: 0.1,
      onDrag: (id, p, phase) => {
        const L = Lcur;
        const st = physics();
        const c = st.xc;
        // beban: proyeksikan titik ke sepanjang batang (memperhitungkan kemiringan)
        const onRod = id.startsWith('m');
        const proj = onRod ? c + (p[0] - c) * Math.cos(phi) + (p[1] - st.H) * Math.sin(phi) : p[0];
        const x = clamp(snap(proj), 0, L);
        if (phase === 'start' || phi || raf || timer) {
          stopAnim();
          phi = 0;
        }
        if (id === 'p') xp = x;
        else if (id === 'A') xA = Math.min(x, snap(xB - 0.1));
        else if (id === 'B') xB = Math.max(x, snap(xA + 0.1));
        else {
          active = Number(id.slice(1));
          xs[active] = x;
        }
        if (phase === 'end') release();
        else draw();
      },
    },
  );
  const read = bindSliders(host, (_v, id) => {
    if (id === 'jk-L') rescale();
    const m = id?.match(/^jk-m(\d)$/);
    if (m) active = Number(m[1]) - 1;
    release();
  });

  function syncUi() {
    host
      .querySelectorAll<HTMLButtonElement>('#jk-mode button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === mode)));
    host
      .querySelectorAll<HTMLButtonElement>('#jk-rod button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === (rodMass ? 'berat' : 'ringan'))));
    ($('#jk-M-wrap', host) as HTMLElement).hidden = !rodMass;
    for (let i = 1; i <= MAXN; i++) ($(`#jk-m${i}-wrap`, host) as HTMLElement).hidden = i > n;
    ($('#jk-add', host) as HTMLButtonElement).disabled = n >= MAXN;
    ($('#jk-del', host) as HTMLButtonElement).disabled = n <= 0;
    $('#jk-hold', host)!.setAttribute('aria-pressed', String(held));
  }

  /** Panjang batang berubah → posisi ikut diskalakan. */
  function rescale() {
    const L = read()['jk-L'];
    const k = L / Lcur;
    Lcur = L;
    xs = xs.map((x) => clamp(snap(x * k), 0, L));
    xp = clamp(snap(xp * k), 0, L);
    xA = clamp(snap(xA * k), 0, L);
    xB = clamp(snap(xB * k), 0, L);
    if (xB - xA < 0.1) xA = Math.max(0, xB - 0.1);
  }

  /** Set slider tanpa memicu release berulang (release dipanggil sekali di akhir preset). */
  function setSliderQuiet(id: string, v: number) {
    quiet = true;
    setSlider(host, id, v);
    quiet = false;
  }

  function preset(c: Cfg) {
    stopAnim();
    phi = 0;
    held = false;
    mode = c.mode;
    rodMass = c.M > 0;
    n = c.loads.length;
    Lcur = c.L;
    setSliderQuiet('jk-L', c.L);
    if (c.M > 0) setSliderQuiet('jk-M', c.M);
    c.loads.forEach((l, i) => {
      xs[i] = l.x;
      setSliderQuiet('jk-m' + (i + 1), l.m);
    });
    if (c.xp !== undefined) xp = c.xp;
    if (c.A !== undefined) xA = c.A;
    if (c.B !== undefined) xB = c.B;
    active = Math.max(0, c.loads.length - 1);
    syncUi();
    release();
  }

  function physics() {
    const v = read();
    const L = Lcur;
    const H = 0.12 * L;
    const M = rodMass ? v['jk-M'] : 0;
    const loads = xs.slice(0, n).map((x, i) => {
      const m = v['jk-m' + (i + 1)];
      return { x, m, w: m * g };
    });
    const parts = [...loads.map((l) => ({ x: l.x, m: l.m, w: l.w })), ...(M > 0 ? [{ x: L / 2, m: M, w: M * g }] : [])];
    const W = parts.reduce((s, q) => s + q.w, 0);
    let xc = xp;
    let NA = 0;
    let NB = 0;
    let tipSide: '' | 'A' | 'B' = '';
    let NAact = 0;
    let NBact = 0;
    if (mode === 'dua') {
      const d = xB - xA;
      NB = parts.reduce((s, q) => s + q.w * (q.x - xA), 0) / d;
      NA = W - NB;
      if (NA < -EPS) {
        tipSide = 'B';
        xc = xB;
      } else if (NB < -EPS) {
        tipSide = 'A';
        xc = xA;
      } else {
        xc = xA;
        NAact = Math.max(0, NA);
        NBact = Math.max(0, NB);
      }
    }
    // torsi berat terhadap pusat putar (berlawanan jarum jam +)
    const tau = -parts.reduce((s, q) => s + q.w * (q.x - xc), 0);
    const I = parts.reduce((s, q) => s + q.m * (q.x - xc) ** 2, 0) + (M > 0 ? (M * L * L) / 12 : 0);
    const tips = mode === 'jungkat' ? Math.abs(tau) > EPS : tipSide !== '';
    // sudut batas: ujung yang turun menyentuh tanah
    const dist = tau < 0 ? L - xc : xc;
    const lim = dist > EPS ? Math.min(TILT_MAX, Math.asin(Math.min(1, H / dist))) : TILT_MAX;
    return { L, H, M, loads, parts, W, xc, NA, NB, NAact, NBact, tipSide, tau, I, tips, lim: tau < 0 ? -lim : lim };
  }

  function stopAnim() {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    raf = 0;
    timer = 0;
    omega = 0;
  }

  /** Lepaskan batang dari posisi datar; berputar bila tidak seimbang. */
  function release(delay = 350) {
    if (quiet) return;
    stopAnim();
    phi = 0;
    const p = physics();
    draw();
    if (held || !p.tips) return;
    if (reducedMotion() || p.I < EPS) {
      phi = p.lim;
      draw();
      return;
    }
    timer = window.setTimeout(() => {
      timer = 0;
      lastT = performance.now();
      raf = requestAnimationFrame(tick);
    }, delay);
  }

  /** Στ = Iα terhadap pusat putar, langkah tetap 1/240 s, sampai ujung batang menyentuh tanah. */
  function tick(now: number) {
    raf = 0;
    const p = physics();
    let left = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    let done = false;
    while (left > 1e-9 && !done) {
      const dt = Math.min(1 / 240, left);
      left -= dt;
      omega += ((p.tau * Math.cos(phi)) / p.I) * dt;
      phi += omega * dt;
      if (Math.abs(phi) >= Math.abs(p.lim)) {
        phi = p.lim;
        omega = 0;
        done = true;
      }
    }
    draw();
    if (!done) raf = requestAnimationFrame(tick);
  }

  function draw() {
    const p = physics();
    const { L, H } = p;
    const x0 = -0.08 * L - 0.3;
    const x1 = 1.08 * L + 0.3;
    const u = 480 / (x1 - x0);
    const c = p.xc;
    const cs = Math.cos(phi);
    const sn = Math.sin(phi);
    const P = (x: number): V2 => [c + (x - c) * cs, H + (x - c) * sn];
    const nrm: V2 = [-sn, cs];
    const k = (0.22 * L) / Math.max(p.W, EPS);
    const flat = phi === 0;
    const items: SceneItem[] = [{ t: 'floor', y: 0, x0, x1 }];
    const tri = (x: number): SceneItem => ({
      t: 'shape',
      pts: [
        [x, H],
        [x - 0.5 * H, 0],
        [x + 0.5 * H, 0],
      ],
      tint: false,
    });
    if (mode === 'jungkat') items.push(tri(xp));
    else {
      items.push(tri(xA), tri(xB));
      items.push({ t: 'label', p: [xA - 0.5 * H - 10 / u, 0.45 * H], tex: 'A', size: 14 });
      items.push({ t: 'label', p: [xB + 0.5 * H + 10 / u, 0.45 * H], tex: 'B', size: 14 });
    }
    items.push({ t: 'rod', a: P(0), b: P(L), w: 12, mass: p.M > 0, tint: true });

    const blocks = p.loads.map((l) => {
      const s = clamp(0.1 * L * Math.cbrt(l.m / 30), 0.07 * L, 0.15 * L);
      const base = P(l.x);
      const off = s / 2 + 8 / u;
      return { s, c: [base[0] + nrm[0] * off, base[1] + nrm[1] * off] as V2 };
    });
    blocks.forEach((b, i) => items.push({ t: 'block', c: b.c, w: b.s, h: b.s, rot: phi / DEG, label: `m_${i + 1}` }));

    // gaya
    blocks.forEach((b, i) =>
      items.push({ t: 'force', at: b.c, vec: [0, -p.loads[i].w * k], kind: 'w', label: `w_${i + 1}` }),
    );
    if (p.M > 0) items.push({ t: 'force', at: P(L / 2), vec: [0, -p.M * g * k], kind: 'w', label: 'w_b' });
    if (flat) {
      if (mode === 'jungkat' && p.W > EPS)
        items.push({ t: 'force', at: [xp, H], vec: [0, p.W * k], kind: 'N', label: '{N}' });
      else if (mode === 'dua' && !p.tipSide) {
        if (p.NAact > EPS) items.push({ t: 'force', at: [xA, H], vec: [0, p.NAact * k], kind: 'N', label: 'N_A' });
        if (p.NBact > EPS) items.push({ t: 'force', at: [xB, H], vec: [0, p.NBact * k], kind: 'N', label: 'N_B' });
      }
    }
    if (p.tips)
      items.push({
        t: 'torque-arc',
        c: P(c),
        r: 0.14 * L,
        dir: p.tau > 0 ? 1 : -1,
        label: r`\alpha`,
        start: p.tau > 0 ? 55 : 125,
        sweep: 70,
      });

    // garis ukuran di bawah lantai
    const ref = mode === 'jungkat' ? xp : xA;
    let nd = 0;
    if (flat) {
      if (mode === 'dua')
        items.push({ t: 'dim', a: [xA, 0], b: [xB, 0], label: `d = ${fmtTex(xB - xA)}\\un{m}`, off: -38 - 24 * nd++ });
      p.loads.forEach((l, i) => {
        if (Math.abs(l.x - ref) < 0.04) return;
        items.push({
          t: 'dim',
          a: [Math.min(ref, l.x), 0],
          b: [Math.max(ref, l.x), 0],
          label: `r_${i + 1} = ${fmtTex(Math.abs(l.x - ref))}\\un{m}`,
          off: -38 - 24 * nd++,
        });
      });
    }
    // tinggi tampilan: ujung batang yang naik saat miring maksimum
    const rise = Math.max(p.lim > 0 ? (L - c) * Math.sin(p.lim) : c * Math.sin(-p.lim), 0);
    const y1 = H + Math.max(0.42 * L, rise + 0.16 * L);
    const y0 = -(42 + 24 * Math.max(nd, mode === 'dua' ? p.loads.length + 1 : p.loads.length)) / u;
    const desc =
      mode === 'jungkat'
        ? `Jungkat-jungkit ${fmt(L)} meter, tumpuan di ${fmt(xp)} meter dari ujung kiri`
        : `Batang ${fmt(L)} meter di atas penyangga A (${fmt(xA)} m) dan B (${fmt(xB)} m)`;
    // render ulang tiap frame mengganti SVG: pertahankan fokus keyboard pada handle
    const fid = (document.activeElement as Element | null)?.closest?.('.handle')?.getAttribute('data-h');
    sc.update({
      r: [x0, x1, y0, y1],
      aria: `${desc}; ${p.loads.map((l, i) => `beban ${i + 1} ${fmt(l.m)} kilogram di ${fmt(l.x)} meter`).join(', ') || 'tanpa beban'}`,
      items,
      handles: [
        ...blocks.map((b, i) => ({ id: 'm' + i, p: b.c, label: `Beban ${i + 1} (geser sepanjang batang)` })),
        ...(mode === 'jungkat'
          ? [{ id: 'p', p: [xp, 0.4 * H] as V2, label: 'Tumpuan jungkat-jungkit (geser kiri-kanan)' }]
          : [
              { id: 'A', p: [xA, 0.4 * H] as V2, label: 'Penyangga A (geser kiri-kanan)' },
              { id: 'B', p: [xB, 0.4 * H] as V2, label: 'Penyangga B (geser kiri-kanan)' },
            ]),
      ],
    });
    if (fid) $<SVGElement>(`.handle[data-h="${fid}"]`, sceneEl)?.focus({ preventScroll: true });
    paintRead(p);
  }

  function paintRead(p: ReturnType<typeof physics>) {
    const st = $('#jk-status', host)!;
    const term = (w: number, a: number) => `(${fmtTex(w)})(${fmtTex(a)})`;
    if (mode === 'jungkat') {
      const cw = p.parts.filter((q) => q.x > xp + EPS);
      const ccw = p.parts.filter((q) => q.x < xp - EPS);
      const tcw = cw.reduce((s, q) => s + q.w * (q.x - xp), 0);
      const tccw = ccw.reduce((s, q) => s + q.w * (xp - q.x), 0);
      put(host, '#jk-bars-h', 'Torsi terhadap tumpuan');
      put(
        host,
        '#jk-bars',
        bars(
          [
            { label: 'Searah jarum jam', value: tcw, color: 'var(--fF)' },
            { label: 'Berlawanan jarum jam', value: tccw, color: 'var(--c)' },
          ],
          'N m',
        ),
      );
      const sumTex = (list: typeof cw, side: 1 | -1, total: number) =>
        list.length ? list.map((q) => term(q.w, side * (q.x - xp))).join(' + ') + ` = ${fmtTex(total)}\\Nm` : `0`;
      let eq = '—';
      let meq = '—';
      const lk = p.loads[active];
      if (lk) {
        const others = p.parts.filter((_, i) => i !== active).reduce((s, q) => s + q.w * (q.x - xp), 0);
        const xe = xp - others / lk.w;
        eq =
          xe >= -EPS && xe <= p.L + EPS
            ? `${fmt(xe)} m dari ujung kiri (${fmt(Math.abs(xe - xp))} m dari tumpuan)`
            : 'di luar batang';
        // massa yang membuat seimbang bila beban tetap di posisinya: m g (x − x_p) = −Σ lainnya
        const me = Math.abs(lk.x - xp) > EPS ? -others / (g * (lk.x - xp)) : NaN;
        meq = Number.isFinite(me)
          ? me > EPS
            ? `${fmt(me)} kg`
            : 'tidak mungkin (sisi salah)'
          : '— (tepat di tumpuan)';
      }
      put(
        host,
        '#jk-read',
        formula(r`\Sigma\tau_{\circlearrowright} = ${sumTex(cw, 1, tcw)}`) +
          formula(r`\Sigma\tau_{\circlearrowleft} = ${sumTex(ccw, -1, tccw)}`) +
          readRow('Gaya normal tumpuan N = Σw', fmt(p.W) + ' N') +
          (lk
            ? readRow(`Posisi seimbang untuk m${SUB[active]}`, eq) +
              readRow(`Massa m${SUB[active]} agar seimbang di posisinya`, meq)
            : '') +
          readRow(
            'Momen inersia terhadap tumpuan',
            fmt(p.I, { sig: 3 }) +
              ' kg m²' +
              (p.tips && p.I > EPS ? ` · α awal ${fmt(Math.abs(p.tau) / p.I, { sig: 3 })} rad/s²` : ''),
          ),
      );
      if (!p.tips) {
        st.className = 'lab-status ok';
        st.innerHTML = `${icon('check_circle')}<span>Seimbang: Στ searah = Στ berlawanan = ${fmt(tcw)} N m</span>`;
      } else {
        const dir = p.tau < 0 ? 'searah jarum jam' : 'berlawanan jarum jam';
        st.className = 'lab-status' + (held ? '' : ' bad');
        st.innerHTML = held
          ? `${icon('pan_tool')}<span>Ditahan tangan. Στ ≠ 0 (${fmt(Math.abs(p.tau))} N m ${dir}); lepaskan untuk melihat batang berputar.</span>`
          : `${icon('rotate_right')}<span>Tidak seimbang: Στ = ${fmt(Math.abs(p.tau))} N m ${dir}, batang berputar ${dir}.</span>`;
      }
      return;
    }

    // dua penyangga: torsi terhadap A (stabil) atau terhadap penyangga pusat guling
    const d = xB - xA;
    const ref = p.tipSide === 'B' ? xB : xA;
    const refName = p.tipSide === 'B' ? 'B' : 'A';
    const tcw = p.parts.filter((q) => q.x > ref + EPS).reduce((s, q) => s + q.w * (q.x - ref), 0);
    let tccw = p.parts.filter((q) => q.x < ref - EPS).reduce((s, q) => s + q.w * (ref - q.x), 0);
    if (!p.tipSide) tccw += p.NBact * d;
    put(host, '#jk-bars-h', `Torsi terhadap penyangga ${refName}${p.tipSide ? ' (pusat guling)' : ''}`);
    put(
      host,
      '#jk-bars',
      bars(
        [
          { label: 'Searah jarum jam', value: tcw, color: 'var(--fF)' },
          { label: `Berlawanan${p.tipSide ? '' : ' (+ N<sub>B</sub>·d)'}`, value: tccw, color: 'var(--c)' },
        ],
        'N m',
      ),
    );
    const num = p.parts.length ? p.parts.map((q) => term(q.w, q.x - xA)).join(' + ') : '0';
    let safe = '—';
    const lk = p.loads[active];
    if (lk) {
      const others = p.parts.filter((_, i) => i !== active);
      const SA = others.reduce((s, q) => s + q.w * (q.x - xA), 0);
      const SB = others.reduce((s, q) => s + q.w * (xB - q.x), 0);
      const lo = Math.max(0, xA - SA / lk.w);
      const hi = Math.min(p.L, xB + SB / lk.w);
      safe = lo <= hi + EPS ? `${fmt(lo)} m s.d. ${fmt(hi)} m` : 'tidak ada';
    }
    put(
      host,
      '#jk-read',
      formula(r`\Sigma\tau_A = 0:\; N_B\,(${fmtTex(d)}) = ${num}`) +
        formula(r`N_B = ${fmtTex(p.NB)}\N \qquad N_A = \Sigma w - N_B = ${fmtTex(p.NA)}\N`) +
        readRow('Berat total Σw', fmt(p.W) + ' N') +
        readRow('N<sub>A</sub> (penyangga kiri)', fmt(p.NA) + ' N') +
        readRow('N<sub>B</sub> (penyangga kanan)', fmt(p.NB) + ' N') +
        (lk ? readRow(`Rentang aman posisi m${SUB[active]}`, safe) : ''),
    );
    if (!p.tipSide) {
      const edge = p.W < EPS ? '' : Math.abs(p.NA) < 1e-6 ? 'A' : Math.abs(p.NB) < 1e-6 ? 'B' : '';
      st.className = 'lab-status ok';
      st.innerHTML = edge
        ? `${icon('warning')}<span>Tepat di ambang: N<sub>${edge}</sub> = 0, penyangga ${edge} hampir terangkat.</span>`
        : `${icon('check_circle')}<span>Stabil: N<sub>A</sub> = ${fmt(p.NA)} N, N<sub>B</sub> = ${fmt(p.NB)} N (keduanya ≥ 0).</span>`;
    } else {
      const other = p.tipSide === 'B' ? 'A' : 'B';
      const need = p.tipSide === 'B' ? p.NA : p.NB;
      st.className = 'lab-status' + (held ? '' : ' bad');
      st.innerHTML = `${icon(held ? 'pan_tool' : 'warning')}<span>${held ? 'Ditahan tangan. ' : `Terguling di penyangga ${p.tipSide}: `}N<sub>${other}</sub> harus ${fmt(need)} N (negatif), padahal penyangga hanya bisa mendorong.</span>`;
    }
  }

  $('#jk-add', host)!.addEventListener('click', () => {
    if (n >= MAXN) return;
    xs[n] = snap(Lcur * [0.25, 0.75, 0.5][n]);
    active = n;
    n++;
    syncUi();
    release();
  });
  $('#jk-del', host)!.addEventListener('click', () => {
    if (n <= 0) return;
    n--;
    active = Math.max(0, Math.min(active, n - 1));
    syncUi();
    release();
  });
  $('#jk-hold', host)!.addEventListener('click', () => {
    held = !held;
    syncUi();
    release(0);
  });
  bindSeg(host, 'jk-mode', (v) => {
    mode = v as Mode;
    if (mode === 'dua' && xB - xA < 0.1) {
      xA = 0;
      xB = Lcur;
    }
    release();
  });
  bindSeg(host, 'jk-rod', (v) => {
    rodMass = v === 'berat';
    syncUi();
    release();
  });

  syncUi();
  release();
  return () => {
    stopAnim();
    host.remove();
  };
}
