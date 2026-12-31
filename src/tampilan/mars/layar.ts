// Bagian menu yang cuma ada sejak Mars: warung Uni Bara, bintang hasil, tiket antar planet, dan tokoh yang belum ditemui.
import { MODUL, hargaAsing } from '../../data/barang.ts';
import type { IdModul } from '../../data/barang.ts';
import { PLANET } from '../../data/planet.ts';
import { BEKAL, BEKAL_MARS, SENJATA } from '../../data/senjata.ts';
import type { IdSenjata } from '../../data/senjata.ts';
import type { Pembicara } from '../../data/tipe.ts';
import * as P from '../../aturan/progres.ts';
import type { Simpanan } from '../../aturan/progres.ts';
import { ikon } from '../ikon.ts';
import { b, deret, g, j, k, nomorBaru } from '../lukis.ts';
import { potret } from '../potret.ts';
import { ket, rakModul, rakSenjata, rakStat, rakToko, serpih, tombol } from '../rak.ts';

// ---------- Warung Uni Bara ----------
/** Barang khas Mars disajikan seperti masakan. Kotaknya 120 x 120, piringnya di tengah. */
const HIDANGAN = {
  radiator: g('M30 88 Q42 98 56 92', '#c22d1c', 6) + b(29, 87, 4, 3, '#5f7a3a') + k(30, 32, 58, 10, '#b5652f', 4) + k(30, 76, 58, 10, '#8a4620', 4) + k(34, 42, 50, 34, '#5f666c') + deret(7, (i) => k(35 + i * 7, 42, 4, 34, '#c9ced2', 1)) + b(42, 31, 6, 4, '#6b3216') + g('M34 36 H70', '#eeb27c', 2.5),
  saringan: g('M76 78 L100 102', '#6b3216', 9) + g('M76 77 L99 100', '#b5743c', 4) + b(56, 56, 29, 29, '#8a5a30') + b(56, 56, 24, 24, '#d9c69a') + g(deret(5, (i) => `M${40 + i * 8} 35 V77 M35 ${40 + i * 8} H77 `), '#a98f5c', 1.6) + j('M35 60 Q48 44 60 52 Q72 48 77 60 Q74 80 56 80 Q38 80 35 60Z', '#c9582c') + j('M39 60 Q50 49 60 55 Q52 62 39 60Z', '#ee9a5a') + b(66, 66, 1.8, 1.8, '#7a2c14') + b(52, 70, 1.8, 1.8, '#7a2c14'),
  sumbu: deret(3, (i) => k(30, 44 + i * 13, 46, 12, ['#cf4a30', '#b8342a', '#96251f'][i]!, 5) + k(34, 46 + i * 13, 36, 2.5, '#ff9a72', 1)) + k(44, 42, 7, 41, '#f3d9a0', 2) + g('M76 50 Q92 48 88 34', '#4a2b1a', 3.5) + j('M88 34 L84 24 L92 28 L98 20 L98 30 L107 32 L98 37 L99 46 L92 40Z', '#ffcf4a') + b(93, 33, 4, 4, '#fff6d0'),
  piring: deret(5, (i) => b(60, 82 - i * 9, 33 - i, 11, '#1c3146') + b(60, 80.5 - i * 9, 33 - i, 10.5, '#f6ecd6') + g(`M${29 + i} ${81 - i * 9} Q60 ${98 - i * 9} ${91 - i} ${81 - i * 9}`, '#3a6484', 2.2)) + b(60, 44, 20, 6, '#ddcfae') + b(60, 45, 17, 4.6, '#efe3c6'),
  gema: k(24, 52, 16, 18, '#6b3216', 4) + g('M38 72 L44 88', '#6b3216', 7) + j('M38 52 L74 32 V90 L38 70Z', '#d9682a') + j('M38 52 L74 32 V44 L38 57Z', '#f6a45e') + b(74, 61, 9, 29, '#ffbf78') + b(75, 61, 6, 22, '#4a160e') + g('M90 48 Q97 61 90 74', '#b8342a', 4) + g('M99 42 Q108 61 99 80', '#b8342a', 4),
  palu: g('M34 88 L62 58', '#7c4a24', 9) + g('M33 87 L60 57', '#c98a4c', 3) + b(29, 89, 6, 6, '#f6e8c8') + b(35, 95, 6, 6, '#f6e8c8') + `<g transform="rotate(45 72 46)">${k(48, 30, 48, 34, '#7c2418', 9)}${k(48, 30, 48, 13, '#b8432c', 7)}${k(55, 30, 5, 34, '#ffc766')}${k(84, 30, 5, 34, '#ffc766')}</g>`,
} satisfies Partial<Record<IdModul | IdSenjata, string>>;
type Hidangan = keyof typeof HIDANGAN;

