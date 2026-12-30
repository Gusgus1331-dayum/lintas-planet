// Titan: menyentuh tujuh tanda dan menjawab. Fase pertama mendatangi tandanya, fase kedua membiarkan diri digenggam.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { jepit } from '../../src/aturan/tetap.ts';
import { pukulLawan, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import { alur, lepas, menangkan, meterArus, tepat, terbang } from './arus.ts';
import type { Letak } from './arus.ts';

/** Waktu dalam ketukan. */
export const TITAN = { /** Jumlah tanda, dan yang disentuh sebelum dia membiarkan kapal yang diam lewat. */ tanda: 7, diam: 4, nyawa: 100, r: 3, /** Saat celah. */ rCelah: 4, /** Lepas tangan di atas tanda selama ini. */ tahan: 0.7, muncul: 1.5, lama: 14, jawab: 5, dekat: 2, jauh: 7, awal: 10, /** Tanda di dalam genggaman terbuka sekian ketukan sebelum dan sesudah menutup. */ genggam: 1.2 } as const;
const TEMPAT: readonly (readonly [number, number])[] = [[-6, 2], [6, -2], [-3, -5], [5, 4], [-7, -1], [2, 5], [7, 1]];
/** `dekat`: jawaban nomor berapa yang membuat Titan mendekat. Yang lain membuatnya menjauh dan mengirim ombak. */
export const TANYA: readonly { tanya: string; jawab: readonly [string, string]; dekat: 0 | 1 }[] = [
  { tanya: 'Siapa yang membuka pintu itu?', jawab: ['Aku.', 'Kala yang minta.'], dekat: 0 },
  { tanya: 'Kamu minta maaf supaya dimaafkan, atau karena kamu salah?', jawab: ['Supaya dimaafkan.', 'Karena aku salah.'], dekat: 1 },
  { tanya: 'Sejak kapan kamu tahu itu salah?', jawab: ['Baru di sini.', 'Dari paginya.'], dekat: 1 },
  { tanya: 'Kalau malam itu datang lagi, pintunya kamu buka?', jawab: ['Mungkin... iya.', 'Nggak akan.'], dekat: 0 },
  { tanya: 'Yang di padang ini tidak bisa menjawabmu. Kamu tetap mau bicara?', jawab: ['Buat apa?', 'Tetap mau.'], dekat: 1 },
  { tanya: 'Kalau tidak ada yang memaafkan, kamu ke mana?', jawab: ['Tetap terbang.', 'Nggak tahu.'], dekat: 0 },
];
const DIAM = ['Hm.', 'Kamu mau bilang sesuatu?', '...Tidak jadi, ya.'];
/** Kalimat yang dipilih jawaban: [mendekat, menjauh] per fase. */
const BALASAN = [['telapakDua', 'ombakDua'], ['genggamDua', 'ombakTiga']] as const;

export const jumlahTanda = (d: Laga) => d.khas.tanda ?? 0;
export const memilihDiam = (d: Laga) => d.bekal.jejak === 'diam';
const genggaman = (d: Laga) => d.serangan.find((s) => s.id === 'genggam' && s.tampil && s.no !== d.khas.sudahGenggam && d.ketuk < s.t + s.def.lama + TITAN.genggam);
/** Tanda yang sedang terlihat. Yang di telapak terbawa arus, jadi diam di tempat bagi kapal yang lepas tangan. */
export function tandaKini(d: Laga): (Letak & { r: number; siap: boolean }) | null {
  const k = d.khas, g = genggaman(d); if (g) return { x: g.x, y: g.y, r: TITAN.r, siap: d.ketuk > g.t - TITAN.genggam };
  if (!k.ada) return null;
  const a = alur(d, d.ketuk); return { x: jepit(k.bx! + a.x - k.ax!, 13), y: jepit(k.by! + a.y - k.ay!, 7), r: d.celah ? TITAN.rCelah : TITAN.r, siap: d.ketuk > k.mulai! };
}
/** Pertanyaan yang menunggu jawaban, dan jawaban mana yang sedang dipilih letak kapal. */
export const tanyaKini = (d: Laga) => d.khas.tanya ? { ...TANYA[d.khas.tanya - 1]!, pilih: d.x < 0 ? 0 : 1, sisa: (d.khas.tanyaSampai! - d.ketuk) / TITAN.jawab } : null;

function munculkan(d: Laga, lama: number) {
  const k = d.khas, n = k.kaliMuncul = (k.kaliMuncul ?? 0) + 1, [x, y] = TEMPAT[(n - 1) % TEMPAT.length]!, a = alur(d, d.ketuk);
  Object.assign(k, { ada: 1, bx: x, by: y, ax: a.x, ay: a.y, mulai: d.ketuk + TITAN.muncul, habis: d.ketuk + lama });
}
function jawab(d: Laga) {
  const k = d.khas, t = tanyaKini(d); if (!t) return;
  // Jawaban yang terbawa arus bukan jawaban. Dia bertanya lagi, dan padangnya bergelombang.
  if (lepas(d)) { k.tanyaSampai = d.ketuk + TITAN.jawab; k.ulang = (k.ulang ?? 0) + 1; ucap(d, ['Titan', k.ulang === 1 ? 'Itu arusnya yang menjawab. Saya bertanya padamu.' : t.tanya]); d.kocok = ['ombakDua', ...d.kocok.filter((x) => x !== 'ombakDua')]; return; }
  const dekat = t.pilih === t.dekat; ucap(d, ['Sena', t.jawab[t.pilih]!]); k.tanya = 0; k[dekat ? 'mendekat' : 'menjauh'] = (k[dekat ? 'mendekat' : 'menjauh'] ?? 0) + 1; k.sikap = dekat ? 1 : -1; k.nanti = d.ketuk + (dekat ? TITAN.dekat : TITAN.jauh);
  const b = BALASAN[Math.min(1, d.fase)]![dekat ? 0 : 1]; d.kocok = [b, ...d.kocok.filter((x) => x !== b)];
}
function sentuh(d: Laga) {
  const k = d.khas, g = genggaman(d); jawab(d); k.tanda = jumlahTanda(d) + 1; k.sentuh = k.ada = 0; if (g) k.sudahGenggam = g.no; k.nanti = d.ketuk + TITAN.jauh; tepat(d); pukulLawan(d, d.lawan[0]!, TITAN.nyawa);
  if (memilihDiam(d)) {
    if (k.tanda >= TITAN.diam) { ucap(d, ['Titan', 'Cukup. Lewatlah. Tiga yang terakhir saya simpan sendiri.']); menangkan(d); } else ucap(d, ['Titan', DIAM[k.tanda - 1]!]);
  } else if (k.tanda >= TITAN.tanda) { ucap(d, ['Titan', 'Tujuh. Tidak ada yang pernah tinggal sampai tujuh.']); menangkan(d); }
  else { k.tanya = k.tanda; k.tanyaSampai = d.ketuk + TITAN.jawab; ucap(d, ['Titan', TANYA[k.tanya - 1]!.tanya]); }
}
export function menghadap(d: Laga, m: Masukan) {
  const dk = terbang(d, m), k = d.khas, l = d.lawan[0]!, berdiri = d.fase > 0;
  // Fase awal dia duduk jauh dan cuma tangannya yang bergerak. Setelah itu dia membungkuk mendekat, lebih dekat lagi kalau jawabannya jujur.
  l.x = Math.sin(d.ketuk * Math.PI / 20) * 2; l.y += ((berdiri ? 7 : 3) - l.y) * Math.min(1, dk * 0.3); l.z += ((berdiri ? 74 : 104) - (k.sikap ?? 0) * 8 - l.z) * Math.min(1, dk * 0.3);
  if (!k.salam && d.ketuk > 0.5) { k.salam = 1; ucap(d, ['Titan', memilihDiam(d) ? 'Diam juga jawaban. Saya sudah sering mendengarnya.' : 'Tujuh tanda. Sentuh pelan-pelan, lalu jawab.']); }
  if (k.tanya && d.ketuk >= k.tanyaSampai!) jawab(d);
  if (k.ada && (d.ketuk > k.habis! || (berdiri && !d.celah))) { k.ada = 0; k.nanti = d.ketuk + TITAN.dekat; }
  if (!k.ada && (berdiri || !k.tanya)) { if (berdiri ? d.celah && !k.celahLalu : d.ketuk >= (k.nanti ?? TITAN.awal)) munculkan(d, TITAN.lama); } k.celahLalu = d.celah ? 1 : 0;
  const t = tandaKini(d), kena = !!t?.siap && Math.hypot(d.x - t.x, d.y - t.y) < t.r;
  if (kena && !lepas(d) && !k.kiat) { k.kiat = 1; ucap(d, ['Pipit', 'Lepas tangan dulu. Itu badan orang.']); }
  k.sentuh = kena && lepas(d) ? (k.sentuh ?? 0) + dk : Math.max(0, (k.sentuh ?? 0) - dk * 2); if (k.sentuh >= TITAN.tahan) sentuh(d);
}
export const meterTitan = (d: Laga) => { const m = meterArus(d); return { ...m, nama: `${jumlahTanda(d)} dari ${memilihDiam(d) ? TITAN.diam : TITAN.tanda} tanda, ${d.khas.tergesa ? 'tergesa' : lepas(d) ? 'lepas tangan' : d.khas.melawan ? 'melawan arus' : 'pegang kemudi'}` }; };
