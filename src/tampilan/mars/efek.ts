// Balasan visual untuk kejadian yang cuma ada di Mars: amarah, pasir, zirah, balas, pelat, dan boss berdua.
import type { Tingkat } from '../../aturan/amarah.ts';
import { sedangMacet } from '../../aturan/amarah.ts';
import type { Dunia, Kejadian, Peluru } from '../../aturan/simulasi.ts';
import type { Semburan } from '../partikel.ts';

export interface AlatEfek {
  sembur(o: Semburan): void; ledak(x: number, y: number, z: number, r: number, warna?: number): void; guncang(kuat: number): void; kilat(kuat: number): void;
  /** Dibaca lagi oleh Tampilan. `panas` 0 sampai 1 lebih sedikit: pinggir layar, badan kapal, dan warna apinya. `api`: tambahan panjang api mesin. */
  hawa: { panas: number; api: number };
}
const gerakPelan = matchMedia('(prefers-reduced-motion: reduce)');
const BARA = 0xff7a2a, PASIR = 0xc98a48, ASAP = 0x6a564a, CELAH = 0x7ff0c4, BAJA = 0xdfe8ff, KUNING = 0xffd860;

/** Ingatan satu pertarungan. Diganti baru tiap stage. */
const baru = (d: Dunia) => ({ d, tingkat: d.amarah?.tingkat as Tingkat, ketuk: Math.floor(d.ketuk), panas: 0, rehat: !!d.rehat, gema: false, /** Sisa detik Fobos melihat bintang. */ pusing: 0, percik: 0, balas: [] as Peluru[], nanti: [] as { t: number; f: () => void }[] });
let ingat: ReturnType<typeof baru> | null = null;
const ingatan = (d: Dunia) => ingat?.d === d ? ingat : ingat = baru(d);

/** Gelang membesar 2,4 kali dan hanyut ke arah kamera, jadi yang lahir di kapal harus kecil supaya tidak menutupi pandangan. */
const gelang = (a: AlatEfek, x: number, y: number, z: number, warna: number, ukuran: number, umur = 0.45, terang = 2.4) => a.sembur({ x, y, z, n: 1, warna, ukuran, laju: 0, umur, terang, jenis: 2 });
const kilau = (a: AlatEfek, x: number, y: number, z: number, warna: number, ukuran: number, umur = 0.2, terang = 3) => a.sembur({ x, y, z, n: 1, warna, ukuran, laju: 0, umur, terang, jenis: 3 });
/** Pasir keluar dari ketiga knalpot, ke belakang dan jatuh. */
function batuk(d: Dunia, a: AlatEfek, n: number) {
  for (const x of [-1.35, 0, 1.35]) a.sembur({ x: d.x + x, y: d.y - 0.2, z: -1, n, warna: PASIR, ukuran: 0.2, laju: 6, umur: 0.45, terang: 1.5, vy: 1, vz: -6, berat: 14, sebar: 0.2 });
  a.sembur({ x: d.x, y: d.y - 0.3, z: -0.6, n: Math.max(1, n / 4), warna: 0xd8a468, ukuran: 0.6, laju: 3, umur: 0.4, terang: 0, jenis: 1, vy: -2 });
}

