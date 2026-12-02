/**
 * #/dev/kitchen-sink — semua komponen, token, rumus, diagram, grafik, dan
 * simulasi di satu halaman untuk dicek visual (terang/gelap, HP/desktop).
 */
import { $, onCleanup, toast } from '../../core/dom';
import { icon, ICON_NAMES } from '../../core/icons';
import { mountPlot, type PlotSpec, type Pt } from '../../core/plot';
import { scene, sceneLegend, type SceneItem, type V2 } from '../../core/scene';
import { arcPts, inclineGeom, len, rectPts } from '../../core/scene/geom';
import { mountScene } from '../../core/scene/mount';
import { simControls } from '../../core/sim/controls';
import { eulerStep } from '../../core/sim/integrators';
import { createSim } from '../../core/sim/loop';
import { SHAPES, shapeSVG, type ShapeName } from '../../core/shapes';
import { rt, tex, texBlock } from '../../core/tex';
import { bindSeg, bindSliders, ctrlCard, readRow, secHead, seg, slider, toggle } from '../../core/ui';
import { fmt, fmtTex, qtyTex } from '../../core/units';
import { bindGlass, glassSection } from './kaca';

const PALETTES: [string, string][] = [
  ['t-home', 'Beranda · indigo'],
  ['t-rot', 'Dinamika Rotasi · oranye bata'],
  ['t-kes', 'Keseimbangan · teal'],
  ['t-ela', 'Elastisitas · magenta'],
  ['t-kuis', 'Kuis · kuning zaitun'],
  ['t-rum', 'Rumus · ungu anggur'],
  ['t-glo', 'Glosarium · biru'],
  ['t-tab', 'Tabel nilai · hijau batu'],
];

const FORCES: [string, string][] = [
  ['--fF', 'Gaya F'],
  ['--fW', 'Gaya berat w'],
  ['--fN', 'Gaya normal N'],
  ['--ff', 'Gesekan f'],
  ['--fT', 'Tegangan tali T'],
  ['--arm', 'Lengan momen'],
  ['--fv', 'Kecepatan v'],
  ['--fa', 'Percepatan a'],
];

