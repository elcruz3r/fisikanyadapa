/**
 * Scene interaktif: titik yang bisa diseret (mouse, sentuh, keyboard),
 * zoom/pan (tombol, cubit dua jari, Ctrl+roda), dan tombol FBD.
 */
import { $ } from '../dom';
import { icon } from '../icons';
import { scene, sceneLegend, toWorld, type SceneSpec, type V2 } from './index';

type VB = { x: number; y: number; w: number; h: number };

export interface MountSceneOpts {
  /** Dipanggil saat handle diseret; kembalikan spec baru via `update`. */
  onDrag?: (id: string, p: V2, phase: 'start' | 'move' | 'end') => void;
  zoom?: boolean;
  fbdToggle?: boolean;
  /** Status awal FBD (default tampil). */
  fbd?: boolean;
  legend?: boolean;
  /** Langkah keyboard untuk handle (satuan dunia). */
  keyStep?: number;
}

export interface SceneController {
  update(spec: SceneSpec): void;
  svg(): SVGSVGElement | null;
  setFbd(on: boolean): void;
}

export function mountScene(host: HTMLElement, spec: SceneSpec, o: MountSceneOpts = {}): SceneController {
  let cur = spec;
  let fbdOn = o.fbd ?? true;
  let vb: VB | null = null; // null = tidak di-zoom
  const tools: string[] = [];
  if (o.fbdToggle)
    tools.push(
      `<button class="iconbtn" type="button" data-act="fbd" aria-pressed="${fbdOn}" aria-label="Tampilkan diagram gaya bebas" title="Diagram gaya bebas">${icon('bolt')}</button>`,
    );
  if (o.zoom ?? true)
    tools.push(
      `<button class="iconbtn" type="button" data-act="in" aria-label="Perbesar diagram" title="Perbesar">${icon('zoom_in')}</button>`,
      `<button class="iconbtn" type="button" data-act="out" aria-label="Perkecil diagram" title="Perkecil">${icon('zoom_out')}</button>`,
      `<button class="iconbtn" type="button" data-act="fit" aria-label="Kembalikan ukuran diagram" title="Ukuran semula">${icon('fit_screen')}</button>`,
    );
  host.classList.add('viz');
  host.classList.toggle('nofbd', !fbdOn);
  host.innerHTML = `<div class="tools">${tools.join('')}</div><div class="zoomwrap"></div><div class="lg"></div>`;
  const wrap = $('.zoomwrap', host)!;
  const lg = $('.lg', host)!;

  const svg = () => $<SVGSVGElement>('svg.scene', wrap);
  const base = () => {
    const s = svg();
    const [, , w, h] = (s?.getAttribute('viewBox') ?? '0 0 1 1').split(' ').map(Number);
    return { w, h };
  };
  const applyVB = () => {
    const s = svg();
    if (!s) return;
    if (vb) s.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  };
  const render = () => {
    wrap.innerHTML = scene(cur);
    lg.innerHTML = o.legend === false ? '' : sceneLegend(cur);
    applyVB();
  };
  render();

  const zoomBy = (k: number, cx?: number, cy?: number) => {
    const { w, h } = base();
    const v = vb ?? { x: 0, y: 0, w, h };
    const nw = Math.min(w, Math.max(w / 6, v.w / k));
    const nh = (nw / w) * h;
    const px = cx ?? v.x + v.w / 2;
    const py = cy ?? v.y + v.h / 2;
    const rx = (px - v.x) / v.w;
    const ry = (py - v.y) / v.h;
    vb = { x: px - rx * nw, y: py - ry * nh, w: nw, h: nh };
    if (nw >= w - 0.5) vb = null;
    clampVB();
    if (vb) applyVB();
    else render();
  };
  const clampVB = () => {
    if (!vb) return;
    const { w, h } = base();
    vb.x = Math.min(Math.max(vb.x, 0), w - vb.w);
    vb.y = Math.min(Math.max(vb.y, 0), h - vb.h);
  };

  host.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'fbd') {
      fbdOn = !fbdOn;
      host.classList.toggle('nofbd', !fbdOn);
      b.setAttribute('aria-pressed', String(fbdOn));
    } else if (act === 'in') zoomBy(1.4);
    else if (act === 'out') zoomBy(1 / 1.4);
    else if (act === 'fit') {
      vb = null;
      render();
    }
  });

  // ---- drag handle & pan & pinch ----
  const pointers = new Map<number, { x: number; y: number }>();
  let dragId: string | null = null;
  let pinch0: { d: number; vb: VB } | null = null;
  let pan0: { x: number; y: number; vb: VB } | null = null;

  const svgScale = () => {
    const s = svg();
    if (!s) return 1;
    const r = s.getBoundingClientRect();
    const v = vb ?? { ...base(), x: 0, y: 0 };
    return v.w / (r.width || 1);
  };

  wrap.addEventListener('pointerdown', (e) => {
    const h = (e.target as Element).closest<SVGCircleElement>('.handle');
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (h && o.onDrag) {
      dragId = h.dataset.h ?? null;
      wrap.setPointerCapture(e.pointerId);
      const s = svg();
      if (s && dragId) o.onDrag(dragId, toWorld(s, e.clientX, e.clientY), 'start');
      e.preventDefault();
      return;
    }
    if (pointers.size === 2 && (o.zoom ?? true)) {
      const [a, b] = [...pointers.values()];
      const { w, h: hh } = base();
      pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), vb: vb ?? { x: 0, y: 0, w, h: hh } };
      pan0 = null;
      e.preventDefault();
    } else if (vb) {
      pan0 = { x: e.clientX, y: e.clientY, vb: { ...vb } };
      wrap.setPointerCapture(e.pointerId);
    }
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dragId && o.onDrag) {
      const s = svg();
      if (s) o.onDrag(dragId, toWorld(s, e.clientX, e.clientY), 'move');
      return;
    }
    if (pinch0 && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const { w, h } = base();
      const nw = Math.min(w, Math.max(w / 6, pinch0.vb.w * (pinch0.d / d)));
      vb = {
        x: pinch0.vb.x + (pinch0.vb.w - nw) / 2,
        y: pinch0.vb.y + (pinch0.vb.h - (nw / w) * h) / 2,
        w: nw,
        h: (nw / w) * h,
      };
      clampVB();
      applyVB();
      return;
    }
    if (pan0 && vb) {
      const k = svgScale();
      vb.x = pan0.vb.x - (e.clientX - pan0.x) * k;
      vb.y = pan0.vb.y - (e.clientY - pan0.y) * k;
      clampVB();
      applyVB();
    }
  });
  const end = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    if (dragId && o.onDrag) {
      const s = svg();
      if (s) o.onDrag(dragId, toWorld(s, e.clientX, e.clientY), 'end');
    }
    dragId = null;
    if (pointers.size < 2) pinch0 = null;
    if (!pointers.size) pan0 = null;
  };
  wrap.addEventListener('pointerup', end);
  wrap.addEventListener('pointercancel', end);
  wrap.addEventListener(
    'wheel',
    (e) => {
      if (!(e.ctrlKey || e.metaKey) || !(o.zoom ?? true)) return;
      e.preventDefault();
      const s = svg();
      if (!s) return;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM()!.inverse());
      zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, pt.x, pt.y);
    },
    { passive: false },
  );

  // keyboard: panah menggeser handle yang sedang fokus
  wrap.addEventListener('keydown', (e) => {
    const h = (e.target as Element).closest<SVGCircleElement>('.handle');
    if (!h || !o.onDrag) return;
    const step = (o.keyStep ?? 0.1) * (e.shiftKey ? 5 : 1);
    const d: Record<string, V2> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const dv = d[e.key];
    if (!dv) return;
    e.preventDefault();
    const id = h.dataset.h!;
    const hd = cur.handles?.find((x) => x.id === id);
    if (!hd) return;
    o.onDrag(id, [hd.p[0] + dv[0], hd.p[1] + dv[1]], 'end');
    // kembalikan fokus ke handle yang sama setelah render ulang
    requestAnimationFrame(() => $<SVGCircleElement>(`.handle[data-h="${CSS.escape(id)}"]`, wrap)?.focus());
  });

  return {
    update(s) {
      cur = s;
      render();
    },
    svg,
    setFbd(on) {
      fbdOn = on;
      host.classList.toggle('nofbd', !on);
      $('[data-act="fbd"]', host)?.setAttribute('aria-pressed', String(on));
    },
  };
}
