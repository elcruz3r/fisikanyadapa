/**
 * Lab kunci pas & torsi: seret titik tangkap dan ujung panah gaya. Mur
 * berputar bila |τ| melebihi torsi ambang.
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

/** 1 satuan dunia = 10 cm; 1 satuan panah = 50 N. */
const CM = 0.1;
const NPU = 50;
const LEN = 3.5;

export function mount(host: HTMLElement): () => void {
  let at: V2 = [3, 0];
  let tip: V2 = [3, 2.4];
  let nutAngle = 0;
  let raf = 0;
  let last = 0;

  labLayout(host, {
    stage: `<div id="kp-scene"></div><div class="lab-status" id="kp-status" aria-live="polite"></div>`,
    panel:
      ctrlCard(
        'tune',
        'Mur',
        slider({
          id: 'kp-th',
          label: `Torsi ambang ${tex('\\tau_\\text{ambang}')}`,
          aria: 'Torsi ambang',
          min: 10,
          max: 80,
          step: 5,
          value: 40,
          unit: 'N m',
        }),
      ) + `<div class="ctrl"><h4>${icon('calculate')}Perhitungan</h4><div id="kp-read" class="readout"></div></div>`,
    observe: [
      r`Seret titik tangkap mendekati mur. Berapa gaya yang dibutuhkan agar mur tetap berputar?`,
      r`Arahkan gaya menuju mur. Mengapa torsinya nol walau panahnya panjang?`,
      r`Bandingkan $rF\sin\theta$ dengan $F\,d$. Apakah selalu sama?`,
    ],
    presets: [
      {
        label: 'Kunci 30 cm, tegak lurus',
        ex: 'rotasi-torsi-12',
        apply: () => setState([3, 0], [3, 4], 60),
      },
      {
        label: 'Kunci 30 cm, sudut 60°',
        ex: 'rotasi-torsi-12',
        apply: () => setState([3, 0], [3 + (231 / NPU) * 0.5, (231 / NPU) * Math.sin(Math.PI / 3)], 60),
      },
      {
        label: 'Gaya bersudut 30°',
        ex: 'rotasi-torsi-02',
        apply: () => setState([3.5, 0], [3.5 + 1 * Math.cos(Math.PI / 6), 1 * Math.sin(Math.PI / 6)], 10),
      },
    ],
    reset: () => setState([3, 0], [3, 2.4], 40),
  });

  const sc = mountScene(
    $('#kp-scene', host)!,
    { items: [] },
    {
      fbdToggle: true,
      keyStep: 0.1,
      onDrag: (id, p) => {
        if (id === 'at') {
          const x = Math.min(LEN, Math.max(0.5, Math.round(p[0] * 10) / 10));
          const d: V2 = [tip[0] - at[0], tip[1] - at[1]];
          at = [x, 0];
          tip = [x + d[0], d[1]];
        } else tip = [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
        draw();
      },
    },
  );
  const read = bindSliders(host, () => draw());

  function setState(a: V2, t: V2, th: number) {
    at = a;
    tip = t;
    setSlider(host, 'kp-th', th);
    draw();
  }

  function physics() {
    const F: V2 = [(tip[0] - at[0]) * NPU, (tip[1] - at[1]) * NPU];
    const rr = at[0] * CM;
    const tau = rr * F[1]; // r sepanjang +x
    const Fm = Math.hypot(F[0], F[1]);
    const theta = (Math.atan2(F[1], F[0]) * 180) / Math.PI;
    const d = Fm > 1e-9 ? Math.abs(tau) / Fm : 0;
    return { F, r: rr, tau, Fm, theta, d };
  }

  function draw() {
    const { r: rr, tau, Fm, theta, d } = physics();
    const th = read()['kp-th'];
    const turns = Math.abs(tau) >= th;
    const items: SceneItem[] = [
      { t: 'rod', a: [0, 0], b: [LEN + 0.3, 0], w: 16 },
      {
        t: 'shape',
        pts: [...Array(6).keys()].map((i): V2 => {
          const a = nutAngle + (i * Math.PI) / 3;
          return [0.42 * Math.cos(a), 0.42 * Math.sin(a)];
        }),
        tint: true,
      },
      { t: 'pivot', p: [0, 0], kind: 'poros', label: 'O' },
      { t: 'dim', a: [0, 0], b: at, label: 'r', off: -30 },
      { t: 'angle', c: at, from: 0, to: tip, label: '\\theta' },
      { t: 'moment-arm', pivot: [0, 0], line: [at, tip], label: 'd' },
      { t: 'force', at, vec: [tip[0] - at[0], tip[1] - at[1]], kind: 'F', label: '\\va{F}' },
    ];
    if (Math.abs(tau) > 0.01)
      items.push({ t: 'torque-arc', c: [0, 0], r: 0.75, dir: tau > 0 ? 1 : -1, label: '\\tau' });
    sc.update({
      r: [-1.2, 6.2, -2.4, 4.2],
      aria: `Kunci pas dengan gaya ${fmt(Fm, { sig: 3 })} newton pada jarak ${fmt(rr * 100)} sentimeter dari mur; torsi ${fmt(tau, { sig: 3 })} newton meter`,
      items,
      handles: [
        { id: 'at', p: at, label: 'Titik tangkap gaya pada kunci (geser kiri-kanan)' },
        { id: 'tip', p: tip, label: 'Ujung panah gaya (arah dan besar)' },
      ],
    });
    put(
      host,
      '#kp-read',
      formula(
        `\\tau = rF\\sin\\theta = (${fmtTex(rr)})(${fmtTex(Fm, { sig: 3 })})\\sin ${fmtTex(theta, { dec: 1 })}^\\circ = ${fmtTex(tau, { sig: 3 })}\\Nm`,
      ) +
        readRow('Lengan r', fmt(rr * 100) + ' cm') +
        readRow('Gaya F', fmt(Fm, { sig: 3 }) + ' N') +
        readRow('Lengan momen d', fmt(d * 100, { sig: 3 }) + ' cm') +
        readRow('F·d', fmt(Fm * d, { sig: 3 }) + ' N m') +
        readRow(
          'Arah',
          Math.abs(tau) < 0.01 ? 'tidak berputar' : tau > 0 ? 'berlawanan jarum jam (+)' : 'searah jarum jam (−)',
        ),
    );
    const st = $('#kp-status', host)!;
    st.className = 'lab-status ' + (turns ? 'ok' : 'bad');
    st.innerHTML = turns
      ? `${icon('autorenew')}Mur berputar: |τ| = ${fmt(Math.abs(tau), { sig: 3 })} N m ≥ ${fmt(th)} N m`
      : `${icon('error')}Mur masih macet: |τ| = ${fmt(Math.abs(tau), { sig: 3 })} N m < ${fmt(th)} N m`;
    if (turns && !raf && !reducedMotion()) {
      last = performance.now();
      raf = requestAnimationFrame(spin);
    }
  }

  function spin(now: number) {
    raf = 0;
    const { tau } = physics();
    if (Math.abs(tau) < read()['kp-th']) return;
    nutAngle += Math.sign(tau) * 2 * ((now - last) / 1000);
    last = now;
    draw();
  }

  draw();
  return () => cancelAnimationFrame(raf);
}
