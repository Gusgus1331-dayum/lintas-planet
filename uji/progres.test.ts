import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MODUL } from '../src/data/barang.ts';
import * as P from '../src/aturan/progres.ts';
import { bacaSimpanan } from '../src/aturan/simpanan.ts';

const awal = (ubah: Partial<P.Simpanan> = {}): P.Simpanan => ({ ...P.simpananBaru(), prolog: true, ...ubah });
/** Sampai pos kedua di level 1 dengan 200 serpih, lalu beli magnet. */
const diPos = () => P.beliModul(P.selesaiStage(P.mulaiLevel(awal(), 'bumi-1'), 200), 'magnet');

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
  const s = P.pakaiAsuransi(P.hancur({ ...diPos(), toko: { sel: 0, asuransi: 1, slot: 0 } }, 0, 700));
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
  assert.equal(s.bank, 140 + 10 + 20 + 90);
  const ulang = [0, 0, 0].reduce((a) => P.selesaiStage(a, 0), P.mulaiLevel(s, 'bumi-1'));
  assert.equal(ulang.bank - s.bank, Math.round(90 * 0.35), 'bonus mengulang lebih kecil');
});
test('pulang di tengah level hanya menyelamatkan 25%', () => assert.equal(P.pulang(diPos()).bank, 50));
test('level terbuka berurutan, boss terbuka sejak awal', () => {
  assert.equal(P.terbuka(awal(), 'bumi-1'), true);
  assert.equal(P.terbuka(awal(), 'bumi-2'), false);
  assert.equal(P.terbuka(awal(), 'bumi-bos'), true);
  assert.equal(P.terbuka(awal({ selesai: ['bumi-1'] }), 'bumi-2'), true);
});
test('belanja tidak pernah membuat uang minus', () => {
  let s = awal({ bank: 500, inti: 1 });
  for (let i = 0; i < 40; i++) {
    for (const id of P.daftarStat) s = P.upgrade(s, id);
    for (const id of ['sel', 'asuransi', 'slot'] as const) s = P.beliToko(s, id);
    s = P.berubah(s);
    assert.ok(s.bank >= 0);
  }
  const p = P.selesaiStage(P.mulaiLevel(awal(), 'bumi-1'), MODUL.magnet.harga - 1);
  assert.equal(P.beliModul(p, 'magnet'), p);
});
test('berubah bentuk butuh upgrade, inti, dan serpih', () => {
  const siap = awal({ bank: 150, inti: 1, stat: { lambung: 1, reaktor: 1, meriam: 1, sirip: 1 } });
  assert.equal(P.berubah(siap).bentuk, 1);
  assert.equal(P.berubah({ ...siap, inti: 0 }).bentuk, 0);
  assert.equal(P.berubah({ ...siap, bank: 149 }).bentuk, 0);
});

test('simpanan bolak-balik tanpa berubah', () => {
  const s = P.ulangStage(P.hancur(diPos(), 40, 700));
  assert.deepEqual(bacaSimpanan(JSON.stringify(s)), s);
});
test('simpanan rusak tidak membuat game macet', () => {
  for (const t of ['', '{', 'null', '[]', '{"versi":99}']) assert.equal(bacaSimpanan(t), null);
  const aneh = bacaSimpanan('{"versi":1,"bank":-5,"bentuk":99,"stat":{"lambung":1e99},"modul":["palsu","magnet","constructor"],"dipasang":["pelat"],"toko":null,"perjalanan":{"level":"bumi-1","stage":77}}')!;
  assert.equal(aneh.bank, 0);
  assert.equal(aneh.bentuk, 2);
  assert.equal(aneh.stat.lambung, 5);
  assert.deepEqual(aneh.modul, ['magnet']);
  assert.deepEqual(aneh.dipasang, []);
  assert.equal(aneh.perjalanan!.stage, 2);
});
