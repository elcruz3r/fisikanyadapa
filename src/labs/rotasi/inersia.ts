/**
 * Lab momen inersia: batang (tampak atas) dengan massa titik yang bisa digeser,
 * sumbu putar yang bisa dipindah, dan tombol "putar dengan torsi sama".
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
const L = 2; // panjang batang (m)
const TAU = 2; // torsi uji (N m)
const T_SPIN = 1.5; // lama putar (s)

export function mount(host: HTMLElement): () => void {
  let xs = [0.4, 1.6];
  let ax = 1;
  let phi = 0;
  let raf = 0;
  let lastAlpha: number | null = null;
  let result = '';

  labLayout(host, {
    stage: `<div id="in-scene"></div><div class="simbar"><button class="btn fill sm" type="button" id="in-spin">${icon('rotate_right')}Putar dengan torsi ${fmt(TAU)} N m</button><button class="btn tonal sm" type="button" id="in-add">${icon('add')}Beban</button><button class="btn tonal sm" type="button" id="in-del">${icon('remove')}Beban</button></div><div id="in-res" class="lab-status" aria-live="polite"></div>`,
    panel:
      ctrlCard(
        'tune',
        'Massa',
        slider({
          id: 'in-m',
          label: `Massa tiap beban ${tex('m')}`,
          aria: 'Massa tiap beban',
          min: 0.2,
          max: 2,
          step: 0.1,
          value: 0.5,
          unit: 'kg',
        }) +
          slider({
            id: 'in-M',
            label: `Massa batang ${tex('M')}`,
            aria: 'Massa batang',
            min: 0,
            max: 3,
            step: 0.1,
            value: 1,
            unit: 'kg',
          }),
      ) + `<div class="ctrl"><h4>${icon('calculate')}Momen inersia</h4><div id="in-read" class="readout"></div></div>`,
    observe: [
      r`Geser sumbu dari pusat ke ujung batang. Berapa kali lipat $I$ batang bertambah?`,
      r`Pindahkan semua beban ke dekat sumbu, lalu putar. Mengapa $\alpha$ jadi lebih besar?`,
      r`Perhatikan suku $Md^2$. Kapan suku ini nol?`,
    ],
    presets: [
      { label: 'Batang, sumbu di pusat', ex: 'rotasi-inersia-06', apply: () => preset([], 1, 0.5, 3) },
      { label: 'Batang, sumbu di ujung', ex: 'rotasi-inersia-06', apply: () => preset([], 0, 0.5, 3) },
      { label: 'Dua beban di ujung', apply: () => preset([0, 2], 1, 1, 0) },
      { label: 'Dua beban dekat sumbu', apply: () => preset([0.8, 1.2], 1, 1, 0) },
    ],
    reset: () => preset([0.4, 1.6], 1, 0.5, 1),
  });

  const sc = mountScene(
    $('#in-scene', host)!,
    { items: [] },
    {
      keyStep: 0.1,
      onDrag: (id, p) => {
        if (raf) return;
        phi = 0;
        const x = Math.min(L, Math.max(0, Math.round(p[0] * 10) / 10));
        if (id === 'ax') ax = x;
        else xs[Number(id.slice(1))] = x;
        draw();
      },
    },
  );
  const read = bindSliders(host, () => draw());

  function preset(nx: number[], a: number, m: number, M: number) {
    stop();
    xs = nx.slice();
    ax = a;
    setSlider(host, 'in-m', m);
    setSlider(host, 'in-M', M);
    draw();
  }

  function inertia() {
    const v = read();
    const m = v['in-m'];
    const M = v['in-M'];
    const parts = xs.map((x) => m * (x - ax) ** 2);
    const Icm = (M * L * L) / 12;
    const d = Math.abs(L / 2 - ax);
    const Ipar = M * d * d;
    const I = parts.reduce((s, p) => s + p, 0) + Icm + Ipar;
    return { m, M, parts, Icm, Ipar, d, I };
  }

  function draw() {
    const { m, M, parts, Icm, Ipar, d, I } = inertia();
    const P = (x: number): V2 => [ax + (x - ax) * Math.cos(phi), (x - ax) * Math.sin(phi)];
    const items: SceneItem[] = [
      { t: 'rod', a: P(0), b: P(L), w: 10 + M * 3, mass: M > 0, tint: true },
      ...xs.map((x, i): SceneItem => ({ t: 'disk', c: P(x), r: 0.07 + 0.04 * m, kind: 'bola', label: `m_${i + 1}` })),
      { t: 'pivot', p: [ax, 0], kind: 'poros', label: 'sumbu' },
    ];
    if (!raf) items.push({ t: 'dim', a: [0, 0], b: [L, 0], label: r`L = 2\un{m}`, off: -46 });
    if (raf || phi) items.push({ t: 'torque-arc', c: [ax, 0], r: 0.32, dir: 1, label: r`\tau` });
    sc.update({
      r: [-1.4, 3.4, -2, 2],
      aria: `Batang 2 meter dengan ${xs.length} beban, sumbu putar di ${fmt(ax)} meter; momen inersia ${fmt(I, { sig: 3 })} kilogram meter persegi`,
      items,
      handles: raf
        ? []
        : [
            { id: 'ax', p: [ax, 0], label: 'Sumbu putar (geser sepanjang batang)' },
            ...xs.map((x, i) => ({ id: 'm' + i, p: [x, 0] as V2, label: `Beban ${i + 1} (geser sepanjang batang)` })),
          ],
    });
    const terms = parts.map((_, i) => `m_${i + 1}r_${i + 1}^2`).join(' + ');
    put(
      host,
      '#in-read',
      formula(`I = ${terms ? terms + ' + ' : ''}\\tfrac{1}{12}ML^2 + Md^2 = ${fmtTex(I, { sig: 3 })}\\kgm2`) +
        parts
          .map((p, i) => readRow(`Beban ${i + 1}: r = ${fmt(Math.abs(xs[i] - ax))} m`, fmt(p, { sig: 3 }) + ' kg m²'))
          .join('') +
        readRow('Batang terhadap pusat ¹⁄₁₂ML²', fmt(Icm, { sig: 3 }) + ' kg m²') +
        readRow(`Suku sumbu sejajar Md² (d = ${fmt(d)} m)`, fmt(Ipar, { sig: 3 }) + ' kg m²') +
        readRow('α bila τ = 2 N m', I > 0 ? fmt(TAU / I, { sig: 3 }) + ' rad/s²' : '—'),
    );
    put(
      host,
      '#in-res',
      result ||
        `${icon('info')}Tekan "Putar" untuk memutar sistem dengan torsi ${fmt(TAU)} N m selama ${fmt(T_SPIN)} s.`,
    );
    ($('#in-add', host) as HTMLButtonElement).disabled = xs.length >= 4 || !!raf;
    ($('#in-del', host) as HTMLButtonElement).disabled = xs.length === 0 || !!raf;
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    phi = 0;
  }

  $('#in-add', host)!.addEventListener('click', () => {
    xs.push(Math.round(L * 10 * ((xs.length + 1) / 5)) / 10);
    draw();
  });
  $('#in-del', host)!.addEventListener('click', () => {
    xs.pop();
    draw();
  });
  $('#in-spin', host)!.addEventListener('click', () => {
    const { I } = inertia();
    if (I <= 0) return;
    stop();
    const alpha = TAU / I;
    const theta = 0.5 * alpha * T_SPIN ** 2;
    const cmp =
      lastAlpha == null
        ? ''
        : ` Sebelumnya α = ${fmt(lastAlpha, { sig: 3 })} rad/s² → sekarang ${alpha > lastAlpha ? 'lebih cepat' : alpha < lastAlpha ? 'lebih lambat' : 'sama'}.`;
    result = `${icon('rotate_right')}<span>α = τ/I = ${fmt(alpha, { sig: 3 })} rad/s²; dalam ${fmt(T_SPIN)} s berputar ${fmt(theta, { sig: 3 })} rad (${fmt(theta / (2 * Math.PI), { sig: 2 })} putaran).${cmp}</span>`;
    lastAlpha = alpha;
    if (reducedMotion()) {
      draw();
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(T_SPIN, (now - t0) / 1000);
      phi = 0.5 * alpha * t * t;
      raf = t < T_SPIN ? requestAnimationFrame(tick) : 0;
      draw();
      if (!raf) {
        // tahan sebentar lalu kembali ke posisi awal agar bisa diseret lagi
        setTimeout(() => {
          if (!raf) {
            phi = 0;
            draw();
          }
        }, 900);
      }
    };
    raf = requestAnimationFrame(tick);
  });

  draw();
  return stop;
}
