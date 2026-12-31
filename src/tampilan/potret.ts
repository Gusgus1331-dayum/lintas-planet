// Potret tokoh. Semua digambar lewat kode (SVG), jadi ringan, tajam di ukuran apa pun, dan tidak ada berkas gambar.
import type { Pembicara } from '../data/tipe.ts';
import { TOKOH } from '../data/tokoh.ts';
import { b, deret, g, j, k, mulut, nomorBaru, teduh, TINTA } from './lukis.ts';
import { GAMBAR_MARS, LATAR_MARS } from './mars/potret.ts';
import { GAMBAR_ORANG } from './orang.ts';

type Tokoh = Exclude<Pembicara, ''>;
const GAMBAR: Record<Tokoh, () => string> = {
  ...GAMBAR_ORANG,
  Purnama: () => {
    const batu = '#d8cdb4';
    return `<g opacity=".75">${g('M-6 176 Q120 236 246 96', '#8a7f6c', 9)}${g('M-6 176 Q120 236 246 96', '#e9d9a8', 2)}</g>` + teduh('M22 140 A98 98 0 1 1 218 140 A98 98 0 1 1 22 140Z', batu, 142, 0.42)
      + [[70, 84, 17], [172, 82, 12], [60, 170, 12], [182, 176, 18], [96, 214, 11], [122, 62, 8], [150, 216, 7]].map(([x, y, r]) => b(x!, y!, r!, r! * 0.86, '#b1a489') + b(x! + 2, y! + 2.5, r! * 0.78, r! * 0.66, '#c8bc9f')).join('')
      + b(120, 138, 50, 50, '#3c3630') + b(120, 138, 43, 43, '#6b6253') + deret(12, (i) => { const a = i / 12 * 6.283; return b(120 + Math.cos(a) * 46, 138 + Math.sin(a) * 46, 2.6, 2.6, '#d9c794'); })
      + b(120, 138, 33, 33, '#161214') + mulut(b(120, 138, 20, 20, '#7ff0c4') + b(120, 138, 11, 11, '#effff4') + `<g opacity=".22">${b(120, 138, 58, 58, '#7ff0c4')}</g>`, b(120, 138, 30, 30, '#7ff0c4') + b(120, 138, 18, 18, '#effff4') + `<g opacity=".42">${b(120, 138, 70, 70, '#7ff0c4')}</g>`) + b(110, 126, 5, 5, '#fff')
      + g('M70 100 Q120 66 170 100', '#8e8268', 7) + g('M34 118 L58 128 L50 144 M196 112 L178 126 L188 148', '#8e8268', 4)
      + g('M4 196 Q120 262 246 128', '#8a7f6c', 11) + g('M4 196 Q120 262 246 128', '#f3e4b4', 3);
  },
  Sipir: () => {
    const besi = '#74858e';
    return g('M76 108 V72 Q76 22 120 22 Q164 22 164 72 V108', TINTA, 30) + g('M76 108 V72 Q76 22 120 22 Q164 22 164 72 V108', '#4c5a62', 24) + g('M72 104 V72 Q74 26 114 21', '#b9c8ce', 5)
      + teduh('M-4 290 Q0 236 50 224 H190 Q240 236 244 290Z', '#43515a') + deret(5, (i) => b(30 + i * 45, 262, 5, 5, '#a9bcc6')) + g('M52 236 Q120 276 188 236', '#a78a4a', 9, 'stroke-dasharray="14 8"')
      + teduh('M44 104 H196 Q204 104 204 114 V206 Q204 238 172 242 H68 Q36 238 36 206 V114 Q36 104 44 104Z', besi, 136, 0.36) + g('M46 114 H194 V206 Q194 230 170 232 H70 Q46 230 46 206Z', '#56646b', 4)
      + [[54, 122], [186, 122], [58, 220], [182, 220]].map(([x, y]) => b(x!, y!, 5, 5, '#c7d4d9')).join('')
      + k(62, 132, 116, 30, '#1b2226', 6) + b(88, 147, 11, 9, '#ff5a36') + b(152, 147, 11, 9, '#ff5a36') + b(88, 146, 4, 4, '#ffe2c0') + b(152, 146, 4, 4, '#ffe2c0') + j('M62 132 L112 142 V132Z M178 132 L128 142 V132Z', '#56646b')
      + mulut(b(120, 188, 13, 13, '#14191c') + j('M113 192 H127 L132 222 H108Z', '#14191c'), b(120, 187, 19, 19, '#ff5a36', 'opacity=".45"') + b(120, 187, 15, 15, '#ffb060') + j('M111 192 H129 L136 226 H104Z', '#ffb060') + b(120, 187, 7, 7, '#fff2d0')) + g('M160 176 L178 190 M156 188 L170 200', '#a65a34', 4);
  },
  Panen: () => {
    const besi = '#8a5530';
    return g('M46 230 Q-2 170 34 96 Q44 78 66 84 M194 230 Q242 170 206 96 Q196 78 174 84', TINTA, 19) + g('M46 230 Q-2 170 34 96 Q44 78 66 84', '#6a5444', 13) + g('M194 230 Q242 170 206 96 Q196 78 174 84', '#4a3a32', 13) + j('M60 70 L92 92 L58 100Z M180 70 L148 92 L182 100Z', '#c9c2b0')
      + teduh('M0 290 Q8 226 70 220 H170 Q232 226 240 290Z', '#5e4030') + teduh('M66 92 Q68 56 120 54 Q172 56 174 92 L186 208 Q184 236 120 240 Q56 236 54 208Z', besi, 134, 0.36)
      + deret(9, (i) => b([76, 94, 150, 168, 80, 160, 70, 172, 120][i]!, [90, 72, 72, 96, 176, 184, 206, 210, 66][i]!, [7, 4, 5, 6, 8, 6, 5, 7, 4][i]!, [5, 4, 3, 6, 5, 7, 5, 4, 3][i]!, '#5f3118', 'opacity=".7"'))
      + k(72, 104, 96, 48, '#241a16', 22) + b(98, 128, 17, 17, '#2f5a26') + b(98, 128, 11, 11, '#9be37f') + b(96, 125, 4, 4, '#f4ffe8') + b(146, 128, 10, 10, '#2f3a26') + b(146, 128, 4, 4, '#5c7a4c')
      + g('M64 104 L98 96 M176 104 L142 98', '#c98a4a', 5) + mulut(k(76, 172, 88, 36, '#1f1713', 4) + deret(6, (i) => j(`M${80 + i * 14} 172 l7 18 l7 -18Z`, '#d8d0bc') + j(`M${80 + i * 14} 208 l7 -17 l7 17Z`, '#b3ab98')), k(74, 168, 92, 60, '#14100d', 6) + b(120, 198, 34, 13, '#9be37f', 'opacity=".55"') + deret(6, (i) => j(`M${80 + i * 14} 169 l7 15 l7 -15Z`, '#d8d0bc') + j(`M${80 + i * 14} 227 l7 -15 l7 15Z`, '#b3ab98')))
      + g('M120 54 V28', '#4a3a30', 6) + b(120, 24, 9, 9, '#9be37f') + `<g opacity=".35">${b(120, 24, 17, 17, '#9be37f')}</g>`;
  },
  ...GAMBAR_MARS,
};
/** Latar tiap potret: satu warna tua dari dunia si tokoh. */
const LATAR: Record<Tokoh, [string, string]> = {
  Sena: ['#d98a4a', '#5a2a3a'], Pipit: ['#4f8aa6', '#1f3550'], Kala: ['#5a4a9a', '#1a1438'], Elang: ['#7a93a8', '#232f42'], Dara: ['#f0b478', '#8a4a6a'], Togar: ['#a8302a', '#360a10'],
  'Mbok Obeng': ['#c98a4a', '#3f3020'], Jali: ['#4ec0cc', '#1b4a66'], Purnama: ['#2a3350', '#07090f'], Sipir: ['#4a5560', '#0f1418'], Panen: ['#a8441c', '#260c08'],
  ...LATAR_MARS,
};

