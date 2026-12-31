// Peta Mars: potongan samping gunung Olympus. Kotaknya 1600 x 900. Yang diam satu SVG, yang bergerak potongan HTML kecil di atasnya, supaya browser tidak menggambar ulang gunungnya tiap frame.
import type { DefLevel } from '../../data/tipe.ts';
import type { BahanPeta } from '../layar.ts';
import { b, deret, g, j, k } from '../lukis.ts';
import { hash } from '../relief.ts';
import { RUANG } from './petaRuang.ts';
import type { Ruang } from './petaRuang.ts';

type Titik = readonly [x: number, y: number];
const di = (x: number, y: number) => `left:${x / 16}%;top:${y / 9}%`;

/** Kotak yang bisa ditekan (x, y, lebar, tinggi) dan pangkal tulisan namanya. */
const WILAYAH: Record<string, { kotak: readonly [number, number, number, number]; nama: Titik }> = {
  'mars-gerbang': { kotak: [28, 590, 460, 186], nama: [190, 611] }, 'mars-karat': { kotak: [522, 482, 454, 186], nama: [532, 503] }, 'mars-bangkai': { kotak: [522, 688, 454, 186], nama: [532, 709] },
  'mars-pawai': { kotak: [1016, 490, 206, 384], nama: [1068, 511] }, 'mars-benteng': { kotak: [522, 302, 454, 164], nama: [660, 323] }, 'mars-bos': { kotak: [592, 122, 334, 172], nama: [606, 164] }, 'mars-senja': { kotak: [1042, 172, 178, 164], nama: [1066, 195] },
};
interface Jalan { dari: number; ke: number; jenis: 'pintu' | 'lorong' | 'lift' | 'tangga' | 'tali'; d: string; /** Bagian tegaknya: x, atas, bawah. */ poros?: readonly [number, number, number]; lampu: readonly Titik[] }
/** Jalan dari ruangan ke ruangan. Nomor 0 Barak Sumbu. `d` jalurnya, `lampu` titik yang menyala berurutan ke arah tujuan. */
const JALAN: readonly Jalan[] = [
  { dari: 0, ke: 1, jenis: 'tangga', d: 'M106 574V636', poros: [106, 574, 636], lampu: [[106, 588], [106, 604], [106, 620]] },
  { dari: 3, ke: 4, jenis: 'lift', d: 'M474 744H503V640H536', poros: [503, 640, 744], lampu: [[490, 728], [503, 706], [503, 684], [503, 662], [516, 628]] },
  { dari: 3, ke: 7, jenis: 'lift', d: 'M474 744H503V846H536', poros: [503, 744, 846], lampu: [[490, 744], [503, 768], [503, 790], [503, 812], [516, 834]] },
  { dari: 6, ke: 10, jenis: 'tangga', d: 'M962 640H997V842H1030', poros: [997, 640, 842], lampu: [[982, 628], [997, 660], [997, 690], [997, 720], [997, 750], [997, 780], [1008, 806]] },
  { dari: 9, ke: 10, jenis: 'lorong', d: 'M962 846H1032', lampu: [[978, 834], [996, 834], [1014, 834]] },
  { dari: 12, ke: 13, jenis: 'tangga', d: 'M1046 530V440H962', poros: [1046, 440, 530], lampu: [[1046, 512], [1046, 490], [1046, 468], [1032, 440], [1008, 430], [984, 430]] },
  { dari: 15, ke: 16, jenis: 'lift', d: 'M628 342V276', poros: [628, 276, 342], lampu: [[628, 328], [628, 312], [628, 296]] },
  { dari: 17, ke: 18, jenis: 'tali', d: 'M910 266H944L1056 312', lampu: [[930, 258], [958, 264], [986, 276], [1014, 288], [1040, 299]] },
  ...[1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 16].map((n) => {
    const a = RUANG[n - 1]!, c = RUANG[n]!;
    if (a.x === c.x) { const x = a.x + (n === 10 ? 150 : 40); const y = c.y + c.h - 14, z = a.y + 14; return { dari: n, ke: n + 1, jenis: 'tangga' as const, d: `M${x} ${y}V${z}`, poros: [x, y, z] as const, lampu: [[x, a.y + 3], [x, a.y - 13]] as const }; }
    const kiri = c.x < a.x, x = kiri ? c.x + c.w : a.x + a.w, y = Math.min(a.y + a.h, c.y + c.h) - 22, lebar = Math.max(a.x, c.x) - x;
    return { dari: n, ke: n + 1, jenis: 'pintu' as const, d: `M${x - 5} ${y}h${lebar + 10}`, lampu: [[x + lebar / 2, y - 14]] as const };
  }),
];

