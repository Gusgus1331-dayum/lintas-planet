// Aturan yang cuma ada di Mars. Prototipenya punya tes sendiri di mars.test.ts.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AMARAH, batasPanas, sedangMacet, tambahAmarah } from '../src/aturan/amarah.ts';
import { buatBahaya, kenaBahaya, titikLampu, xLindung } from '../src/aturan/bahaya.ts';
import * as P from '../src/aturan/progres.ts';
import { bacaSimpanan } from '../src/aturan/simpanan.ts';
import { BATAS, DIAM, adalahRintangan, buatDunia, langkah, mengancam, seragamTampak, selaRintangan, tamengTurun } from '../src/aturan/simulasi.ts';
import type { Dunia, JenisKejadian, Masukan } from '../src/aturan/simulasi.ts';
import { KOMANDO, KOMPOR, PENJAGA_MARS, SUSTER } from '../src/data/bos.ts';
import { LAGU } from '../src/data/lagu.ts';
import { MARS } from '../src/data/mars.ts';
import { FRASA } from '../src/data/pola.ts';
import type { DefBos, DefStage } from '../src/data/tipe.ts';
import { kapalUji, mainkan, rata } from './bantu.ts';

const dasar = MARS.level[0]!.stage[0]!, kosong: DefStage = { ...dasar, isi: {}, pola: [] }, kuat = { ...rata(4), bentuk: 2 };
const semua = MARS.level.flatMap((l) => l.stage.map((s) => ({ l, s })));
/** Maju sekian ketukan. Mengembalikan semua kejadian di jalan. */
function maju(d: Dunia, ketuk: number, m: Partial<Masukan> = {}): JenisKejadian[] {
  const akhir = d.ketuk + ketuk, ada: JenisKejadian[] = [];
  while (d.ketuk < akhir && d.hasil === 'jalan') { langkah(d, { ...DIAM, ...m }); ada.push(...d.kejadian.map((k) => k.jenis)); d.kejadian.length = 0; }
  return ada;
}
/** Boss tanpa serangan, sudah siap bertarung. */
function lawan(bos: DefBos, ubah: Parameters<typeof kapalUji>[0] = kuat): Dunia {
  const f = { acak: ['lega'], tutup: 'lega' }, d = buatDunia({ ...kosong, panjang: 0, bos: { ...bos, fase: [{ ...bos.fase[0], ...f }, { ...bos.fase[1], ...f }, ...(bos.fase[2] ? [{ ...bos.fase[2], ...f }] as const : [])] as unknown as DefBos['fase'] } }, kapalUji(ubah));
  while (d.bos?.keadaan !== 'tempur') { langkah(d, DIAM); assert.ok(d.waktu < 20, 'boss tidak pernah siap'); }
  d.kejadian.length = 0; return d;
}
const tembakBos = (d: Dunia, rupa: 'stempel' | 'balas' | 'paket' = 'stempel', b = d.bos!) => { d.peluru.push({ x: b.x, y: b.y, z: b.z - b.def.radius - 1, vx: 0, vy: 0, vz: 120, r: 0.4, rusak: 100, kawan: true, rupa }); const n = b.nyawa; for (let i = 0; i < 6; i++) langkah(d, DIAM); return n - b.nyawa; };

