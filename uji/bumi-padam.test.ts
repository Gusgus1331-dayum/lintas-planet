// Mekanik khas Bumi Padam. Yang berlaku untuk semua planet ada di prototipe.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LAMPU, TIDUR, abaGelap, dipancing, kuatTembak, menempel } from '../prototipe/bumi-padam/lampu.ts';
import { BUMI_PADAM, reguBubar } from '../prototipe/bumi-padam/planet.ts';
import { GERHANA, longgar } from '../prototipe/bumi-padam/purnama.ts';
import { BELOKAN, LAMPION } from '../prototipe/bumi-padam/rute.ts';
import { TANPA, buatBot } from '../prototipe/inti/bot.ts';
import { HARGA, buatLaga, langkahLaga, serang } from '../prototipe/inti/laga.ts';
import type { Bekal, Laga } from '../prototipe/inti/laga.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import type { Masukan } from '../src/aturan/simulasi.ts';
import { DT } from '../src/aturan/tetap.ts';
import { BUMI } from '../src/data/bumi.ts';
import { FRASA } from '../src/data/pola.ts';

const babak = (id: string) => daftarBabak(BUMI_PADAM).find((b) => b.id === id)!;
/** Maju tanpa serangan terjadwal, supaya yang diuji cuma satu hal. */
const maju = (d: Laga, ketukan: number, m: Masukan = TANPA, tiap?: () => void) => { const k = d.ketuk + ketukan; while (d.ketuk < k && d.hasil === 'jalan') { d.antre.length = 0; d.ujung = 1e6; tiap?.(); langkahLaga(d, m); } };
const kosong = (id: string, bekal: Bekal = {}) => { const d = buatLaga(BUMI_PADAM, babak(id), 1, bekal); while (d.ketuk < 0.1) langkahLaga(d, TANPA); d.serangan = []; d.khas.kawanan = 0; maju(d, 0.1); return d; };
const Q: Masukan = { ...TANPA, kilat: true }, TEMBAK: Masukan = { ...TANPA, tembak: true }, tekan = (d: Laga) => { maju(d, 0.01, Q); };