function sceneExamples(): { title: string; items: SceneItem[]; aria: string }[] {
  const inc = inclineGeom([0, 0], 4, 30);
  const R = 0.45;
  const dc = inc.at(2.2, R);
  const g = 1.4;
  const ladA: V2 = [1.6, 0];
  const ladB: V2 = [0, 3.2];
  const Lshape: V2[] = [
    [0, 0],
    [3, 0],
    [3, 1],
    [1, 1],
    [1, 3],
    [0, 3],
  ];
  return [
    {
      title: 'Katrol bermassa + dua beban (Atwood)',
      aria: 'Mesin Atwood dengan katrol bermassa dan dua beban tergantung',
      items: [
        { t: 'ceiling', y: 3.2, x0: -1.2, x1: 1.2 },
        { t: 'pulley', c: [0, 2.4], r: 0.5, kind: 'pejal', hang: [0, 3.2], rot: 0.4, label: 'M' },
        {
          t: 'rope',
          pts: [
            [-0.5, 2.4],
            [-0.5, 0.9],
          ],
        },
        {
          t: 'rope',
          pts: [
            [0.5, 2.4],
            [0.5, 1.4],
          ],
        },
        { t: 'block', c: [-0.5, 0.6], w: 0.5, h: 0.6, label: 'm_1' },
        { t: 'block', c: [0.5, 1.15], w: 0.5, h: 0.5, label: 'm_2' },
        { t: 'force', at: [-0.5, 0.9], vec: [0, 0.9], kind: 'T', label: 'T_1' },
        { t: 'force', at: [-0.5, 0.3], vec: [0, -1.1], kind: 'w', label: 'm_1g' },
        { t: 'force', at: [0.5, 1.4], vec: [0, 0.75], kind: 'T', label: 'T_2' },
        { t: 'force', at: [0.5, 0.9], vec: [0, -0.8], kind: 'w', label: 'm_2g' },
        { t: 'torque-arc', c: [0, 2.4], r: 0.72, dir: 1, label: '\\alpha', start: 20, sweep: 120 },
      ],
    },
    {
      title: 'Silinder menggelinding di bidang miring kasar',
      aria: 'Silinder di bidang miring dengan gaya berat, normal, dan gesek statis',
      items: [
        { t: 'incline', a: [0, 0], base: 4, angle: 30, rough: true },
        { t: 'disk', c: dc, r: R, kind: 'silinder', rot: 1 },
        { t: 'force', at: dc, vec: [0, -g], kind: 'w', label: 'mg' },
        {
          t: 'force',
          at: inc.at(2.2),
          vec: [inc.normal[0] * g * 0.87, inc.normal[1] * g * 0.87],
          kind: 'N',
          label: 'N',
        },
        { t: 'force', at: inc.at(2.2), vec: [inc.along[0] * 0.55, inc.along[1] * 0.55], kind: 'f', label: 'f_s' },
        { t: 'force', at: dc, vec: [-inc.along[0] * 0.9, -inc.along[1] * 0.9], kind: 'a', label: 'a', tail: false },
      ],
    },
    {
      title: 'Tangga di dinding licin, lantai kasar',
      aria: 'Tangga bersandar pada dinding dengan gaya normal dinding, normal lantai, gesekan, dan berat',
      items: [
        { t: 'floor', y: 0, x0: -0.6, x1: 2.6, rough: true },
        { t: 'wall', x: 0, y0: 0, y1: 3.8, side: 'left', rough: false },
        { t: 'rod', a: ladA, b: ladB, w: 9, mass: true },
        { t: 'force', at: ladB, vec: [0.9, 0], kind: 'N', label: 'N_B' },
        { t: 'force', at: ladA, vec: [0, 1.3], kind: 'N', label: 'N_A' },
        { t: 'force', at: ladA, vec: [-0.9, 0], kind: 'f', label: 'f_s' },
        { t: 'force', at: [0.8, 1.6], vec: [0, -1.3], kind: 'w', label: 'w' },
        { t: 'angle', c: ladA, from: 180, to: ladB, label: '\\theta' },
        { t: 'person', p: [0.9, 1.45], h: 1.1 },
      ],
    },
    {
      title: 'Titik berat bidang L berlubang',
      aria: 'Bidang berbentuk huruf L dengan lubang lingkaran dan titik beratnya',
      items: [
        { t: 'shape', pts: Lshape },
        { t: 'shape', circle: [[0.5, 2.2], 0.3], hole: true },
        { t: 'cg', p: [1.1, 1.0], label: 'Z' },
        { t: 'dim', a: [0, 0], b: [3, 0], label: '3\\un{cm}', off: -22 },
        { t: 'dim', a: [0, 3], b: [0, 0], label: '3\\un{cm}', off: -22 },
        { t: 'line', a: [1.1, -0.2], b: [1.1, 3.2], dash: true, color: 'var(--arm)', width: 1.2 },
      ],
    },
    {
      title: 'Pegas susunan seri–paralel + balok',
      aria: 'Dua pegas paralel lalu seri dengan satu pegas, menahan balok',
      items: [
        { t: 'ceiling', y: 3, x0: -1, x1: 1 },
        { t: 'spring', a: [-0.4, 3], b: [-0.4, 2], coils: 7, width: 9, label: 'k_1' },
        { t: 'spring', a: [0.4, 3], b: [0.4, 2], coils: 7, width: 9, label: 'k_2' },
        { t: 'rod', a: [-0.6, 2], b: [0.6, 2], w: 6 },
        { t: 'spring', a: [0, 2], b: [0, 0.9], coils: 8, width: 9, label: 'k_3' },
        { t: 'block', c: [0, 0.6], w: 0.7, h: 0.6, label: 'm' },
        { t: 'force', at: [0, 0.3], vec: [0, -0.8], kind: 'w', label: 'mg' },
      ],
    },
    {
      title: 'Bentuk dasar titik berat',
      aria: 'Setengah lingkaran, segitiga, dan persegi panjang dengan titik beratnya',
      items: [
        { t: 'shape', pts: [[0, 0], ...arcPts([1, 0], 1, 0, 180).slice(1, -1), [2, 0]] as V2[] },
        { t: 'cg', p: [1, 4 / (3 * Math.PI)] },
        {
          t: 'shape',
          pts: [
            [2.6, 0],
            [4.4, 0],
            [3.5, 1.8],
          ],
        },
        { t: 'cg', p: [3.5, 0.6] },
        { t: 'shape', pts: rectPts(5, 0, 1.6, 1.1) },
        { t: 'cg', p: [5.8, 0.55] },
        { t: 'label', p: [1, -0.35], tex: '\\tfrac{4R}{3\\pi}', size: 13 },
        { t: 'label', p: [3.5, -0.35], tex: '\\tfrac{h}{3}', size: 13 },
      ],
    },
  ];
}