const PIRING = b(63, 67, 56, 54, '#120504', 'opacity=".55"') + b(60, 60, 57, 57, '#1f3b55') + b(59, 59, 55.5, 55.5, '#3a6484') + b(60, 60, 50, 50, '#fbf3df') + b(60, 60, 38, 38, '#dccba6') + b(60.5, 61, 36.5, 36, '#f4ead2') + j('M22 101 q5 -3 7 2 q-1 5 -5 3Z M112 38 q3 3 1 8 q-4 -1 -4 -5Z', '#5a2413') + g('M14 46 Q20 24 40 14', '#fff', 4, 'opacity=".85"');
const BENDERA = g('M92 44 V8', '#e0bd86', 2.5) + j('M92 8 L117 15 L92 24Z', '#c2452d') + b(99, 15.500, 3.2, 3.2, '#ffc766');
const TUDUNG = j('M7 88 Q8 32 60 24 Q112 32 113 88 Q60 106 7 88Z', '#a85a26') + j('M60 24 Q30 36 26 96 L46 99 Q46 44 60 24Z M60 24 Q90 36 94 96 L74 99 Q74 44 60 24Z', '#7c2c18') + g('M12 66 Q60 82 108 66 M22 46 Q60 58 98 46 M8 84 Q60 102 112 84', '#e0a05a', 3) + b(60, 23, 8, 6, '#5a2413') + b(58, 21, 3, 2, '#e0a05a');
const REMAH = b(52, 70, 2.5, 2, '#b5652f') + b(66, 76, 2, 1.6, '#b5652f') + b(70, 66, 1.6, 1.4, '#c9582c') + b(46, 60, 1.6, 1.4, '#b5652f') + g('M84 34 L54 62', '#8f979d', 5) + b(50, 66, 9, 6, '#aab1b6', 'transform="rotate(-44 50 66)"');
const sajikan = (isi: string) => `<svg viewBox="0 0 120 120" aria-hidden="true">${isi}</svg>`;

function hidangan(s: Simpanan, id: Hidangan): string {
  if (id === 'palu') {
    const d = SENJATA.palu, punya = s.gudang.includes(id), pakai = s.senjata === id;
    return tombol(`senjata:${id}`, `${sajikan(PIRING + HIDANGAN[id] + BENDERA)}<b>${d.nama}</b>${pakai ? '<small>Sedang dipakai</small>' : punya ? '<small>Tekan untuk pakai</small>' : serpih(d.harga)}`, { kelas: `piring${pakai ? ' pakai' : ''}`, mati: !punya && !P.bisaBeliSenjata(s, id), ket: ket(d.nama, `Senjata. ${d.ket}`, d.rahasia) });
  }
  const m = MODUL[id], punya = s.modul.includes(id);
  if (!punya && !P.modulLapak(s).includes(id)) {
    const l = P.cariPlanet('mars').level.find((q) => q.dagangan.includes(id))!;
    return tombol(`asing:${id}`, `${sajikan(PIRING + TUDUNG)}<b>Belum matang</b>`, { kelas: 'piring', mati: true, ket: ket('Belum matang', `Uni membuka tudungnya setelah kamu menamatkan ${P.terbuka(s, l.id) ? l.nama : 'tempat yang belum kamu datangi'}.`) });
  }
  return tombol(`asing:${id}`, `${sajikan(PIRING + (punya ? REMAH : HIDANGAN[id] + BENDERA))}<b>${m.nama}</b>${punya ? '<small>Sudah punyamu</small>' : serpih(hargaAsing(id))}`, { kelas: `piring${punya ? ' habis' : ''}`, mati: !P.bisaBeliAsing(s, id), ket: ket(m.nama, `Modul. ${m.ket}`, m.rahasia) });
}