/** Garis tepi batu: tiap ruas dipecah pendek lalu digeser sedikit. */
function kasar(p: readonly Titik[], n: number, langkah = 14): string {
  let d = '';
  for (let i = 0; i < p.length - 1; i++) {
    const [x, y] = p[i]!, [u, v] = p[i + 1]!, m = Math.max(1, Math.round(Math.hypot(u - x, v - y) / langkah));
    for (let q = 0; q < m; q++) { const t = q / m, a = x + (u - x) * t, c = y + (v - y) * t; d += `${d ? 'L' : 'M'}${(a + (hash(a | 0, c | 0) - 0.5) * n).toFixed(1)} ${(c + (hash(c | 0, a | 0) - 0.5) * n).toFixed(1)}`; }
  }
  const [x, y] = p.at(-1)!; return `${d}L${x} ${y}`;
}
/** Lubang ruangan di batu, menurut bentuknya. */
function lubang({ x, y, w, h, bentuk }: Ruang): string {
  const kan = x + w, baw = y + h;
  if (bentuk === 'logam') return `M${x + 12} ${y}H${kan - 12}L${kan} ${y + 12}V${baw}H${x}V${y + 12}Z`;
  if (bentuk === 'lengkung') return `M${x} ${baw}V${y + 58}Q${x} ${y} ${x + w / 2} ${y}T${kan} ${y + 58}V${baw}Z`;
  if (bentuk === 'puncak') return `M${x} ${baw - 8}V${y + 40}Q${x + 4} ${y} ${x + 44} ${y}H${kan - 44}Q${kan - 4} ${y} ${kan} ${y + 40}V${baw - 8}L${kan - 8} ${baw}H${x + 8}Z`;
  const atas: Titik[] = bentuk === 'kubah' ? deretTitik(9, (u) => [x + w * u, y + 34 * (2 * u - 1) ** 4]) : bentuk === 'gigi' ? deretTitik(13, (u, i) => [x + 6 + (w - 12) * u, y + (i % 2 ? 9 + hash(i, x) * 9 : 0)]) : bentuk === 'akar' ? deretTitik(7, (u, i) => [x + 6 + (w - 12) * u, y + (i % 6 ? hash(i, x) * 9 : 14)]) : [[x + 4, y], [kan - 4, y]];
  const ayun = bentuk === 'tebing' ? 6 : 0;
  return `${kasar([...atas, [kan, y + 30], [kan - ayun, y + h * 0.6], [kan, baw - 8], [kan - 10, baw], [x + 10, baw], [x, baw - 8], [x + ayun, y + h * 0.5], [x, y + 30], atas[0]!], bentuk === 'kubah' ? 3 : 5)}Z`;
}
function deretTitik(n: number, f: (u: number, i: number) => Titik): Titik[] { return Array.from({ length: n }, (_, i) => f(i / (n - 1), i)); }

