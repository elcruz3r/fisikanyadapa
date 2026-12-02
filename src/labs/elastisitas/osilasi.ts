/**
 * Lab osilasi pegas vertikal: beban m digantung pada pegas tunggal, dua pegas
 * seri, atau dua pegas paralel. Titik setimbang turun sejauh mg/k; beban ditarik
 * sejauh A di bawah titik setimbang lalu dilepas dan bergetar dengan
 * T = 2π√(m/k_total). Periode diukur dari grafik y–t (selang antar-lintasan
 * titik setimbang ke arah atas) dan dengan "stopwatch" 10 getaran.
 * Simulasi: RK4, 4 sub-langkah per langkah 1/240 s; redaman opsional (ζ = 0,05).
 */
import { $ } from '../../core/dom';
import { icon } from '../../core/icons';
import { mountPlot, type Pt } from '../../core/plot';
import type { SceneItem, V2 } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { simControls } from '../../core/sim/controls';
import { createSim, type Sim } from '../../core/sim/loop';
import { tex } from '../../core/tex';
import { bindSeg, bindSliders, ctrlCard, readRow, seg, setSlider, slider, toggle } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;
/** Persen selisih; di bawah 0,01% cukup ditulis "< 0,01%". */
const pct = (e: number) => (e < 0.005 ? '< 0,01%' : fmt(e, { dec: 2 }) + '%');
/** Teks selisih simulasi terhadap teori. */
const errTxt = (simV: number, th: number) =>
  Math.abs(th) < 1e-12 ? '' : ` <small>(selisih ${pct((100 * Math.abs(simV - th)) / Math.abs(th))})</small>`;
const g = 10;
const SUB = 4;
/** Rasio redaman saat redaman dinyalakan. */
const ZETA = 0.05;
/** Kelipatan kecepatan untuk tombol "Hasil instan". */
const FAST = 30;
/** Jumlah getaran yang diukur stopwatch. */
const NOSC = 10;

type Mode = 'tunggal' | 'seri' | 'paralel';
type SwState = 'idle' | 'wait' | 'count' | 'done';

interface St {
  /** Simpangan dari titik setimbang (m), ke atas positif. */
  y: number;
  v: number;
  hist: Pt[];
  /** Waktu-waktu beban melewati titik setimbang ke arah atas. */
  cross: number[];
  sw: SwState;
  t0: number;
  n: number;
  T10: number;
}

interface Par {
  mode: Mode;
  m: number;
  k1: number;
  k2: number;
  k: number;
  A: number;
  damp: boolean;
  b: number;
  T: number;
  Td: number;
  dy: number;
  win: number;
}