const jadi = new Map<string, string>();
/** Latar berkotak-kotak seperti layar jadul: makin dekat ke cahaya makin rapat, dan ada lingkaran sinyal samar di belakang kepala. */
const KOTAK = (() => { let d = ''; for (let y = 0; y < 28; y++) for (let x = 0; x < 24; x++) { const r = Math.hypot(x - 11.5, (y - 12) * 0.92), acak = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1; if (Math.abs(r - 11.3) < 0.62 || (acak > 0.62 + r * 0.028 && (x + y) % 2 === 0)) d += `M${x * 10 + 1} ${y * 10 + 1}h8v8h-8z`; } return d; })();
/** latar=false: hanya orangnya, untuk ditaruh di adegan lain seperti lapak Togar. */
export function potret(siapa: Tokoh, latar = true): string {
  const kunci = `${siapa}${latar}`;
  let s = jadi.get(kunci);
  if (!s) {
    const id = `l${nomorBaru()}`, [a, c] = LATAR[siapa];
    s = `<svg class="potret" viewBox="0 0 240 280" role="img" aria-label="${TOKOH[siapa].panggilan}">${latar ? `<defs><radialGradient id="${id}" cx=".28" cy=".3" r=".95"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${c}"/></radialGradient></defs><rect width="240" height="280" fill="url(#${id})"/><path d="${KOTAK}" fill="${a}" opacity=".34"/>` : ''}${GAMBAR[siapa]()}</svg>`;
    jadi.set(kunci, s);
  }
  return s;
}
