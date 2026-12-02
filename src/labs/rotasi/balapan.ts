/**
 * Lab balapan menggelinding: lima benda dilepas bersamaan di bidang miring
 * (lintasan paralel). Menggelinding murni a = g sinθ/(1+k); bila μ terlalu kecil
 * benda slip dan a = g(sinθ − μ cosθ). Bar energi untuk benda yang dipilih.
 */
import { $ } from '../../core/dom';
import { icon } from '../../core/icons';
import type { SceneItem, V2 } from '../../core/scene';
import { mountScene } from '../../core/scene/mount';
import { simControls } from '../../core/sim/controls';
import { createSim } from '../../core/sim/loop';
import { tex } from '../../core/tex';
import { bindSeg, bindSliders, ctrlCard, seg, setSlider, slider } from '../../core/ui';
import { fmt, fmtTex } from '../../core/units';
import { energyBars, formula, labLayout, put } from '../common';

const r = String.raw;
const g = 10;
const DEG = Math.PI / 180;

const BODIES = [
  { id: 'bola', name: 'Bola pejal', k: 0.4, kind: 'bola' as const, color: 'var(--fN)' },
  { id: 'silinder', name: 'Silinder pejal', k: 0.5, kind: 'silinder' as const, color: 'var(--fv)' },
  { id: 'berongga', name: 'Bola berongga', k: 2 / 3, kind: 'bola-berongga' as const, color: 'var(--fT)' },
  { id: 'cincin', name: 'Cincin', k: 1, kind: 'cincin' as const, color: 'var(--ff)' },
  { id: 'balok', name: 'Balok licin', k: 0, kind: null, color: 'var(--fF)' },
];

interface Racer {
  s: number;
  v: number;
  w: number; // kecepatan sudut × R (agar tak perlu R)
  phi: number;
  done: number | null;
}

