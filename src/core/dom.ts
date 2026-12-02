/** Helper DOM kecil yang dipakai di seluruh aplikasi. */

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T | null =>
  root.querySelector<T>(sel);

export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] => [
  ...root.querySelectorAll<T>(sel),
];

/** Escape teks untuk disisipkan ke HTML. */
export const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Pembersih saat pindah halaman (listener global, animasi, simulasi). */
let cleanups: (() => void)[] = [];
export const onCleanup = (f: () => void): void => {
  cleanups.push(f);
};

/**
 * Gabungkan banyak panggilan dalam satu tick menjadi satu (microtask).
 * Tidak bergantung pada requestAnimationFrame, jadi tetap jalan di tab latar.
 */
export function coalesce(fn: () => void): { (): void; cancel(): void } {
  let queued = false;
  let alive = true;
  const run = () => {
    if (queued || !alive) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      if (alive) fn();
    });
  };
  return Object.assign(run, { cancel: () => (alive = false) });
}
export function runCleanup(): void {
  const list = cleanups;
  cleanups = [];
  list.forEach((f) => {
    try {
      f();
    } catch (e) {
      console.error(e);
    }
  });
}

export const reducedMotion = (): boolean =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

let toastTimer: number | undefined;
/** Pesan singkat di bawah layar (diumumkan ke pembaca layar). */
export function toast(msg: string, ms = 2400, action?: { label: string; run: () => void }): void {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast glass lg-thick';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.append(el);
  }
  el.textContent = msg;
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'toast-act';
    b.textContent = action.label;
    b.addEventListener('click', () => {
      el!.classList.remove('show');
      action.run();
    });
    el.append(b);
  }
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el!.classList.remove('show'), ms);
}

/** Isi warna progres slider (track dua warna). */
export function paintRange(inp: HTMLInputElement): void {
  const min = Number(inp.min || 0);
  const max = Number(inp.max || 100);
  const p = ((Number(inp.value) - min) / (max - min || 1)) * 100;
  inp.style.setProperty('--fill', p + '%');
}

/** Salin teks ke clipboard dengan fallback. */
export async function copyText(s: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(s);
    return true;
  } catch {
    return false;
  }
}

/** Unduh teks sebagai file (mis. CSV data percobaan). */
export function downloadText(name: string, text: string, type = 'text/csv'): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
