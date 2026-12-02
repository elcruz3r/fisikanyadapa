import { icon } from '../core/icons';
import { shapeSVG } from '../core/shapes';
import { href } from '../router';

export function render(el: HTMLElement): void {
  el.innerHTML = `
    <section class="hero t-home">
      <div>
        <div class="eyebrow">404</div>
        <h1>Halaman tidak ditemukan</h1>
        <p class="sub">Link ini mungkin salah ketik atau soalnya sudah dipindahkan.</p>
        <div class="row"><a class="btn fill" href="${href()}">${icon('home')}Ke beranda</a></div>
      </div>
      <div class="hero-art">${shapeSVG('burst')}</div>
    </section>`;
}
