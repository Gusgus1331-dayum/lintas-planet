// Mekanik khas Mars. Yang berlaku untuk semua planet ada di prototipe.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { TANPA } from '../prototipe/inti/bot.ts';
import { HARGA, buatLaga, hargaHindar, langkahLaga, sedangOleng, serang } from '../prototipe/inti/laga.ts';
import type { Bekal, Laga } from '../prototipe/inti/laga.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import { AMARAH, tingkat } from '../prototipe/mars/amarah.ts';
import { MARS } from '../prototipe/mars/planet.ts';
import type { Masukan } from '../src/aturan/simulasi.ts';

const mulai = (id: string, bekal: Bekal = {}) => buatLaga(MARS, daftarBabak(MARS).find((b) => b.id === id)!, 1, bekal);
/** Maju tanpa serangan terjadwal, supaya yang diuji cuma satu hal. */
const maju = (d: Laga, ketukan: number, m: Masukan = TANPA) => { const k = d.ketuk + ketukan; while (d.ketuk < k && d.hasil === 'jalan') { d.antre.length = 0; d.ujung = 1e6; langkahLaga(d, m); } };
const kosong = (id: string, bekal?: Bekal) => { const d = mulai(id, bekal); langkahLaga(d, TANPA); d.serangan = []; maju(d, 0.1); return d; };

test('Mars: tenang membuat menghindar murah, panas membuat tembakan sakit dan menghindar mahal', () => {
  const d = kosong('ladang'); d.ketuk = 4.5; assert.equal(tingkat(d), 'Tenang'); assert.equal(d.pengali.hindar, 0.8); assert.equal(d.pengali.rusak, 1);
  d.khas.marah = 60; maju(d, 0.1); assert.equal(tingkat(d), 'Panas'); assert.equal(d.pengali.rusak, 1.5); assert.ok(hargaHindar(d) >= HARGA.hindar * 0.5 * 1.5);
});
test('Mars: meledak 8 ketukan, sel pulih terkunci, lalu tenaga habis dan kapal oleng', () => {
  const d = kosong('ladang'); d.khas.marah = 100; d.nyawa = 50; maju(d, 0.1); assert.equal(tingkat(d), 'Meledak'); assert.equal(d.pengali.rusak, 2);
  maju(d, 2, { ...TANPA, pulih: true }); assert.equal(d.nyawa, 50, 'sel pulih tidak bisa dipakai'); assert.equal(d.sel, HARGA.sel);
  maju(d, AMARAH.meledak.ketukan - 2); assert.equal(tingkat(d), 'Tenang'); assert.ok(sedangOleng(d)); assert.ok(d.tenaga < 5);
});
test('Mars: amarah naik saat meleset, dan turun saat berhenti menembak', () => {
  const d = kosong('ladang'); maju(d, 6, { ...TANPA, tembak: true }); maju(d, 1); const marah = d.khas.marah!; assert.ok(marah > 20, `cuma ${marah}`);
  maju(d, 8); assert.ok(d.khas.marah! < marah - 8);
});
test('Mars: pasir membuat tembakan macet di ketukan keempat, dan hilang setelah dua ketukan tidak menembak', () => {
  const d = kosong('ladang'); d.x = -16; serang(d, 'badai', { x: 9 }); maju(d, 4.1); assert.equal(d.khas.macet, 1);
  d.serangan = []; d.kejadian = []; maju(d, 4.2, { ...TANPA, tembak: true }); assert.ok(d.kejadian.some((k) => k.jenis === 'macet')); assert.ok(d.kejadian.some((k) => k.jenis === 'tembak'));
  maju(d, 2.2); assert.equal(d.khas.macet, 0);
});
test('Mars: Kompor memantulkan tembakan selama toanya tertutup, dan terluka saat terbuka', () => {
  const d = kosong('kompor'); d.x = d.lawan[0]!.x; maju(d, 3, { ...TANPA, tembak: true });
  assert.equal(d.lawan[0]!.hp, d.lawan[0]!.def.hp); assert.ok(d.kejadian.some((k) => k.jenis === 'aba' && k.teks === 'pantul')); assert.ok(d.khas.marah! > 0);
  const b = kosong('kompor'); b.khas.toa = 1e6; b.tenaga = 100; maju(b, 3, { ...TANPA, tembak: true }); assert.ok(b.lawan[0]!.hp < b.lawan[0]!.def.hp);
});
test('Mars: laras Deimos melukai Fobos kalau dia ada di jalurnya', () => {
  const kena = (geser: number) => { const d = kosong('penjaga'), f = d.lawan[0]!; serang(d, 'laras', { x: 0 }); maju(d, 3.9); f.x = geser; d.x = geser; const hp = f.hp; maju(d, 0.2); return hp - f.hp; };
  assert.equal(kena(0), 90); assert.equal(kena(12), 0);
});
test('Mars: satu ranjau meledakkan yang di dekatnya, dan melukai Fobos', () => {
  const d = kosong('penjaga'), f = d.lawan[0]!; for (const x of [-10, -5, 0, 5]) serang(d, 'ranjau', { x, y: 0 }); d.x = -10; d.y = 0; f.x = 0; const hp = f.hp;
  maju(d, 3.5, { ...TANPA, tembak: true }); assert.equal(d.kejadian.filter((k) => k.jenis === 'pecah').length, 4); assert.ok(f.hp < hp);
});
test('Mars: yang tersisa memakai jurus saudaranya', () => {
  for (const [mati, fase] of [[0, 1], [1, 2]] as const) { const d = kosong('penjaga'); d.lawan[mati]!.hp = 0; langkahLaga(d, TANPA); assert.equal(d.fase, fase); assert.equal(d.hasil, 'jalan'); }
});
test('Mars: menolong Jali memotong nyawa di pawai, dan mengalahkan Kompor menambah pelat', () => {
  assert.equal(mulai('pawai', { jejak: 'tolong' }).nyawa, 50); assert.equal(mulai('pawai', { jejak: 'kejar' }).nyawa, 100);
  assert.equal(mulai('penjaga', { menang: ['kompor'] }).perisai, 2); assert.equal(mulai('penjaga').perisai, 1);
});