function plotExamples(): { title: string; spec: PlotSpec }[] {
  const data: Pt[] = [
    [0.01, 1.1],
    [0.02, 1.9],
    [0.03, 3.1],
    [0.04, 3.9],
    [0.05, 5.2],
    [0.06, 5.9],
  ];
  return [
    {
      title: 'Grafik ω–t: luas = θ',
      spec: {
        x: { label: 't', unit: 's', max: 6 },
        y: { label: '\\omega', unit: 'rad/s' },
        series: [
          {
            kind: 'line',
            pts: [
              [0, 2],
              [3, 8],
              [6, 8],
            ],
            area: true,
            label: 'ω(t)',
          },
        ],
        annots: [{ x: 3, y: 8, label: '\\theta = \\text{luas}', dy: -20 }],
        animate: true,
      },
    },
    {
      title: 'Data percobaan F–Δx + regresi',
      spec: {
        x: { label: '\\Delta x', unit: 'm', min: 0, max: 0.07 },
        y: { label: 'F', unit: 'N', min: 0 },
        series: [
          { kind: 'scatter', pts: data, label: 'Data' },
          { kind: 'regression', pts: data, through0: true, label: 'Regresi', color: 'var(--fF)' },
        ],
      },
    },
    {
      title: 'Tegangan–regangan (bahan ulet)',
      spec: {
        x: { label: '\\varepsilon', unit: '\\%', min: 0, max: 25 },
        y: { label: '\\sigma', unit: 'MPa', min: 0, max: 480 },
        series: [
          {
            kind: 'line',
            pts: [
              [0, 0],
              [0.12, 250],
              [0.2, 260],
              [2, 270],
              [8, 380],
              [14, 420],
              [20, 390],
              [22, 360],
            ],
            label: 'Baja (pendekatan)',
          },
        ],
        regions: [
          { x0: 0, x1: 0.2, label: '', color: 'var(--ok)' },
          { x0: 0.2, x1: 22, label: 'plastis', color: 'var(--warn)' },
        ],
        annots: [
          { x: 0.12, y: 250, label: '\\text{batas elastis}', dx: 60, dy: -10 },
          { x: 14, y: 420, label: '\\text{tegangan maks}', dy: -18 },
          { x: 22, y: 360, label: '\\text{patah}', color: 'var(--bad)', dx: -10, dy: 22 },
        ],
        animate: true,
      },
    },
    {
      title: 'Energi potensial pegas: luas di bawah F–x',
      spec: {
        x: { label: 'x', unit: 'm', min: 0, max: 0.2 },
        y: { label: 'F', unit: 'N', min: 0 },
        series: [{ kind: 'line', f: (x) => 200 * x, area: true, label: 'F = kx' }],
        annots: [{ x: 0.1, y: 10, label: 'E_p = \\tfrac12 kx^2', dx: -40, dy: -30 }],
      },
    },
  ];
}

