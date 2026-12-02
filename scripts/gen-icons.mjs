// Membuat src/core/icons.gen.ts: impor `?raw` hanya untuk ikon yang dipakai
// (versi outline + filled, gaya rounded). Tambah nama ikon di ICONS lalu
// jalankan `npm run icons`.
import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ICONS = [
  // navigasi & materi
  'home',
  'autorenew',
  'balance',
  'expand',
  'quiz',
  'function',
  'dictionary',
  'table',
  'menu_book',
  'science',
  'lightbulb',
  'list_alt',
  'school',
  'construction',
  'change_history',
  'horizontal_rule',
  'stairs',
  'my_location',
  'stacks',
  'hardware',
  'fitness_center',
  'open_with',
  'pan_tool',
  'compress',
  'elevator',
  'waves',
  'directions_car',
  'height',
  'linear_scale',
  // tema & umum
  'dark_mode',
  'light_mode',
  'brightness_auto',
  'more_horiz',
  'search',
  'close',
  'add',
  'remove',
  'check',
  'check_circle',
  'cancel',
  'error',
  'warning',
  'info',
  'help',
  'arrow_forward',
  'arrow_back',
  'keyboard_arrow_down',
  'keyboard_arrow_up',
  'chevron_right',
  'unfold_more',
  'unfold_less',
  'visibility',
  'visibility_off',
  'link',
  'content_copy',
  'download',
  'bookmark',
  'task_alt',
  'tune',
  'celebration',
  'flag',
  'star',
  'filter_list',
  'print',
  // lab & simulasi
  'play_arrow',
  'pause',
  'replay',
  'skip_next',
  'slow_motion_video',
  'speed',
  'timer',
  'zoom_in',
  'zoom_out',
  'fit_screen',
  'drag_pan',
  'touch_app',
  'straighten',
  'calculate',
  'functions',
  'show_chart',
  'monitoring',
  'analytics',
  'bolt',
  'swap_horiz',
  'category',
  'table_rows',
  'psychology',
  'edit_note',
  'fact_check',
  'emoji_objects',
  'layers',
  'architecture',
  'weight',
  'sports_gymnastics',
  'trending_up',
  'data_table',
  'settings',
  'rotate_right',
  'open_in_new',
  // latihan & progres (Fase 5B)
  'radio_button_unchecked',
  'shuffle',
  'bookmark_add',
  'share',
  'local_fire_department',
  'upload',
  'delete',
  'history',
  'arrow_upward',
  'north_east',
];

const dir = resolve('node_modules/@material-symbols/svg-400/rounded');
const missing = [];
const lines = [];
const reg = [];
// awalan i_ supaya nama seperti `function` tidak bentrok dengan kata kunci JS
const id = (n) => 'i_' + n;
for (const n of ICONS) {
  for (const v of [n, n + '-fill']) if (!existsSync(resolve(dir, v + '.svg'))) missing.push(v);
  lines.push(`import ${id(n)} from '@material-symbols/svg-400/rounded/${n}.svg?raw';`);
  lines.push(`import ${id(n)}F from '@material-symbols/svg-400/rounded/${n}-fill.svg?raw';`);
  reg.push(`  ${n}: [${id(n)}, ${id(n)}F],`);
}
if (missing.length) {
  console.error('Ikon tidak ditemukan:', missing.join(', '));
  process.exit(1);
}
const out = `// File ini dibuat otomatis oleh scripts/gen-icons.mjs. Jangan diedit manual.
${lines.join('\n')}

export const ICON_SVG = {
${reg.join('\n')}
} as const;

export type IconName = keyof typeof ICON_SVG;
`;
writeFileSync(resolve('src/core/icons.gen.ts'), out);
console.log(`icons.gen.ts: ${ICONS.length} ikon`);
