/**
 * Komponen jawaban bersama (kuis, Latihan Acak, kartu Bank soal): input sesuai
 * jenis soal, membaca jawaban, mengunci setelah diperiksa (✓/✗, bukan warna saja),
 * dan teks jawaban benar.
 */
import { $, $$ } from '../core/dom';
import { icon } from '../core/icons';
import { rt } from '../core/tex';
import { fmtTex } from '../core/units';
import type { Response } from '../quiz/checker';
import type { AnswerItem } from '../quiz/exampleItem';

export const LETTER = 'ABCDEFGHIJ';

export function correctText(item: AnswerItem): string {
  switch (item.kind) {
    case 'num':
      return rt(`$${fmtTex(item.value, { sig: 3 })}${item.unit ? `\\un{${item.unit}}` : ''}$`);
    case 'mc':
      return `<b>${LETTER[item.ans]}.</b> ${rt(item.opts[item.ans])}`;
    case 'multi':
      return item.ans.map((i) => `<b>${LETTER[i]}</b>`).join(', ');
    case 'bs':
      return item.ans.map((v, i) => `${i + 1}: <b>${v ? 'Benar' : 'Salah'}</b>`).join(' · ');
    case 'order':
      return item.ans.map((i) => rt(item.items[i])).join(' → ');
    case 'match':
      return item.ans.map((j, i) => `${i + 1}–<b>${LETTER[j]}</b>`).join(' · ');
  }
}

/** HTML input jawaban; `inId` = awalan id unik per halaman. */
export function answerUi(item: AnswerItem, inId: string): string {
  switch (item.kind) {
    case 'num':
      return `<div class="ansrow"><label for="${inId}">Jawaban</label><input class="num" id="${inId}" inputmode="decimal" autocomplete="off" placeholder="mis. 2,5">${item.unit ? `<span>${rt(`$\\un{${item.unit}}$`)}</span>` : ''}</div><p class="hint">${icon('info')}Koma atau titik desimal, pecahan (3/4), atau notasi ilmiah (2,5×10^5). Toleransi ±${Math.round((item.tol ?? 0.01) * 100)}%.</p>`;
    case 'mc':
    case 'multi':
      return `${item.kind === 'multi' ? `<p class="hint">${icon('info')}Pilih semua jawaban yang benar.</p>` : ''}<div class="mc" role="group" aria-label="Pilihan jawaban">${item.opts
        .map(
          (o, i) =>
            `<button type="button" data-opt="${i}" aria-pressed="false"><b>${LETTER[i]}</b><span>${rt(o)}</span></button>`,
        )
        .join('')}</div>`;
    case 'bs':
      return `<div class="bs">${item.stmts
        .map(
          (s, i) =>
            `<div class="bs-row"><div>${i + 1}. ${rt(s)}</div><div class="seg" role="group" aria-label="Pernyataan ${i + 1}"><button type="button" data-bs="${i}" data-v="1" aria-pressed="false">Benar</button><button type="button" data-bs="${i}" data-v="0" aria-pressed="false">Salah</button></div></div>`,
        )
        .join('')}</div>`;
    case 'order':
      return `<p class="hint">${icon('info')}Atur urutan dengan tombol panah (paling atas = urutan pertama).</p><ol class="order">${item.items
        .map(
          (s, i) =>
            `<li data-i="${i}"><span>${rt(s)}</span><span class="ob"><button class="iconbtn" type="button" data-mv="-1" aria-label="Naikkan">${icon('keyboard_arrow_up')}</button><button class="iconbtn" type="button" data-mv="1" aria-label="Turunkan">${icon('keyboard_arrow_down')}</button></span></li>`,
        )
        .join('')}</ol>`;
    case 'match':
      return `<p class="hint">${icon('info')}Pilih pasangan huruf (kolom kanan) untuk tiap nomor (kolom kiri).</p><div class="match">${item.left
        .map(
          (s, i) =>
            `<div class="match-row"><label for="${inId}-${i}"><b>${i + 1}.</b> <span>${rt(s)}</span></label><select class="sel" id="${inId}-${i}" data-m="${i}"><option value="">Pilih…</option>${item.right
              .map((_, j) => `<option value="${j}">${LETTER[j]}</option>`)
              .join('')}</select></div>`,
        )
        .join('')}</div>`;
  }
}