export function mount(host: HTMLElement): () => void {
  let pick = 'silinder';

  labLayout(host, {
    stage: `<div id="bl-scene"></div><div id="bl-bar"></div><div class="race" id="bl-race" aria-live="off"></div>`,
    panel:
      ctrlCard(
        'tune',
        'Lintasan',
        slider({
          id: 'bl-th',
          label: `Sudut ${tex('\\theta')}`,
          aria: 'Sudut kemiringan',
          min: 10,
          max: 60,
          step: 1,
          value: 30,
          unit: '°',
        }) +
          slider({
            id: 'bl-L',
            label: `Panjang lintasan ${tex('L')}`,
            aria: 'Panjang lintasan',
            min: 1,
            max: 4,
            step: 0.5,
            value: 2,
            unit: 'm',
          }) +
          slider({
            id: 'bl-mu',
            label: `Koefisien gesek ${tex('\\mu')}`,
            aria: 'Koefisien gesek',
            min: 0,
            max: 0.6,
            step: 0.02,
            value: 0.4,
            unit: '',
          }),
      ) +
      ctrlCard(
        'bolt',
        'Energi benda (m = 1 kg)',
        seg(
          'bl-pick',
          'Benda',
          BODIES.slice(0, 4).map((b) => ({
            value: b.id,
            label: b.name.split(' ')[0] + (b.id === 'berongga' ? ' rongga' : ''),
          })),
          pick,
        ) + `<div id="bl-energy"></div><div id="bl-read" class="readout"></div>`,
      ),
    observe: [
      r`Siapa yang selalu menang di antara benda yang menggelinding? Apakah urutannya berubah bila sudut diubah?`,
      r`Turunkan $\mu$ sampai muncul tanda slip. Benda mana yang paling dulu slip, dan mengapa?`,
      r`Bandingkan bagian energi rotasi untuk cincin dan bola pejal di garis finis.`,
    ],
    presets: [
      { label: 'Balapan klasik 30°', ex: 'rotasi-gelinding-09', apply: () => preset(30, 2, 0.4) },
      { label: 'Lereng curam, μ kecil (slip)', ex: 'rotasi-gelinding-04', apply: () => preset(50, 2, 0.2) },
    ],
    reset: () => preset(30, 2, 0.4),
  });

  const sc = mountScene($('#bl-scene', host)!, { items: [] }, { zoom: false, legend: false });
  let simRef: { reset(): void } | null = null;
  const read = bindSliders(host, () => simRef?.reset());

  /** Percepatan, status slip, dan percepatan sudut (×R) tiap benda. */
  const dyn = () => {
    const v = read();
    const th = v['bl-th'] * DEG;
    const mu = v['bl-mu'];
    return BODIES.map((b) => {
      if (b.k === 0) return { a: g * Math.sin(th), aw: 0, slip: false, muMin: 0 };
      const muMin = (b.k * Math.tan(th)) / (1 + b.k);
      if (mu >= muMin) {
        const a = (g * Math.sin(th)) / (1 + b.k);
        return { a, aw: a, slip: false, muMin };
      }
      // slip: gesek kinetik μmg cosθ; α R = μ g cosθ / k
      return { a: g * (Math.sin(th) - mu * Math.cos(th)), aw: (mu * g * Math.cos(th)) / b.k, slip: true, muMin };
    });
  };

  const sim = createSim<Racer[]>({
    init: () => BODIES.map(() => ({ s: 0, v: 0, w: 0, phi: 0, done: null })),
    step: (st, dt, t) => {
      const L = read()['bl-L'];
      const D = dyn();
      st.forEach((x, i) => {
        if (x.done !== null) return;
        x.v += D[i].a * dt;
        x.w += D[i].aw * dt;
        x.s += x.v * dt;
        x.phi += (x.w * dt) / 0.12;
        if (x.s >= L) {
          x.done = t + dt - (x.s - L) / Math.max(x.v, 1e-9);
          x.s = L;
        }
      });
      return st.every((x) => x.done !== null);
    },
    render: (st) => paint(st),
  });
  simRef = sim;
  simControls($('#bl-bar', host)!, sim);
  bindSeg(host, 'bl-pick', (v) => {
    pick = v;
    paint(sim.state);
  });

  function preset(th: number, L: number, mu: number) {
    setSlider(host, 'bl-th', th);
    setSlider(host, 'bl-L', L);
    setSlider(host, 'bl-mu', mu);
    sim.reset();
  }

  function paint(st: Racer[]) {
    const v = read();
    const th = v['bl-th'] * DEG;
    const L = v['bl-L'];
    const D = dyn();
    const H = L * Math.sin(th);
    const W = L * Math.cos(th);
    const lane = 0.42;
    const items: SceneItem[] = [{ t: 'floor', y: -lane * 4 - 0.15, x0: -0.3, x1: W + 0.5 }];
    const u: V2 = [Math.cos(th), -Math.sin(th)]; // arah menuruni lereng
    const nrm: V2 = [Math.sin(th), Math.cos(th)];
    BODIES.forEach((b, i) => {
      const y0 = H - i * lane;
      items.push({ t: 'line', a: [0, y0], b: [W, y0 - H], width: 2.2, color: 'var(--onv)' });
      items.push({ t: 'label', p: [-0.1, y0 + 0.1], tex: b.name, color: b.color, size: 12 });
      const s = st[i].s;
      const rr = 0.12;
      const c: V2 = [s * u[0] + nrm[0] * rr, y0 + s * u[1] + nrm[1] * rr];
      if (b.kind) items.push({ t: 'disk', c, r: rr, kind: b.kind, rot: -st[i].phi });
      else items.push({ t: 'block', c, w: 0.22, h: 0.2, rot: -th / DEG });
      if (D[i].slip)
        items.push({ t: 'label', p: [c[0] + 0.3, c[1] + 0.25], tex: r`\text{slip!}`, color: 'var(--bad)', size: 13 });
    });
    items.push({ t: 'angle', c: [W, -4 * lane], from: 180, to: 180 - th / DEG, r: 36, label: r`\theta` });
    sc.update({
      r: [-1, W + 0.7, -lane * 4 - 0.4, H + 0.4],
      aria: `Lima benda menuruni bidang miring ${fmt(v['bl-th'])} derajat sepanjang ${fmt(L)} meter`,
      items,
    });

    // papan balapan
    const order = st
      .map((x, i) => ({ i, t: x.done }))
      .filter((x) => x.t !== null)
      .sort((a, b) => a.t! - b.t!)
      .map((x) => x.i);
    put(
      host,
      '#bl-race',
      BODIES.map((b, i) => {
        const x = st[i];
        const pos = order.indexOf(i);
        return `<div class="race-row"><span>${pos >= 0 ? `<b>#${pos + 1}</b> ` : ''}${b.name}</span><span class="tr"><i style="left:${(100 * x.s) / L}%;background:${b.color}"></i></span><b>${x.done !== null ? fmt(x.done, { dec: 2 }) + ' s' : fmt(Math.sqrt((2 * L) / D[i].a), { dec: 2 }) + ' s*'}</b></div>`;
      }).join('') +
        `<p class="hint">${icon('info')}* = waktu tempuh teori $t = \\sqrt{2L/a}$.</p>`.replace(
          '$t = \\sqrt{2L/a}$',
          tex('t = \\sqrt{2L/a}'),
        ),
    );

    // energi benda terpilih
    const i = BODIES.findIndex((b) => b.id === pick);
    const b = BODIES[i];
    const x = st[i];
    const m = 1;
    const EP0 = m * g * H;
    const h = H - x.s * Math.sin(th);
    const EP = m * g * h;
    const EKt = 0.5 * m * x.v ** 2;
    const EKr = 0.5 * b.k * m * x.w ** 2;
    const Q = Math.max(0, EP0 - EP - EKt - EKr);
    put(
      host,
      '#bl-energy',
      energyBars(
        [
          { label: 'EP', value: EP, color: 'var(--fN)' },
          { label: 'EK translasi', value: EKt, color: 'var(--fv)' },
          { label: 'EK rotasi', value: EKr, color: 'var(--c)' },
          ...(D[i].slip ? [{ label: 'Kalor (slip)', value: Q, color: 'var(--ff)' }] : []),
        ],
        EP0,
      ),
    );
    put(
      host,
      '#bl-read',
      formula(
        `a = \\dfrac{g\\sin\\theta}{1+k} = \\dfrac{(10)\\sin ${fmtTex(v['bl-th'])}^\\circ}{1+${fmtTex(b.k, { sig: 3 })}} = ${fmtTex((g * Math.sin(th)) / (1 + b.k), { sig: 3 })}\\mss`,
      ) +
        `<div class="r"><span>${tex('\\mu_\\text{min} = \\tfrac{k\\tan\\theta}{1+k}')}</span><b>${fmt(D[i].muMin, { sig: 3 })}</b></div>` +
        `<div class="lab-status ${D[i].slip ? 'bad' : 'ok'}">${icon(D[i].slip ? 'warning' : 'check_circle')}${D[i].slip ? `Slip: μ = ${fmt(v['bl-mu'])} < μ<sub>min</sub>` : 'Menggelinding tanpa slip'}</div>`,
    );
  }

  sim.reset();
  return () => sim.destroy();
}
