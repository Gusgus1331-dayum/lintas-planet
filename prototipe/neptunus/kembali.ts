// Semua kembali: potongan mekanik planet lama, dan penjaga yang datang atau tidak datang sesuai jejak.
// Planet asalnya belum tentu tergabung, jadi jurusnya ditulis ulang di sini dalam bentuk sederhana.
import { HARGA, pukulLawan, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import type { Serangan } from '../inti/serangan.ts';
import type { Fase, Kata, Kalimat } from '../inti/tipe.ts';
import { sikap } from './akhir.ts';
import type { IdJejak, Jejak } from './akhir.ts';
import { RAGU, letakDulu } from './ragu.ts';

export const jejak = (d: Laga): Jejak => d.bekal.semua ?? {};
export const pulihkan = (d: Laga, n: number) => { d.nyawa = Math.min(HARGA.nyawa, d.nyawa + n); };

// ---------- Jupiter: pusaran ----------
/** Tarikannya lebih lemah dari sisa laju yang dipakai tes tempat aman (seperempat laju kapal), jadi selalu bisa dilawan. */
export const PUSARAN = { tarik: 5, jauh: 13, /** Lebar pinggiran yang mendorong gratis. */ pinggir: 3, tenaga: 3 } as const;
export const berputar = (d: Laga, s: Serangan) => s.id === 'pusaran' && s.tampil && d.ketuk > s.t - 2 && d.ketuk < s.t + s.def.lama;
export function pusaran(d: Laga) {
  for (const s of d.serangan) if (berputar(d, s)) {
    const dx = s.x - d.x, dy = s.y - d.y, j = Math.hypot(dx, dy) || 1; if (j > PUSARAN.jauh) continue;
    const kuat = PUSARAN.tarik * (1 - j / PUSARAN.jauh); d.dorong.x += dx / j * kuat; d.dorong.y += dy / j * kuat;
    if (j > s.def.r && j < s.def.r + PUSARAN.pinggir) d.pengali.pulihTenaga = PUSARAN.tenaga;
  }
}

// ---------- Venus: rekaman gerakan ----------
/** Gema mengulang letak pemain sekian ketukan yang lalu. */
export const TUNDA_GEMA = 4;
export const incarGema = (d: Laga, s: Serangan) => s.id === 'gema' ? letakDulu(d, TUNDA_GEMA).x : d.x;

// ---------- Dua suara di depan gerbang ----------
type Celah = readonly [number, number];
/** Celah lebar dan sempit di satu gerbang, dipakai aturan dan gambar. */
export const GERBANG: Readonly<Record<string, { pipit: Celah; kala: Celah }>> = {
  'Dua Suara, Kanan': { pipit: [-12.8, -4], kala: [6.6, 10.2] },
  'Dua Suara, Kiri': { pipit: [4, 12.8], kala: [-10.2, -6.6] },
};
const dalam = (x: number, [a, b]: Celah) => x > a && x < b;
export const gerbangKini = (d: Laga) => { const a = d.antre.find((q) => GERBANG[q.nama]); return a ? { ...GERBANG[a.nama]!, awal: a.awal } : null; };
export const kalaPutus = (d: Laga) => sikap(jejak(d), 'uranus') === 'lain';
export function lewatGerbang(d: Laga, s: Serangan) {
  const g = s.id === 'pilar' ? gerbangKini(d) : null; if (!g || d.khas.gerbang === g.awal) return;
  d.khas.gerbang = g.awal;
  if (dalam(d.x, g.kala) && !kalaPutus(d)) { d.tenaga = HARGA.tenaga; pulihkan(d, 8); d.khas.ikutKala = (d.khas.ikutKala ?? 0) + 1; ucap(d, ['Kala', 'Nah. Sempit, tapi dapat angin.']); }
  else if (dalam(d.x, g.pipit)) { d.khas.ragu = 0; d.khas.maju = RAGU.penuh; d.khas.ikutPipit = (d.khas.ikutPipit ?? 0) + 1; ucap(d, ['Pipit', 'Lebar. Lega. Aku suka.']); }
}
/** Modul yang disimpan di Uranus membuat suara Kala terputus-putus. */
export const putus = (teks: string) => teks.split(' ').map((k, i) => i % 3 === 2 ? '...' : k).join(' ');
export const putusBaris = (b: readonly Kata[]): Kata[] => b.map(([s, t]) => [s, s === 'Kala' ? putus(t) : t]);
export function suaraKala(d: Laga) { if (kalaPutus(d)) for (const e of d.kejadian) if (e.jenis === 'ucap' && e.siapa === 'Kala' && !e.teks.includes('...')) e.teks = putus(e.teks); }

// ---------- Kursi Dewan ----------
/** Isi kursi: 1 terisi, 2 kosong, 3 tertutup kain karena planetnya belum dimainkan. */
export interface Kursi { id: IdJejak | 'neptunus'; kalimat: string; warna: number; hadir: Kata; kosong: Kata }
export const KURSI: readonly Kursi[] = [
  { id: 'bumi-padam', kalimat: 'kursiBumi', warna: 0xf3ead0, hadir: ['Purnama', 'Rumahmu menyala. Aku pinjam cahayanya sebentar.'], kosong: ['Pipit', 'Kursi Bumi. Kosong. Lampunya juga.'] },
  { id: 'mars', kalimat: 'kursiMars', warna: 0xd98a5a, hadir: ['Fobos', 'Bilang ke Deimos, kali ini nembaknya bareng.'], kosong: ['Pipit', 'Kursi Mars. Ada dua. Nggak ada yang datang.'] },
  { id: 'merkurius', kalimat: 'kursiMerkurius', warna: 0xffd08a, hadir: ['', 'Merkurius tidak punya penjaga. Seekor laron besar hinggap di sandaran kursinya.'], kosong: ['', 'Merkurius tidak punya penjaga. Di kursinya cuma ada sisa sayap.'] },
  { id: 'venus', kalimat: 'kursiVenus', warna: 0xe8c35a, hadir: ['Gema', 'Aku punya nama sekarang. Jadi aku datang.'], kosong: ['Pipit', 'Kursi Venus isinya pecahan cermin.'] },
  { id: 'jupiter', kalimat: 'kursiJupiter', warna: 0x7fd8e8, hadir: ['Io', 'Temanmu yang minta aku datang. Dia berisik.'], kosong: ['Sena', 'Itu cat birunya Jali.'] },
  { id: 'saturnus', kalimat: 'kursiSaturnus', warna: 0xd9c08a, hadir: ['Titan', 'Kamu mengaku tanpa diminta dua kali. Aku ingat.'], kosong: ['Pipit', 'Kursi Titan paling besar. Kosongnya juga.'] },
  { id: 'uranus', kalimat: 'kursiUranus', warna: 0xa78bfa, hadir: ['Miranda', 'Semua yang kamu lepas masih kusimpan. Pakailah sebentar.'], kosong: ['Pipit', 'Kursi Uranus. Ada satu modul yang nggak pernah sampai ke situ.'] },
  { id: 'neptunus', kalimat: 'kursiNeptunus', warna: 0x9ad0ff, hadir: ['Triton', 'Pamit dulu. Aku duduk. Permisi.'], kosong: ['Pipit', 'Itu kursinya Triton. Dia masih duduk di luar.'] },
];
export function isiKursi(d: Pick<Laga, 'bekal'>, k: Kursi): 1 | 2 | 3 {
  if (k.id === 'neptunus') return d.bekal.menang?.includes('triton') ? 1 : 2;
  const s = sikap(d.bekal.semua ?? {}, k.id); return s === 'kasih' ? 1 : s === 'lain' ? 2 : 3;
}
/** Ketukan saat bagian kursi itu mulai. Dipakai gambar dan aturan. */
export function waktuKursi(urut: readonly string[], kalimat: Readonly<Record<string, Kalimat>>): number[] {
  let t = 4; const awal = new Map<string, number>(); for (const id of urut) { if (!awal.has(id)) awal.set(id, t); t += kalimat[id]!.panjang ?? 8; } return KURSI.map((k) => awal.get(k.kalimat) ?? -99);
}
const NYAWA_KURSI = 6;
/** Penjaga yang hadir menahan serangan terakhir di bagiannya, dan memulihkan sedikit nyawa. */
export function kursi(d: Laga) {
  const waktu = waktuKursi(d.babak.urut!, d.planet.kalimat);
  KURSI.forEach((k, i) => {
    if (d.khas[`kursi${i}`] || d.ketuk < waktu[i]!) return;
    const isi = d.khas[`kursi${i}`] = isiKursi(d, k); if (isi === 3) { if (!i) ucap(d, ['Pipit', 'Kursinya ditutup kain. Belum ketahuan siapa yang datang.']); return; }
    ucap(d, isi === 1 ? k.hadir : k.kosong); if (isi !== 1) return;
    const ujung = waktu[i]! + (d.planet.kalimat[k.kalimat]!.panjang ?? 8), calon = d.serangan.filter((s) => !s.tampil && s.t >= waktu[i]! && s.t < ujung), akhir = Math.max(...calon.map((s) => s.t));
    d.serangan = d.serangan.filter((s) => !calon.includes(s) || s.t < akhir); pulihkan(d, NYAWA_KURSI); d.khas.ditahan = (d.khas.ditahan ?? 0) + 1;
  });
}

// ---------- Elang memakai jurus yang tidak ditolong ----------
/** Urut dari yang paling ditakdirkan ceritanya: Gema dan Jali disebut langsung di tabel jejak. */
export const PINJAM: Readonly<Record<string, IdJejak>> = { pinjamGema: 'venus', pinjamJali: 'jupiter', pinjamMars: 'mars', pinjamLaron: 'merkurius', pinjamPurnama: 'bumi-padam', pinjamTitan: 'saturnus', pinjamMiranda: 'uranus' };
const MAKS_PINJAM = 3, ISI_PUTARAN = 4;
/** Data fasenya memuat semua kemungkinan supaya semuanya dites. Yang dipakai disaring dari jejak. */
export function saringFase(fase: readonly Fase[], j: Jejak): Fase[] {
  return fase.map((f) => {
    const milik = f.acak.filter((id) => !PINJAM[id] && (id !== 'kawananMarah' || sikap(j, 'merkurius') === 'lain')), pinjam = Object.keys(PINJAM).filter((id) => f.acak.includes(id) && sikap(j, PINJAM[id]!) === 'lain').slice(0, MAKS_PINJAM);
    return { ...f, acak: pinjam.length ? [...pinjam, ...milik].slice(0, ISI_PUTARAN) : milik };
  });
}

// ---------- Yang datang membantu melawan Elang ----------
export interface Bantuan { id: string; fase: number; datang: (j: Jejak) => boolean; kata: Kata; aksi: (d: Laga) => void }
const elang = (d: Laga, n: number) => { const l = d.lawan[0]; if (l) pukulLawan(d, l, n); };
export const BANTUAN: readonly Bantuan[] = [
  { id: 'gema', fase: 0, datang: (j) => sikap(j, 'venus') === 'kasih', kata: ['Gema', 'Nembaknya begini, kan? Aku cuma mengulang.'], aksi: (d) => elang(d, 90) },
  { id: 'jali', fase: 1, datang: (j) => sikap(j, 'mars') === 'kasih' && sikap(j, 'jupiter') !== 'lain', kata: ['Jali', 'Kanan, awas! Kanan lu, maksudnya. Gue yang lewat.'], aksi: (d) => elang(d, 140) },
  { id: 'titan', fase: 1, datang: (j) => sikap(j, 'saturnus') === 'kasih', kata: ['Titan', 'Terbanglah. Yang ini aku yang tahan.'], aksi: (d) => { d.perisai++; } },
  { id: 'laron', fase: 1, datang: (j) => sikap(j, 'merkurius') === 'kasih', kata: ['Kala', 'Lihat kawanannya. Mereka minggir buat kamu.'], aksi: () => {} },
  { id: 'warga', fase: 2, datang: (j) => sikap(j, 'bumi-padam') === 'kasih', kata: ['Dara', 'Kak, semua lampu kota kami arahkan ke situ. Jangan jatuh.'], aksi: (d) => pulihkan(d, 25) },
  // Bukan bantuan, tapi dia akhirnya bicara lagi.
  { id: 'dara', fase: 2, datang: (j) => sikap(j, 'bumi-padam') === 'lain', kata: ['Dara', 'Kak. ...Terbang yang bener.'], aksi: () => {} },
];
/** Tiap yang datang mendapat gilirannya sendiri, tiga ketukan setelah fase mulai lalu tiap lima ketukan. */
export function bantu(d: Laga) {
  const k = d.khas, j = jejak(d); if (k.fase !== d.fase) { k.fase = d.fase; k.mulaiFase = Math.max(0, d.ketuk); }
  BANTUAN.filter((b) => b.fase === d.fase && b.datang(j)).forEach((b, i) => { if (k[`bantu-${b.id}`] !== undefined || d.ketuk < k.mulaiFase! + 3 + i * 5) return; k[`bantu-${b.id}`] = d.ketuk; ucap(d, b.kata); b.aksi(d); });
  // Induk Laron yang dibiarkan lewat membawa kawanannya menyingkir.
  if (sikap(j, 'merkurius') === 'kasih') d.serangan = d.serangan.filter((s) => s.id !== 'laron' || s.tampil);
}