test('Bumi Padam: belokan dan lampionnya sama dengan jalan pulang di Bumi', () => {
  const stage = BUMI.level.find((l) => l.stage.some((x) => x.nama === 'Malam Suar'))!.stage, tikung = (n: string) => stage.find((x) => x.nama === n)!.pola!.map((f) => (FRASA[f]!.isi.find(([j]) => j === 'tikung')?.[2] as { f?: number[] } | undefined)?.f ?? [0, 0]);
  assert.deepEqual(BELOKAN.map((f) => [...f]), ['Pulang Lewat Awan', 'Malam Suar', 'Tamu di Lampu'].flatMap(tikung));
  assert.deepEqual(LAMPION.map((l) => [...l]), stage.find((x) => x.nama === 'Malam Suar')!.antar!.map((a) => [a.x, a.y]));
});
test('Bumi Padam: lampu menyala mendatangkan kawanan, lampu mati mengusirnya', () => {
  const d = kosong('sayap'); maju(d, 4); assert.ok(d.khas.kawanan! > 25 && d.khas.kawanan! < 40); tekan(d); const isi = d.khas.kawanan!; maju(d, 1.5); assert.ok(d.khas.kawanan! < isi - 15);
  assert.ok(kuatTembak(d) < 0.55); tekan(d); maju(d, 1.2); assert.ok(kuatTembak(d) > 0.98);
});
test('Bumi Padam: laron yang belum mengunci kehilangan jejak saat lampu mati, dan menerjang bekas cahayanya', () => {
  const d = kosong('sayap'); d.x = 5; serang(d, 'laron', { x: 'kamu', y: 'kamu' }); maju(d, 0.5); tekan(d); const s = d.serangan[0]!, x = s.x; assert.ok(s.terkunci); assert.equal(d.khas.sesat, 1);
  maju(d, 3, { ...TANPA, x: -1 }); assert.equal(s.x, x); assert.equal(d.nyawa, 100);
});
test('Bumi Padam: laron yang hinggap memperlambat dan meredupkan, lepas dua ketukan setelah hinggap kalau lampunya mati', () => {
  const d = kosong('sayap'); d.khas.mati = 1; maju(d, 5); serang(d, 'laron', { x: d.x, y: d.y }); maju(d, 3.1); assert.equal(menempel(d), 1); assert.ok(d.pengali.laju < 1);
  maju(d, LAMPU.tempel.lepas - 0.5); assert.equal(menempel(d), 1, 'dihitung sejak hinggap, bukan sejak lampu mati'); maju(d, 0.6); assert.equal(menempel(d), 0);
});
test('Bumi Padam: badan penuh laron digigit selama lampunya menyala', () => {
  const d = kosong('sayap'); d.khas.tempel = 3; maju(d, 4.2); assert.ok(d.nyawa < 95); assert.equal(d.sebab, 'kerubut'); tekan(d); const n = d.nyawa; maju(d, 3); assert.equal(d.nyawa, n); assert.equal(menempel(d), 0);
});
test('Bumi Padam: terlalu lama gelap juga melukai, kecuali di antara kawanan yang tidur', () => {
  const d = kosong('sayap'); tekan(d); maju(d, LAMPU.raba.tahan - 0.5); assert.equal(d.nyawa, 100); maju(d, 3); assert.ok(d.nyawa < 100); assert.equal(d.sebab, 'serempet'); tekan(d); const n = d.nyawa; maju(d, 2); assert.equal(d.nyawa, n);
  const t = kosong('sayap'); tekan(t); const k = t.ketuk + 20; while (t.ketuk < k) { t.ujung = 1e6; t.antre = [{ nama: TIDUR, celah: undefined, awal: 0, akhir: 1e6, ucap: [] }]; langkahLaga(t, TANPA); } assert.equal(t.nyawa, 100);
});
test('Bumi Padam: tiang lampu yang ditembak memancing kawanan', () => {
  const d = kosong('sayap'); d.khas.kawanan = 60; d.x = 0; d.y = -2; serang(d, 'tiang', { x: 0, y: -2 }); maju(d, 4, TEMBAK); assert.equal(d.khas.tiang, 1); assert.ok(dipancing(d)); assert.ok(d.khas.kawanan! < 60); assert.equal(d.nyawa, 100);
});
test('Bumi Padam: yang tidur, yang ingat Merkurius, dan tudung mengubah laju kawanan', () => {
  const laju = (bekal: Bekal) => { const d = kosong('sayap', bekal), a = d.khas.kawanan!; maju(d, 3); return (d.khas.kawanan! - a) / 3; }, biasa = laju({});
  assert.ok(Math.abs(laju({ semua: { merkurius: 'habisi' } }) / biasa - LAMPU.ingat) < 0.05); assert.ok(Math.abs(laju({ menang: ['upacara'] }) / biasa - LAMPU.tudung) < 0.05);
});
test('Bumi Padam: lampu kota yang menyala membuat kawanan tetap datang walau lampu mati', () => {
  const naik = (jejak: string) => { const d = kosong('festival', { jejak }); d.khas.kawanan = 30; tekan(d); maju(d, 2); return d.khas.kawanan! - 30; }; assert.ok(naik('nyalakan') > 5); assert.ok(naik('gelap') < -20);
});
test('Bumi Padam: serangan terlihat lebih lambat dalam gelap, tapi tempat aman yang jauh tetap terlihat penuh', () => {
  for (const [id, s] of Object.entries(BUMI_PADAM.serangan)) { const a = abaGelap(s); assert.ok(a >= 1.5 && a <= s.aba, id); if (s.bentuk === 'cincin' || s.bentuk === 'sisi') assert.equal(a, s.aba, id); }
});
test('Bumi Padam: kejaran tidak pernah menumpuk dengan cincin atau separuh layar', () => {
  for (const id of ['sayap', 'festival', 'gerhana']) for (let i = 1; i <= 3; i++) {
    const d = buatLaga(BUMI_PADAM, babak(id), i, { jejak: 'nyalakan', semua: { merkurius: 'habisi' } }), bot = buatBot('santai', i);
    while (d.hasil === 'jalan') { langkahLaga(d, bot(d)); d.nyawa = 100; if (d.waktu > 150) break; for (const s of d.serangan) if ((s.id === 'laron' || s.id === 'jerit') && s.ikutX && s.tampil) for (const c of d.serangan) if (c !== s && (c.def.bentuk === 'cincin' || c.def.bentuk === 'sisi')) assert.ok(s.t <= c.t - 2 || s.t >= c.t + c.def.lama + 1, `${id}: ${s.id}@${s.t} dan ${c.id}@${c.t}`); }
  }
});
test('Bumi Padam: Regu Upacara rapi hampir tidak tergores, dan bubar kalau kawanan sampai', () => {
  const d = kosong('upacara'), l = d.lawan[0]!, hp = l.hp; maju(d, 1); assert.equal(l.hp, hp); d.khas.kawanan = 99.9; maju(d, 0.5); assert.ok(reguBubar(d)); assert.ok(d.celah); assert.ok(hp - l.hp >= 90);
  d.serangan = []; maju(d, 5); assert.ok(!reguBubar(d)); assert.equal(menempel(d), 3, 'lampu yang masih menyala saat barisannya rapi lagi dihinggapi semuanya');
});
test('Bumi Padam: menembak badan Purnama tidak melukainya, dan membuatnya menjerit', () => {
  const d = kosong('gerhana'), l = d.lawan[0]!, hp = l.hp, kena = () => d.babak.saatTembakan!(d, l); for (let i = 0; i < 3; i++) assert.equal(kena(), false); assert.equal(l.hp, hp); maju(d, 0.1); assert.equal(d.khas.jerit, 1); assert.ok(d.serangan.some((s) => s.id === 'jerit'));
  d.babak.saatTembakan!(d, d.lawan[1]!); assert.ok(l.hp < hp && l.hp >= hp - HARGA.rusakTembak * 1.01); d.khas.isi1 = GERHANA.tabah; d.babak.saatTembakan!(d, d.lawan[1]!); maju(d, 0.1); assert.ok(d.lawan[1]!.tumbang); maju(d, GERHANA.balik + 0.2); assert.ok(!d.lawan[1]!.tumbang);
});
test('Bumi Padam: Purnama yang menerjang cahaya kosong kehilangan kawanannya sebentar', () => {
  const coba = (padam: boolean) => { const d = kosong('gerhana'); d.fase = 1; serang(d, 'terjang', { x: 'kamu' }); maju(d, 2.5); if (padam) tekan(d); maju(d, 1.2); const x = d.serangan[0]!.x > 0 ? -12 : 12; maju(d, 3.2, TANPA, () => { d.x = x; }); return d; };
  const a = coba(true), b = coba(false); assert.ok(longgar(a)); assert.ok(!longgar(b)); assert.ok(a.khas.jarak1! > b.khas.jarak1! + 2);
});
test('Bumi Padam: lampu yang dibiarkan menyala atau mati terus selalu kalah, sejago apa pun', () => {
  const asli = BUMI_PADAM.akal!, ketukBaru = (d: Laga) => Math.floor(d.ketuk) !== Math.floor(d.ketuk - DT / d.spb);
  for (const mati of [false, true]) for (const b of daftarBabak(BUMI_PADAM)) if (!b.aman) for (const jejak of b.id === 'festival' ? ['gelap', 'nyalakan'] : ['gelap']) {
    let menang = 0; for (let i = 1; i <= 10; i++) { const d = buatLaga({ ...BUMI_PADAM, akal: (l, m, p) => ({ ...asli(l, m, p), kilat: !!l.khas.mati !== mati && ketukBaru(l) }) }, b, i, { jejak }), bot = buatBot('jago', i); while (d.hasil === 'jalan' && d.waktu < 300) { langkahLaga(d, bot(d)); d.kejadian.length = 0; } menang += +(d.hasil === 'menang'); }
    assert.ok(menang <= 1, `${b.id}, lampu ${mati ? 'mati' : 'nyala'} terus: menang ${menang} dari 10`);
  }
});