test('amarah cuma ada di Mars', () => {
  for (const { s } of semua) assert.equal(s.amarah, true, s.nama);
  assert.equal(buatDunia({ ...kosong, amarah: false }, kapalUji()).amarah, null);
});
test('kena bikin marah, diam bikin reda, dan Panas mulai di batasnya', () => {
  const d = buatDunia(kosong, kapalUji()), a = d.amarah!;
  tambahAmarah(d, AMARAH.kena); assert.equal(a.tingkat, 'Tenang'); tambahAmarah(d, AMARAH.kena); assert.equal(a.tingkat, 'Panas');
  maju(d, AMARAH.sabar + 6); assert.ok(a.nilai < AMARAH.kena * 2 - 12, `masih ${a.nilai}`); assert.equal(a.tingkat, 'Tenang');
  assert.equal(batasPanas(kapalUji({ modul: ['sumbu'], dipasang: ['sumbu'] })), AMARAH.sumbu);
});
test('meledak lamanya tetap, sel pulih terkunci, lalu tenaganya habis', () => {
  const d = buatDunia(kosong, kapalUji()); d.nyawa = 50; tambahAmarah(d, 200);
  assert.ok(maju(d, 0.2).includes('meledak')); const sel = d.sel; maju(d, 1, { pulih: true }); assert.equal(d.sel, sel, 'sel terpakai waktu meledak');
  assert.ok(maju(d, AMARAH.ledak).includes('habis')); assert.ok(d.tenaga < d.kapal.tenagaMaks * 0.4); assert.notEqual(d.amarah!.tingkat, 'Meledak');
});
test('hindaran tepat waktu Panas melempar tembakan balik yang menembus zirah', () => {
  const d = buatDunia(kosong, kapalUji()); tambahAmarah(d, 60);
  d.peluru.push({ x: 0, y: 0, z: 6, vx: 0, vy: 0, vz: -60, r: 1, rusak: 10, kawan: false }); langkah(d, { ...DIAM, hindar: true });
  assert.ok(d.kejadian.some((k) => k.jenis === 'balas')); assert.ok(d.amarah!.nilai < 60); assert.equal(d.nyawa, d.kapal.nyawaMaks);
  for (const bos of [KOMPOR, KOMANDO]) { const w = lawan(bos); assert.ok(tembakBos(w, 'balas') >= 100, bos.nama); }
});
test('badai mengisi pasir, berhenti menembak membersihkannya', () => {
  const badai = (x: number, ubah = {}) => { const d = buatDunia(kosong, kapalUji(ubah)); d.nyawa = d.kapal.nyawaMaks = 1e6; d.x = x; d.bahaya.push(buatBahaya(99, 'badai', 0, 3, { x: 8, lama: 6 })); while (d.ketuk < 3) langkah(d, DIAM); return d; };
  const luar = badai(-10); assert.ok(maju(luar, 5, { tembak: true }).includes('macet')); assert.ok(luar.amarah!.macet);
  assert.deepEqual([4, 5, 6, 7].map((k) => sedangMacet({ ...luar, ketuk: k + 0.5 })), [false, false, false, true]); assert.ok(maju(luar, AMARAH.bersih + 0.5).includes('bersih')); assert.equal(luar.amarah!.macet, false);
  assert.ok(!maju(badai(8), 5).includes('macet'), 'macet di balik perlindungan');
  assert.ok(!maju(badai(-10, { modul: ['saringan'], dipasang: ['saringan'] }), 5).includes('macet'), 'saringannya tidak berguna');
});
test('Pipit Baja dan Pelat Piring menahan pukulan', () => {
  for (const [ubah, n] of [[{ bentuk: 3 }, 1], [{ bentuk: 3, modul: ['piring'], dipasang: ['piring'] }, 2], [{ bentuk: 2 }, 0]] as const) {
    const d = buatDunia(kosong, kapalUji(ubah as Partial<P.Simpanan>)); assert.equal(d.perisai, n);
    for (let i = 0; i < n; i++) { d.kebal = 0; d.peluru.push({ x: 0, y: 0, z: 0.5, vx: 0, vy: 0, vz: -30, r: 3, rusak: 40, kawan: false }); maju(d, 0.3); }
    assert.equal(d.nyawa, d.kapal.nyawaMaks); assert.equal(d.perisai, 0);
  }
});
test('tameng menahan dua ketukan, seragam cuma ada di ketukan genap', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((k) => tamengTurun(k + 0.5)), [false, false, true, true, false]);
  assert.deepEqual([0, 1, 2].map((k) => seragamTampak({ pola: 0 }, k + 0.5)), [true, false, true]); assert.ok(seragamTampak({ pola: 2 }, 1.5), 'yang menerjang harus kelihatan');
});