export function readResponse(item: AnswerItem, box: HTMLElement): Response {
  switch (item.kind) {
    case 'num': {
      const v = $<HTMLInputElement>('input.num', box)!.value.trim();
      return v || null;
    }
    case 'mc': {
      const b = $('[data-opt][aria-pressed="true"]', box);
      return b ? Number(b.dataset.opt) : null;
    }
    case 'multi': {
      const s = $$('[data-opt][aria-pressed="true"]', box).map((b) => Number(b.dataset.opt));
      return s.length ? s : null;
    }
    case 'bs': {
      const r = item.stmts.map((_, i) => $(`[data-bs="${i}"][aria-pressed="true"]`, box)?.dataset.v ?? null);
      return r.some((x) => x === null) ? null : r.map((x) => x === '1');
    }
    case 'order':
      return $$('.order li', box).map((li) => Number(li.dataset.i));
    case 'match': {
      const r = $$<HTMLSelectElement>('select[data-m]', box).map((s) => s.value);
      return r.some((x) => x === '') ? null : r.map(Number);
    }
  }
}

/** Pasang interaksi pilihan/urutan; Enter di input angka memanggil `onEnter`. */
export function wireAnswer(box: HTMLElement, item: AnswerItem, onEnter: () => void): void {
  box.addEventListener('click', (e) => {
    const t = e.target as Element;
    const opt = t.closest<HTMLButtonElement>('[data-opt]');
    if (opt && !opt.disabled) {
      if (item.kind === 'mc')
        $$('[data-opt]', box).forEach((b) => b !== opt && b.setAttribute('aria-pressed', 'false'));
      opt.setAttribute('aria-pressed', String(opt.getAttribute('aria-pressed') !== 'true'));
    }
    const bs = t.closest<HTMLButtonElement>('[data-bs]');
    if (bs && !bs.disabled)
      $$(`[data-bs="${bs.dataset.bs}"]`, box).forEach((b) => b.setAttribute('aria-pressed', String(b === bs)));
    const mv = t.closest<HTMLButtonElement>('[data-mv]');
    if (mv && !mv.disabled) {
      const li = mv.closest('li')!;
      const d = Number(mv.dataset.mv);
      const sib = d < 0 ? li.previousElementSibling : li.nextElementSibling;
      if (sib) {
        if (d < 0) sib.before(li);
        else sib.after(li);
        mv.focus();
      }
    }
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.target as Element).matches('input')) onEnter();
  });
}

/** Tanda ✓/✗ + teks untuk pembaca layar (warna saja tidak cukup). */
function mark(el: Element, ok: boolean): void {
  el.classList.add(ok ? 'right' : 'wrong');
  el.insertAdjacentHTML(
    'beforeend',
    `<span class="mk" aria-hidden="true">${icon(ok ? 'check' : 'close')}</span><span class="sr-only">${ok ? '(benar)' : '(salah)'}</span>`,
  );
}

/**
 * Kunci input setelah diperiksa dan beri tanda ✓/✗.
 * `reveal` = tunjukkan juga jawaban benar yang tidak dipilih (kuis); false untuk
 * kartu bank agar siswa bisa "Coba lagi" tanpa melihat kunci.
 */
export function lockAnswer(box: HTMLElement, item: AnswerItem, reveal = true): void {
  $$<HTMLButtonElement | HTMLInputElement | HTMLSelectElement>('button, input, select', box).forEach(
    (b) => (b.disabled = true),
  );
  switch (item.kind) {
    case 'mc':
    case 'multi': {
      const want = Array.isArray(item.ans) ? item.ans : [item.ans];
      $$('[data-opt]', box).forEach((b) => {
        const k = Number(b.dataset.opt);
        const picked = b.getAttribute('aria-pressed') === 'true';
        if (picked) mark(b, want.includes(k));
        else if (reveal && want.includes(k)) mark(b, true);
      });
      break;
    }
    case 'bs':
      $$('.bs-row', box).forEach((row, i) => {
        const v = $('[aria-pressed="true"]', row)?.dataset.v;
        if (v !== undefined) mark(row, (v === '1') === item.ans[i]);
      });
      break;
    case 'order':
      $$('.order li', box).forEach((li, pos) => mark(li, Number(li.dataset.i) === item.ans[pos]));
      break;
    case 'match':
      $$<HTMLSelectElement>('select[data-m]', box).forEach((s, i) =>
        mark(s.closest('.match-row')!, Number(s.value) === item.ans[i]),
      );
      break;
    case 'num':
      break;
  }
}
