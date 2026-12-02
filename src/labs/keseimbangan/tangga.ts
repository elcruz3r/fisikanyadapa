/**
 * Lab tangga bersandar: tangga homogen (L, M) bersandar pada dinding dengan
 * sudut θ terhadap lantai, orang (m) berdiri sejauh s dari kaki tangga.
 * FBD lengkap: w tangga, w orang, N₁, f₁ (lantai), N₂, f₂ (dinding).
 *
 * Model: dinding licin → statis tertentu. Dinding kasar → statis tak tentu;
 * lab memakai model buku: gesekan dinding dianggap penuh (f₂ = μ₂N₂, ke atas),
 * persis keadaan di ambang tergelincir. Tangga aman bila f₁ ≤ μ₁N₁. Syarat
 * ini setara dengan syarat "ada pasangan gesekan yang memenuhi semua batas".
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
const SLIDE_T = 0.9; // lama animasi tergelincir (s)

/** sin/cos dengan pendekatan buku SMA untuk 37° dan 53°. */
function trig(deg: number): { s: number; c: number; approx: boolean } {
  if (deg === 37) return { s: 0.6, c: 0.8, approx: true };
  if (deg === 53) return { s: 0.8, c: 0.6, approx: true };
  return { s: Math.sin(deg * DEG), c: Math.cos(deg * DEG), approx: false };
}

interface Cfg {
  th: number;
  L: number;
  M: number;
  m: number;
  s: number;
  mu1: number;
  mu2: number;
  /** Jarak kaki tangga dari dinding (m): bila diisi, sudut dihitung persis dari cos θ = d/L. */
  d?: number;
}