test('Kompor memantulkan tembakan sampai dia ambil napas', () => {
  const d = lawan(KOMPOR); assert.equal(tembakBos(d), 0); assert.ok(d.bahaya.some((b) => b.jenis === 'pantul')); assert.ok(d.amarah!.nilai > 0);
  assert.ok(tembakBos(d, 'paket') > 0, 'Paket Kilat ikut mental');
  d.bahaya = [buatBahaya(98, 'rehat', Math.floor(d.ketuk), 0, { lama: 6, teks: 'x' })]; langkah(d, DIAM); assert.ok(tembakBos(d) > 100, 'celahnya tidak kritis');
});
test('pelat Komando menahan sebagian, Suster menahan yang gelisah', () => {
  assert.ok(Math.abs(tembakBos(lawan(KOMANDO)) - 100 * KOMANDO.zirah!) < 1e-6);
  const d = lawan(SUSTER); assert.ok(Math.abs(tembakBos(d) - 100) < 1e-6); d.amarah!.nilai = 60; maju(d, 0.05); assert.ok(Math.abs(tembakBos(d) - 100 * SUSTER.gelisah!) < 1e-6);
});
test('fase kedua ganti lagu, temponya ikut, dan tidak ada serangan lama yang tersisa', () => {
  for (const bos of [KOMPOR, KOMANDO, SUSTER]) {
    const d = lawan(bos); d.bahaya.push(buatBahaya(97, 'antena', Math.floor(d.ketuk), 6, { x: 0 })); d.bos!.nyawa = bos.hp * 0.4; langkah(d, DIAM);
    const lagu = bos.fase[1].lagu!; assert.equal(d.lagu, lagu); assert.equal(d.spb, 60 / LAGU[lagu].bpm); assert.ok(LAGU[lagu].bpm > LAGU[bos.lagu].bpm, `${bos.nama} tidak makin cepat`);
    assert.ok(d.ketuk < 0 && !d.bahaya.some((b) => b.id === 97));
  }
});
test('Fobos dan Deimos: yang tersisa ganti lagu, dan menang baru kalau dua-duanya jatuh', () => {
  for (const [jatuh, sisa, lagu] of [['bos', 'deimos', 'deimos'], ['kembar', 'fobos', 'fobos']] as const) {
    const d = lawan(PENJAGA_MARS); d[jatuh]!.nyawa = 0; assert.ok(maju(d, 0.05).includes('tumbang'));
    assert.equal(d.hasil, 'jalan'); assert.equal(d.kembar, null); assert.equal(d.bos!.def.id, sisa); assert.equal(d.lagu, lagu);
    d.bos!.nyawa = 0; maju(d, 0.05); assert.equal(d.hasil, 'menang');
  }
});
test('laras Deimos bisa dipancing kena Fobos', () => {
  const d = lawan(PENJAGA_MARS), n = d.bos!.nyawa; d.bahaya.push(buatBahaya(96, 'laras', Math.floor(d.ketuk) + 1, 0.5, { x: d.bos!.x, aba: 1.5 })); d.nyawa = 1e6;
  assert.ok(maju(d, 2).includes('salahTembak')); assert.ok(d.bos!.nyawa < n);
});

test('bahaya yang bergerak berhenti sebentar di tiap ketukan, dan tempat amannya tetap di dalam arena', () => {
  for (const [id, f] of Object.entries(FRASA)) for (const [j, t, o] of f.isi) if (j === 'barisan' || j === 'lampu' || j === 'badai') for (const cermin of [1, -1] as const) {
    const b = buatBahaya(1, j, 0, t, o, cermin);
    for (let k = b.t; k < b.t + b.lama; k += 0.25) { const [x, y]: readonly [number, number] = j === 'lampu' ? titikLampu(b, k) : [xLindung(b, k), 0]; assert.ok(Math.abs(x) <= BATAS.x && Math.abs(y) <= BATAS.y, `${id}: tempat amannya di luar arena (${x.toFixed(1)}, ${y.toFixed(1)})`); assert.ok(!kenaBahaya(b, x, y, 0, k), `${id}: tengahnya tidak aman`); }
  }
});
test('pemain yang diam saja kalah di semua stage Mars yang berbahaya', () => {
  for (const { s } of semua) if (!s.tenang) { const d = buatDunia(s, kapalUji(kuat)); while (d.hasil === 'jalan' && d.waktu < 300) langkah(d, DIAM); assert.equal(d.hasil, 'kalah', s.nama); }
});
test('stage tenang tidak melukai, dan pembukanya tidak bisa bikin kalah', () => {
  const p = buatDunia(MARS.prolog.stage, kapalUji()); while (p.hasil === 'jalan') langkah(p, DIAM); assert.equal(p.hasil, 'menang');
  for (const { s } of semua) if (s.tenang) { const d = mainkan(s, kuat, 1); assert.deepEqual([d.hasil, d.nyawa], ['menang', d.kapal.nyawaMaks], s.nama); }
});
test('di Mars selalu ada celah untuk lewat', () => {
  for (const { s } of semua) for (let benih = 1; benih <= 3; benih++) {
    const d = buatDunia(s, kapalUji(), { benih });
    while (d.hasil === 'jalan' && d.waktu < 60) {
      d.nyawa = 100; langkah(d, DIAM);
      const dekat = d.musuh.filter((m) => adalahRintangan(m.jenis) && m.z > -2 && m.z < 2), jatuh = d.bahaya.filter((b) => mengancam(b) && d.ketuk > b.t - 0.1 && d.ketuk < b.t + b.lama); if (!dekat.length && !jatuh.length) continue;
      let ada = false;
      for (let x = -BATAS.x; x <= BATAS.x && !ada; x++) for (let y = -BATAS.y; y <= BATAS.y && !ada; y++) ada = dekat.every((m) => selaRintangan(m, x, y) > 1.5) && jatuh.every((b) => !kenaBahaya(b, x, y, 0.3, d.ketuk));
      assert.ok(ada, `${s.nama}: buntu di jarak ${d.jarak.toFixed(0)}`);
    }
  }
});