const LERENG: readonly Titik[] = [[-700, 600], [-200, 588], [0, 582], [210, 580], [310, 570], [400, 544], [452, 505], [486, 452], [508, 392], [524, 322], [558, 262], [584, 200], [596, 152], [622, 142], [738, 140], [756, 122], [790, 110], [880, 110], [922, 122], [936, 176], [952, 236], [984, 306], [1014, 316], [1030, 256], [1040, 196], [1084, 170], [1170, 166], [1220, 188], [1236, 250], [1262, 340], [1330, 402], [1500, 440], [2300, 500]];
const gradien = (id: string, warna: readonly (readonly [number, string])[]) => `<linearGradient id="pm-${id}" x1="0" y1="0" x2="0" y2="1">${warna.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const sorot = (id: string, warna: readonly (readonly [number, string, number?])[], lain = '') => `<radialGradient id="pm-${id}" ${lain}>${warna.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const TAKRIF = `<defs>
  ${gradien('angkasa', [[0, '#120508'], [0.3, '#3d0f10'], [0.55, '#8a2c18'], [0.7, '#d9682f'], [0.78, '#f2a25a']])}${gradien('batu', [[0, '#7a2c19'], [0.35, '#5c1f13'], [0.7, '#43160e'], [1, '#2a0c09']])}${gradien('belakang', [[0, '#8f3a22'], [0.6, '#a8472a'], [1, '#c9693a']])}
  ${gradien('gurun', [[0, '#7a1712'], [0.62, '#e8874a']])}${gradien('karat', [[0, '#5a1a18'], [0.65, '#d9772a']])}${gradien('bangkai', [[0, '#6a1a14'], [0.6, '#c86a3a']])}${gradien('jurang', [[0, '#8a2a1a'], [0.9, '#f0a060']])}${gradien('bangsal', [[0, '#2a100d'], [1, '#4a2019']])}${gradien('puncak', [[0, '#0c0608'], [0.45, '#3d120d'], [0.75, '#a83a20']])}
  ${sorot('senja', [[0, '#ffffff'], [0.16, '#cfeaff'], [0.45, '#7fb6e6'], [0.75, '#3a5a86'], [1, '#4a2a34']], 'cx=".62" cy=".54" r=".72"')}${sorot('fobos', [[0, '#e8956a'], [0.6, '#b0573a'], [1, '#6a2a1e']], 'cx=".32" cy=".3" r=".85"')}${sorot('biru', [[0, '#ffffff'], [0.1, '#cfe8ff', 0.95], [0.4, '#7fb4e6', 0.6], [1, '#7fb4e6', 0]])}${sorot('panas', [[0, '#ffc27a', 0.7], [1, '#ff9a4a', 0]])}
</defs>`;

const bintangLangit = (n: number, benih: number, tebal: number, warna: string) => g(deret(n, (i) => { const y = hash(i, benih + 1) ** 1.4 * 520 - 60; return `M${(hash(i, benih) * 2400 - 400).toFixed(0)} ${y.toFixed(0)}h0`; }), warna, tebal);
const langit = (senja: boolean) => `${k(-900, -500, 3400, 1500, 'url(#pm-angkasa)')}${bintangLangit(230, 1, 1.4, '#f6cfa0')}${bintangLangit(70, 5, 2.4, '#ffe9c8')}${bintangLangit(14, 9, 3.8, '#fff6e4')}${b(120, 560, 620, 130, 'url(#pm-panas)')}
  ${j('M96 330Q102 226 214 206Q330 192 372 284Q404 370 340 446Q276 512 180 484Q84 446 96 330Z', 'url(#pm-fobos)')}${b(166, 300, 40, 33, '#7a3220')}${b(171, 305, 34, 27, '#93432b')}${[[270, 256, 17, 12], [306, 322, 24, 19], [232, 374, 15, 12], [146, 386, 18, 14], [248, 310, 8, 6], [204, 244, 9, 6], [300, 402, 15, 11], [330, 272, 8, 7]].map(([x, y, r, q]) => b(x!, y!, r!, q!, '#7a3220', 'opacity=".75"') + b(x! + 2, y! + 2, r! * 0.78, q! * 0.74, '#a04c31', 'opacity=".8"')).join('')}${g('M128 262Q190 330 176 440M150 238Q222 318 214 470', '#7a3220', 2.5, 'opacity=".45"')}
  ${senja ? b(1430, 212, 330, 190, 'url(#pm-biru)') + b(1430, 212, 11, 11, '#fff') : ''}${j('M1306 126Q1310 106 1332 106Q1356 108 1356 130Q1352 150 1330 150Q1306 148 1306 126Z', '#d99a74')}${b(1322, 120, 5, 4, '#a0583c')}${b(1338, 136, 7, 5, '#a0583c')}
  ${j('M-900 560L-60 540 60 524 130 530 190 512 262 520 340 500 440 510 520 540V900H-900Z', '#b04f2c')}`;
/** Badan gunung yang utuh di belakang potongannya. */
const BELAKANG = `${j('M-900 590L-160 560Q180 520 330 420 470 320 560 180 600 110 650 96Q775 114 900 92 960 110 1010 190 1130 300 1380 340L2500 420V900H-900Z', 'url(#pm-belakang)')}${g('M600 150Q540 290 400 430M572 190Q500 330 330 470M530 260Q450 400 250 520M960 130Q1010 230 1120 290M985 190Q1070 280 1260 340', '#6e2616', 3, 'opacity=".5"')}
  ${j('M-900 560Q-300 520 60 548T330 540Q400 520 430 536L460 560V640H-900Z', '#e58a4c', 'opacity=".55"')}${j('M-900 584Q-100 556 120 570T420 562L440 640H-900Z', '#f0a868', 'opacity=".5"')}`;
/** Dinding potongan: lapisan batu, kerikil, dan mesin perang yang terkubur. */
const BATU = (() => {
  const tepi = kasar(LERENG, 7), badan = `${tepi}V1400H-700Z`;
  const lapis = [[470, '#6e2817'], [560, '#8a3820'], [628, '#4c190f'], [700, '#6a2616'], [782, '#3f140c'], [842, '#5a1f12']].map(([y, c], i) => g(`M-700 ${y}${deret(38, (q) => `Q${-660 + q * 80} ${(+y! + (hash(q, i) - 0.5) * 34).toFixed(0)} ${-620 + q * 80} ${(+y! + (hash(q, i + 9) - 0.5) * 16).toFixed(0)}`)}`, c as string, 5 + i % 3 * 5, 'opacity=".55"')).join('');
  const kerikil = ['#8f3c24', '#2e0e09'].map((c, q) => j(deret(110, (i) => { const x = hash(i, 40 + q) * 2100 - 300, y = 330 + hash(i, 44 + q) * 600, r = 2 + hash(i, 48 + q) ** 3 * 9; return `M${x.toFixed(0)} ${y.toFixed(0)}l${r.toFixed(1)} ${(-r * 0.7).toFixed(1)} ${(r * 1.1).toFixed(1)} ${(r * 0.4).toFixed(1)} ${(-r * 0.4).toFixed(1)} ${r.toFixed(1)}Z`; }), c, 'opacity=".7"')).join('');
  const roda = `<g transform="translate(392 862)" opacity=".8">${g(deret(12, (i) => { const a = i * Math.PI / 6; return `M${(Math.cos(a) * 44).toFixed(1)} ${(Math.sin(a) * 44).toFixed(1)}l${(Math.cos(a) * 12).toFixed(1)} ${(Math.sin(a) * 12).toFixed(1)}`; }), '#8a3b24', 13)}${b(0, 0, 44, 44, '#8a3b24')}${b(0, 0, 32, 32, '#4c190f')}${b(0, 0, 11, 11, '#8a3b24')}${g('M0-32V32M-32 0H32', '#8a3b24', 7)}</g>`;
  const helm = `<g transform="translate(150 846) rotate(-14)" opacity=".85">${j('M-62 26Q-66-40 0-44Q66-40 62 26L40 40H-40Z', '#8a3b24')}${j('M8-44Q66-40 62 26L40 40H14Q36 0 8-44Z', '#5e2215')}${j('M-46-4H34L30 14H-42Z', '#2a0c08')}${g('M-20 5h.1M12 5h.1', '#c9693a', 8)}${g('M0-44V-62', '#8a3b24', 6)}${g('M-24 28H18M-20 35H14', '#2a0c08', 3)}</g>`;
  return `<clipPath id="pm-badan"><path d="${badan}"/></clipPath>${j(badan, 'url(#pm-batu)')}<g clip-path="url(#pm-badan)">${lapis}${kerikil}${helm}${roda}${g(tepi, '#a8482a', 26, 'opacity=".55"')}</g>${g(tepi, '#f0935a', 4)}`;
})();

/** Barak Sumbu di kaki gunung, tempat Pipit pulang. Kereta talinya selalu jalan ke puncak. */
const BARAK = `${g('M186 474Q420 390 604 160', '#2a0c08', 3)}${[[302, 420, 506], [430, 332, 420]].map(([x, y, z]) => g(`M${x} ${y! - 4}V${z}M${x! - 9} ${z}L${x} ${y! + 24}L${x! + 9} ${z}`, '#3a120c', 3)).join('')}
  ${j('M22 582V542Q22 494 82 494T142 542V582Z', '#6a2c1a')}${j('M22 582V542Q22 494 82 494Q46 512 46 582Z', '#98472b')}${g('M44 580V514Q48 506 54 502M82 580V495M120 580V514Q116 506 110 502', '#4a1c10', 2.4)}${k(54, 538, 20, 18, '#ffd27a', 2)}${k(90, 538, 20, 18, '#ffd27a', 2)}${g('M64 538v18M100 538v18M54 547h20M90 547h20', '#5a2414', 2)}${j('M94 582V566H118V582Z', '#2a0c08')}
  ${k(126, 484, 10, 34, '#4a1c10')}${j('M142 582V554H178V582Z', '#5a2414')}${j('M138 554L146 540H182L180 554Z', '#c2452d')}${g('M150 540L148 554M162 540L161 554M174 540L174 554', '#f6dfb4', 4)}${k(148, 560, 24, 9, '#ffd27a')}${g('M186 582V470M176 582L186 556L196 582', '#3a120c', 4)}`;

const TINTA = '#1a0806', LAMPU = '#ffd27a', KAPUR = '#fbeed2', PUDAR = '#c79a78';
const tulis = (x: number, y: number, teks: string, ukur: number, warna: string, lain = '') => `<text x="${x}" y="${y}" font-size="${ukur}" fill="${warna}" ${lain}>${teks}</text>`;
const BINTANG = 'M0-7L2-2.200 7-2.200 3 1 4.600 6.200 0 3 -4.600 6.200 -3 1 -7-2.200 -2-2.200Z';
const gembok = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">${g('M-5-1V-6Q-5-11 0-11T5-6V-1', PUDAR, 2.6)}${k(-8, -2, 16, 13, PUDAR, 2)}${k(-1.500, 2, 3, 5, TINTA)}</g>`;
const PIPIT = '<svg class="pipit" viewBox="0 0 64 40" aria-hidden="true"><path d="M8 20L2 6 14 9 20 16Z" fill="#c8932a"/><path d="M6 22Q14 13 34 12Q54 13 62 23Q52 31 30 31Q12 30 6 22Z" fill="#f2c14e"/><path d="M6 22Q30 27 62 23Q52 31 30 31Q12 30 6 22Z" fill="#c8932a"/><path d="M38 12Q50 13 55 19H40Z" fill="#2f5f86"/><path d="M42 14Q48 14 51 17H43Z" fill="#cfeaff"/><path d="M22 13L27 12 25 30 20 30Z" fill="#b8342a"/><path d="M27 12L30 12 28 31 25 31Z" fill="#fbeed2"/><path d="M18 22L42 21 26 37 14 36Z" fill="#ffd977"/><path d="M14 36L26 37 30 33 17 32Z" fill="#b8342a"/></svg>';

/** Jalan di dalam satu wilayah digambar di atas ruangannya, supaya pintunya kelihatan. */
const dalam = ({ dari, jenis }: Jalan) => jenis === 'pintu' || dari === 10 || dari === 11;

/** 0 terkunci, 1 terbuka, 2 selesai. */
type Keadaan = 0 | 1 | 2;
function ruang(r: Ruang, nomor: number, n: number, keadaan: Keadaan): string {
  const d = lubang(r), id = `pm-r${nomor}`, tengah = r.x + r.w / 2, dasar = r.y + r.h, lampu = keadaan ? LAMPU : '#6a3a26', w = nomor > 9 ? 58 : 48;
  return `${j(d, TINTA, `stroke="${TINTA}" stroke-width="10" stroke-linejoin="round"`)}<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${r.x} ${r.y})">${r.isi}</g>${keadaan === 2 ? '' : k(r.x - 5, r.y - 5, r.w + 10, r.h + 10, '#1a0706', 0, `opacity="${keadaan ? 0.3 : 0.76}"`)}${g(d, TINTA, 12, 'opacity=".4"')}</g>${g(d, ['#5e2a1b', '#e08a4c', '#ffc070'][keadaan]!, keadaan ? 2.6 : 2)}
    ${g(`M${tengah} ${r.y - 4}v10`, TINTA, 2.5)}${j(`M${tengah - 8} ${r.y + 13}Q${tengah - 7} ${r.y + 5} ${tengah} ${r.y + 5}T${tengah + 8} ${r.y + 13}Z`, '#3a1810', `stroke="${lampu}" stroke-width="1.4"`)}${b(tengah, r.y + 14, 4.5, 3.5, keadaan ? '#fff0c8' : '#4a2418')}
    ${k(r.x - 5, r.y + 8, w, 27, TINTA, 4, `stroke="${keadaan ? '#e8a04c' : '#7a4630'}" stroke-width="1.6"`)}${tulis(r.x + 2, r.y + 28, `${nomor}`, 22, keadaan ? LAMPU : PUDAR)}<path transform="translate(${r.x + w - 28} ${r.y + 12.5}) scale(.76)" d="${r.ikon}" fill="none" stroke="${keadaan ? KAPUR : PUDAR}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    ${keadaan ? `${k(tengah - 31, dasar - 14, 62, 20, TINTA, 10, 'stroke="#e8a04c" stroke-width="1.6"')}${deret(3, (i) => `<path transform="translate(${tengah - 18 + i * 18} ${dasar - 4})" d="${BINTANG}" fill="${i < n ? LAMPU : '#5a3222'}"/>`)}` : gembok(tengah, r.y + r.h * 0.6, 1.5)}
    ${keadaan === 2 ? `${b(r.x + r.w - 10, r.y + 20, 12.5, 12.5, '#0f2a22', 'stroke="#7ff0c4" stroke-width="2"')}${g(`M${r.x + r.w - 16} ${r.y + 20}l4.500 5 8-9.500`, '#7ff0c4', 3)}` : ''}`;
}
function jalan({ jenis, d, poros }: Jalan, nyala: boolean): string {
  if (jenis === 'tali') return `${g(d, '#2a0c08', 9)}${g(d, nyala ? '#c9693a' : '#5a2414', 5)}${g('M944 250Q1000 278 1056 296', '#2a0c08', 2.5)}`;
  const cat = nyala ? '#f0a050' : '#5e2e1e', [x, y, z] = poros ?? [0, 0, 0];
  if (jenis === 'pintu') return `<path d="${d}" stroke="${TINTA}" stroke-width="36"/><path d="${d}" stroke="${nyala ? '#c9702f' : '#2a0c08'}" stroke-width="29"/><path d="${d}" transform="translate(0 12)" stroke="${nyala ? '#5e2414' : TINTA}" stroke-width="6"/>`;
  return `${[[34, TINTA], [24, nyala ? '#8a4422' : '#160605']].map(([w, c]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`).join('')}${!poros ? '' : jenis === 'lift' ? g(`M${x - 9} ${y}V${z}M${x + 9} ${y}V${z}M${x} ${y}V${z}`, cat, 1.5) : g(`M${x - 7} ${y}V${z}M${x + 7} ${y}V${z}${deret(Math.floor((z - y) / 9), (i) => `M${x - 7} ${y + 5 + i * 9}h14`)}`, cat, 2)}`;
}

export function petaMars({ planet, pilih, terbuka, nilai, syarat, lencana }: BahanPeta): string {
  const letak = planet.level.flatMap((l) => l.stage.map((_, i) => ({ l, i }))), awal = (l: DefLevel) => letak.findIndex((q) => q.l === l);
  const bintang = letak.map(({ l, i }) => nilai(l, i)), keadaan = letak.map(({ l }, i): Keadaan => bintang[i] ? 2 : terbuka(l) ? 1 : 0);
  const usai = (n: number) => n === 0 || keadaan[n - 1] === 2, baru = JALAN.filter((q) => usai(q.dari) && keadaan[q.ke - 1] === 1), lewat = JALAN.filter((q) => usai(q.dari) && usai(q.ke));
  const senja = keadaan.at(-1)! > 0, parkir = terbuka(pilih) ? RUANG[awal(pilih)]! : null;
  const papan = planet.level.map((l, i) => {
    const [x, y] = WILAYAH[l.id]!.nama, buka = terbuka(l);
    return `<text x="${x}" y="${y}" font-size="21" class="nama"><tspan dx="${buka ? 0 : 20}" fill="${buka ? LAMPU : PUDAR}">${lencana(i)}</tspan><tspan dx="8" fill="${buka ? KAPUR : PUDAR}">${buka ? l.nama : '? ? ?'}</tspan></text>${buka ? '' : gembok(x + 8, y - 6, 0.8)}`;
  }).join('');
  const lampu = (x: number, y: number, kelas: string, tunda = 0) => `<i class="${kelas}" data-gaya="${di(x, y)};--tunda:${tunda}s"></i>`;
  return `<div class="gunung"><svg viewBox="0 0 1600 900" aria-hidden="true">${TAKRIF}${langit(senja)}${BELAKANG}${BATU}${JALAN.filter((q) => !dalam(q)).map((q) => jalan(q, lewat.includes(q) || baru.includes(q))).join('')}${BARAK}${RUANG.map((r, i) => ruang(r, i + 1, bintang[i]!, keadaan[i]!)).join('')}${JALAN.filter(dalam).map((q) => jalan(q, lewat.includes(q) || baru.includes(q))).join('')}
      ${g(lewat.flatMap((q) => q.lampu).map(([x, y]) => `M${x} ${y}h0`).join(''), LAMPU, 5)}${papan}${tulis(28, 482, 'Barak Sumbu', 19, KAPUR, 'class="nama"')}</svg>
    <div class="hidup" aria-hidden="true"><i class="debu"></i><i class="debu jauh"></i><i class="kereta"></i>${usai(3) ? '<i class="lift"></i>' : ''}${lampu(186, 468, 'api-sumbu')}
      ${keadaan.map((q, i) => { const r = RUANG[i]!; return q ? lampu(r.x + r.w / 2, r.y + 16, q === 1 ? 'sinar kedip' : 'sinar', -(i % 5) * 0.7) : ''; }).join('')}${baru.flatMap((q) => q.lampu.map(([x, y], i) => lampu(x, y, 'suluh', i * 0.22))).join('')}
      <span class="parkir" data-gaya="${parkir ? di(parkir.x + parkir.w / 2, parkir.y + parkir.h - 44) : di(246, 552)}">${PIPIT}</span></div>
    <ol>${planet.level.map((l, i) => {
      const [x, y, w, h] = WILAYAH[l.id]!.kotak, a = awal(l), n = l.stage.length, dapat = l.stage.reduce((t, _, q) => t + nilai(l, q), 0), buka = terbuka(l);
      return `<li><button data-a="pilih:${l.id}" class="wilayah" aria-pressed="${l === pilih}" data-gaya="${di(x, y)};width:${w / 16}%;height:${h / 9}%"><span class="baca">${lencana(i)}. ${buka ? `${l.nama}, ruangan ${a + 1}${n > 1 ? ` sampai ${a + n}` : ''}, bintang ${dapat} dari ${n * 3}` : 'Terkunci. '}</span>${buka ? '' : `<span class="syarat">${syarat(l)}</span>`}</button></li>`;
    }).join('')}</ol></div>`;
}