const LAMPU = `<svg class="lampu-warung" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true">${g(`M0 8 ${deret(6, (i) => `Q${100 + i * 200} 46 ${200 + i * 200} 8 `)}`, '#1a0906', 3.5, 'vector-effect="non-scaling-stroke"')}</svg>`;
const TUMPUKAN = `<svg class="tumpukan" viewBox="0 0 120 300" aria-hidden="true">${deret(17, (i) => { const x = 60 + Math.sin(i * 1.7) * 4, y = 278 - i * 15; return b(x, y + 5, 54, 14, '#1c3146') + b(x, y, 54, 14, '#f4ead2') + g(`M${x - 53} ${y + 2} Q${x} ${y + 26} ${x + 53} ${y + 2}`, '#3a6484', 3) + b(x + 26, y + 9, 10, 2, '#fff', 'opacity=".5"'); })}${b(63, 36, 40, 9, '#ddcfae')}</svg>`;

/** `atas`: bilah menu dermaga. `sapa`: celetukan Uni Bara kali ini. */
export function warung(s: Simpanan, atas: string, sapa: string): string {
  const modulBumi = P.modulLapak(s).filter((m) => !(m in HIDANGAN)), senjataBumi = (Object.keys(SENJATA) as IdSenjata[]).filter((q) => !(q in HIDANGAN));
  return `${atas}<div class="terpal" aria-hidden="true"></div>
    <h2 class="papan-warung">Warung<br>Uni Bara<small>Seribu porsi tiap hari</small></h2><div class="bara">${potret('Uni Bara', false)}</div>
    <div class="rak">
      <section><h3>${ikon('kantong')}Perbekalan</h3>${rakToko(s)}</section>
      <section><h3>${ikon('palu')}Tungku las</h3>${rakStat(s, 'Dilas di tungku yang sama dengan gulainya.')}</section>
      <section><h3>${ikon('meriam')}Senjata Bumi</h3>${rakSenjata(s, senjataBumi)}</section>
      <section><h3>${ikon('laci')}Modul Bumi</h3>${modulBumi.length ? rakModul(s, modulBumi) : '<p>Belum ada kiriman dari Togar.</p>'}</section>
    </div>
    <div class="etalase">${LAMPU}
      <div class="papan" aria-live="polite"><b>Uni Bara</b><span>"${sapa}"</span></div>
      <section><h3>Khas Mars</h3><ul>${(Object.keys(HIDANGAN) as Hidangan[]).map((id) => `<li>${hidangan(s, id)}</li>`).join('')}</ul></section>
      <section class="papan-tulis"><h3>Bekal gratis di pos</h3><ul>${BEKAL_MARS.map((q) => `<li><b>${BEKAL[q].nama}</b> ${BEKAL[q].ket}</li>`).join('')}</ul></section>${TUMPUKAN}
    </div>`;
}

// ---------- Bintang hasil ----------
export interface Hasil { /** Bagian nyawa yang tersisa. */ nyawa: number; lapis: number; /** Bintang terbaik sebelum penerbangan ini. */ lama: number }
const BINTANG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800 L15 8.600 L22.300 9.300 L16.800 14.200 L18.400 21.400 L12 17.600 L5.600 21.400 L7.200 14.200 L1.700 9.300 L9 8.600Z"/></svg>';
/** Tiga bintang satu penerbangan, masing-masing dengan syaratnya. */
export function bintangHasil({ nyawa, lapis, lama }: Hasil): string {
  const n = P.hitungNilai(nyawa, lapis), utuh = P.hitungNilai(nyawa, 0) > 1, penuh = P.hitungNilai(0, lapis) > 1, persen = Math.floor(nyawa * 100);
  const isi: [boolean, string, string][] = [[true, 'Selesai', 'Sampai di ujung'], [utuh, `Nyawa ${persen}%`, utuh ? 'Di atas 60%' : 'Butuh 60%'], [penuh, 'Lagu penuh', penuh ? 'Sampai akhir' : 'Belum penuh di akhir']];
  return `<div class="hasil" role="group" aria-label="${n} dari 3 bintang"><ul>${isi.map(([ada, a, c]) => `<li class="${ada ? 'dapat' : ''}">${BINTANG}<b>${a}</b><span>${c}</span></li>`).join('')}</ul>${n > lama && lama ? `<p>Naik dari ${lama} bintang jadi ${n}.</p>` : n < lama ? `<p>Terbaikmu di sini tetap ${lama} bintang.</p>` : ''}</div>`;
}

