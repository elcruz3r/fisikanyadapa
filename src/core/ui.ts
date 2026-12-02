/** Potongan HTML komponen yang dipakai berulang di lab dan halaman. */
import { $$, esc, paintRange } from './dom';
import { icon, type IconName } from './icons';
import { fmt } from './units';

export interface SliderOpts {
  id: string;
  /** Label HTML (boleh berisi hasil tex()). */
  label: string;
  /** Label teks polos untuk pembaca layar. */
  aria?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
}

export function slider(o: SliderOpts): string {
  return `<div class="field">
    <label for="${o.id}"><span>${o.label}</span><output id="${o.id}-o" for="${o.id}">${fmt(o.value)}${o.unit ? ' ' + o.unit : ''}</output></label>
    <input type="range" id="${o.id}" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.value}" data-unit="${esc(o.unit ?? '')}"${o.aria ? ` aria-label="${esc(o.aria)}"` : ''}>
  </div>`;
}

/** Hubungkan semua slider di host: perbarui output + warna track, panggil cb dengan nilai terbaru. */
export function bindSliders(
  host: HTMLElement,
  cb: (vals: Record<string, number>, changedId?: string) => void,
): () => Record<string, number> {
  const read = () => {
    const vals: Record<string, number> = {};
    $$<HTMLInputElement>('input[type=range]', host).forEach((inp) => {
      vals[inp.id] = Number(inp.value);
      const out = host.querySelector(`#${CSS.escape(inp.id)}-o`);
      const unit = inp.dataset.unit;
      if (out) out.textContent = fmt(Number(inp.value)) + (unit ? ' ' + unit : '');
      inp.setAttribute('aria-valuetext', fmt(Number(inp.value)) + (unit ? ' ' + unit : ''));
      paintRange(inp);
    });
    return vals;
  };
  host.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.matches('input[type=range]')) cb(read(), t.id);
  });
  read();
  return read;
}

/** Atur nilai slider dari kode (mis. tombol preset) lalu picu event input. */
export function setSlider(host: HTMLElement, id: string, v: number): void {
  const inp = host.querySelector<HTMLInputElement>('#' + CSS.escape(id));
  if (!inp) return;
  inp.value = String(v);
  inp.dispatchEvent(new Event('input', { bubbles: true }));
}

export interface SegOpt {
  value: string;
  label: string;
}

export function seg(id: string, label: string, opts: SegOpt[], value: string): string {
  return `<div class="field"><span class="lbl" id="${id}-l">${label}</span><div class="seg" id="${id}" role="group" aria-labelledby="${id}-l">${opts
    .map(
      (o) => `<button type="button" data-v="${esc(o.value)}" aria-pressed="${o.value === value}">${o.label}</button>`,
    )
    .join('')}</div></div>`;
}

/** Hubungkan seg button: satu pilihan aktif. */
export function bindSeg(host: HTMLElement, id: string, cb: (v: string) => void): void {
  const el = host.querySelector<HTMLElement>('#' + CSS.escape(id));
  if (!el) return;
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-v]');
    if (!b) return;
    $$('button', el).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    cb(b.dataset.v!);
  });
}

export function toggle(id: string, label: string, on: boolean): string {
  return `<label class="switch" for="${id}"><span>${label}</span><input type="checkbox" role="switch" id="${id}"${on ? ' checked' : ''}></label>`;
}

export const readRow = (label: string, value: string): string =>
  `<div class="r"><span>${label}</span><b>${value}</b></div>`;

export function ctrlCard(ic: IconName, title: string, body: string): string {
  return `<div class="ctrl"><h4>${icon(ic)}${title}</h4>${body}</div>`;
}

export function secHead(eyebrow: string, title: string, desc = ''): string {
  return `<div class="sec-h"><div><div class="eyebrow">${eyebrow}</div><h2>${title}</h2></div>${desc ? `<p>${desc}</p>` : ''}</div>`;
}
