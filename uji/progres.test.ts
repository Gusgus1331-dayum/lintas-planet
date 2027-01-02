import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MODUL } from '../src/data/barang.ts';
import * as P from '../src/aturan/progres.ts';
import { bacaSimpanan } from '../src/aturan/simpanan.ts';

const awal = (ubah: Partial<P.Simpanan> = {}): P.Simpanan => ({ ...P.simpananBaru(), prolog: true, ...ubah });
/** Sampai pos kedua di level 1 dengan 200 serpih, lalu beli magnet. */
const diPos = () => P.beliModul(P.selesaiStage(P.mulaiLevel(awal({ selesai: ['bumi-teluk'] }), 'bumi-1'), 200), 'magnet');

test('gagal lalu ulang stage: 75% nilai kargo hilang, stage tetap', () => {
  const s = P.ulangStage(P.hancur(diPos(), 40, 700)), p = s.perjalanan!;
  assert.equal(p.stage, 1);
  assert.deepEqual(p.palka, { serpih: 60, modul: [] }); // nilai 140 + 60 + 40 = 240, sisa 25%
  assert.deepEqual(p.bangkai, { stage: 1, jarak: 700, serpih: 180 });
  assert.equal(s.mati, 1);
});
test('bangkai hilang kalau gagal lagi sebelum diambil', () => {
  const s = P.hancur(P.ulangStage(P.hancur(diPos(), 0, 500)), 0, 300);
  assert.equal(s.perjalanan!.bangkai, null);
});
test('korbankan progres: kargo utuh, balik ke stage pertama level yang sama', () => {
  const p = P.korbankanProgres(P.hancur(diPos(), 40, 700)).perjalanan!;
  assert.equal(p.level, 'bumi-1');
  assert.equal(p.stage, 0);
  assert.deepEqual(p.palka, { serpih: 180, modul: ['magnet'] });
});
test('asuransi: kargo dan stage utuh, terpakai satu', () => {
  const s = P.pakaiAsuransi(P.hancur({ ...diPos(), toko: { sel: 0, asuransi: 1, kacamata: 0, slot: 0 } }, 0, 700));
  assert.equal(s.toko.asuransi, 0);
  assert.equal(s.perjalanan!.stage, 1);
  assert.deepEqual(s.perjalanan!.palka.modul, ['magnet']);
  assert.equal(P.pakaiAsuransi(P.hancur(diPos(), 0, 1)).perjalanan!.matiDi, 1, 'tanpa asuransi tidak terjadi apa-apa');
});
test('barang dari stage baru aman setelah level tamat', () => {
  let s = diPos();
  assert.deepEqual(s.modul, []);
  s = P.selesaiStage(P.selesaiStage(s, 10), 20);
  assert.equal(s.perjalanan, null);
  assert.deepEqual(s.modul, ['magnet']);
  assert.equal(s.bank, 140 + 10 + 20 + 100);
  const ulang = [0, 0, 0].reduce((a) => P.selesaiStage(a, 0), P.mulaiLevel(s, 'bumi-1'));
  assert.equal(ulang.bank - s.bank, Math.round(100 * 0.35), 'bonus mengulang lebih kecil');
});
test('pulang di tengah level hanya menyelamatkan 25%', () => assert.equal(P.pulang(diPos()).bank, 50));
test('level terbuka berurutan, boss terbuka sejak awal', () => {
  assert.equal(P.terbuka(awal(), 'bumi-teluk'), true);
  assert.equal(P.terbuka(awal(), 'bumi-1'), false);
  assert.equal(P.terbuka(awal(), 'bumi-2'), false);
  assert.equal(P.terbuka(awal(), 'bumi-bos'), true);
  assert.equal(P.terbuka(awal({ selesai: ['bumi-1'] }), 'bumi-2'), true);
  assert.equal(P.terbuka(awal(), 'bumi-kota'), false, 'epilog menunggu boss');
  assert.equal(P.terbuka(awal({ selesai: ['bumi-bos'] }), 'bumi-kota'), true);
});
test('belanja tidak pernah membuat uang minus', () => {
  let s = awal({ bank: 500, inti: 1 });
  for (let i = 0; i < 40; i++) {
    for (const id of P.daftarStat) s = P.upgrade(s, id);
    for (const id of ['sel', 'asuransi', 'kacamata', 'slot'] as const) s = P.beliToko(s, id);
    s = P.berubah(s);
    assert.ok(s.bank >= 0);
  }
  const p = P.selesaiStage(P.mulaiLevel(awal(), 'bumi-teluk'), MODUL.magnet.harga - 1);
  assert.equal(P.beliModul(p, 'magnet'), p);
});
test('setelah Bumi tamat, upgrade menunggu dua stage, dan tiga stage setelah Mars', () => {
  const stage = (s: P.Simpanan, n: number) => { for (let i = 0; i < n; i++) s = P.selesaiStage(s.perjalanan ? s : P.mulaiLevel(s, 'bumi-teluk'), 0); return s; };
  const bumi = P.upgrade(P.upgrade(awal({ bank: 9999 }), 'meriam'), 'meriam'); assert.equal(bumi.stat.meriam, 2, 'di Bumi bebas'); assert.equal(stage(bumi, 3).uji, 0, 'stage Bumi sebelum tamat tidak ditabung');
  for (const [usai, tiap] of [[[], 2], [['mars'], 3]] as const) {
    let s = awal({ bank: 9999, tamat: true, usai: [...usai] }); assert.equal(P.bisaUpgrade(s, 'meriam'), false);
    s = stage(s, tiap - 1); assert.deepEqual([P.sisaUji(s), P.bisaUpgrade(s, 'meriam')], [1, false]);
    s = P.upgrade(stage(s, 1), 'meriam'); assert.deepEqual([s.stat.meriam, s.uji], [1, 0]); assert.equal(P.upgrade(s, 'meriam'), s);
  }
  const lama = JSON.parse(JSON.stringify(awal({ tamat: true }))); delete lama.uji; assert.equal(bacaSimpanan(JSON.stringify(lama))!.uji, 0, 'simpanan lama tetap terbaca');
});
test('berubah bentuk butuh upgrade, inti, dan serpih', () => {
  const siap = awal({ bank: 150, inti: 1, stat: { lambung: 1, reaktor: 1, meriam: 1, sirip: 1 } });
  assert.equal(P.berubah(siap).bentuk, 1);
  assert.equal(P.berubah({ ...siap, inti: 0 }).bentuk, 0);
  assert.equal(P.berubah({ ...siap, bank: 149 }).bentuk, 0);
});

