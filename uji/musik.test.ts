import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAFTAR } from '../prototipe/daftar.ts';
import { LAGU as BUMI } from '../src/data/lagu.ts';
import type { DefLagu } from '../src/data/lagu.ts';
import { TOKOH } from '../src/data/tokoh.ts';
import type { IdLagu, Pembicara } from '../src/data/tipe.ts';
import { ALAT, bacaAkor, naikTangga, nadaBas, susun } from '../src/tampilan/musik.ts';
import { iramaBicara, jedaHuruf, nadaBicara } from '../src/tampilan/suara.ts';

/** Lagu planet prototipe ikut diperiksa. */
const LAGU = Object.assign({ ...BUMI }, ...DAFTAR.map((p) => p.lagu)) as Record<IdLagu, DefLagu>, ids = Object.keys(LAGU) as IdLagu[], siapa = Object.keys(TOKOH) as Exclude<Pembicara, ''>[];
test('tiap lagu lengkap: ada dasar yang enak sendirian, melodi, hiasan, dan bagian ramai', () => {
  assert.equal(Object.keys(BUMI).length, 35); // 18 lagu Bumi dan 17 lagu Mars
  for (const id of ids) {
    const L = LAGU[id], semua = [...L.drum, ...L.bas, ...L.iring, ...L.petik, ...L.nada];
    assert.ok(L.bas.some((b) => b[0] === 0) && [...L.iring, ...L.petik, ...L.nada].some((b) => b[0] === 0), `${id}: lapis dasarnya kosong`);
    assert.ok(L.nada.some((b) => b[0] === 1), `${id}: tidak ada melodi`);
    for (const l of [2, 3]) assert.ok(id === 'jatuh' || semua.some((b) => b[0] === l), `${id}: lapis ${l} kosong`);
  }
  for (const id of ['panen', 'sipir', 'purnama'] as const) assert.ok([...LAGU[id].drum, ...LAGU[id].iring].filter((b) => b[0] === 4).length >= 2, `${id}: fase dua tidak terasa`);
});
test('panjang pola cocok dengan bar, dan putarannya cocok dengan putaran akor', () => {
  for (const id of ids) {
    const L = LAGU[id], per = L.bar * 4, akor = L.akor.split(' ').length;
    for (const [, alat, kuat, pola] of [...L.drum, ...L.bas, ...L.iring, ...L.petik, ...L.nada]) {
      const bar = pola.split(' '); assert.ok(kuat > 0 && kuat <= 2, `${id} ${alat}: kuat ${kuat}`);
      assert.ok(akor % bar.length === 0 || bar.length % akor === 0, `${id} ${alat}: ${bar.length} bar, akornya ${akor}`);
      for (const b of bar) assert.equal(per % b.length, 0, `${id} ${alat}: "${b}"`);
    }
  }
});
test('semua nada dalam rentang yang enak didengar', () => {
  for (const id of ids) {
    const L = LAGU[id], akor = L.akor.split(' ').map(bacaAkor), dalam = (m: number, a: number, b: number, apa: string) => assert.ok(m >= a && m <= b, `${id} ${apa}: ${m}`), isi = (p: string) => [...p].filter((h) => /[^ .\-]/.test(h));
    for (const [, alat, , p] of L.nada) for (const h of isi(p)) dalam(naikTangga(L, parseInt(h, 36)), 48, 88, alat);
    for (const [, alat, , p] of L.bas) for (const h of isi(p)) for (const a of akor) dalam(nadaBas(h, a, ALAT[alat].rendah!), 27, 57, alat);
    for (const [, alat, , p] of L.petik) for (const h of isi(p)) for (const a of akor) { const s = susun(a, ALAT[alat].rendah!), i = parseInt(h, 36) - 1; dalam(s[i % s.length]! + 12 * Math.floor(i / s.length), 48, 108, alat); }
  }
});
test('kalimat yang sama selalu berbunyi sama, dan tiap tokoh punya suara sendiri', () => {
  const kalimat = 'Kamu selalu bawa dua roti, ya. Satu buat siapa?', lagu = (s: Exclude<Pembicara, ''>) => [...kalimat].map((h, i) => nadaBicara(s, h, i));
  for (const s of siapa) {
    assert.deepEqual(lagu(s), lagu(s));
    for (const m of lagu(s)) assert.ok(Number.isInteger(m) && m >= 30 && m <= 84, `${s}: ${m}`);
    assert.ok(jedaHuruf(s, 'a') === iramaBicara(s) && jedaHuruf(s, ',') > jedaHuruf(s, 'a') && jedaHuruf(s, '.') > jedaHuruf(s, ','), s);
  }
  assert.equal(new Set(siapa.map((s) => JSON.stringify([TOKOH[s].suara, TOKOH[s].tempo]))).size, siapa.length);
  assert.equal(new Set(lagu('Sipir')).size, 1); // satu nada, seperti stempel
});
