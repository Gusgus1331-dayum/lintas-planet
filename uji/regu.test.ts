// Kroco Mars: kecil mati sekali tembak, yang besar punya titik lemah, dan barisannya selalu bisa dibaca.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BARIS, LEMAH, SIFAT_MARS, seranganRegu, tebal, terbuka } from '../src/aturan/regu.ts';
import { DIAM, R_KAPAL, buatDunia, langkah, susunJadwal } from '../src/aturan/simulasi.ts';
import type { Dunia } from '../src/aturan/simulasi.ts';
import { BUMI } from '../src/data/bumi.ts';
import { MARS } from '../src/data/mars.ts';
import { SENJATA } from '../src/data/senjata.ts';
import type { IdSenjata } from '../src/data/senjata.ts';
import type { DefStage, JenisMusuh } from '../src/data/tipe.ts';
import type { Simpanan } from '../src/aturan/progres.ts';
import { kapalUji, rata } from './bantu.ts';

const dasar: DefStage = { ...MARS.level[0]!.stage[0]!, isi: {}, pola: [], panjang: 4000 };
/** Satu barisan dengan bentuk tertentu, sudah muncul dan belum menyerang. */
function barisan(baris: number, x = 0, y = 0): Dunia {
  const d = buatDunia({ ...dasar, isi: { regu: 1 } }, kapalUji({ ...rata(4), bentuk: 2 })); d.idRegu = baris; d.x = x; d.y = y;
  while (!d.musuh.length) langkah(d, DIAM);
  assert.equal(d.musuh[0]!.pola, baris); d.kejadian.length = 0; return d;
}
/** Menjalankan barisannya sampai habis sambil kapalnya dipegang di satu tempat. Mengembalikan berapa kali kena. */
function tunggu(d: Dunia, letak: (d: Dunia) => readonly [number, number]): number {
  let kena = 0;
  for (let i = 0; d.musuh.length; i++) { assert.ok(i < 60 * 30, 'barisannya tidak pernah pergi'); [d.x, d.y] = letak(d); d.nyawa = d.kapal.nyawaMaks; d.kebal = 0; langkah(d, DIAM); if (d.kejadian.some((k) => k.jenis === 'terluka')) kena++; d.kejadian.length = 0; }
  return kena;
}