export function mount(outer: HTMLElement): () => void {
  // elemen akar baru: listener yang dipasang ke host ikut hilang saat lab diganti
  const host = document.createElement('div');
  outer.append(host);
  /** Sudut tampilan saat animasi tergelincir (null = sudut slider). */
  let slideTh: number | null = null;
  /** Jarak kaki persis dari preset (cos θ = d/L); hilang saat sudut/panjang diubah. */
  let exactD: number | null = null;
  let raf = 0;
  let timer = 0;

  labLayout(host, {
    stage: `<div id="tg-scene"></div><div class="simbar"><button class="btn tonal sm" type="button" id="tg-replay">${icon('replay')}Putar ulang luncuran</button></div><div class="lab-status" id="tg-status" aria-live="polite"></div><p class="hint" id="tg-hint"></p>`,
    panel:
      ctrlCard(
        'stairs',
        'Tangga',
        slider({
          id: 'tg-th',
          label: `Sudut terhadap lantai ${tex('\\theta')}`,
          aria: 'Sudut tangga terhadap lantai',
          min: 10,
          max: 85,
          step: 1,
          value: 53,
          unit: '°',
        }) +
          slider({
            id: 'tg-L',
            label: `Panjang tangga ${tex('L')}`,
            aria: 'Panjang tangga',
            min: 1,
            max: 10,
            step: 0.5,
            value: 5,
            unit: 'm',
          }) +
          slider({
            id: 'tg-M',
            label: `Massa tangga ${tex('M')}`,
            aria: 'Massa tangga',
            min: 0,
            max: 60,
            step: 1,
            value: 20,
            unit: 'kg',
          }),
      ) +
      ctrlCard(
        'sports_gymnastics',
        'Orang',
        slider({
          id: 'tg-m',
          label: `Massa orang ${tex('m')}`,
          aria: 'Massa orang',
          min: 0,
          max: 100,
          step: 1,
          value: 50,
          unit: 'kg',
        }) +
          slider({
            id: 'tg-s',
            label: `Jarak dari kaki tangga ${tex('s')}`,
            aria: 'Jarak orang dari kaki tangga, sepanjang tangga',
            min: 0,
            max: 5,
            step: 0.1,
            value: 2,
            unit: 'm',
          }),
      ) +
      ctrlCard(
        'tune',
        'Gesekan',
        slider({
          id: 'tg-mu1',
          label: `Koefisien gesek lantai ${tex('\\mu_1')}`,
          aria: 'Koefisien gesek statis lantai',
          min: 0,
          max: 1,
          step: 0.01,
          value: 0.5,
          unit: '',
        }) +
          slider({
            id: 'tg-mu2',
            label: `Koefisien gesek dinding ${tex('\\mu_2')} (0 = licin)`,
            aria: 'Koefisien gesek statis dinding, nol berarti licin',
            min: 0,
            max: 1,
            step: 0.01,
            value: 0,
            unit: '',
          }),
      ) +
      `<div class="ctrl"><h4>${icon('calculate')}Perhitungan</h4><div id="tg-read" class="readout"></div></div>`,
    observe: [
      r`Tanpa orang dan dengan dinding licin, turunkan $\theta$ perlahan. Pada sudut berapa tangga mulai tergelincir? Cocokkan dengan $\mu_1 = \dfrac{1}{2\tan\theta}$.`,
      r`Geser orang naik sedikit demi sedikit. Mengapa tangga yang aman di bawah bisa tergelincir saat orang hampir di puncak?`,
      r`Naikkan $\mu_2$ dari nol. Berapa banyak $\theta_\text{min}$ berkurang? Mengapa pengaruh dinding kasar relatif kecil?`,
    ],
    presets: [
      {
        label: 'Contoh tangga-01: semua gaya pada tangga',
        ex: 'keseimbangan-tangga-01',
        apply: () => preset({ th: 53, L: 5, M: 20, m: 0, s: 0, mu1: 0.5, mu2: 0, d: 3 }),
      },
      {
        label: 'Contoh tangga-02: μ lantai minimum',
        ex: 'keseimbangan-tangga-02',
        apply: () => preset({ th: 67, L: 6.5, M: 12, m: 0, s: 0, mu1: 0.21, mu2: 0, d: 2.5 }),
      },
      {
        label: 'Contoh tangga-03: sudut minimum',
        ex: 'keseimbangan-tangga-03',
        apply: () => preset({ th: 45, L: 4, M: 15, m: 0, s: 0, mu1: 0.5, mu2: 0 }),
      },
      {
        label: 'Contoh tangga-04: orang menaiki tangga',
        ex: 'keseimbangan-tangga-04',
        apply: () => preset({ th: 53, L: 5, M: 10, m: 50, s: 3.5, mu1: 0.5, mu2: 0, d: 3 }),
      },
      {
        label: 'Contoh tangga-05: dinding juga kasar',
        ex: 'keseimbangan-tangga-05',
        apply: () => preset({ th: 37, L: 5, M: 20, m: 0, s: 0, mu1: 0.5, mu2: 0.5 }),
      },
    ],
    reset: () => preset({ th: 53, L: 5, M: 20, m: 50, s: 2, mu1: 0.5, mu2: 0 }),
  });

  const sceneEl = $('#tg-scene', host)!;
  const sc = mountScene(
    sceneEl,
    { items: [] },
    {
      fbdToggle: true,
      keyStep: 0.1,
      onDrag: (id, p, phase) => {
        // kaki tangga di (0, 0) saat diam; dinding di x = L cos θ
        const v = read();
        if (id === 'top') {
          const raw = Math.atan2(Math.max(p[1], 0.01), Math.max(p[0], 0.01)) / DEG;
          const cur = v['tg-th'];
          let th = Math.round(raw);
          // langkah keyboard kecil pada tangga panjang: tetap bergeser minimal 1°
          if (th === cur && Math.abs(raw - cur) > 0.05) th = cur + Math.sign(raw - cur);
          setSlider(host, 'tg-th', Math.min(85, Math.max(10, th)));
        } else {
          const { t } = physics();
          const s = p[0] * t.c + p[1] * t.s;
          setSlider(host, 'tg-s', Math.min(v['tg-L'], Math.max(0, Math.round(s * 10) / 10)));
        }
        if (phase === 'end') update();
      },
    },
  );
  const inp = (id: string) => $<HTMLInputElement>('#' + id, host)!;
  let Lcur = 5;
  let dragging = false;
  const read = bindSliders(host, (_v, id) => {
    if (id === 'tg-L') fitL();
    if (id === 'tg-L' || id === 'tg-th') exactD = null;
    if (!dragging) update();
    else {
      stopAnim();
      slideTh = null;
      draw();
    }
  });
  // saat diseret, slider berubah lewat setSlider → jangan mulai animasi sebelum dilepas
  $('#tg-scene', host)!.addEventListener('pointerdown', () => (dragging = true));
  window.addEventListener('pointerup', onUp);
  function onUp() {
    if (!dragging) return;
    dragging = false;
    update();
  }

  function fitL() {
    const L = Number(inp('tg-L').value);
    const el = inp('tg-s');
    const atEnd = Math.abs(Number(el.value) - Lcur) < 1e-9;
    el.max = String(L);
    if (atEnd || Number(el.value) > L) el.value = String(L);
    Lcur = L;
  }

  function preset(c: Cfg) {
    setSlider(host, 'tg-L', c.L);
    setSlider(host, 'tg-th', c.th);
    setSlider(host, 'tg-M', c.M);
    setSlider(host, 'tg-m', c.m);
    setSlider(host, 'tg-s', c.s);
    setSlider(host, 'tg-mu1', c.mu1);
    setSlider(host, 'tg-mu2', c.mu2);
    if (c.d !== undefined) {
      exactD = c.d;
      update();
    }
  }

  function physics() {
    const v = read();
    const L = v['tg-L'];
    const ex = exactD !== null && exactD < L ? exactD : null;
    const th = ex !== null ? Math.acos(ex / L) / DEG : v['tg-th'];
    const M = v['tg-M'];
    const m = v['tg-m'];
    const s = Math.min(v['tg-s'], L);
    const mu1 = v['tg-mu1'];
    const mu2 = v['tg-mu2'];
    const t = ex !== null ? { s: Math.sqrt(1 - (ex / L) ** 2), c: ex / L, approx: false } : trig(th);
    const wt = M * g;
    const wo = m * g;
    const W = wt + wo;
    /** Γ = momen berat terhadap kaki tangga = G cos θ. */
    const G = (wt * L) / 2 + wo * s;
    const Gam = G * t.c;
    const N2 = Gam / (L * (t.s + mu2 * t.c));
    const f2 = mu2 * N2;
    const N1 = W - f2;
    const f1 = N2;
    const f1max = mu1 * N1;
    const muNeed = N1 > EPS ? f1 / N1 : f1 > EPS ? Infinity : 0;
    const safe = f1 <= f1max + 1e-9;
    // sudut minimum: G(1+μ₁μ₂)cosθ = μ₁WL(sinθ + μ₂cosθ)
    let thMin: number;
    if (W < EPS || G < EPS) thMin = 0;
    else if (mu1 < EPS) thMin = 90;
    else {
      const num = G * (1 + mu1 * mu2) - mu1 * mu2 * W * L;
      thMin = num <= 0 ? 0 : Math.atan(num / (mu1 * W * L)) / DEG;
    }
    // posisi orang terjauh: m g s cosθ ≤ Γ_maks − w_t (L/2) cosθ
    const GamMax = (mu1 * W * L * (t.s + mu2 * t.c)) / (1 + mu1 * mu2);
    const sMax = wo > EPS ? (GamMax / t.c - (wt * L) / 2) / wo : NaN;
    return { th, ex, L, M, m, s, mu1, mu2, t, wt, wo, W, G, Gam, N1, N2, f1, f2, f1max, muNeed, safe, thMin, sMax };
  }

  function stopAnim() {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    raf = 0;
    timer = 0;
  }

  function update() {
    stopAnim();
    slideTh = null;
    const p = physics();
    draw();
    if (!p.safe && !reducedMotion()) timer = window.setTimeout(slide, 500);
  }

  /** Animasi kinematik: puncak meluncur turun di dinding, kaki menjauh (percepatan makin besar). */
  function slide() {
    stopAnim();
    const th0 = physics().th;
    const th1 = Math.max(4, th0 - 28);
    const t0 = performance.now();
    const step = (now: number) => {
      const u = Math.min(1, (now - t0) / 1000 / SLIDE_T);
      slideTh = th0 - (th0 - th1) * u * u;
      draw();
      if (u < 1) raf = requestAnimationFrame(step);
      else {
        raf = 0;
        timer = window.setTimeout(() => {
          timer = 0;
          slideTh = null;
          draw();
        }, 1100);
      }
    };
    raf = requestAnimationFrame(step);
  }

  function draw() {
    const p = physics();
    const { L } = p;
    const th0 = p.th * DEG;
    const xw = L * Math.cos(th0); // dinding tetap di posisi awal
    const th = (slideTh ?? p.th) * DEG;
    const foot: V2 = [xw - L * Math.cos(th), 0];
    const dirv: V2 = [Math.cos(th), Math.sin(th)];
    const at = (s: number): V2 => [foot[0] + dirv[0] * s, foot[1] + dirv[1] * s];
    const top = at(L);
    const moving = slideTh !== null;
    // jangkauan tetap selama animasi: cukup untuk kaki tangga di akhir luncuran
    const footEnd = xw - L * Math.cos(Math.max(4, p.th - 28) * DEG);
    const x0 = Math.min(-0.15 * L, footEnd - 0.08 * L);
    const x1 = Math.max(xw + 0.16 * L, 0.7 * L);
    const u = 480 / (x1 - x0);
    const k = (0.3 * L) / Math.max(p.W, p.N2, EPS);
    const ph = Math.min(1.7, 0.32 * L);
    const yTop = Math.max(
      L * Math.sin(th0) + Math.max(0.18 * L, p.f2 * k + 0.1 * L),
      p.m > 0 ? p.s * Math.sin(th0) + ph + 0.08 * L : 0,
    );
    const items: SceneItem[] = [
      { t: 'floor', y: 0, x0, x1: xw, rough: p.mu1 > 0 },
      { t: 'wall', x: xw, y0: 0, y1: yTop, side: 'right', rough: p.mu2 > 0 },
    ];
    // tangga: dua rel + anak tangga
    const off = 7 / u;
    const nrm: V2 = [-dirv[1] * off, dirv[0] * off];
    const rail = (sg: number): SceneItem => ({
      t: 'line',
      a: [foot[0] + nrm[0] * sg, foot[1] + nrm[1] * sg],
      b: [top[0] + nrm[0] * sg, top[1] + nrm[1] * sg],
      color: 'var(--c)',
      width: 4,
    });
    const nr = Math.max(4, Math.round(L / 0.35));
    for (let i = 1; i < nr; i++) {
      const c = at((L * i) / nr);
      items.push({
        t: 'line',
        a: [c[0] + nrm[0], c[1] + nrm[1]],
        b: [c[0] - nrm[0], c[1] - nrm[1]],
        color: 'var(--onv)',
        width: 2.5,
      });
    }
    items.push(rail(1), rail(-1));
    if (p.M > 0) items.push({ t: 'cg', p: at(L / 2) });
    // orang
    const feet = at(p.s);
    if (p.m > 0) items.push({ t: 'person', p: feet, h: ph });
    if (!moving) items.push({ t: 'angle', c: foot, from: 0, to: top, label: r`\theta`, r: 34 });
    // gaya (FBD)
    if (!moving) {
      if (p.M > 0) items.push({ t: 'force', at: at(L / 2), vec: [0, -p.wt * k], kind: 'w', label: 'w_t' });
      if (p.m > 0)
        items.push({ t: 'force', at: [feet[0], feet[1] + ph * 0.5], vec: [0, -p.wo * k], kind: 'w', label: 'w_o' });
      if (p.N1 > EPS) items.push({ t: 'force', at: foot, vec: [0, p.N1 * k], kind: 'N', label: 'N_1' });
      if (p.f1 * k > 0.01 * L) items.push({ t: 'force', at: foot, vec: [p.f1 * k, 0], kind: 'f', label: 'f_1' });
      if (p.N2 * k > 0.01 * L) items.push({ t: 'force', at: top, vec: [-p.N2 * k, 0], kind: 'N', label: 'N_2' });
      if (p.f2 * k > 0.01 * L) items.push({ t: 'force', at: top, vec: [0, p.f2 * k], kind: 'f', label: 'f_2' });
    }
    // render ulang tiap frame mengganti SVG: pertahankan fokus keyboard pada handle
    const fid = (document.activeElement as Element | null)?.closest?.('.handle')?.getAttribute('data-h');
    sc.update({
      r: [x0, x1, -0.14 * L, yTop + 0.04 * L],
      aria: `Tangga ${fmt(L)} meter bersandar pada dinding dengan sudut ${fmt(p.th)} derajat; orang ${fmt(p.m)} kilogram di ${fmt(p.s)} meter dari kaki tangga; ${p.safe ? 'aman' : 'tergelincir'}`,
      items,
      handles: [
        { id: 'top', p: top, label: 'Puncak tangga (ubah sudut)' },
        ...(p.m > 0 ? [{ id: 'orang', p: feet, label: 'Posisi orang di tangga (geser naik-turun)' }] : []),
      ],
    });
    if (fid) $<SVGElement>(`.handle[data-h="${fid}"]`, sceneEl)?.focus({ preventScroll: true });
    paintRead(p);
  }

  function paintRead(p: ReturnType<typeof physics>) {
    const s = fmtTex(p.t.s);
    const c = fmtTex(p.t.c);
    const num = [
      ...(p.wt > 0 ? [`(${fmtTex(p.wt)})(${fmtTex(p.L / 2)})(${c})`] : []),
      ...(p.wo > 0 ? [`(${fmtTex(p.wo)})(${fmtTex(p.s)})(${c})`] : []),
    ].join(' + ');
    const rough = p.mu2 > 0;
    const den = rough ? `(${fmtTex(p.L)})\\big(${s} + (${fmtTex(p.mu2)})(${c})\\big)` : `(${fmtTex(p.L)})(${s})`;
    put(
      host,
      '#tg-read',
      formula(
        rough
          ? r`\Sigma\tau_\text{kaki} = 0:\; N_2(L\sin\theta + \mu_2 L\cos\theta) = w_t\tfrac{L}{2}\cos\theta + w_o s\cos\theta`
          : r`\Sigma\tau_\text{kaki} = 0:\; N_2 L\sin\theta = w_t\tfrac{L}{2}\cos\theta + w_o s\cos\theta`,
      ) +
        formula(r`N_2 = \dfrac{${num || '0'}}{${den}} = ${fmtTex(p.N2)}\N`) +
        formula(
          rough
            ? r`f_1 = N_2 = ${fmtTex(p.f1)}\N \qquad f_2 = \mu_2 N_2 = ${fmtTex(p.f2)}\N \qquad N_1 = w_t + w_o - f_2 = ${fmtTex(p.N1)}\N`
            : r`f_1 = N_2 = ${fmtTex(p.f1)}\N \qquad N_1 = w_t + w_o = ${fmtTex(p.N1)}\N`,
        ) +
        formula(
          r`\mu_\text{perlu} = \dfrac{f_1}{N_1} = ${Number.isFinite(p.muNeed) ? fmtTex(p.muNeed, { sig: 3 }) : r`\infty`} \;${p.safe ? r`\le` : '>'}\; \mu_1 = ${fmtTex(p.mu1)}`,
        ) +
        readRow('Gesekan lantai perlu f₁ / maksimum μ₁N₁', `${fmt(p.f1)} N / ${fmt(p.f1max)} N`) +
        readRow('Gaya total lantai √(N₁² + f₁²)', fmt(Math.hypot(p.N1, p.f1)) + ' N') +
        readRow(
          'Sudut minimum agar aman θ<sub>min</sub>',
          p.thMin >= 90
            ? 'tidak ada (μ₁ = 0)'
            : p.thMin <= 0
              ? 'aman di sudut berapa pun'
              : `${fmt(p.thMin, { dec: 1 })}° (kaki ≤ ${fmt(p.L * Math.cos(p.thMin * DEG), { sig: 3 })} m dari dinding)`,
        ) +
        readRow(
          'Posisi orang terjauh s<sub>maks</sub>',
          !Number.isFinite(p.sMax)
            ? '— (tanpa orang)'
            : p.sMax < 0
              ? 'tergelincir walau orang di kaki tangga'
              : p.sMax >= p.L
                ? 'sampai puncak (aman)'
                : `${fmt(p.sMax, { sig: 3 })} m dari kaki (tinggi ${fmt(p.sMax * p.t.s, { sig: 3 })} m)`,
        ),
    );
    const st = $('#tg-status', host)!;
    st.className = 'lab-status ' + (p.safe ? 'ok' : 'bad');
    st.innerHTML = p.safe
      ? `${icon('check_circle')}<span>${Math.abs(p.f1 - p.f1max) < 1e-6 && p.f1 > 0 ? 'Tepat di ambang tergelincir' : 'Aman'}: μ perlu ${fmt(p.muNeed, { sig: 3 })} ≤ μ₁ = ${fmt(p.mu1)}</span>`
      : `${icon('warning')}Tergelincir! μ perlu ${Number.isFinite(p.muNeed) ? fmt(p.muNeed, { sig: 3 }) : '∞'} > μ₁ = ${fmt(p.mu1)}`;
    ($('#tg-replay', host) as HTMLButtonElement).style.display = p.safe || reducedMotion() ? 'none' : '';
    put(
      host,
      '#tg-hint',
      `${icon('info')}${
        rough
          ? 'Dinding kasar membuat soal statis tak tentu. Model buku: gesekan dinding dianggap penuh (f₂ = μ₂N₂, ke atas), seperti di ambang tergelincir; tangga aman bila f₁ ≤ μ₁N₁.'
          : 'Dinding licin: N₂ tegak lurus dinding, tanpa gesekan; semua gaya tertentu dari ΣF = 0 dan Στ = 0 terhadap kaki tangga.'
      }${p.t.approx ? ` Pendekatan buku: sin ${p.th}° = ${fmt(p.t.s)}, cos ${p.th}° = ${fmt(p.t.c)}.` : ''}${
        p.ex !== null
          ? ` Sudut persis dari jarak kaki ${fmt(p.ex)} m: cos θ = ${fmt(p.ex)}/${fmt(p.L)}, θ = ${fmt(p.th, { dec: 2 })}° (geser slider sudut untuk kembali ke derajat bulat).`
          : ''
      }`,
    );
  }

  $('#tg-replay', host)!.addEventListener('click', () => {
    if (!physics().safe) slide();
  });

  update();
  return () => {
    stopAnim();
    window.removeEventListener('pointerup', onUp);
    host.remove();
  };
}