// ---------- Tiket antar planet ----------
const BOLA: Record<string, (id: string) => string> = {
  mars: (id) => `<radialGradient id="${id}" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#ffb070"/><stop offset=".45" stop-color="#d9562c"/><stop offset="1" stop-color="#3a0f0c"/></radialGradient><clipPath id="${id}c"><circle cx="60" cy="60" r="46"/></clipPath>${b(60, 60, 46, 46, `url(#${id})`)}<g clip-path="url(#${id}c)">${j('M10 66 Q34 54 58 64 T110 58 V74 Q84 70 62 78 T10 80Z', '#7a2414', 'opacity=".55"')}${j('M24 40 Q44 32 60 40 Q50 50 30 48Z', '#7a2414', 'opacity=".4"')}${j('M40 14 Q60 22 82 15 L78 6 H44Z', '#ffe9d0', 'opacity=".9"')}${g('M34 70 Q52 66 66 70 T92 66', '#4a120c', 3, 'opacity=".7"')}</g>${b(108, 30, 6, 5, '#c98a68')}${b(107, 29, 2, 1.6, '#7a4a38')}${b(12, 88, 3, 2.6, '#d8b8a0')}`,
  bumi: (id) => `<radialGradient id="${id}" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#a8dbe0"/><stop offset=".45" stop-color="#3d7f9c"/><stop offset="1" stop-color="#0c1c2e"/></radialGradient><clipPath id="${id}c"><circle cx="60" cy="60" r="46"/></clipPath>${b(60, 60, 46, 46, `url(#${id})`)}<g clip-path="url(#${id}c)">${j('M30 40 Q44 26 62 34 Q70 46 56 52 Q50 66 40 60 Q28 54 30 40Z M66 66 Q82 58 96 68 Q92 90 76 90 Q62 80 66 66Z', '#c9a45c', 'opacity=".85"')}${g('M16 62 Q36 70 56 64 M50 24 Q70 20 90 30 M48 92 Q66 98 84 94', '#f6efe0', 5, 'opacity=".55"')}</g>${b(108, 32, 6, 6, '#e8dcc0')}`,
};
/** Tombol ke planet lain. Planet yang belum pernah didatangi tampil besar di atas panel peta. */
export const tiketPlanet = (s: Simpanan) => PLANET.filter((q) => q.id !== s.planet && P.planetTerbuka(s, q.id)).map((q) => {
  const baru = !P.sudahTiba(s, q.id);
  return tombol(`pindah:${q.id}`, `<svg viewBox="0 0 120 120" aria-hidden="true">${BOLA[q.id]!(`p${nomorBaru()}`)}</svg><span><b>Terbang ke ${q.nama}</b>${baru ? '<small>Jalurnya baru terbuka</small>' : ''}</span>`, { kelas: `tiket${baru ? ' baru-terbuka' : ''}` });
}).join('');

// ---------- Tokoh ----------
const TEMU: Partial<Record<Pembicara, string>> = { Kompor: 'mars-gerbang', Komando: 'mars-pawai', Suster: 'mars-benteng', Fobos: 'mars-bos', Deimos: 'mars-bos' };
/** Tokoh Mars baru punya tempat setelah pemain sampai di sana, dan baru kelihatan setelah bagiannya tamat. */
export const kenal = (s: Simpanan, t: Pembicara): 'kenal' | 'belum' | 'rahasia' => t !== 'Uni Bara' && !TEMU[t] ? 'kenal' : !P.sudahTiba(s, 'mars') ? 'rahasia' : !TEMU[t] || s.selesai.includes(TEMU[t]) ? 'kenal' : 'belum';
