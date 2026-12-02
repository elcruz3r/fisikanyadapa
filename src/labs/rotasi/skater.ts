/**
 * Lab kursi putar/skater (tampak atas): tarik atau rentangkan lengan berbeban
 * saat berputar. L = Iω kekal (tanpa torsi luar), ω dan EK berubah.
 */
import { $ } from '../../core/dom';
import { icon } from '../../core/icons';
import { mountPlot, type Pt } from '../../core/plot';
import type { SceneItem, V2 } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { simControls } from '../../core/sim/controls';
import { createSim } from '../../core/sim/loop';
import { tex } from '../../core/tex';
import { bindSliders, ctrlCard, readRow, setSlider, slider } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { formula, labLayout, put } from '../common';

const r = String.raw;
/** Momen inersia badan + kursi (nilai pendekatan). */
const I_BODY = 1.2;

interface St {
  phi: number;
  L: number;
}

export function mount(host: HTMLElement): () => void {
  const hist: Pt[] = [];
  let ek0 = 0;

  labLayout(host, {
    stage: `<div id="sk-scene"></div><div id="sk-bar"></div><div id="sk-plot" style="margin-top:8px"></div>`,
    panel:
      ctrlCard(
        'sports_gymnastics',
        'Lengan',
        slider({
          id: 'sk-r',
          label: `Jarak beban ke sumbu ${tex('r')}`,
          aria: 'Jarak beban ke sumbu',
          min: 0.15,
          max: 0.9,
          step: 0.05,
          value: 0.8,
          unit: 'm',
        }) +
          `<p class="hint">${icon('touch_app')}Geser saat simulasi berjalan: $L$ tetap, $\\omega$ berubah.</p>`
            .replace('$L$', tex('L'))
            .replace('$\\omega$', tex('\\omega')),
      ) +
      ctrlCard(
        'tune',
        'Awal',
        slider({
          id: 'sk-m',
          label: `Massa tiap dumbel ${tex('m')}`,
          aria: 'Massa tiap dumbel',
          min: 0.5,
          max: 5,
          step: 0.5,
          value: 2,
          unit: 'kg',
        }) +
          slider({
            id: 'sk-w',
            label: `Kecepatan sudut awal ${tex('\\omega_0')}`,
            aria: 'Kecepatan sudut awal',
            min: 0.5,
            max: 4,
            step: 0.5,
            value: 1.5,
            unit: 'rad/s',
          }),
      ) +
      `<div class="ctrl"><h4>${icon('calculate')}Besaran</h4><div id="sk-read" class="readout"></div></div>`,
    observe: [
      r`Tarik lengan dari $0{,}8\un{m}$ ke $0{,}2\un{m}$. Berapa kali $\omega$ bertambah?`,
      r`Energi kinetik ikut berubah. Dari mana tambahan energinya?`,
      r`Apa yang terjadi pada $L$ bila tidak ada torsi luar?`,
    ],
    presets: [
      { label: 'Tarik lengan 0,8 → 0,2 m', ex: 'rotasi-momentum-12', apply: () => preset(0.8, 2, 1.5, 0.2) },
      { label: 'Penari menarik lengan', ex: 'rotasi-momentum-04', apply: () => preset(0.9, 1, 2, 0.3) },
    ],
    reset: () => preset(0.8, 2, 1.5),
  });

  const sc = mountScene($('#sk-scene', host)!, { items: [] }, { zoom: false, legend: false });
  const pl = mountPlot($('#sk-plot', host)!, {
    x: { label: 't', unit: 's' },
    y: { label: '\\omega', unit: 'rad/s' },
    series: [],
  });
  let simRef: { reset(): void; running: boolean } | null = null;
  const read = bindSliders(host, (_v, id) => {
    if (id !== 'sk-r') simRef?.reset();
    else if (simRef && !simRef.running) paint(sim.state, sim.t);
  });
  const inertia = () => {
    const v = read();
    return I_BODY + 2 * v['sk-m'] * v['sk-r'] ** 2;
  };
  let frame = 0;

  const sim = createSim<St>({
    init: () => {
      hist.length = 0;
      const L = inertia() * read()['sk-w'];
      ek0 = (L * L) / (2 * inertia());
      return { phi: 0, L };
    },
    step: (s, dt) => {
      s.phi += (s.L / inertia()) * dt;
    },
    render: (s, t) => paint(s, t),
  });
  simRef = sim;
  simControls($('#sk-bar', host)!, sim);

  function preset(r0: number, m: number, w0: number, rTo?: number) {
    setSlider(host, 'sk-r', r0);
    setSlider(host, 'sk-m', m);
    setSlider(host, 'sk-w', w0);
    sim.reset();
    if (rTo !== undefined) {
      sim.play();
      setTimeout(() => setSlider(host, 'sk-r', rTo), 1500);
    }
  }

  function paint(s: St, t: number) {
    const v = read();
    const I = inertia();
    const w = s.L / I;
    const EK = (s.L * s.L) / (2 * I);
    const P = (rad: number, a: number): V2 => [rad * Math.cos(a), rad * Math.sin(a)];
    const rr = v['sk-r'];
    const items: SceneItem[] = [
      { t: 'shape', circle: [[0, 0], 1.05], tint: false },
      { t: 'rod', a: P(rr, s.phi), b: P(rr, s.phi + Math.PI), w: 9 },
      { t: 'disk', c: [0, 0], r: 0.28, kind: 'silinder', rot: s.phi + Math.PI / 2, label: '' },
      { t: 'disk', c: P(rr, s.phi), r: 0.07 + 0.02 * v['sk-m'], kind: 'bola', label: 'm' },
      { t: 'disk', c: P(rr, s.phi + Math.PI), r: 0.07 + 0.02 * v['sk-m'], kind: 'bola', label: 'm' },
      { t: 'torque-arc', c: [0, 0], r: 0.5, dir: 1, label: r`\omega`, start: 20, sweep: 100 },
    ];
    sc.update({
      r: [-1.2, 1.2, -1.2, 1.2],
      aria: `Tampak atas orang di kursi putar memegang dua dumbel pada jarak ${fmt(rr)} meter, berputar ${fmt(w, { sig: 3 })} radian per sekon`,
      items,
    });
    if (!hist.length || t - hist[hist.length - 1][0] > 0.03 || t < hist[hist.length - 1][0]) hist.push([t, w]);
    while (hist.length && hist[0][0] < t - 10) hist.shift();
    if (frame++ % 3 === 0 || !simRef?.running)
      pl.update({
        x: { label: 't', unit: 's', min: Math.max(0, t - 10), max: Math.max(10, t) },
        y: { label: '\\omega', unit: 'rad/s', min: 0, max: Math.max(2, ...hist.map((p) => p[1])) * 1.15 },
        series: [{ kind: 'line', pts: hist.slice(), color: 'var(--c)' }],
      });
    put(
      host,
      '#sk-read',
      formula(
        `\\omega = \\dfrac{L}{I} = \\dfrac{${fmtTex(s.L, { sig: 3 })}}{${fmtTex(I_BODY)} + 2(${fmtTex(v['sk-m'])})(${fmtTex(rr)})^2} = ${fmtTex(w, { sig: 3 })}\\rads`,
      ) +
        readRow('Momen inersia I', fmt(I, { sig: 3 }) + ' kg m²') +
        readRow('Kecepatan sudut ω', fmt(w, { sig: 3 }) + ' rad/s') +
        readRow('Momentum sudut L (tetap)', fmt(s.L, { sig: 3 }) + ' kg m²/s') +
        readRow('Energi kinetik EK', fmt(EK, { sig: 3 }) + ' J') +
        readRow('EK / EK awal', fmt(EK / ek0, { sig: 3 }) + '×') +
        `<p class="hint">${icon('info')}Badan + kursi dianggap ${tex(`I_0 = ${fmtTex(I_BODY)}\\kgm2`)} (nilai pendekatan).</p>`,
    );
  }

  sim.reset();
  return () => sim.destroy();
}
