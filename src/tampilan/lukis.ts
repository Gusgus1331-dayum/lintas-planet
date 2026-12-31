// Kuas untuk potret tokoh: garis, bidang, teduh, mulut, dan mata dalam SVG. Kotaknya 240 x 280, lampu di kiri atas.
export const j = (d: string, isi: string, lain = '') => `<path d="${d}" fill="${isi}" ${lain}/>`;
export const g = (d: string, warna: string, tebal = 3, lain = '') => `<path d="${d}" fill="none" stroke="${warna}" stroke-width="${tebal}" stroke-linecap="round" stroke-linejoin="round" ${lain}/>`;
export const b = (x: number, y: number, rx: number, ry: number, isi: string, lain = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${isi}" ${lain}/>`;
export const k = (x: number, y: number, w: number, h: number, isi: string, r = 0, lain = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${isi}" ${lain}/>`;
export const deret = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');

let nomor = 0;
/** Nomor unik untuk id di dalam SVG. */
export const nomorBaru = () => ++nomor;
/** Bentuk dengan sisi kanan teduh, seolah lampu ada di kiri. */
export function teduh(d: string, isi: string, batas = 128, gelap = 0.28): string {
  const id = `t${++nomor}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${j(d, isi)}<path clip-path="url(#${id})" d="M${batas} -20 Q${batas + 16} 120 ${batas - 4} 300 H300 V-20Z" fill="#1a0a1e" opacity="${gelap}"/>`;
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
export const mata = (x: number, y: number, w: number, warna = '#2a1712', buka = 1) => `${b(x, y, w, w * 0.78 * buka, '#fff7ea')}${b(x + 1, y + 0.5, w * 0.52, w * 0.66 * buka, warna)}${b(x - 0.8, y - w * 0.24, w * 0.18, w * 0.18, '#fff')}`;
export const KEPALA = 'M78 108 Q74 60 120 58 Q166 60 162 108 L160 134 Q155 172 120 178 Q85 172 80 134Z';
export const leher = (kulit: string) => teduh('M102 160 H138 V206 Q120 218 102 206Z', kulit, 118, 0.38);
export const telinga = (kulit: string) => `${b(77, 122, 8, 13, kulit)}${b(163, 122, 8, 13, kulit)}${b(163, 122, 8, 13, '#1a0a1e', 'opacity=".25"')}`;
export const BAHU = 'M12 290 Q16 222 74 204 L104 194 H136 L166 204 Q224 222 228 290Z';