test('Surat Telat: ketemu dulu, diantar sekali, upah masuk bank', () => {
  const kosong = awal(); assert.equal(P.antarSurat(kosong, 'bumi-teluk'), kosong);
  const s = P.antarSurat(P.temukanSurat(kosong, 'bumi-teluk'), 'bumi-teluk'); assert.equal(s.bank, 60); assert.equal(P.antarSurat(s, 'bumi-teluk'), s);
  assert.equal(P.temukanSurat(kosong, 'bumi-bos'), kosong, 'level tanpa surat');
});
test('lapak Togar hanya menjual modul dari level yang sudah tamat', () => {
  assert.deepEqual(P.modulLapak(awal()), []);
  const s = awal({ bank: 999, selesai: ['bumi-teluk'] }), b = P.beliAsing(s, 'magnet');
  assert.deepEqual([b.modul, b.dipasang, P.beliAsing(b, 'magnet') === b, P.beliAsing(s, 'cermin') === s], [['magnet'], ['magnet'], true, true]);
});
test('simpanan versi lama tetap terbaca', () => {
  const s = bacaSimpanan('{"versi":1,"bank":40,"prolog":true,"selesai":["bumi-1","bumi-2"],"toko":{"sel":1},"modul":["magnet"],"dipasang":["magnet"]}')!;
  assert.deepEqual([s.bank, s.toko.kacamata, s.surat, P.terbuka(s, 'bumi-2'), P.terbuka(s, 'bumi-kaldera')], [40, 0, [], true, true]);
});

test('simpanan bolak-balik tanpa berubah', () => {
  const s = P.ulangStage(P.hancur(diPos(), 40, 700));
  assert.deepEqual(bacaSimpanan(JSON.stringify(s)), s);
});
test('simpanan rusak tidak membuat game macet', () => {
  for (const t of ['', '{', 'null', '[]', '{"versi":99}']) assert.equal(bacaSimpanan(t), null);
  const aneh = bacaSimpanan('{"versi":1,"bank":-5,"bentuk":99,"stat":{"lambung":1e99},"modul":["palsu","magnet","constructor"],"dipasang":["pelat"],"toko":null,"perjalanan":{"level":"bumi-1","stage":77}}')!;
  assert.equal(aneh.bank, 0);
  assert.equal(aneh.bentuk, 3); // wujud terakhir
  assert.equal(aneh.stat.lambung, 5);
  assert.deepEqual(aneh.modul, ['magnet']);
  assert.deepEqual(aneh.dipasang, []);
  assert.equal(aneh.perjalanan!.stage, 2);
});