export function mount(host: HTMLElement): () => void {
  let mode: Mode = 'tunggal';
  let damp = false;
  let fast = false;
  let fKey = '';
  let frame = 0;
  let statusTxt = '';

  labLayout(host, {
    stage: `<div id="os-scene"></div><div id="os-bar"></div><div class="simbar"><button class="btn tonal sm" type="button" id="os-sw">${icon('timer')}Ukur ${NOSC} getaran</button><button class="btn text sm" type="button" id="os-fast">${icon('speed')}Hasil instan</button></div><div class="lab-status" id="os-status" aria-live="polite"></div><div id="os-plot" style="margin-top:8px"></div>`,
    panel:
      ctrlCard(
        'category',
        'Susunan pegas',
        seg(
          'os-mode',
          'Susunan',
          [
            { value: 'tunggal', label: 'Tunggal' },
            { value: 'seri', label: 'Seri' },
            { value: 'paralel', label: 'Paralel' },
          ],
          mode,
        ) +
          slider({
            id: 'os-k1',
            label: `<span id="os-k1n">Konstanta pegas ${tex('k')}</span>`,
            aria: 'Konstanta pegas pertama',
            min: 5,
            max: 400,
            step: 1,
            value: 50,
            unit: 'N/m',
          }) +
          `<div id="os-k2w" hidden>${slider({ id: 'os-k2', label: `Konstanta pegas ${tex('k_2')}`, aria: 'Konstanta pegas kedua', min: 5, max: 400, step: 1, value: 50, unit: 'N/m' })}</div>`,
      ) +
      ctrlCard(
        'tune',
        'Beban & simpangan',
        slider({
          id: 'os-m',
          label: `Massa beban ${tex('m')}`,
          aria: 'Massa beban',
          min: 0.1,
          max: 2,
          step: 0.05,
          value: 0.5,
          unit: 'kg',
        }) +
          slider({
            id: 'os-A',
            label: `Simpangan awal (amplitudo) ${tex('A')}`,
            aria: 'Amplitudo: jarak beban ditarik ke bawah dari titik setimbang',
            min: 0,
            max: 20,
            step: 0.5,
            value: 8,
            unit: 'cm',
          }) +
          toggle('os-damp', 'Redaman (gesekan udara kecil)', damp) +
          `<p class="hint">${icon('touch_app')}Seret beban ke bawah di gambar (atau fokuskan lalu tekan panah atas/bawah), lalu tekan Jalankan untuk melepasnya.</p>`,
      ) +
      `<div class="ctrl"><h4>${icon('calculate')}Rumus</h4><div id="os-f" class="readout"></div></div>` +
      `<div class="ctrl"><h4>${icon('timer')}Pengukuran vs teori</h4><div id="os-live" class="readout"></div></div>`,
    observe: [
      r`Ubah amplitudo $A$ lalu ukur lagi periodenya. Apakah $T$ berubah?`,
      r`Gandakan massa $m$. Berapa kali periode bertambah? Bandingkan dengan $\sqrt{2}$.`,
      r`Nyalakan redaman. Amplitudo mengecil, tetapi bagaimana dengan periode yang terukur?`,
    ],
    presets: [
      {
        label: 'Contoh 01: m 0,4 kg, k 40 N/m',
        ex: 'elastisitas-getaran-01',
        apply: () => preset('tunggal', { m: 0.4, k1: 40, A: 3 }),
      },
      {
        label: 'Contoh 02: seri 50 & 200 N/m',
        ex: 'elastisitas-getaran-02',
        apply: () => preset('seri', { m: 0.4, k1: 50, k2: 200, A: 2 }),
      },
      {
        label: 'Contoh 02: paralel 50 & 200 N/m',
        ex: 'elastisitas-getaran-02',
        apply: () => preset('paralel', { m: 0.4, k1: 50, k2: 200, A: 2 }),
      },
      {
        label: 'Contoh 05: grafik x–t (T = 0,4 s)',
        ex: 'elastisitas-getaran-05',
        apply: () => preset('tunggal', { m: 0.2, k1: 5 * Math.PI ** 2, A: 5 }),
      },
    ],
    reset: () => preset('tunggal', { m: 0.5, k1: 50, A: 8 }),
  });

  const sc = mountScene($('#os-scene', host)!, { items: [] }, { fbdToggle: true, zoom: false, keyStep: 0.005, onDrag });
  const pl = mountPlot($('#os-plot', host)!, {
    x: { label: 't', unit: 's' },
    y: { label: 'x', unit: 'cm' },
    series: [],
  });

  let simRef: Sim<St> | null = null;
  const read = bindSliders(host, () => {
    par = params();
    simRef?.reset();
  });
  bindSeg(host, 'os-mode', (v) => {
    mode = v as Mode;
    showMode();
    par = params();
    simRef?.reset();
  });
  $<HTMLInputElement>('#os-damp', host)!.addEventListener('change', (e) => {
    damp = (e.target as HTMLInputElement).checked;
    par = params();
    simRef?.reset();
  });

  function showMode() {
    $('#os-k2w', host)!.hidden = mode === 'tunggal';
    put(host, '#os-k1n', `Konstanta pegas ${tex(mode === 'tunggal' ? 'k' : 'k_1')}`);
  }

  function params(): Par {
    const v = read();
    const m = v['os-m'];
    const k1 = v['os-k1'];
    const k2 = v['os-k2'];
    const k = mode === 'tunggal' ? k1 : mode === 'seri' ? (k1 * k2) / (k1 + k2) : k1 + k2;
    const T = 2 * Math.PI * Math.sqrt(m / k);
    return {
      mode,
      m,
      k1,
      k2,
      k,
      A: v['os-A'] / 100,
      damp,
      b: damp ? 2 * ZETA * Math.sqrt(k * m) : 0,
      T,
      Td: damp ? T / Math.sqrt(1 - ZETA * ZETA) : T,
      dy: (m * g) / k,
      win: Math.min(12, Math.max(2, 4.5 * T)),
    };
  }
  let par = params();

  const sim = createSim<St>({
    init: () => ({ y: -par.A, v: 0, hist: [[0, par.A * 100]], cross: [], sw: 'idle', t0: 0, n: 0, T10: NaN }),
    step: (st, dt, t) => {
      const p = par;
      const h = dt / SUB;
      const acc = (y: number, v: number) => (-p.k * y - p.b * v) / p.m;
      for (let i = 0; i < SUB; i++) {
        const { y, v } = st;
        const k1y = v;
        const k1v = acc(y, v);
        const k2y = v + (h / 2) * k1v;
        const k2v = acc(y + (h / 2) * k1y, v + (h / 2) * k1v);
        const k3y = v + (h / 2) * k2v;
        const k3v = acc(y + (h / 2) * k2y, v + (h / 2) * k2v);
        const k4y = v + h * k3v;
        const k4v = acc(y + h * k3y, v + h * k3v);
        const y1 = y + (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
        const v1 = v + (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
        if (y < 0 && y1 >= 0 && v1 > 0) {
          const tc = t + i * h + (h * -y) / (y1 - y);
          st.cross.push(tc);
          if (st.cross.length > 40) st.cross.shift();
          if (st.sw === 'wait') {
            st.sw = 'count';
            st.t0 = tc;
            st.n = 0;
          } else if (st.sw === 'count' && ++st.n >= NOSC) {
            st.sw = 'done';
            st.T10 = tc - st.t0;
          }
        }
        st.y = y1;
        st.v = v1;
      }
      const tn = t + dt;
      const last = st.hist[st.hist.length - 1];
      if (!last || tn - last[0] >= p.win / 600) st.hist.push([tn, -st.y * 100]);
      while (st.hist.length && st.hist[0][0] < tn - p.win) st.hist.shift();
    },
    render: (st, t) => paint(st, t),
  });
  simRef = sim;
  simControls($('#os-bar', host)!, sim);
  sim.onChange(() => {
    if (fast && !sim.running) {
      fast = false;
      sim.setSpeed(1);
    }
    paint(sim.state, sim.t, true);
  });

  $('#os-sw', host)!.addEventListener('click', () => armStopwatch(false));
  $('#os-fast', host)!.addEventListener('click', () => armStopwatch(true));

  function armStopwatch(quick: boolean) {
    if (par.A <= 0) {
      setStatus(`${icon('warning')}Tarik beban dulu (A > 0) agar beban bergetar.`, 'bad');
      return;
    }
    const st = sim.state;
    if (sim.finished) sim.reset();
    if (st.sw === 'done' || st.sw === 'idle') {
      st.sw = 'wait';
      st.n = 0;
      st.T10 = NaN;
    }
    if (quick) {
      fast = true;
      sim.setSpeed(FAST);
    }
    if (!sim.running) sim.play();
    paint(sim.state, sim.t, true);
  }

  function onDrag(id: string, pt: V2) {
    if (id !== 'mass') return;
    const G = geo(par, 0);
    const A = Math.min(20, Math.max(0, Math.round(((G.yEq - blockH(par) / 2 - pt[1]) * 100) / 0.5) * 0.5));
    setSlider(host, 'os-A', A);
  }

  /** Nilai k dari contoh soal boleh tidak bulat (mis. 5π²): langkah slider dilonggarkan sementara. */
  function setK(id: string, v: number) {
    const inp = $<HTMLInputElement>('#' + id, host)!;
    inp.step = Number.isInteger(v) ? '1' : 'any';
    setSlider(host, id, v);
  }
  for (const id of ['os-k1', 'os-k2']) {
    const inp = $<HTMLInputElement>('#' + id, host)!;
    const snap = () => {
      if (inp.step === '1') return;
      const before = inp.value;
      inp.step = '1';
      if (inp.value !== before) inp.dispatchEvent(new Event('input', { bubbles: true }));
    };
    inp.addEventListener('pointerdown', snap);
    inp.addEventListener('keydown', snap);
  }

  function preset(m: Mode, o: { m: number; k1: number; k2?: number; A: number }) {
    if (m !== mode) $<HTMLButtonElement>(`#os-mode button[data-v="${m}"]`, host)?.click();
    if (damp) {
      damp = false;
      $<HTMLInputElement>('#os-damp', host)!.checked = false;
    }
    setSlider(host, 'os-m', o.m);
    setK('os-k1', o.k1);
    if (o.k2 !== undefined) setK('os-k2', o.k2);
    setSlider(host, 'os-A', o.A);
    par = params();
    sim.reset();
  }

  /* ---------- geometri & gambar ---------- */

  /** Tinggi gambar beban (m). */
  function blockH(p: Par) {
    return Math.max(0.1, 0.09 + 0.05 * p.m);
  }

  /** Panjang alami (visual) dan posisi tepi atas beban (koordinat dunia, langit-langit di y = 0). */
  function geo(p: Par, y: number) {
    const L0 = p.mode === 'seri' ? 0.28 : 0.45;
    const Lnat = p.mode === 'seri' ? 2 * L0 : L0;
    const yNat = -Lnat;
    const yEq = yNat - p.dy;
    return { L0, Lnat, yNat, yEq, yTop: yEq + y };
  }

  function setStatus(html: string, cls = '') {
    if (html === statusTxt) return;
    statusTxt = html;
    const el = $('#os-status', host)!;
    el.className = 'lab-status ' + cls;
    el.innerHTML = html;
  }

  function paint(st: St, t: number, force = false) {
    const p = par;
    const G = geo(p, st.y);
    const bw = 0.26;
    const bh = blockH(p);
    const yBot = G.yEq - p.A - bh - 0.12;
    const yspan = -yBot + 0.12;
    const xw = Math.max(1.3, yspan * 1.15);
    const x0 = -0.45;
    const items: SceneItem[] = [{ t: 'ceiling', y: 0, x0: -0.3, x1: 0.3 }];
    const yt = G.yTop;
    const Fs = p.k * (p.dy - st.y); // gaya pegas total (N), ke atas
    if (p.mode === 'tunggal') {
      items.push({ t: 'spring', a: [0, 0], b: [0, yt], coils: 12, label: 'k' });
    } else if (p.mode === 'seri') {
      const yMid = -(G.L0 + Fs / p.k1);
      items.push(
        { t: 'spring', a: [0, 0], b: [0, yMid], coils: 9, label: 'k_1' },
        { t: 'spring', a: [0, yMid], b: [0, yt], coils: 9, label: 'k_2' },
        { t: 'point', p: [0, yMid], color: 'var(--onv)' },
      );
    } else {
      items.push(
        { t: 'spring', a: [-0.08, 0], b: [-0.08, yt], coils: 12, width: 8, label: 'k_1' },
        { t: 'spring', a: [0.08, 0], b: [0.08, yt], coils: 12, width: 8 },
        { t: 'label', p: [0.21, yt / 2], tex: 'k_2', color: 'var(--onv)', size: 14 },
      );
    }
    const ctr: V2 = [0, yt - bh / 2];
    items.push({ t: 'block', c: ctr, w: bw, h: bh, label: 'm' });

    // garis acuan: ujung pegas tanpa beban, titik setimbang, batas amplitudo
    const xa = 0.22;
    const xb = x0 + xw - 0.05;
    items.push(
      { t: 'line', a: [-0.3, G.yNat], b: [xb, G.yNat], dash: true, color: 'var(--ol)', width: 1.3 },
      { t: 'label', p: [xb - 0.28, G.yNat + (11 * xw) / 480], tex: 'tanpa beban', color: 'var(--onv)', size: 12 },
      { t: 'line', a: [-0.3, G.yEq], b: [xb, G.yEq], dash: true, color: 'var(--c)', width: 1.6 },
      { t: 'label', p: [xb - 0.26, G.yEq - (11 * xw) / 480], tex: 'setimbang', color: 'var(--c)', size: 12 },
    );
    if (p.dy > 0.02)
      items.push({ t: 'dim', a: [xa + 0.22, G.yEq], b: [xa + 0.22, G.yNat], label: r`\tfrac{mg}{k}`, off: 0 });
    if (p.A > 0.004) {
      items.push(
        { t: 'line', a: [-0.3, G.yEq - p.A], b: [xa + 0.1, G.yEq - p.A], dash: true, color: 'var(--ol)', width: 1 },
        { t: 'line', a: [-0.3, G.yEq + p.A], b: [xa + 0.1, G.yEq + p.A], dash: true, color: 'var(--ol)', width: 1 },
        { t: 'dim', a: [-0.3, G.yEq], b: [-0.3, G.yEq - p.A], label: 'A', off: 0 },
      );
    }

    // gaya (lapisan FBD): berat dan gaya pegas
    const U = Math.max(0.12, 0.1 * yspan);
    items.push({ t: 'force', at: ctr, vec: [0, -U], kind: 'w', label: r`\va{w}` });
    if (Math.abs(Fs) > 1e-6)
      items.push({
        t: 'force',
        at: [0.13, yt],
        vec: [0, (U * Fs) / (p.m * g)],
        kind: 'F',
        label: r`F_\text{pegas}`,
      });

    const sim0 = simRef;
    const idle = !sim0 || (!sim0.running && sim0.t === 0);
    sc.update({
      r: [x0, x0 + xw, yBot, 0.12],
      aria: `Beban ${fmt(p.m)} kg digantung pada ${p.mode === 'tunggal' ? 'satu pegas' : `dua pegas ${p.mode}`}; titik setimbang turun ${fmt(p.dy * 100, { sig: 3 })} cm; simpangan sekarang ${fmt(-st.y * 100, { sig: 3 })} cm di bawah titik setimbang`,
      items,
      handles: idle ? [{ id: 'mass', p: ctr, label: 'Beban: geser ke bawah untuk menarik beban (amplitudo)' }] : [],
    });

    if (force || frame++ % 2 === 0 || !sim0?.running) paintPlot(st, t, p);
    paintFormula(p);
    paintLive(st, p);

    if (fast && st.sw === 'done' && sim0?.running) sim0.pause();
  }

  function paintPlot(st: St, t: number, p: Par) {
    const ym = Math.max(1, p.A * 100 * 1.25);
    const xmin = Math.max(0, t - p.win);
    pl.update({
      x: { label: 't', unit: 's', min: xmin, max: Math.max(p.win, t) },
      y: { label: 'x', unit: 'cm', min: -ym, max: ym },
      series: [
        { kind: 'line', f: () => p.A * 100, n: 2, dash: true, color: 'var(--ol)', width: 1.4 },
        { kind: 'line', f: () => -p.A * 100, n: 2, dash: true, color: 'var(--ol)', width: 1.4 },
        { kind: 'line', pts: st.hist.slice(), color: 'var(--c)', label: 'simpangan x (ke bawah +)' },
        {
          kind: 'scatter',
          pts: st.cross.filter((c) => c >= xmin).map((c): Pt => [c, 0]),
          color: 'var(--fv)',
          label: 'lewat titik setimbang (bergerak ke atas)',
        },
      ],
      aria: `Grafik simpangan x (ke bawah positif) terhadap waktu t, amplitudo ${fmt(p.A * 100)} cm, periode teori ${fmt(p.T, { sig: 3 })} s`,
    });
  }

  function paintFormula(p: Par) {
    const key = JSON.stringify([p.mode, p.m, p.k1, p.k2, p.damp]);
    if (key === fKey) return;
    fKey = key;
    const n = (v: number) => fmtTex(v);
    const q = (v: number) => fmtTex(v, { sig: 3, trim: true });
    let html = '';
    if (p.mode === 'seri')
      html += formula(
        r`k_s = \dfrac{k_1k_2}{k_1+k_2} = \dfrac{(${n(p.k1)})(${n(p.k2)})}{${n(p.k1)}+${n(p.k2)}} = ${q(p.k)}\Npm`,
      );
    else if (p.mode === 'paralel') html += formula(r`k_p = k_1 + k_2 = ${n(p.k1)} + ${n(p.k2)} = ${q(p.k)}\Npm`);
    const ks = p.mode === 'tunggal' ? 'k' : p.mode === 'seri' ? 'k_s' : 'k_p';
    html +=
      formula(r`T = 2\pi\sqrt{\dfrac{m}{${ks}}} = 2\pi\sqrt{\dfrac{${n(p.m)}}{${q(p.k)}}} = ${q(p.T)}\s`) +
      formula(r`f = \dfrac{1}{T} = \dfrac{1}{${q(p.T)}} = ${q(1 / p.T)}\un{Hz}`) +
      formula(
        r`\Delta y = \dfrac{mg}{${ks}} = \dfrac{(${n(p.m)})(10)}{${q(p.k)}} = ${q(p.dy)}\m = ${q(p.dy * 100)}\un{cm}`,
      );
    if (p.damp)
      html += formula(
        r`T_d = \dfrac{T}{\sqrt{1-\zeta^2}} = \dfrac{${q(p.T)}}{\sqrt{1-(0{,}05)^2}} = ${fmtTex(p.Td, { sig: 4 })}\s`,
      );
    html += `<p class="hint">${icon('info')}${tex('\\Delta y')} = turunnya titik setimbang saat beban digantung. Getaran terjadi di sekitar titik setimbang itu; ${tex('T')} tidak bergantung pada ${tex('A')} maupun ${tex('g')}.</p>`;
    put(host, '#os-f', html);
  }

  function paintLive(st: St, p: Par) {
    const Tref = p.damp ? p.Td : p.T;
    const c = st.cross;
    let Tauto: number | null = null;
    if (c.length >= 2) {
      const k = Math.min(5, c.length - 1);
      Tauto = (c[c.length - 1] - c[c.length - 1 - k]) / k;
    }
    let html =
      readRow('Simpangan x sekarang (ke bawah +)', `${fmt(-st.y * 100, { dec: 2 })} cm`) +
      readRow('T teori 2π√(m/k)', `${fmt(p.T, { sig: 4 })} s`) +
      (p.damp ? readRow('T teori teredam', `${fmt(p.Td, { sig: 4 })} s`) : '') +
      readRow(
        'T dari grafik (otomatis)',
        Tauto === null
          ? '— (menunggu 2 kali lewat titik setimbang)'
          : `${fmt(Tauto, { sig: 4 })} s${errTxt(Tauto, Tref)}`,
      );
    if (st.sw === 'done')
      html +=
        readRow(`Waktu ${NOSC} getaran`, `${fmt(st.T10, { sig: 4 })} s`) +
        readRow(`T = t/${NOSC} (stopwatch)`, `${fmt(st.T10 / NOSC, { sig: 4 })} s${errTxt(st.T10 / NOSC, Tref)}`);
    html += readRow('Frekuensi teori f', `${fmt(1 / p.T, { sig: 3 })} Hz`);
    put(host, '#os-live', html);

    const sim0 = simRef;
    if (st.sw === 'wait') setStatus(`${icon('timer')}Stopwatch siap: mulai saat beban lewat titik setimbang ke atas…`);
    else if (st.sw === 'count') setStatus(`${icon('timer')}Menghitung getaran: ${st.n} dari ${NOSC}…`);
    else if (st.sw === 'done')
      setStatus(
        `${icon('check_circle')}${NOSC} getaran dalam ${fmt(st.T10, { sig: 4 })} s → T = ${fmt(st.T10 / NOSC, { sig: 4 })} s (teori ${fmt(Tref, { sig: 4 })} s).`,
        'ok',
      );
    else if (p.A <= 0) setStatus(`${icon('info')}A = 0: beban diam di titik setimbang. Tarik beban ke bawah dulu.`);
    else if (!sim0 || sim0.t === 0) setStatus(`${icon('touch_app')}Tekan Jalankan untuk melepas beban.`);
    else setStatus(`${icon('waves')}Beban bergetar di sekitar titik setimbang.`);
  }

  showMode();
  sim.reset();
  return () => sim.destroy();
}