const tamatBumi = (ubah: Partial<P.Simpanan> = {}): P.Simpanan => ({ ...P.simpananBaru(), prolog: true, tamat: true, ...ubah });
test('Mars terbuka setelah Bumi tamat, dan pembukanya cuma sekali', () => {
  assert.equal(P.planetTerbuka({ ...P.simpananBaru(), prolog: true }, 'mars'), false); assert.equal(P.planetTerbuka(tamatBumi(), 'mars'), true);
  const s = P.pindahPlanet(tamatBumi(), 'mars'); assert.equal(s.planet, 'mars'); assert.equal(P.sudahTiba(s, 'mars'), false); assert.equal(P.sudahTiba(P.catatTiba(s, 'mars'), 'mars'), true);
});
test('peta Mars bercabang: satu cabang cukup untuk ke Pawai', () => {
  const s = P.catatTiba(tamatBumi(), 'mars'), buka = (selesai: string[]) => MARS.level.filter((l) => P.terbuka({ ...s, selesai }, l.id)).map((l) => l.id);
  assert.deepEqual(buka([]), ['mars-gerbang', 'mars-bos']); assert.deepEqual(buka(['mars-gerbang']), ['mars-gerbang', 'mars-karat', 'mars-bangkai', 'mars-bos']);
  for (const cabang of ['mars-karat', 'mars-bangkai']) assert.ok(buka(['mars-gerbang', cabang]).includes('mars-pawai'));
  assert.ok(buka(['mars-bos']).includes('mars-senja'));
});
test('pilihan Jali ditanya sekali, risikonya nyata, dan jawabannya mengubah penutup', () => {
  const s = P.catatTiba(tamatBumi(), 'mars'), p = P.pilihanDi(s, 'mars-bangkai', 2)!; assert.ok(p); assert.equal(P.pilihanDi(s, 'mars-bangkai', 1), null);
  const tolong = P.jawab(s, p, 'tolong'), kejar = P.jawab(s, p, 'kejar'); assert.equal(P.pilihanDi(tolong, 'mars-bangkai', 2), null);
  assert.equal(P.nyawaAwal(tolong, 'mars-bangkai', 2), 0.5); assert.equal(P.nyawaAwal(kejar, 'mars-bangkai', 2), 1); assert.equal(P.nyawaAwal(tolong, 'mars-bangkai', 1), 1);
});
test('simpanan Bumi yang lama terbaca, yang aneh dibuang, dan yang baru utuh', () => {
  const lama = bacaSimpanan('{"versi":1,"prolog":true,"tamat":true,"bank":500,"bentuk":2,"stat":{"lambung":5,"reaktor":5,"meriam":4,"sirip":3},"selesai":["bumi-1","bumi-bos"]}')!;
  assert.deepEqual([lama.planet, lama.tiba, lama.usai, lama.pilih, lama.nilai, lama.bank, lama.bentuk], ['bumi', [], [], {}, {}, 500, 2]); assert.ok(P.planetTerbuka(lama, 'mars'));
  const aneh = bacaSimpanan('{"versi":1,"planet":"pluto","tiba":["mars","x"],"pilih":{"jali":"terbang","y":"z"},"nilai":{"mars-gerbang/0":9,"mars-gerbang/77":2}}')!;
  assert.equal(aneh.planet, 'bumi'); assert.deepEqual(aneh.tiba, ['mars']); assert.deepEqual(aneh.pilih, {}); assert.ok((aneh.nilai['mars-gerbang/0'] ?? 0) <= 3 && !('mars-gerbang/77' in aneh.nilai));
  const s = P.catatNilai(P.catatTiba(tamatBumi(), 'mars'), 'mars-gerbang', 0, 3); assert.deepEqual(bacaSimpanan(JSON.stringify(s)), s);
});
test('bintang: selesai, nyawa cukup, lagu penuh, dan nilainya tidak pernah turun', () => {
  assert.deepEqual([P.hitungNilai(0.1, 0), P.hitungNilai(0.6, 0), P.hitungNilai(0.59, 3), P.hitungNilai(1, 3)], [1, 2, 2, 3]);
  const s = P.catatNilai(tamatBumi(), 'mars-gerbang', 0, 3); assert.equal(P.catatNilai(s, 'mars-gerbang', 0, 1), s);
});
