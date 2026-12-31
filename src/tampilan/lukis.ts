// Kuas untuk potret tokoh: garis, bidang, teduh, mulut, dan mata dalam SVG. Kotaknya 240 x 280, lampu di kiri atas.
export const j = (d: string, isi: string, lain = '') => `<path d="${d}" fill="${isi}" ${lain}/>`;
export const g = (d: string, warna: string, tebal = 3, lain = '') => `<path d="${d}" fill="none" stroke="${warna}" stroke-width="${tebal}" stroke-linecap="round" stroke-linejoin="round" ${lain}/>`;
export const b = (x: number, y: number, rx: number, ry: number, isi: string, lain = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${isi}" ${lain}/>`;
export const k = (x: number, y: number, w: number, h: number, isi: string, r = 0, lain = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${isi}" ${lain}/>`;
export const TINTA = '#1d0f18';
/** Bayangan di atas warna apa pun. */
export const gelap = (d: string, kuat = 0.26) => j(d, '#2c0a30', `opacity="${kuat}"`);
export const deret = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');

let nomor = 0;
/** Nomor unik untuk id di dalam SVG. */
export const nomorBaru = () => ++nomor;
/** Bentuk dengan sisi kanan teduh, seolah lampu ada di kiri, dan garis tinta di tepinya. */
export function teduh(d: string, isi: string, batas = 128, kuat = 0.28): string {
  const id = `t${++nomor}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${j(d, isi)}<path clip-path="url(#${id})" d="M${batas} -20 Q${batas + 16} 120 ${batas - 4} 300 H300 V-20Z" fill="#1a0a1e" opacity="${kuat}"/>${g(d, TINTA, 3)}`;
}
/** Bidang dengan hiasan yang tidak pernah keluar dari tepinya: motif kain, kelopak mata, atau bayangan yang tidak tegak. Pemotongnya selalu tampak, karena potret yang sama bisa ada dua di halaman dan yang pertama sedang diam. */
export function berisi(d: string, isi: string, hiasan: string): string {
  const id = `t${++nomor}`;
  return `<clipPath id="${id}"><path d="${d}" visibility="visible"/></clipPath>${j(d, isi)}<g clip-path="url(#${id})">${hiasan}</g>`;
}
/** Memindah dan memutar sekelompok gambar. */
export const letak = (x: number, y: number, putar: number, isi: string) => `<g transform="translate(${x} ${y}) rotate(${putar})">${isi}</g>`;
/** Dua bentuk mulut yang bergantian saat bicara. Yang tampil diatur kelas `bicara` di pembungkusnya. */
export const mulut = (diam: string, buka: string) => `<g class="mulut-diam">${diam}</g><g class="mulut-buka">${buka}</g>`;
/** Mulut terbuka biasa: rongga, gigi atas, dan lidah. */
export const nganga = (x: number, y: number, w: number, h: number, isi = '#5a1c22') => j(`M${x - w} ${y} Q${x} ${y + h * 0.22} ${x + w} ${y - 1} Q${x + w * 0.9} ${y + h} ${x} ${y + h} Q${x - w * 0.9} ${y + h} ${x - w} ${y}Z`, isi) + j(`M${x - w * 0.8} ${y + h * 0.1} Q${x} ${y + h * 0.24} ${x + w * 0.8} ${y + h * 0.06} L${x + w * 0.74} ${y + h * 0.3} Q${x} ${y + h * 0.46} ${x - w * 0.74} ${y + h * 0.32}Z`, '#fff7ea') + b(x, y + h * 0.84, w * 0.5, h * 0.13, '#c25a58');
/** Alis naik sedikit waktu bertanya atau berseru. */
export const alis = (isi: string) => `<g class="alis">${isi}</g>`;
export const leher = (kulit: string) => teduh('M102 160 H138 V206 Q120 218 102 206Z', kulit, 118, 0.38);
export const telinga = (kulit: string) => `${b(77, 122, 8, 13, kulit)}${b(163, 122, 8, 13, kulit)}${b(163, 122, 8, 13, '#1a0a1e', 'opacity=".25"')}`;

export interface Tatap { w?: number; h?: number; /** 0 terbuka, 1 tertutup. */ kantuk?: number; lirik?: number; bulu?: number }
/** Satu mata. `s` 1 untuk mata kanan gambar, -1 untuk yang kiri. Warna selaput: tua di atas, menyala di bawah. */
export function mata(x: number, y: number, s: 1 | -1, [tua, muda]: readonly [string, string], o: Tatap = {}): string {
  const w = o.w ?? 16, h = o.h ?? 17, t = y - h * (1 - (o.kantuk ?? 0) * 1.1), X = (n: number) => x + s * w * n, ix = x + (o.lirik ?? 0);
  const d = `M${X(-1)} ${y + 3} Q${X(-0.75)} ${t} ${X(0.05)} ${t} Q${X(0.9)} ${t + 1} ${X(1)} ${y - 1} Q${X(0.85)} ${y + h * 0.82} ${X(0)} ${y + h * 0.84} Q${X(-0.8)} ${y + h * 0.8} ${X(-1)} ${y + 3}Z`;
  return berisi(d, '#fffaf0', b(ix, y + 0.5, w * 0.62, h * 0.86, tua) + b(ix, y + h * 0.38, w * 0.46, h * 0.42, muda) + b(ix, y + 0.5, w * 0.27, h * 0.44, '#12070f') + gelap(`M${x - w * 1.2} ${t - 4} H${x + w * 1.2} V${t + h * 0.36} Q${x} ${t + h * 0.62} ${x - w * 1.2} ${t + h * 0.36}Z`, 0.34)
    + b(ix - w * 0.24, y - h * 0.3 + (o.kantuk ?? 0) * 7, w * 0.2, h * 0.21, '#fff') + b(ix + w * 0.26, y + h * 0.42, w * 0.11, h * 0.1, '#fff'))
    + g(`M${X(-1)} ${y + 2} Q${X(-0.75)} ${t} ${X(0.05)} ${t} Q${X(0.9)} ${t + 1} ${X(1.02)} ${y - 1}`, TINTA, o.bulu ?? 5) + g(`M${X(0.95)} ${y - 3} L${X(1.24)} ${y - 7}`, TINTA, 3) + g(`M${X(0.75)} ${y + h * 0.66} Q${X(0.3)} ${y + h * 0.9} ${X(-0.2)} ${y + h * 0.84}`, TINTA, 2, 'opacity=".55"');
}
