/**
 * Pulau 2 top bar: link bagian (revisi UI #3 §6). Penanda scroll-spy = lensa kaca
 * (lens.ts, revisi #4 §3b), dipasang di topic.ts.
 * - swapJump(): ganti set link Materi ↔ Latihan dengan transisi lebar kapsul (FLIP lebar):
 *   link lama memudar + geser 6 px + blur 4 px, link baru masuk dari arah tujuan bertahap
 *   20–30 ms; pointer mati selama transisi; lebar akhir = lebar alami (tanpa loncat 1 px).
 *   Reduced-motion: cross-fade 120 ms.
 */
import { glassState, spring, SPRINGS } from '../core/glass';

const running = new WeakMap<HTMLElement, () => void>();

/**
 * Tampilkan `inn` menggantikan `out` di dalam kapsul `box`. dir = 1: maju (Materi →
 * Latihan, link baru masuk dari kanan), -1: mundur.
 */
export function swapJump(box: HTMLElement, out: HTMLElement | null, inn: HTMLElement, dir: 1 | -1): void {
  const w0 = box.getBoundingClientRect().width;
  running.get(box)?.();
  const navs = [...box.querySelectorAll<HTMLElement>(':scope > .jump')];
  for (const n of navs) n.hidden = n !== inn;
  if (!out || out === inn || !w0) return;
  const w1 = box.getBoundingClientRect().width;
  box.classList.add('swapping');
  out.hidden = false;
  out.classList.add('jump-out');
  out.inert = true;
  out.setAttribute('aria-hidden', 'true');
  const anims: Animation[] = [];
  let ended = false;
  const done = () => {
    if (ended) return;
    ended = true;
    // lebar kapsul & nav lama (fill: forwards) dilepas; link baru selesai sendiri
    anims.slice(0, 2).forEach((a) => a.cancel());
    out.classList.remove('jump-out');
    out.hidden = true;
    out.inert = false;
    out.removeAttribute('aria-hidden');
    box.classList.remove('swapping');
    running.delete(box);
  };
  running.set(box, done);

  if (glassState().still) {
    anims.push(
      box.animate([{ width: `${w0}px` }, { width: `${w1}px` }], { duration: 120 }),
      out.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }),
      inn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 }),
    );
  } else {
    const sp = spring(...SPRINGS.lens);
    anims.push(
      box.animate([{ width: `${w0}px` }, { width: `${w1}px` }], { duration: sp.duration, easing: sp.easing }),
      out.animate(
        [
          { opacity: 1, transform: 'none', filter: 'none' },
          { opacity: 0, transform: `translateX(${-6 * dir}px)`, filter: 'blur(4px)' },
        ],
        { duration: 160, easing: 'cubic-bezier(.3,0,.8,.15)', fill: 'forwards' },
      ),
    );
    [...inn.querySelectorAll<HTMLElement>(':scope > a')].forEach((a, i) =>
      anims.push(
        a.animate(
          [
            { opacity: 0, transform: `translateX(${10 * dir}px)`, filter: 'blur(4px)' },
            { opacity: 1, transform: 'none', filter: 'none' },
          ],
          { duration: 280, delay: 70 + i * 25, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
        ),
      ),
    );
  }
  // selesai = transisi lebar selesai (yang terpanjang); link baru boleh selesai sendiri
  anims[0].finished.then(done, done);
}
