// Mekanik khas Merkurius. Yang berlaku untuk semua planet ada di prototipe.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { TANPA } from '../prototipe/inti/bot.ts';
import { buatLaga, langkahLaga, serang } from '../prototipe/inti/laga.ts';
import type { Bekal, Laga } from '../prototipe/inti/laga.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import { PANAS, bayangan, siripTerbuka, teduh } from '../prototipe/merkurius/panas.ts';
import { MERKURIUS, TERKAM_HANGAT, panasBangkai, terpanas } from '../prototipe/merkurius/planet.ts';
import type { Masukan } from '../src/aturan/simulasi.ts';

/** Maju tanpa serangan terjadwal, supaya yang diuji cuma satu hal. */
const maju = (d: Laga, ketukan: number, m: Masukan = TANPA, tiap?: () => void) => { const k = d.ketuk + ketukan; while (d.ketuk < k && d.hasil === 'jalan') { d.antre.length = 0; d.ujung = 1e6; tiap?.(); langkahLaga(d, m); } };
const kosong = (id: string, bekal: Bekal = {}) => { const d = buatLaga(MERKURIUS, daftarBabak(MERKURIUS).find((b) => b.id === id)!, 1, bekal); langkahLaga(d, TANPA); d.serangan = []; maju(d, 0.1); return d; };
const TEMBAK = { ...TANPA, tembak: true }, SIRIP = { ...TANPA, kilat: true };

test('Merkurius: panas naik di matahari, turun di bayangan, dan menembak menambahnya', () => {
  const naik = (x: number, m = TANPA) => { const d = kosong('kebun'); d.khas.panas = 40; maju(d, 3, m, () => { d.x = x; }); return d.khas.panas! - 40; };
  assert.ok(naik(12) > 15); assert.ok(naik(0) < -20); assert.ok(naik(12, TEMBAK) > naik(12) + 10);
});
test('Merkurius: panas penuh membakar pelan, dan bayangan memadamkannya', () => {
  const d = kosong('kebun'); d.khas.panas = 99; maju(d, 4, TANPA, () => { d.x = 14; }); assert.equal(d.khas.bakar, 1); assert.ok(d.nyawa < 100 && d.nyawa > 70, `nyawa ${d.nyawa}`); assert.equal(d.sebab, 'terbakar');
  const nyawa = d.nyawa; maju(d, 2, TANPA, () => { d.x = bayangan(d.ketuk).x; }); assert.equal(d.khas.bakar, 0); assert.equal(d.nyawa, nyawa);
});
test('Merkurius: tujuan bayangan terlihat sebelum pindah, dan masih terkejar dengan laju menembak', () => {
  for (let n = 1; n < 24; n++) {
    const pindah = n * PANAS.tiap, dari = bayangan(pindah - 0.01), ke = bayangan(pindah + PANAS.geser + 0.01);
    assert.equal(bayangan(pindah - PANAS.aba + 0.01).nanti, ke.x); assert.equal(bayangan(pindah - PANAS.aba - 0.01).nanti, null);
    const detik = (PANAS.aba + PANAS.geser) * 60 / 104; assert.ok((Math.abs(ke.x - dari.x) - PANAS.r) / (22 * 0.95 * 0.62) < detik, `pindah ke-${n} terlalu jauh`);
  }
});
test('Merkurius: sirip memantulkan sinar ke boss, tapi tidak menahan yang bukan sinar', () => {
  const kena = (id: string) => { const d = kosong('laron'); d.x = 0; d.y = 0; const hp = d.lawan[0]!.hp; serang(d, id, { x: 0, y: 0 }); maju(d, MERKURIUS.serangan[id]!.aba - 0.3); maju(d, 0.8, SIRIP); return { nyawa: d.nyawa, boss: hp - d.lawan[0]!.hp }; };
  assert.deepEqual(kena('kilau'), { nyawa: 100, boss: 110 }); const t = kena('terkam'); assert.ok(t.nyawa < 100); assert.equal(t.boss, 0);
});
test('Merkurius: sirip yang terbuka menghalangi tembakan, dan kaca lap Si Suluh mempersingkat jedanya', () => {
  const d = kosong('kebun'); maju(d, 0.1, SIRIP); assert.ok(siripTerbuka(d)); d.kejadian = []; maju(d, 0.8, TEMBAK); assert.ok(!d.kejadian.some((k) => k.jenis === 'tembak'));
  const jeda = (bekal: Bekal) => { const l = kosong('kebun', bekal); maju(l, 0.1, SIRIP); return l.khas.siripLagi! - l.khas.sirip!; };
  assert.equal(Math.round(jeda({})), PANAS.sirip.jeda); assert.equal(Math.round(jeda({ menang: ['suluh'] })), PANAS.sirip.jedaKaca);
});
test('Merkurius: cermin yang ditembak melempar sinarnya ke seberang', () => {
  const d = kosong('kebun'); d.x = -6; d.y = 0; serang(d, 'cermin', { x: -6, y: 0 }); serang(d, 'sinar', { x: -6 }); d.serangan[1]!.t += 3;
  maju(d, 2.5, TEMBAK); assert.ok(d.kejadian.some((k) => k.jenis === 'pecah')); assert.equal(d.serangan.find((s) => s.id === 'sinar')!.x, 6);
});
test('Merkurius: Si Suluh menyorot yang paling panas, dan bangkai yang disorot meledak ke dia', () => {
  const d = kosong('suluh'), hp = d.lawan[0]!.hp; assert.equal(terpanas(d), 0); d.khas.bangkai1 = 80; assert.equal(terpanas(d), 1);
  d.x = 5; serang(d, 'sorot', { x: 'kamu' }); maju(d, 4.3); assert.equal(d.nyawa, 100); assert.ok(hp - d.lawan[0]!.hp >= 190); assert.equal(panasBangkai(d, 1), 0);
  d.serangan = []; d.khas.bangkai2 = 30; d.khas.panas = 90; assert.equal(terpanas(d), 0, 'pemain yang lebih panas tetap diincar');
});
test('Merkurius: fajar mendekat saat menembak, dan setelah terkejar tidak ada tempat teduh', () => {
  const d = kosong('fajar'), awal = d.khas.jarak!; maju(d, 3); assert.ok(d.khas.jarak! > awal); const lalu = d.khas.jarak!; maju(d, 3, TEMBAK); assert.ok(d.khas.jarak! < lalu); assert.ok(teduh(d));
  d.khas.jarak = 0; maju(d, 0.1); assert.equal(d.khas.terkejar, 1); assert.ok(!teduh(d)); maju(d, 10); assert.equal(d.khas.terkejar, 0);
});
test('Merkurius: di gelap mesin panas membuat terkaman mengikuti lebih lama, dan sergapan jatuh di bayangan', () => {
  const kunci = (panas: number) => { const d = kosong('laron'); d.fase = 1; d.khas.panas = panas; serang(d, 'terkam', { x: 'kamu', y: 'kamu' }); maju(d, 0.5); return d.serangan[0]!.def.kunci; };
  assert.equal(kunci(90), TERKAM_HANGAT.kunci); assert.ok(kunci(10)! > TERKAM_HANGAT.kunci!);
  const d = kosong('laron'); serang(d, 'sergap', { x: 'kamu' }); maju(d, 3); assert.equal(d.serangan[0]!.x, bayangan(d.serangan[0]!.t).x);
});
test('Merkurius: sayap Induk Laron menutup matahari di fase kedua', () => { const d = kosong('laron'); d.fase = 1; d.x = 16; assert.ok(teduh(d)); });
