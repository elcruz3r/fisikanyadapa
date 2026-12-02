/**
 * Lab katrol bermassa: mesin Atwood atau beban di meja (licin/kasar) dengan
 * katrol cincin/pejal/tak bermassa. Simulasi langkah tetap + grafik v–t.
 */
import { $ } from '../../core/dom';
import { icon } from '../../core/icons';
import { mountPlot, type Pt } from '../../core/plot';
import type { SceneItem } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { simControls } from '../../core/sim/controls';
import { createSim } from '../../core/sim/loop';
import { tex } from '../../core/tex';
import { bindSeg, bindSliders, ctrlCard, readRow, seg, setSlider, slider } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;
const g = 10;
const R = 0.1; // jari-jari katrol sebenarnya (m)
const K: Record<string, number> = { cincin: 1, pejal: 0.5, ringan: 0 };

interface St {
  s: number;
  v: number;
}

export function mount(host: HTMLElement): () => void {
  let mode: 'atwood' | 'meja' = 'atwood';
  let kind = 'pejal';
  const hist: Pt[] = [];

  labLayout(host, {
    stage: `<div id="kt-scene"></div><div id="kt-bar"></div><div id="kt-plot" style="margin-top:8px"></div>`,
    panel:
      ctrlCard(
        'tune',
        'Susunan',
        seg(
          'kt-mode',
          'Susunan',
          [
            { value: 'atwood', label: 'Mesin Atwood' },
            { value: 'meja', label: 'Beban di meja' },
          ],
          mode,
        ) +
          seg(
            'kt-kind',
            'Jenis katrol',
            [
              { value: 'ringan', label: 'Tak bermassa' },
              { value: 'cincin', label: 'Cincin' },
              { value: 'pejal', label: 'Pejal' },
            ],
            kind,
          ),
      ) +
      ctrlCard(
        'weight',
        'Massa',
        slider({
          id: 'kt-m1',
          label: `Beban 1 ${tex('m_1')}`,
          aria: 'Massa beban 1',
          min: 0.5,
          max: 6,
          step: 0.5,
          value: 2,
          unit: 'kg',
        }) +
          slider({
            id: 'kt-m2',
            label: `Beban 2 ${tex('m_2')}`,
            aria: 'Massa beban 2',
            min: 0.5,
            max: 6,
            step: 0.5,
            value: 3,
            unit: 'kg',
          }) +
          slider({
            id: 'kt-M',
            label: `Katrol ${tex('M')}`,
            aria: 'Massa katrol',
            min: 0,
            max: 6,
            step: 0.5,
            value: 2,
            unit: 'kg',
          }) +
          `<div id="kt-mu-wrap">${slider({ id: 'kt-mu', label: `Koefisien gesek meja ${tex('\\mu')}`, aria: 'Koefisien gesek meja', min: 0, max: 0.6, step: 0.05, value: 0, unit: '' })}</div>`,
      ) +
      `<div class="ctrl"><h4>${icon('calculate')}Hasil</h4><div id="kt-read" class="readout"></div></div>`,
    observe: [
      r`Ubah katrol dari tak bermassa ke pejal lalu cincin. Mengapa percepatannya makin kecil?`,
      r`Bandingkan $T_1$ dan $T_2$. Kapan keduanya sama?`,
      r`Pada mode meja, naikkan $\mu$ sampai sistem tidak bergerak. Berapa $\mu$ batasnya?`,
    ],
    presets: [
      {
        label: 'Atwood 2 kg & 3 kg, katrol pejal 2 kg',
        ex: 'rotasi-newton-04',
        apply: () => preset('atwood', 'pejal', 2, 3, 2, 0),
      },
      { label: 'Meja licin, katrol pejal', ex: 'rotasi-newton-05', apply: () => preset('meja', 'pejal', 2, 1, 2, 0) },
      { label: 'Meja kasar μ = 0,2', ex: 'rotasi-newton-06', apply: () => preset('meja', 'cincin', 2, 2, 2, 0.2) },
    ],
    reset: () => preset('atwood', 'pejal', 2, 3, 2, 0),
  });

  const sc = mountScene($('#kt-scene', host)!, { items: [] }, { fbdToggle: true, zoom: false });
  const pl = mountPlot($('#kt-plot', host)!, {
    x: { label: 't', unit: 's' },
    y: { label: 'v', unit: 'm/s' },
    series: [],
  });

  const physics = () => {
    const v = read();
    const m1 = v['kt-m1'];
    const m2 = v['kt-m2'];
    const M = v['kt-M'];
    const mu = mode === 'meja' ? v['kt-mu'] : 0;
    const k = K[kind];
    const den = m1 + m2 + k * M;
    let a: number;
    let T1: number;
    let T2: number;
    let stuck = false;
    if (mode === 'atwood') {
      a = ((m2 - m1) * g) / den; // + : m2 turun
      T1 = m1 * (g + a);
      T2 = m2 * (g - a);
    } else {
      const drive = m2 * g - mu * m1 * g;
      if (drive <= 0) {
        stuck = true;
        a = 0;
        T1 = T2 = m2 * g;
      } else {
        a = drive / den;
        T1 = m1 * a + mu * m1 * g;
        T2 = m2 * (g - a);
      }
    }
    return { m1, m2, M, mu, k, den, a, T1, T2, stuck };
  };

  let simRef: { reset(): void; running: boolean } | null = null;
  let frame = 0;
  const read = bindSliders(host, () => simRef?.reset());
  const limit = () => (mode === 'atwood' ? 0.75 : 1);

  const sim = createSim<St>({
    init: () => {
      hist.length = 0;
      return { s: 0, v: 0 };
    },
    step: (st, dt) => {
      const { a } = physics();
      st.v += a * dt;
      st.s += st.v * dt;
      return Math.abs(st.s) >= limit();
    },
    render: (st, t) => {
      const p = physics();
      drawScene(st, p);
      if (!hist.length || t - hist[hist.length - 1][0] > 0.02) hist.push([t, st.v]);
      if (frame++ % 3 === 0 || !simRef?.running) {
        const tEnd = Math.sqrt((2 * limit()) / Math.max(Math.abs(p.a), 1e-6));
        const tMax = Math.max(1, Math.min(6, tEnd * 1.1));
        pl.update({
          x: { label: 't', unit: 's', min: 0, max: tMax },
          y: { label: 'v', unit: 'm/s', min: Math.min(0, p.a * tMax), max: Math.max(0.5, p.a * tMax) },
          series: [
            { kind: 'line', f: (x) => p.a * x, dash: true, label: 'teori v = at', color: 'var(--arm)' },
            { kind: 'line', pts: hist.slice(), label: 'simulasi', color: 'var(--c)' },
          ],
        });
      }
      paintRead(p);
    },
  });
  simRef = sim;
  simControls($('#kt-bar', host)!, sim);

  function preset(md: 'atwood' | 'meja', kd: string, m1: number, m2: number, M: number, mu: number) {
    mode = md;
    kind = kd;
    syncSeg();
    setSlider(host, 'kt-m1', m1);
    setSlider(host, 'kt-m2', m2);
    setSlider(host, 'kt-M', M);
    setSlider(host, 'kt-mu', mu);
    sim.reset();
  }
  function syncSeg() {
    host
      .querySelectorAll<HTMLButtonElement>('#kt-mode button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === mode)));
    host
      .querySelectorAll<HTMLButtonElement>('#kt-kind button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === kind)));
    ($('#kt-mu-wrap', host) as HTMLElement).hidden = mode !== 'meja';
  }
  bindSeg(host, 'kt-mode', (v) => {
    mode = v as 'atwood' | 'meja';
    syncSeg();
    sim.reset();
  });
  bindSeg(host, 'kt-kind', (v) => {
    kind = v;
    sim.reset();
  });

  function drawScene(st: St, p: ReturnType<typeof physics>) {
    const rot = st.s / 0.4; // putaran katrol di gambar
    const pk = kind === 'ringan' ? 'cincin' : (kind as 'cincin' | 'pejal');
    const sz = (m: number) => 0.32 + 0.05 * m;
    const items: SceneItem[] = [];
    const tScale = 0.028;
    if (mode === 'atwood') {
      const y1 = 0.95 + st.s;
      const y2 = 0.95 - st.s;
      const h1 = sz(p.m1);
      const h2 = sz(p.m2);
      items.push(
        { t: 'ceiling', y: 3.4, x0: -1, x1: 1 },
        { t: 'pulley', c: [0, 2.6], r: 0.4, kind: pk, rot, hang: [0, 3.4], label: kind === 'ringan' ? '' : 'M' },
        {
          t: 'rope',
          pts: [
            [-0.4, 2.6],
            [-0.4, y1 + h1 / 2],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0.4, 2.6],
            [0.4, y2 + h2 / 2],
          ],
        },
        { t: 'block', c: [-0.4, y1], w: h1, h: h1, label: 'm_1' },
        { t: 'block', c: [0.4, y2], w: h2, h: h2, label: 'm_2' },
        { t: 'floor', y: -0.5, x0: -1.4, x1: 1.4 },
        { t: 'force', at: [-0.4, y1 + h1 / 2], vec: [0, p.T1 * tScale], kind: 'T', label: 'T_1' },
        { t: 'force', at: [-0.4, y1 - h1 / 2], vec: [0, -p.m1 * g * tScale], kind: 'w', label: 'm_1g' },
        { t: 'force', at: [0.4, y2 + h2 / 2], vec: [0, p.T2 * tScale], kind: 'T', label: 'T_2' },
        { t: 'force', at: [0.4, y2 - h2 / 2], vec: [0, -p.m2 * g * tScale], kind: 'w', label: 'm_2g' },
      );
      if (Math.abs(p.a) > 1e-6)
        items.push({
          t: 'torque-arc',
          c: [0, 2.6],
          r: 0.6,
          dir: p.a > 0 ? -1 : 1,
          label: r`\alpha`,
          start: 30,
          sweep: 120,
        });
      sc.update({ r: [-1.8, 1.8, -0.7, 3.6], aria: 'Mesin Atwood dengan katrol bermassa', items });
    } else {
      const h1 = sz(p.m1);
      const h2 = sz(p.m2);
      const x1 = -2.2 + st.s;
      const y2 = 0.4 - st.s;
      items.push(
        { t: 'floor', y: 1.5, x0: -3.2, x1: 0, rough: p.mu > 0 },
        { t: 'line', a: [0, 1.5], b: [0, -0.9], width: 2 },
        { t: 'floor', y: -0.9, x0: -3.2, x1: 1.6 },
        { t: 'pulley', c: [0.4, 1.5 + h1 / 2 - 0.4], r: 0.4, kind: pk, rot, label: kind === 'ringan' ? '' : 'M' },
        {
          t: 'rope',
          pts: [
            [x1 + h1 / 2, 1.5 + h1 / 2],
            [0.4, 1.5 + h1 / 2],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0.8, 1.5 + h1 / 2 - 0.4],
            [0.8, y2 + h2 / 2],
          ],
        },
        { t: 'block', c: [x1, 1.5 + h1 / 2], w: h1 * 1.3, h: h1, label: 'm_1' },
        { t: 'block', c: [0.8, y2], w: h2, h: h2, label: 'm_2' },
        { t: 'force', at: [x1 + (h1 * 1.3) / 2, 1.5 + h1 / 2], vec: [p.T1 * tScale, 0], kind: 'T', label: 'T_1' },
        { t: 'force', at: [0.8, y2 + h2 / 2], vec: [0, p.T2 * tScale], kind: 'T', label: 'T_2' },
        { t: 'force', at: [0.8, y2 - h2 / 2], vec: [0, -p.m2 * g * tScale], kind: 'w', label: 'm_2g' },
      );
      if (p.mu > 0)
        items.push({
          t: 'force',
          at: [x1 - (h1 * 1.3) / 2, 1.5],
          vec: [-(p.stuck ? p.m2 * g : p.mu * p.m1 * g) * tScale, 0],
          kind: 'f',
          label: 'f',
        });
      sc.update({
        r: [-3.4, 1.8, -1.1, 2.6],
        aria: 'Balok di meja terhubung tali melalui katrol bermassa ke beban tergantung',
        items,
      });
    }
  }

  function paintRead(p: ReturnType<typeof physics>) {
    const num =
      mode === 'atwood'
        ? `(${fmtTex(p.m2)} - ${fmtTex(p.m1)})(10)`
        : `(${fmtTex(p.m2)})(10) - (${fmtTex(p.mu)})(${fmtTex(p.m1)})(10)`;
    put(
      host,
      '#kt-read',
      (p.stuck
        ? `<p class="lab-status bad">${icon('error')}Gesekan statis menahan sistem: ${fmt(p.m2 * g)} N ≤ μm₁g = ${fmt(p.mu * p.m1 * g, { sig: 3 })} N</p>`
        : formula(
            `a = \\dfrac{${num}}{${fmtTex(p.m1)} + ${fmtTex(p.m2)} + ${fmtTex(p.k)}(${fmtTex(p.M)})} = ${fmtTex(p.a, { sig: 3 })}\\mss`,
          )) +
        readRow(
          'Percepatan a',
          fmt(Math.abs(p.a), { sig: 3 }) + ' m/s²' + (mode === 'atwood' && p.a < 0 ? ' (m₁ turun)' : ''),
        ) +
        readRow('Tegangan T₁', fmt(p.T1, { sig: 3 }) + ' N') +
        readRow('Tegangan T₂', fmt(p.T2, { sig: 3 }) + ' N') +
        readRow('T₂ − T₁ (memutar katrol)', fmt(p.T2 - p.T1, { sig: 3 }) + ' N') +
        readRow(`α = a/R (R = ${fmt(R * 100)} cm)`, fmt(Math.abs(p.a) / R, { sig: 3 }) + ' rad/s²'),
    );
  }

  syncSeg();
  sim.reset();
  return () => sim.destroy();
}
