// Arus dan lepas tangan: mekanik dan harga khas Saturnus. Arus, jejak nisan, dan lebar gerbang dihitung di sini, dan gambar, bot, serta tes memakai fungsi yang sama.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { DT, jepit } from '../../src/aturan/tetap.ts';
import { HARGA, catat, lukai, serang, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import type { DefSerangan } from '../inti/serangan.ts';

export interface Letak { x: number; y: number }
/** Waktu dalam ketukan, kecuali disebut lain. */
export const ARUS = {
  /** Sisa kendali saat lepas tangan, dan setelah diajari Kancil. */ kendali: 0.17, kendaliKancil: 0.3,
  /** Pengali pulihnya tenaga saat meluncur, dan saat tidak menekan arah. Selama mengemudi tenaganya tidak pulih. */ pulihLepas: 1.7, pulihDiam: 0, /** Tenaga per ketukan saat melawan arus. */ lawan: 13, /** Di bawah `sisa` layarnya kendur. */ sisa: 8, kendur: 0.68, /** Melawan kalau arahnya lebih kecil dari ini terhadap arus. */ tegak: -0.35, /** Laju saat searah. */ searah: 1.12,
  gesa: { penuh: 100, /** Tiap ganti arah. */ ubah: 20, reda: 13, /** Satuan per detik, melawan arah kemudi. */ dorong: 9, /** Meluncur selama ini supaya hilang. */ hilang: 4 },
  tepat: { r: 1.6, nyawa: 3, tenaga: 15, gesa: 30 },
  nisan: { /** Sejauh ini dari jejaknya masih dianggap mengikuti. */ dekat: 3.4, /** Di luar jejak selama ini, kabutnya mencari. */ tersesat: 4, /** Mengemudi dengan layar kendur selama ini juga memanggilnya. */ derak: 3, pintas: 2.8 },
} as const;

// ---------- Letak arus ----------
const PUTAR = Math.PI * 2;
/** Arus di ladang berayun 16 ketukan sekali. Gerbangnya ditaruh tepat di atasnya, jadi yang lepas tangan ikut terbawa ke sana. */
export const alurLadang = (k: number): Letak => ({ x: 8 * Math.sin(PUTAR * k / 16), y: -1 + 2.6 * Math.cos(PUTAR * k / 16) });
const alurTitan = (k: number): Letak => ({ x: 7 * Math.sin(PUTAR * k / 22), y: 2.6 * Math.sin(PUTAR * k / 13) });
/** Lintasan Kancil. `f` sudutnya, dimajukan di kancil.ts. */
export const lintasKancil = (f: number): Letak => ({ x: 9 * Math.sin(f) + 2.4 * Math.sin(f * 2.3), y: 0.5 + 3 * Math.sin(f * 0.7) });

/** Jejak nisan per kalimat: [ketukan, x, y]. Selalu mulai dan selesai di titik temu, supaya kalimatnya boleh dilompati. */
export const TEMU: Letak = { x: 0, y: -2 };
export const JEJAK: Readonly<Record<string, readonly (readonly [number, number, number])[]>> = {
  kiri: [[3.5, -8, 0], [7, -8, 0]], kanan: [[3.5, 8, 1], [7, 8, 1]], naik: [[3, 3, 5], [7, 3, 5]], turun: [[3, -3, -6], [7, -3, -6]],
  ular: [[3.5, -7, 1], [5.7, -7, 1], [9.2, 7, -3], [10.7, 7, -3], [13.4, -3, 3]], celah: [[3.5, 6, 3], [6, 6, 3], [9.5, -6, -3], [12, -6, -3]], pulang: [[4, 9, -4], [8, 9, 4], [12, 0, 4]],
};
/** Pintasan di luar jejak: melewatinya mengurangi satu kalimat dari sisa perjalanan. */
export const PINTAS: Readonly<Record<string, readonly [number, number, number]>> = { kanan: [6, -9, 3], ular: [9, -11, 4], celah: [7, -11, 5], pulang: [8, -10, -4] };
const lembut = (t: number) => t * t * (3 - 2 * t);
/** Letak jejak pada ketukan ke-t di dalam satu kalimat. */
export function jejakKalimat(nama: string, t: number, panjang: number): Letak {
  const isi = JEJAK[nama]; if (!isi || t <= 0 || t >= panjang) return TEMU;
  let a: readonly [number, number, number] = [0, TEMU.x, TEMU.y];
  for (const b of [...isi, [panjang, TEMU.x, TEMU.y] as const]) { if (t <= b[0]) { const f = lembut((t - a[0]) / (b[0] - a[0])); return { x: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f }; } a = b; }
  return TEMU;
}
const kalimatPada = (d: Laga, ketuk: number) => d.antre.find((a) => a.awal <= ketuk && ketuk < a.akhir);
export function jejak(d: Laga, ketuk: number): Letak { const a = kalimatPada(d, ketuk); return a ? jejakKalimat(a.nama, ketuk - a.awal, a.akhir - a.awal) : TEMU; }
export const diJejak = (d: Laga) => { const j = jejak(d, d.ketuk); return Math.hypot(d.x - j.x, d.y - j.y) < ARUS.nisan.dekat; };
/** Pintasan yang sedang terlihat, dan ketukan sampainya. */
export function pintas(d: Laga): (Letak & { t: number }) | null {
  if (d.babak.id !== 'lewat') return null;
  for (const a of d.antre) { const p = PINTAS[a.nama]; if (p && a.awal + p[0] > d.ketuk - 0.2 && a.awal + p[0] - d.ketuk < 5 && d.khas.pintas !== a.awal && d.langkahUrut < d.babak.urut!.length - 1) return { x: p[1], y: p[2], t: a.awal + p[0] }; }
  return null;
}
/** Kalimat dengan arus balik: arusnya menjauh dari jejak, jadi kemudinya harus dipegang. Di kalimat lain cukup lepas tangan. */
const BERBALIK = new Set(['turun', 'ular', 'pulang']), BALIK = -0.7;
export const arusBalik = (d: Laga, ketuk = d.ketuk) => BERBALIK.has(kalimatPada(d, ketuk)?.nama ?? '');
/** Arus di atas nisan mengantar sepanjang jejak sambil berayun, jadi tangannya lepas tapi matanya tidak boleh. */
const goyang = (k: number): Letak => ({ x: 4.6 * Math.sin(PUTAR * k / 11), y: 2.6 * Math.sin(PUTAR * k / 9) });
/** Tempat arus membawa kapal di ketukan tertentu. */
export function alur(d: Laga, ketuk: number): Letak {
  switch (d.babak.id) { case 'lewat': { const j = jejak(d, ketuk), g = goyang(ketuk), b = arusBalik(d, ketuk) ? BALIK : 1; return { x: j.x * b + g.x, y: (j.y - TEMU.y) * b + TEMU.y + g.y }; } case 'kancil': return lintasKancil((d.khas.sudut ?? 0) + (ketuk - d.ketuk) * (d.khas.putar ?? 0)); case 'titan': return alurTitan(ketuk); default: return alurLadang(ketuk); }
}
/** Arus saat ini, satuan per detik. Sama di seluruh layar. */
export function arus(d: Laga): Letak {
  const e = 0.05, a = alur(d, d.ketuk - e), b = alur(d, d.ketuk + e), n = 2 * e * d.spb; return { x: jepit((b.x - a.x) / n, 9), y: jepit((b.y - a.y) / n, 9) };
}
export const lepas = (d: Laga) => d.khas.lepas === 1;

// ---------- Yang melonggar kalau tidak dilawan ----------
/** Gerbang dan genggaman melebar selama kapal lepas tangan. Daerah yang digambar ikut berubah karena `def`-nya yang diganti. */
export const LONGGAR: Readonly<Record<string, number>> = { gerbang: 5.6, genggam: 5.6, tatap: 8 };
const lebar = new Map<DefSerangan, DefSerangan>();
function longgarkan(d: Laga) {
  for (const s of d.serangan) {
    const r = LONGGAR[s.id]; if (!r) continue;
    const asli = d.planet.serangan[s.id]!; let l = lebar.get(asli); if (!l) lebar.set(asli, l = { ...asli, r }); s.def = lepas(d) ? l : asli;
  }
}
/** Nilai datang dari ketepatan: sedikit nyawa, tenaga, dan ketenangan. */
export function tepat(d: Laga) {
  const T = ARUS.tepat; d.khas.tepat = (d.khas.tepat ?? 0) + 1; d.tenaga = Math.min(HARGA.tenaga, d.tenaga + T.tenaga); if (d.nyawa > 0) d.nyawa = Math.min(HARGA.nyawa, d.nyawa + T.nyawa); d.khas.gesa = Math.max(0, (d.khas.gesa ?? 0) - T.gesa);
}
export function gerbangLewat(d: Laga, id: string, x: number, y: number) { if (id === 'gerbang' && lepas(d) && Math.hypot(d.x - x, d.y - y) < ARUS.tepat.r) tepat(d); }

// ---------- Tiap langkah ----------
export function terbang(d: Laga, m: Masukan): number {
  const k = d.khas, G = ARUS.gesa, dk = d.ketuk - (k.ketuk ?? d.ketuk), a = arus(d), kuat = Math.hypot(a.x, a.y), p = Math.hypot(m.x, m.y), px = p ? m.x / p : 0, py = p ? m.y / p : 0; k.ketuk = d.ketuk;
  d.kunciTembak = true; k.lepas = +m.tembak; k.melawan = k.kendur = 0;
  if (k.lepas) {
    d.pengali.laju = d.bekal.menang?.includes('kancil') ? ARUS.kendaliKancil : ARUS.kendali; d.pengali.pulihTenaga = ARUS.pulihLepas; d.jedaHindar = Math.max(d.jedaHindar, 2 * DT); d.dorong.x = a.x; d.dorong.y = a.y;
  } else {
    d.pengali.pulihTenaga = p ? 0 : ARUS.pulihDiam;
    if (p) {
      if (k.arahX !== undefined && k.arahX * px + k.arahY! * py < 0.2) { k.gesa = (k.gesa ?? 0) + G.ubah; k.belok = (k.belok ?? 0) + 1; } k.arahX = px; k.arahY = py;
      const cocok = kuat > 1 ? (px * a.x + py * a.y) / kuat : 0;
      if (cocok < ARUS.tegak) { k.melawan = 1; d.tenaga = Math.max(0, d.tenaga - ARUS.lawan * dk); } else if (cocok > 0.4) d.pengali.laju = ARUS.searah;
      k.kendur = +(d.tenaga < ARUS.sisa); if (k.kendur) d.pengali.laju = ARUS.kendur;
      if (k.tergesa) { d.dorong.x = -px * G.dorong; d.dorong.y = -py * G.dorong; }
    }
  }
  // Tergesa: hilang setelah meluncur, dihitung sejak muncul.
  if (k.tergesa) { k.tenang = k.lepas ? k.tenang! + dk : 0; if (k.tenang >= G.hilang) k.tergesa = k.gesa = 0; }
  else { k.gesa = Math.max(0, (k.gesa ?? 0) - G.reda * dk); if (k.gesa >= G.penuh) { k.tergesa = 1; k.tenang = 0; k.gesa = G.penuh; k.kaliGesa = (k.kaliGesa ?? 0) + 1; if (k.kaliGesa === 1) ucap(d, ['Pipit', 'Kamu buru-buru. Lepas dulu, empat ketukan.']); } }
  longgarkan(d);
  return dk;
}
/** Yang Pernah Lewat: nisan menyala saat dilewati, dan kabut mencari yang menyimpang. */
export function lewat(d: Laga, m: Masukan) {
  const dk = terbang(d, m), k = d.khas, N = ARUS.nisan;
  const no = Math.floor(d.ketuk); if (no > (k.nisanKe ?? 0)) { k.nisanKe = no; const j = jejak(d, d.ketuk), jauh = Math.hypot(d.x - j.x, d.y - j.y); if (d.ketuk > 4 && jauh < N.dekat) { k.nyala = (k.nyala ?? 0) + 1; k.nyalaPada = d.ketuk; if (lepas(d) && jauh < ARUS.tepat.r) tepat(d); } }
  k.sesat = diJejak(d) || d.ketuk < 4 ? 0 : (k.sesat ?? 0) + dk;
  // Layar yang kendur berderak. Cuma lepas tangan yang membuatnya diam lagi.
  k.derak = k.lepas ? 0 : (k.derak ?? 0) + (k.kendur ? dk : 0);
  const def = d.planet.serangan.sergap!, jatuh = d.ketuk + def.aba;
  // Kabutnya tidak pernah menerkam bersamaan dengan bahaya lain, jadi selalu ada tempat lari.
  if ((k.sesat > N.tersesat || k.derak > N.derak) && !d.serangan.some((s) => s.id === 'sergap' || (s.t < jatuh + 1.5 && s.t + s.def.lama > jatuh - 1.5))) { k.sesat = k.derak = 0; serang(d, 'sergap', { x: 'kamu', y: 'kamu' }); }
  const p = pintas(d); if (p && Math.abs(d.ketuk - p.t) < 0.15 && Math.hypot(d.x - p.x, d.y - p.y) < N.pintas) { k.pintas = kalimatPada(d, d.ketuk)!.awal; k.kaliPintas = (k.kaliPintas ?? 0) + 1; d.langkahUrut++; }
}
/** Menang tanpa ledakan: tidak ada yang dihancurkan di planet ini. */
export function menangkan(d: Laga) { d.lawan[0]!.hp = 0; d.serangan = []; d.hasil = 'menang'; catat(d, 'menang'); }
/** Kalah tanpa pukulan, misalnya kalah balapan. */
export const kalahkan = (d: Laga, sebab: string) => { lukai(d, 1e6, sebab, true); };

const WARNA = { tenang: 'linear-gradient(#f4ead0, #cbb27a)', lepas: 'linear-gradient(#bff5dc, #5fb996)', lawan: 'linear-gradient(#ffc35a, #c9812a)', gesa: 'linear-gradient(#fff1c0, #ff7a3a)' };
export const meterArus = (d: Laga) => {
  const k = d.khas, keadaan = k.tergesa ? `Tergesa, meluncur ${Math.max(0, Math.ceil(ARUS.gesa.hilang - k.tenang!))} ketukan lagi` : k.lepas ? 'Lepas tangan' : k.kendur ? 'Layar kendur, lepas tangan dulu' : k.melawan ? 'Melawan arus' : 'Pegang kemudi';
  return { nama: `${keadaan}${k.tepat ? `, ${k.tepat} tepat` : ''}`, isi: k.tergesa ? 1 : (k.gesa ?? 0) / ARUS.gesa.penuh, warna: k.tergesa ? WARNA.gesa : k.lepas ? WARNA.lepas : k.melawan || k.kendur ? WARNA.lawan : WARNA.tenang };
};
/** Lagunya mendengarkan kemudi: penuh saat lepas tangan, tinggal satu senar saat dilawan, dan teredam saat tergesa. Lapis teratas cuma bunyi di atas jejak nisan. */
export const rasaArus = (d: Laga) => { const k = d.khas; return { lapis: k.tergesa || k.melawan ? 0 : k.lepas ? d.babak.id === 'lewat' && diJejak(d) ? 3 : 2 : 1, marah: false, gelap: !!k.tergesa }; };