export function tanggapiMars(k: Kejadian, d: Dunia, a: AlatEfek) {
  const { x, y, z } = k, i = ingatan(d);
  switch (k.jenis) {
    // Pelatnya piring: pecah jadi keping putih yang berjatuhan.
    case 'perisai': a.guncang(0.6); gelang(a, x, y, 1, 0xfff0d8, 2.8, 0.3); kilau(a, x, y, 1.5, 0xfff0d8, 6);
      a.sembur({ x, y, z: 1, n: 26, warna: 0xfff2dc, ukuran: 0.34, laju: 20, umur: 0.7, terang: 3.4, berat: 14, sebar: 0.8 }); break;
    case 'balas': a.kilat(0.35); a.guncang(0.55); kilau(a, x, y, 3, 0xffa050, 9, 0.24, 4); gelang(a, x, y, 4, BARA, 3, 0.28, 3);
      a.sembur({ x, y, z: 2, n: 34, warna: BARA, ukuran: 0.24, laju: 14, umur: 0.55, terang: 8, vz: 46 }); a.sembur({ x, y, z: -1, n: 12, warna: 0xffc070, ukuran: 0.2, laju: 16, umur: 0.35, terang: 6, vz: -10 }); break;
    case 'meledak': a.guncang(1); a.kilat(0.4); gelang(a, x, y, 1, 0xff5a20, 3.8, 0.35, 3);
      a.sembur({ x, y, z: 0, n: 60, warna: 0xff5a20, ukuran: 0.3, laju: 32, umur: 0.8, terang: 8, berat: -3 }); break;
    // Habis: apinya padam, tinggal asap.
    case 'habis': i.panas = 0; a.guncang(0.35); a.sembur({ x, y, z: -0.6, n: 10, warna: ASAP, ukuran: 0.8, laju: 5, umur: 0.7, terang: 0, jenis: 1, vy: 4 }); break;
    // Satu barisan habis: kelopak api kecil, supaya menyapu bersih terasa beda dari sekadar kena satu.
    case 'regu': gelang(a, x, y, z, 0xffe0a0, 4.5, 0.4); kilau(a, x, y, z, 0xffe0a0, 7, 0.25); a.sembur({ x, y, z, n: 18, warna: 0xffd890, ukuran: 0.26, laju: 17, umur: 0.6, terang: 5, berat: 10 }); break;
    case 'macet': a.guncang(0.5); batuk(d, a, 16); break;
    case 'bersih': batuk(d, a, 26); gelang(a, x, y, 1, 0xfff0d0, 2.6, 0.3); break;
    case 'ejek': gelang(a, x, y, z - 4, 0xff8a40, 9, 0.5); i.nanti.push({ t: 0.14, f: () => gelang(a, x, y, z - 4, 0xff8a40, 15, 0.5) }); break;
    // Mental: bunga api baja terpental balik ke arah penembaknya, dan pelatnya berkilat. Dibatasi, karena bisa delapan kali tiap ketukan.
    case 'mental': if (i.percik > 0) break; i.percik = 0.07;
      a.sembur({ x, y, z, n: 7, warna: BAJA, ukuran: 0.17, laju: 22, umur: 0.45, terang: 7, vx: (Math.random() - 0.5) * 34, vy: 8 + Math.random() * 14, vz: -26, berat: 16 });
      gelang(a, x, y, z - 0.5, BAJA, k.teks === 'zirah' ? 2.6 : 3.6, 0.18, 2); break;
    case 'salahTembak': a.guncang(0.7); i.pusing = 1.6; a.ledak(x, y, z - 4, 3.4, KUNING); gelang(a, x, y, z - 5, KUNING, 12, 0.5, 3);
      a.sembur({ x, y: y + 2, z: z - 5, n: 26, warna: KUNING, ukuran: 0.42, laju: 18, umur: 0.9, terang: 5, vy: 12, berat: 18 }); break;
    // Jatuhnya dihitung mundur: letupan kecil merambat, diam sebentar, baru yang besar.
    case 'tumbang': {
      a.guncang(1.2); a.kilat(0.6); const r = k.nilai;
      for (let n = 0; n < 6; n++) i.nanti.push({ t: 0.05 + n * 0.15, f: () => { a.ledak(x + Math.sin(n * 9) * r * 0.9, y + Math.cos(n * 7) * r * 0.9, z - r * 0.6, 2.4); a.guncang(0.5); } });
      i.nanti.push({ t: 1.35, f: () => {
        a.ledak(x, y - 1, z - r, 7, 0xffb060); a.guncang(1.6); a.kilat(0.7); gelang(a, x, y, z - r, 0xffd090, 17, 0.7, 2.4); gelang(a, x, y, z - r, 0xff6a30, 10, 0.55, 3);
        a.sembur({ x, y, z: z - r, n: 90, warna: BARA, ukuran: 0.45, laju: 44, umur: 1.6, terang: 7, berat: 9 }); a.sembur({ x, y, z, n: 14, warna: ASAP, ukuran: 3, laju: 9, umur: 1.6, terang: 0.4, jenis: 1, sebar: r });
      } });
      break;
    }
  }
}