test('kroco kecil mati sekali tembak dengan senjata apa pun, walau tanpa upgrade', () => {
  for (const senjata of Object.keys(SENJATA) as IdSenjata[]) for (const n of [0, 3, 7]) for (const jenis of ['nyamuk', 'drone', 'penyergap'] as JenisMusuh[]) {
    const d = buatDunia({ ...dasar, isi: { [jenis]: 1 } }, kapalUji({ ...rata(n), bentuk: n > 3 ? 3 : 0, senjata, gudang: [senjata] })); while (!d.musuh.length) langkah(d, DIAM);
    const m = d.musuh[0]!; d.musuh = [m]; let tembakan = 0;
    for (let i = 0; i < 300 && m.nyawa > 0; i++) { m.x = d.x; m.y = d.y; m.z = 14; m.t = 0; d.kejadian.length = 0; langkah(d, { ...DIAM, tembak: true }); if (d.kejadian.some((k) => k.jenis === 'kena')) tembakan++; }
    assert.equal(tembakan, 1, `${jenis} butuh ${tembakan} tembakan ${senjata} dengan ${n * 4} upgrade`);
  }
});
test('tiap musuh Mars bisa dijatuhkan dengan senjata apa pun sebelum dia pergi', () => {
  for (const senjata of Object.keys(SENJATA) as IdSenjata[]) for (const jenis of ['penembak', 'toa', 'tameng', 'turet', 'seragam'] as JenisMusuh[]) {
    const d = buatDunia({ ...dasar, isi: { [jenis]: 1 } }, kapalUji({ ...rata(4), bentuk: 2, senjata, gudang: [senjata] })); while (!d.musuh.length) langkah(d, DIAM);
    const m = d.musuh[0]!; let jatuh = false;
    for (let i = 0; i < 60 * 14 && !jatuh; i++) { d.x = m.x; d.y = m.y; d.vx = d.vy = 0; d.nyawa = d.kapal.nyawaMaks; d.tenaga = d.kapal.tenagaMaks; d.lelah = false; if (d.amarah) d.amarah.nilai = 0; d.kejadian.length = 0; langkah(d, { ...DIAM, tembak: true }); jatuh = d.kejadian.some((k) => k.jenis === 'hancur' && k.teks === jenis); }
    assert.ok(jatuh, `${jenis} tidak pernah jatuh oleh ${senjata}`);
  }
});
test('musuh besar ikut menebal, tapi upgrade tetap mengurangi tembakan', () => {
  const kuat = [3, 4, 5, 7].map((n) => kapalUji({ ...rata(n), bentuk: n > 4 ? 3 : 2 }).kerusakan);
  for (let i = 1; i < kuat.length; i++) { assert.ok(tebal(kuat[i]!) > tebal(kuat[i - 1]!)); assert.ok(kuat[i]! / tebal(kuat[i]!) > kuat[i - 1]! / tebal(kuat[i - 1]!) * 1.05, 'upgradenya tidak terasa'); }
  assert.ok(kuat[3]! / tebal(kuat[3]!) > kuat[0]! / tebal(kuat[0]!) * 1.3); assert.equal(tebal(5), 1, 'kapal lemah tidak dihukum');
});
test('titik lemah terbuka di saat yang tetap, dan cuma di Mars', () => {
  const buka = (jenis: JenisMusuh, lain = {}) => Array.from({ length: 8 }, (_, k) => +terbuka({ jenis, aba: 0, pola: 0, t: 1, ...lain }, k + 0.5));
  assert.deepEqual(buka('penembak'), [0, 0, 0, 1, 0, 0, 0, 1]); assert.deepEqual(buka('toa'), [0, 0, 0, 0, 0, 0, 1, 1]);
  assert.deepEqual([buka('turet')[0], buka('turet', { aba: 0.3 })[0], buka('seragam')[0], buka('seragam', { pola: 2 })[0]], [0, 1, 0, 1]);
  const sakit = (amarah: boolean) => { const d = buatDunia({ ...dasar, amarah, isi: { turet: 1 } }, kapalUji()); while (!d.musuh.length) langkah(d, DIAM); const m = d.musuh[0]!, n = m.nyawa = 1000; m.aba = 1; m.z = 30; d.peluru.push({ x: m.x, y: m.y, z: 27, vx: 0, vy: 0, vz: 150, r: 0.4, rusak: 10, kawan: true }); for (let i = 0; i < 4; i++) langkah(d, DIAM); return n - m.nyawa; };
  assert.equal(sakit(false), 10); assert.equal(sakit(true), 10 * LEMAH);
});
test('barisan sampai pas ketukan, sesudah berkedip, dan yang menukik tidak mengejar lagi', () => {
  for (const baris of [0, 2, 3]) {
    const d = barisan(baris), sampai = new Map<number, number>(), kedip = new Set<number>(), kunci = new Map<number, string>();
    while (d.musuh.length) {
      const lalu = new Map(d.musuh.map((m) => [m.id, [m.z, m.t]] as const)); d.nyawa = d.kapal.nyawaMaks; langkah(d, { ...DIAM, x: Math.sin(d.waktu * 3) });
      for (const m of d.musuh) { if (m.aba > 0) kedip.add(m.id); if (m.t !== 1) continue; const t = `${m.tx},${m.ty}`; assert.equal(kunci.get(m.id) ?? t, t, `${BARIS[baris]} masih mengejar`); kunci.set(m.id, t); if (lalu.get(m.id)![0]! > 0 && m.z <= 0) sampai.set(m.id, d.ketuk); }
    }
    assert.equal(sampai.size, kedip.size); assert.ok(sampai.size >= 5);
    for (const k of sampai.values()) assert.ok(Math.abs(k - Math.round(k)) * d.spb < 0.03, `${BARIS[baris]} sampai di ketukan ${k.toFixed(2)}`);
  }
  assert.deepEqual(seranganRegu({ pola: 1, urut: 0 }), [Infinity, Infinity]);
});
test('tiap barisan punya cara lolos tanpa menembak', () => {
  assert.equal(tunggu(barisan(1), () => [0, 0]), 0, 'ular tidak boleh melukai');
  assert.ok(tunggu(barisan(0), () => [0, 0]) >= 3, 'baji harus menghukum yang diam'); assert.equal(tunggu(barisan(0), (d) => [Math.sin(d.ketuk * Math.PI / 2) * 9, 0]), 0, 'baji harus lolos dengan bergerak');
  assert.equal(tunggu(barisan(3, 4, 2), () => [4, 2]), 0, 'tengah cincin harus aman');
  assert.ok(tunggu(barisan(2), (d) => [0, d.musuh[0]?.regu?.y ?? 0]) > 0); assert.equal(tunggu(barisan(2), (d) => [0, (d.musuh[0]?.regu?.y ?? 0) > 0 ? -4 : 5]), 0, 'pagar harus bisa dilewati');
});
test('serpih regu cuma keluar kalau semuanya jatuh', () => {
  const d = barisan(0), regu = [...d.musuh], awal = d.ketuk; let serpih = 0; while (d.ketuk < awal + 5) langkah(d, DIAM);
  regu.forEach((m, i) => { d.peluru.push({ x: m.x, y: m.y, z: m.z, vx: 0, vy: 0, vz: 0, r: 4, rusak: 99, kawan: true, lewat: regu.filter((q) => q !== m).map((q) => q.id) }); langkah(d, DIAM); serpih = d.pungutan.reduce((n, p) => n + p.serpih, 0); if (i < regu.length - 1) assert.equal(serpih, 0); });
  assert.ok(serpih > 0 && serpih < 15);
});
test('serpih yang tersedia di tiap stage Mars tidak meledak', () => {
  // Kalau semua musuhnya jatuh. Sebelum diramaikan paling banyak 174.
  const DASAR: Partial<Record<JenisMusuh, number>> = { puing: 3, drone: 12, turet: 14, penyergap: 13, nyamuk: 14, tameng: 18, penembak: 18, toa: 14, seragam: 16 };
  const kini = (j: JenisMusuh) => j === 'regu' ? 9 : (SIFAT_MARS[j]?.serpih ?? DASAR[j] ?? 0) * (j === 'drone' || j === 'penyergap' ? 3 : 1);
  for (const l of MARS.level) for (const s of l.stage) { const n = Object.entries(s.isi).reduce((a, [j, k]) => a + kini(j as JenisMusuh) * k!, 0); assert.ok(n <= 230, `${s.nama}: ${n} serpih`); }
});
test('serangan di Mars ikut lebih sakit 20% tiap empat upgrade, di Bumi tidak', () => {
  const luka = (st: DefStage, stat: Partial<Simpanan['stat']>) => { const d = buatDunia({ ...st, isi: {}, pola: [] }, kapalUji({ stat: { lambung: 3, reaktor: 3, meriam: 3, sirip: 3, ...stat } })), awal = d.nyawa; d.peluru.push({ x: d.x, y: d.y, z: 1, vx: 0, vy: 0, vz: -30, r: 1, rusak: 50, kawan: false }); for (let i = 0; i < 20; i++) langkah(d, DIAM); return awal - d.nyawa; };
  const bumi = BUMI.level[0]!.stage[0]!; assert.equal(luka(dasar, {}), 50); assert.equal(Math.round(luka(dasar, { reaktor: 7 })), 60); assert.equal(Math.round(luka(dasar, { reaktor: 7, meriam: 7, sirip: 7, lambung: 7 })), 90); assert.equal(luka(bumi, { reaktor: 7 }), 50);
});
test('Bumi tidak ikut berubah', () => {
  for (const l of BUMI.level) for (const s of l.stage) { assert.ok(!s.amarah && !('regu' in s.isi), s.nama); }
  const d = buatDunia({ ...BUMI.level[0]!.stage[0]!, isi: { drone: 1 }, pola: [], panjang: 3000 }, kapalUji({ ...rata(7), bentuk: 3 })); while (!d.musuh.length) langkah(d, DIAM); assert.deepEqual([d.musuh.length, d.musuh[0]!.nyawa], [1, 40]);
  assert.ok(R_KAPAL > 0 && susunJadwal(BUMI.level[0]!.stage[0]!).length > 0);
});