export function render(el: HTMLElement): void {
  const tx = (s: string) => tex(s);
  el.innerHTML = `
  <section class="hero t-home">
    <div>
      <div class="eyebrow">Fase 2 · Design system</div>
      <h1>Kitchen sink</h1>
      <p class="sub">Semua token, komponen, rumus, diagram, grafik, dan simulasi. Cek di mode terang dan gelap, di lebar HP dan desktop.</p>
      <div class="row">
        <button class="btn fill" id="ks-toast">${icon('celebration')}Tampilkan toast</button>
        <a class="btn tonal" href="#ks-scene" data-jump>${icon('architecture')}Lompat ke diagram</a>
      </div>
    </div>
    <div class="hero-art">${shapeSVG('cookie12')}</div>
  </section>

  <nav class="jump" aria-label="Bagian kitchen sink">
    <a href="#ks-kaca" data-jump>${icon('layers')}Kaca</a><a href="#ks-warna" data-jump>${icon('category')}Warna</a><a href="#ks-komp" data-jump>${icon('tune')}Komponen</a>
    <a href="#ks-rumus" data-jump>${icon('function')}Rumus</a><a href="#ks-scene" data-jump>${icon('architecture')}Diagram</a>
    <a href="#ks-plot" data-jump>${icon('show_chart')}Grafik</a><a href="#ks-sim" data-jump>${icon('science')}Simulasi</a>
  </nav>

  ${glassSection()}

  <section class="sec" id="ks-warna">
    ${secHead('Token', 'Palet materi', 'Setiap materi memakai --c (aksen), --cc (container), --con (teks di atas container). Kontras diuji otomatis.')}
    <div class="grid g4">${PALETTES.map(
      ([cls, name]) => `<div class="swatch ${cls}">
        <div style="background:var(--c);color:var(--bg)"><span>--c</span><span>Aa</span></div>
        <div style="background:var(--cc);color:var(--con)"><span>${name}</span><span>Aa</span></div></div>`,
    ).join('')}</div>
    <div class="card"><h3 style="font-size:18px;font-weight:800;margin-bottom:10px">Warna semantik diagram</h3>
      <div class="legend" style="font-size:14px">${FORCES.map(([v, n]) => `<span><i style="background:var(${v});width:28px;height:6px"></i>${n}</span>`).join('')}</div></div>
    <div class="grid g2">
      <div class="card"><div class="eyebrow">Tipografi · Roboto Flex</div>
        <h1 style="font-size:52px;font-weight:900;font-stretch:118%;letter-spacing:-1.5px;margin:6px 0">Momen gaya</h1>
        <h2 style="font-size:30px;font-weight:800;font-stretch:112%">Judul bagian 112%</h2>
        <p style="margin-top:8px">Teks isi 16 px. <i>Torque</i> (momen gaya) adalah ukuran kecenderungan gaya memutar benda. <span class="mono">Roboto Mono 0,25</span></p></div>
      <div class="card"><div class="eyebrow">Bentuk M3</div>
        <div class="grid g4" style="margin-top:10px">${(Object.keys(SHAPES) as ShapeName[]).map((s) => `<div class="badge t-rot" style="width:64px;height:64px">${shapeSVG(s)}<span style="font-size:11px">${s}</span></div>`).join('')}</div></div>
    </div>
  </section>

  <section class="sec t-rot" id="ks-komp">
    ${secHead('Komponen', 'Tombol, chip, kontrol')}
    <div class="card" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
      <button class="btn fill">${icon('play_arrow')}Fill</button><button class="btn tonal">${icon('science')}Tonal</button>
      <button class="btn out">Outline</button><button class="btn text">Text</button><button class="btn fill sm">Kecil</button>
      <button class="btn fill lg">${icon('arrow_forward')}Besar</button><button class="btn fill" disabled>Nonaktif</button>
      <button class="iconbtn" aria-label="Info">${icon('info')}</button>
    </div>
    <div class="card" style="display:grid;gap:12px">
      <div class="chips" id="ks-chips">${['Semua', 'Dasar', 'Menengah', 'Lanjut', 'HOTS'].map((c, i) => `<button class="chip" aria-pressed="${i === 0}">${c} <span class="n">${[117, 28, 50, 28, 11][i]}</span></button>`).join('')}</div>
      <div class="chips"><span class="tag lv-1">Dasar</span><span class="tag lv-2">Menengah</span><span class="tag lv-3">Lanjut</span><span class="tag lv-4">HOTS</span><span class="tag">Uraian</span><span class="tag c">${icon('analytics')}Visual</span></div>
    </div>
    <div class="lab">
      <div class="stage"><div class="readout">${readRow('Massa', fmt(2.5) + ' kg')}${readRow('Momen inersia', tx(qtyTex(0.125, 'kg\\,m^2')))}${readRow('Notasi ilmiah', tx(fmtTex(2.0e11) + '\\Pa'))}${readRow('Teks biasa', fmt(-0.000456))}</div></div>
      <div class="panel">
        ${ctrlCard(
          'tune',
          'Kontrol',
          slider({ id: 'ks-m', label: `Massa ${tx('m')}`, min: 0.5, max: 10, step: 0.5, value: 2.5, unit: 'kg' }) +
            slider({ id: 'ks-r', label: `Jari-jari ${tx('R')}`, min: 0.1, max: 1, step: 0.05, value: 0.3, unit: 'm' }) +
            seg(
              'ks-seg',
              'Jenis benda',
              [
                { value: 'cincin', label: 'Cincin' },
                { value: 'silinder', label: 'Silinder' },
                { value: 'bola', label: 'Bola' },
              ],
              'silinder',
            ) +
            toggle('ks-sw', 'Tampilkan FBD', true) +
            `<div class="field"><label for="ks-num">Isian angka</label><input class="num" id="ks-num" inputmode="decimal" placeholder="2,5"></div>`,
        )}
        <div class="ctrl"><h4>${icon('calculate')}Readout langsung</h4><div class="readout" id="ks-read"></div></div>
      </div>
    </div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Benda</th><th>Sumbu</th><th>Momen inersia</th><th>k</th></tr></thead><tbody>
      ${[
        ['Cincin tipis', 'pusat', 'MR^2', '1'],
        ['Silinder pejal', 'pusat', '\\tfrac12 MR^2', '\\tfrac12'],
        ['Bola pejal', 'diameter', '\\tfrac25 MR^2', '\\tfrac25'],
        ['Bola berongga tipis', 'diameter', '\\tfrac23 MR^2', '\\tfrac23'],
        ['Batang', 'pusat', '\\tfrac1{12} ML^2', '—'],
      ]
        .map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${tx(r[2])}</td><td>${tx(r[3])}</td></tr>`)
        .join('')}
    </tbody></table></div>
    <div class="grid g3">
      <div class="note">${icon('lightbulb')}<span>Catatan biasa. Trik cepat atau info tambahan.</span></div>
      <div class="note warn">${icon('warning')}<span>Kesalahan umum: lupa mengubah cm ke m.</span></div>
      <div class="note ok">${icon('fact_check')}<span>Cek cepat: satuan ${tx('\\Nm')} cocok untuk torsi.</span></div>
    </div>
  </section>

  <section class="sec t-rot" id="ks-rumus">
    ${secHead('Rumus', 'KaTeX + macro', 'Semua rumus lewat tex(). Desimal koma tanpa spasi, satuan tegak, vektor tebal/panah.')}
    <div class="grid g2">
      <div class="card kc"><div class="ic">${icon('function')}</div><h3>Momen gaya</h3>
        <p>${rt('Torsi $\\tau$ oleh gaya $\\va{F}$ pada lengan $\\va{r}$:')}</p>
        <div class="formula big">${texBlock('\\vb{\\tau} = \\vb{r} \\times \\vb{F}, \\qquad \\tau = rF\\sin\\theta')}</div></div>
      <div class="card kc"><div class="ic">${icon('functions')}</div><h3>Macro satuan</h3>
        <div class="eq">${texBlock('\\tau = 2\\m \\times 15\\N = 30\\Nm')}</div>
        <div class="eq">${texBlock('I = 0{,}125\\kgm2,\\quad \\omega = 4\\rads,\\quad \\alpha = \\dec{2}{5}\\radss')}</div>
        <div class="eq">${texBlock('E = \\sci{2{,}0}{11}\\Pa = 200\\GPa,\\quad \\sigma = 5\\Nm2')}</div>
        <div class="eq">${texBlock('v = \\dv{x}{t} = 3\\ms,\\quad a = 10\\mss,\\quad k = 200\\Npm,\\quad \\theta = 37\\derajat')}</div></div>
      <div class="card kc"><div class="ic">${icon('error')}</div><h3>Error ditangani</h3>
        <p>TeX yang salah tampil merah, halaman tetap jalan: ${tex('\\frac{1}{')}</p>
        <p>${rt('Teks kaya: $F = k\\,\\Delta x$, harga \\$5, dan blok $$E_p = \\tfrac12 kx^2$$')}</p></div>
      <div class="card kc"><div class="ic">${icon('calculate')}</div><h3>Format angka</h3>
        <div class="readout">${[1250, 2.5, -3, 0.00456, 250000, 2e11, 9.80665, 1 / 3]
          .map((n) => readRow(String(n), `${fmt(n)} &nbsp; ${tx(fmtTex(n))}`))
          .join('')}</div></div>
    </div>
  </section>

  <section class="sec t-kes" id="ks-scene">
    ${secHead('Scene renderer', 'Diagram fisika', 'Seret titik bulat pada diagram pertama. Tombol petir menyalakan/mematikan diagram gaya bebas; tombol lup untuk zoom (atau cubit dua jari).')}
    <div class="lab">
      <div class="stage"><div id="ks-torque"></div></div>
      <div class="panel"><div class="ctrl"><h4>${icon('calculate')}Torsi</h4><div class="readout" id="ks-tq"></div></div>
      <div class="observe"><h4>${icon('psychology')}Coba amati</h4><ol><li>Kapan torsi bernilai nol walau gayanya besar?</li><li>Bandingkan lengan momen dengan jarak titik tangkap ke engsel.</li></ol></div></div>
    </div>
    <div class="grid g2" id="ks-scenes"></div>
  </section>

  <section class="sec t-ela" id="ks-plot">
    ${secHead('Plot renderer', 'Grafik', 'Arahkan kursor atau sentuh grafik untuk membaca nilai.')}
    <div class="grid g2" id="ks-plots"></div>
  </section>

  <section class="sec t-ela" id="ks-sim">
    ${secHead('Simulasi', 'Osilasi pegas', 'Langkah waktu tetap 1/240 s. Periode terukur dibandingkan dengan rumus.')}
    <div class="lab">
      <div class="stage"><div id="ks-simscene"></div><div id="ks-simbar"></div><div id="ks-simplot" style="margin-top:8px"></div></div>
      <div class="panel">
        ${ctrlCard('tune', 'Parameter', slider({ id: 'sm', label: `Massa ${tx('m')}`, min: 0.2, max: 4, step: 0.1, value: 1, unit: 'kg' }) + slider({ id: 'sk', label: `Konstanta ${tx('k')}`, min: 5, max: 100, step: 1, value: 40, unit: 'N/m' }) + slider({ id: 'sa', label: `Simpangan awal ${tx('A')}`, min: 0.05, max: 0.4, step: 0.01, value: 0.25, unit: 'm' }))}
        <div class="ctrl"><h4>${icon('timer')}Periode</h4><div class="readout" id="ks-simread"></div></div>
      </div>
    </div>
  </section>

  <section class="sec">
    ${secHead('Ikon', `Material Symbols Rounded (${ICON_NAMES.length})`, 'Hanya ikon yang dipakai yang ikut di-bundle. Arahkan kursor untuk nama.')}
    <div class="card" style="display:flex;flex-wrap:wrap;gap:14px">${ICON_NAMES.map((n) => `<span title="${n}">${icon(n)}</span>`).join('')}</div>
  </section>`;

  bindGlass(el);
  el.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-jump]');
    if (!a) return;
    e.preventDefault();
    $(a.getAttribute('href')!, el)?.scrollIntoView({ block: 'start' });
  });
  $('#ks-toast')!.addEventListener('click', () => toast('Toast muncul dengan animasi spring.'));
  $('#ks-chips')!.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('.chip');
    if (!b) return;
    b.parentElement!.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
  });

  // ---- kontrol + readout langsung ----
  const comp = $('#ks-komp')!;
  let kind = 'silinder';
  const K: Record<string, number> = { cincin: 1, silinder: 0.5, bola: 0.4 };
  const paintRead = (v: Record<string, number>) => {
    const I = K[kind] * v['ks-m'] * v['ks-r'] ** 2;
    $('#ks-read')!.innerHTML =
      `<div class="formula" style="font-size:16px">${tex(`I = ${fmtTex(K[kind])}\\,(${fmtTex(v['ks-m'])}\\kg)(${fmtTex(v['ks-r'])}\\m)^2 = ${qtyTex(I, 'kg\\,m^2', { sig: 3 })}`)}</div>` +
      readRow('Jenis', kind) +
      readRow('k', fmt(K[kind]));
  };
  const readVals = bindSliders(comp, (v) => paintRead(v));
  bindSeg(comp, 'ks-seg', (v) => {
    kind = v;
    paintRead(readVals());
  });
  paintRead(readVals());

  // ---- scene interaktif: torsi ----
  const pivot: V2 = [0, 0];
  let at: V2 = [3, 0];
  let tip: V2 = [3.8, 1.2];
  const SCALE = 10; // 1 satuan panah = 10 N
  const tq = mountScene(
    $('#ks-torque')!,
    { items: [] },
    {
      fbdToggle: true,
      onDrag: (id, p) => {
        if (id === 'at') {
          const x = Math.min(4, Math.max(0.2, Math.round(p[0] * 10) / 10));
          const d: V2 = [tip[0] - at[0], tip[1] - at[1]];
          at = [x, 0];
          tip = [x + d[0], d[1]];
        } else {
          tip = [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
        }
        drawTorque();
      },
    },
  );
  const drawTorque = () => {
    const F: V2 = [(tip[0] - at[0]) * SCALE, (tip[1] - at[1]) * SCALE];
    const r = at[0];
    const tau = r * F[1];
    const Fm = len(F);
    const theta = (Math.atan2(F[1], F[0]) * 180) / Math.PI;
    const arm = Fm > 1e-9 ? Math.abs(tau) / Fm : 0;
    tq.update({
      r: [-0.8, 5, -2.2, 2.4],
      aria: `Batang berengsel dengan gaya ${fmt(Fm, { sig: 3 })} newton pada jarak ${fmt(r)} meter`,
      items: [
        { t: 'wall', x: -0.15, y0: -0.8, y1: 0.8, side: 'left' },
        { t: 'rod', a: pivot, b: [4.2, 0], w: 12, mass: false },
        { t: 'pivot', p: pivot, kind: 'engsel', label: 'O' },
        { t: 'angle', c: at, from: 0, to: tip, label: '\\theta' },
        { t: 'dim', a: pivot, b: at, label: 'r', off: -26 },
        { t: 'moment-arm', pivot, line: [at, tip], label: 'd' },
        { t: 'force', at, vec: [tip[0] - at[0], tip[1] - at[1]], kind: 'F', label: '\\va{F}' },
        ...(Math.abs(tau) > 0.01
          ? [{ t: 'torque-arc', c: pivot, r: 0.55, dir: tau > 0 ? 1 : -1, label: '\\tau' } as SceneItem]
          : []),
      ],
      handles: [
        { id: 'at', p: at, label: 'Titik tangkap gaya (geser kiri-kanan)' },
        { id: 'tip', p: tip, label: 'Ujung panah gaya (arah dan besar)' },
      ],
    });
    $('#ks-tq')!.innerHTML =
      `<div class="formula" style="font-size:16px">${tex(`\\tau = rF\\sin\\theta = (${fmtTex(r)})(${fmtTex(Fm, { sig: 3 })})\\sin ${fmtTex(theta, { dec: 1 })}^\\circ = ${qtyTex(tau, '', { sig: 3 })}\\Nm`)}</div>` +
      readRow('r', fmt(r) + ' m') +
      readRow('F', fmt(Fm, { sig: 3 }) + ' N') +
      readRow('Lengan momen d', fmt(arm, { sig: 3 }) + ' m') +
      readRow(
        'Arah',
        Math.abs(tau) < 0.01 ? 'tidak berputar' : tau > 0 ? 'berlawanan jarum jam (+)' : 'searah jarum jam (−)',
      );
  };
  drawTorque();

  // ---- contoh scene statis ----
  $('#ks-scenes')!.innerHTML = sceneExamples()
    .map(
      (s) =>
        `<div class="card flat" style="padding:14px"><h3 style="font-size:16px;font-weight:800;margin:4px 6px 10px">${s.title}</h3><div class="viz">${scene({ items: s.items, aria: s.aria })}${sceneLegend({ items: s.items })}</div></div>`,
    )
    .join('');

  // ---- grafik ----
  const plots = $('#ks-plots')!;
  plots.innerHTML = plotExamples()
    .map(
      (p, i) =>
        `<div class="card flat" style="padding:14px"><h3 style="font-size:16px;font-weight:800;margin:4px 6px 10px">${p.title}</h3><div id="ks-p${i}"></div></div>`,
    )
    .join('');
  plotExamples().forEach((p, i) => mountPlot($('#ks-p' + i)!, p.spec));

  // ---- simulasi osilasi pegas ----
  const simHost = $('#ks-sim')!;
  let simRef: { running: boolean; reset(): void } | null = null;
  const readSim = bindSliders(simHost, () => simRef?.reset());
  const hist: Pt[] = [];
  let lastCross = -1;
  let periods: number[] = [];
  const sc = mountScene($('#ks-simscene')!, { items: [] }, { zoom: false, legend: false });
  const pl = mountPlot($('#ks-simplot')!, { x: { label: 't', unit: 's' }, y: { label: 'x', unit: 'm' }, series: [] });
  let frame = 0;
  const sim = createSim({
    init: () => {
      hist.length = 0;
      lastCross = -1;
      periods = [];
      const v = readSim();
      return { x: v.sa, v: 0, m: v.sm, k: v.sk, A: v.sa };
    },
    step: (s, dt, t) => {
      const prev = s.x;
      [s.x, s.v] = eulerStep(s.x, s.v, (x) => (-s.k / s.m) * x, dt);
      if (prev < 0 && s.x >= 0) {
        const tc = t + dt * (-prev / (s.x - prev));
        if (lastCross >= 0) periods.push(tc - lastCross);
        lastCross = tc;
      }
    },
    render: (s, t) => {
      const L0 = 1.4;
      const bx = L0 + s.x * 2;
      sc.update({
        r: [-0.2, 2.6, -0.25, 0.8],
        items: [
          { t: 'floor', y: 0, x0: -0.2, x1: 2.6 },
          { t: 'wall', x: 0, y0: 0, y1: 0.8, side: 'left' },
          { t: 'spring', a: [0, 0.25], b: [bx - 0.2, 0.25], coils: 9, width: 8 },
          { t: 'block', c: [bx, 0.25], w: 0.4, h: 0.4, label: 'm' },
          { t: 'line', a: [L0, -0.1], b: [L0, 0.7], dash: true, color: 'var(--arm)', width: 1.2 },
          { t: 'force', at: [bx, 0.25], vec: [(-s.k * s.x) / 40, 0], kind: 'F', tail: false },
        ],
      });
      hist.push([t, s.x]);
      while (hist.length && hist[0][0] < t - 6) hist.shift();
      if (frame++ % 3 === 0 || !simRef?.running)
        pl.update({
          x: { label: 't', unit: 's', min: Math.max(0, t - 6), max: Math.max(6, t) },
          y: { label: 'x', unit: 'm', min: -0.45, max: 0.45 },
          series: [{ kind: 'line', pts: hist.slice(), color: 'var(--c)' }],
        });
      const Tf = 2 * Math.PI * Math.sqrt(s.m / s.k);
      const Tm = periods.length ? periods.reduce((a, b) => a + b, 0) / periods.length : NaN;
      $('#ks-simread')!.innerHTML =
        `<div class="formula" style="font-size:16px">${tex(`T = 2\\pi\\sqrt{\\tfrac{m}{k}} = 2\\pi\\sqrt{\\tfrac{${fmtTex(s.m)}}{${fmtTex(s.k)}}} = ${qtyTex(Tf, 's', { sig: 3 })}`)}</div>` +
        readRow('T terukur', Number.isFinite(Tm) ? fmt(Tm, { sig: 4 }) + ' s' : 'menunggu satu getaran…') +
        readRow('Selisih', Number.isFinite(Tm) ? fmt((Math.abs(Tm - Tf) / Tf) * 100, { dec: 2 }) + ' %' : '—');
    },
  });
  simRef = sim;
  simControls($('#ks-simbar')!, sim);
  onCleanup(() => sim.destroy());
}
