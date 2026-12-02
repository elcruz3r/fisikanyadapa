/**
 * Bar kontrol simulasi: Play/Pause · Reset · Langkah · Slow-mo 0,25× · waktu.
 * Kapsul kaca (Liquid Glass) yang menempel di bawah layar selama adegan lab terlihat,
 * sehingga mengambang di atas adegan.
 */
import { $ } from '../dom';
import { icon } from '../icons';
import { fmt } from '../units';
import type { Sim } from './loop';

export function simControls<S>(host: HTMLElement, sim: Sim<S>): void {
  host.classList.add('simbar', 'lg-simbar', 'glass', 'lg-cap', 'lg-thick');
  host.setAttribute('role', 'group');
  host.setAttribute('aria-label', 'Kontrol simulasi');
  host.innerHTML = `
    <button class="btn fill sm" type="button" data-s="play"></button>
    <button class="iconbtn lg-item" type="button" data-s="reset" aria-label="Ulang dari awal" title="Ulang dari awal">${icon('replay')}</button>
    <button class="iconbtn lg-item" type="button" data-s="step" aria-label="Maju satu langkah (1/60 detik)" title="Langkah">${icon('skip_next')}</button>
    <button class="iconbtn lg-item" type="button" data-s="slow" aria-pressed="false" aria-label="Gerak lambat 0,25 kali" title="Slow-mo 0,25×">${icon('slow_motion_video')}</button>
    <span class="time" aria-live="off"></span>`;
  const paint = () => {
    const p = $('[data-s="play"]', host)!;
    p.innerHTML = sim.running
      ? `${icon('pause')}<span>Jeda</span>`
      : `${icon('play_arrow')}<span>${sim.finished ? 'Ulangi' : sim.t > 0 ? 'Lanjut' : 'Jalankan'}</span>`;
    p.setAttribute('aria-label', sim.running ? 'Jeda simulasi' : 'Jalankan simulasi');
    $('[data-s="slow"]', host)!.setAttribute('aria-pressed', String(sim.speed < 1));
    $('.time', host)!.textContent = `t = ${fmt(sim.t, { dec: 2 })} s${sim.speed < 1 ? ' · 0,25×' : ''}`;
  };
  host.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-s]');
    if (!b) return;
    const a = b.dataset.s;
    if (a === 'play') sim.toggle();
    else if (a === 'reset') sim.reset();
    else if (a === 'step') sim.stepOnce();
    else if (a === 'slow') sim.setSpeed(sim.speed < 1 ? 1 : 0.25);
  });
  sim.onChange(paint);
  // perbarui jam saat berjalan
  let raf = 0;
  const tick = () => {
    $('.time', host)!.textContent = `t = ${fmt(sim.t, { dec: 2 })} s${sim.speed < 1 ? ' · 0,25×' : ''}`;
    if (sim.running) raf = requestAnimationFrame(tick);
  };
  sim.onChange(() => {
    cancelAnimationFrame(raf);
    if (sim.running) raf = requestAnimationFrame(tick);
  });
  paint();
}