/** Tiap frame selama terbang di Mars: asap dan bara dari kapal, pasir di mesin, ekor tembakan balas, dan celah boss. */
export function hembusMars(d: Dunia, dt: number, a: AlatEfek) {
  const i = ingatan(d), am = d.amarah!, t = am.tingkat, { x, y } = d, diam = gerakPelan.matches, main = d.hasil === 'jalan';
  const ketuk = Math.floor(d.ketuk), pas = ketuk !== i.ketuk; i.ketuk = ketuk; i.percik -= dt;
  const sering = (tiapDetik: number) => Math.random() < tiapDetik * dt * (diam ? 0.4 : 1), sisi = Math.random() < 0.5 ? -1 : 1;
  for (const q of i.nanti) if ((q.t -= dt) <= 0) q.f();
  i.nanti = i.nanti.filter((q) => q.t > 0);

  if (main && t !== i.tingkat) {
    if (t === 'Panas' && i.tingkat === 'Tenang') a.sembur({ x, y, z: 0, n: 22, warna: BARA, ukuran: 0.16, laju: 12, umur: 0.6, terang: 7, berat: -5, sebar: 1.2 });
    else if (t === 'Tenang') a.sembur({ x, y, z: -0.4, n: 5, warna: 0xe8ded4, ukuran: 0.7, laju: 5, umur: 0.6, terang: 0, jenis: 1, vy: 2 }); // satu helaan napas
    i.tingkat = t;
  }
  const denyut = Math.exp(-(d.ketuk - ketuk) * 4) * (diam ? 0 : 1), macet = am.macet && sedangMacet(d);
  i.panas += ((!main || t === 'Tenang' ? 0 : t === 'Panas' ? 0.3 + am.nilai / 400 : 1) - i.panas) * (1 - Math.exp(-dt * 5));
  a.hawa.panas = i.panas * (t === 'Meledak' ? 0.8 + 0.45 * denyut : 1); a.hawa.api = (t === 'Meledak' ? 0.7 + 0.8 * denyut : i.panas * 0.4) - (macet ? 0.7 : 0);
  if (!main) return;

  // Semuanya lahir di belakang kapal dan umurnya pendek, jadi hilang sebelum sampai ke depan kamera.
  if (t === 'Panas') {
    if (sering(16)) a.sembur({ x: x + sisi * 1.35, y: y + 0.2, z: -0.6, n: 1, warna: ASAP, ukuran: 0.6, laju: 1, umur: 0.55, terang: 0.3, jenis: 1, vx: sisi * 2, vy: 5 });
    if (sering(30)) a.sembur({ x: x + sisi * 1.2, y, z: -0.4, n: 1, warna: BARA, ukuran: 0.2, laju: 4, umur: 0.6, terang: 7, vx: sisi * 3, vy: 5, sebar: 0.6 });
  } else if (t === 'Meledak') {
    if (sering(55)) a.sembur({ x: x + sisi * (0.6 + Math.random() * 2.1), y: y + 0.1, z: 0, n: 1, warna: 0xb05a30, ukuran: 0.62, laju: 1.5, umur: 0.45, terang: 7, jenis: 1, vx: sisi * 2, vy: 6 });
    if (sering(60)) a.sembur({ x: x + sisi * 1.4, y, z: 0, n: 1, warna: 0xff6a24, ukuran: 0.28, laju: 6, umur: 0.6, terang: 9, vx: sisi * 4, vy: 8, sebar: 0.9 });
    if (pas) { a.guncang(0.5); a.sembur({ x, y, z: -1, n: 12, warna: 0xffa040, ukuran: 0.2, laju: 12, umur: 0.4, terang: 8, vz: -6 }); }
  }
  if (am.macet) {
    if (sering(26)) a.sembur({ x: x + sisi * 1.35, y: y - 0.2, z: -1, n: 1, warna: PASIR, ukuran: 0.17, laju: 2, umur: 0.45, terang: 1.4, vz: -3, berat: 16 });
    if (pas && macet) { batuk(d, a, 9); if (am.diam < 0.5) { kilau(a, x, y, 2.6, PASIR, 1.6, 0.12, 1.6); a.sembur({ x, y, z: 2.4, n: 10, warna: PASIR, ukuran: 0.2, laju: 8, umur: 0.35, terang: 1.6, berat: 18 }); } }
  } else if (am.pasir > 0.2 && sering(am.pasir * 16)) a.sembur({ x: x + sisi * 1.35, y: y - 0.2, z: -1, n: 1, warna: PASIR, ukuran: 0.14, laju: 2, umur: 0.4, terang: 1.2, berat: 14 });

  if (d.gema && !i.gema) gelang(a, x, y, 2, 0xfff3c0, 2.4, 0.3, 1.6);
  else if (!d.gema && i.gema) { kilau(a, x, y, 3, 0xfff3c0, 5); gelang(a, x, y, 4, 0xfff3c0, 2, 0.25, 3); }
  i.gema = d.gema;

  // Tembakan balas: berekor api, dan meletup di tempat dia hilang.
  const balas = d.peluru.filter((p) => p.rupa === 'balas');
  for (const p of i.balas) if (!balas.includes(p) && p.z < 160) { a.ledak(p.x, p.y, p.z, 5, 0xff7a30); gelang(a, p.x, p.y, p.z - 1, 0xffc080, 11, 0.45, 3); a.guncang(0.7); }
  for (const p of balas) { a.sembur({ x: p.x, y: p.y, z: p.z - 1, n: 2, warna: BARA, ukuran: 0.3, laju: 5, umur: 0.4, terang: 8, sebar: 0.5 }); kilau(a, p.x, p.y, p.z, 0xffa050, 2.6, 0.12); }
  i.balas = balas;

  const b = d.bos;
  if (!b) return;
  const r = b.def.radius, zirah = b.def.zirah !== undefined || b.def.gelisah !== undefined;
  // Celah: gelang hijau pas ketukan selama boss-nya terbuka.
  for (const o of [b, d.kembar]) if (o && d.rehat && (!i.rehat || pas)) gelang(a, o.x, o.y, o.z - r, CELAH, r * (i.rehat ? 1.3 : 2.6), 0.5, i.rehat ? 1.1 : 2.6);
  if (d.rehat && !i.rehat && zirah) a.sembur({ x: b.x, y: b.y, z: b.z - r, n: 30, warna: BAJA, ukuran: 0.3, laju: 26, umur: 0.7, terang: 4, berat: 16, sebar: r * 0.6 }); // zirahnya rontok
  i.rehat = !!d.rehat;
  if ((i.pusing -= dt) > 0 && (diam ? pas : sering(30))) { const s = d.waktu * 7 + (sisi > 0 ? Math.PI : 0); kilau(a, b.x + Math.cos(s) * r * 0.9, b.y + r * 0.95 + Math.sin(s) * 0.7, b.z - r * 0.6 - Math.sin(s) * 2, KUNING, 1.7, 0.45, 2.6); } // bintang berputar di atas kepala
}
