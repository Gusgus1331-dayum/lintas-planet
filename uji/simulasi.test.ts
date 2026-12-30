import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLANET } from '../src/data/planet.ts';
import { BATAS, DIAM, JARI_CELAH, adalahRintangan, buatDunia, langkah, laserMenyala, selaRintangan, susunJadwal } from '../src/aturan/simulasi.ts';
import type { DefStage } from '../src/data/tipe.ts';
import { kapalUji, mainkan, rata } from './bantu.ts';

const l1 = PLANET[0].level[0], bos = PLANET[0].level.find((l) => l.bos), st = l1!.stage[0]!, stBos = bos!.stage[0]!;
const persenMenang = (n: number, stage: typeof st, r: Parameters<typeof mainkan>[1]) => {
  let m = 0;
  for (let i = 1; i <= n; i++) if (mainkan(stage, r, i).hasil === 'menang') m++;
  return m / n * 100;
};

test('tata letak stage selalu sama', () => assert.deepEqual(susunJadwal(st), susunJadwal(st)));
test('semua musuh muncul di dalam batas terbang', () => {
  for (const p of PLANET) for (const l of p.level) for (const s of l.stage) for (const j of susunJadwal(s)) {
    assert.ok(Math.abs(j.x) <= BATAS.x && Math.abs(j.y) <= BATAS.y && j.jarak < s.panjang, `${s.nama}: musuh di luar batas`);
  }
});
test('kapal tidak bisa keluar batas', () => {
  const d = buatDunia({ ...st, isi: {} }, kapalUji());
  for (let i = 0; i < 300; i++) langkah(d, { ...DIAM, x: 1, y: 1, hindar: true });
  assert.deepEqual([d.x, d.y], [BATAS.x, BATAS.y]);
});
test('menghindar membuat kebal sebentar', () => {
  const coba = (hindar: boolean) => {
    const d = buatDunia({ ...st, isi: {} }, kapalUji());
    d.peluru.push({ x: 0, y: 0, z: 2, vx: 0, vy: 0, vz: -60, r: 50, rusak: 10, kawan: false });
    for (let i = 0; i < 6; i++) langkah(d, { ...DIAM, hindar: hindar && i === 0 });
    return d.nyawa;
  };
  assert.equal(coba(false), 90);
  assert.equal(coba(true), 100);
});
test('tenaga habis membuat kapal lelah, lalu pulih', () => {
  const d = buatDunia({ ...st, isi: {} }, kapalUji());
  for (let i = 0; i < 400 && !d.lelah; i++) langkah(d, { ...DIAM, tembak: true });
  assert.equal(d.lelah, true);
  for (let i = 0; i < 120; i++) langkah(d, DIAM);
  assert.equal(d.lelah, false);
});
test('bangkai dari kegagalan bisa diambil di stage itu', () => {
  for (const jarak of [0, 700, st.panjang]) {
    const d = buatDunia({ ...st, isi: {} }, kapalUji(), { bangkai: { jarak, serpih: 77 } });
    while (d.hasil === 'jalan') langkah(d, DIAM);
    assert.equal(d.serpih, 77, `mati di ${jarak}`);
  }
});
test('pemain yang diam saja kalah di semua stage', () => {
  for (const l of PLANET[0].level) for (const s of l.stage) if (!s.tenang) {
    const d = buatDunia(s, kapalUji());
    while (d.hasil === 'jalan' && d.waktu < 300) langkah(d, DIAM);
    assert.equal(d.hasil, 'kalah', s.nama);
  }
});

test('stage tenang tidak bisa melukai siapa pun', () => {
  for (const l of PLANET[0].level) for (const s of l.stage) if (s.tenang) { const d = mainkan(s, {}, 1); assert.deepEqual([d.hasil, d.nyawa], ['menang', d.kapal.nyawaMaks], s.nama); }
});
test('setiap rintangan selalu punya celah untuk lewat', () => {
  for (const l of PLANET[0].level) for (const s of l.stage) for (let benih = 1; benih <= 6; benih++) {
    const d = buatDunia(s, kapalUji(), { benih });
    while (d.hasil === 'jalan' && d.waktu < 60) {
      d.nyawa = 100; langkah(d, DIAM);
      const dekat = d.musuh.filter((m) => adalahRintangan(m.jenis) && m.z > 40 && m.z < 44); if (!dekat.length) continue;
      let ada = false;
      for (let x = -BATAS.x; x <= BATAS.x && !ada; x += 1) for (let y = -BATAS.y; y <= BATAS.y && !ada; y += 1) ada = dekat.every((m) => selaRintangan(m, x, y) > 2);
      assert.ok(ada, `${s.nama}: buntu di jarak ${d.jarak.toFixed(0)}`);
    }
  }
});
test('laser memberi aba sebelum menyala', () => {
  const d = buatDunia({ ...st, isi: { laser: 1 } }, kapalUji()); while (!d.musuh.length) langkah(d, DIAM);
  const m = d.musuh[0]!; let lama = laserMenyala(m, 0);
  for (let t = 0; t < 12; t += 1 / 60) { const k = laserMenyala(m, t); if (k === 'nyala') assert.notEqual(lama, 'mati', 'laser menyala tanpa aba'); lama = k; }
});
const pelurudepan = (d: ReturnType<typeof buatDunia>, z: number) => d.peluru.push({ x: d.x, y: d.y, z, vx: 0, vy: 0, vz: -60, r: 1, rusak: 10, kawan: false });
test('hindaran tepat mengembalikan tenaga dan mengisi Paket Kilat', () => {
  const coba = (dekat: boolean) => { const d = buatDunia({ ...st, isi: {} }, kapalUji()); if (dekat) pelurudepan(d, 6); d.tenaga = 50; langkah(d, { ...DIAM, hindar: true }); for (let i = 0; i < 12; i++) langkah(d, DIAM); return d; };
  const tepat = coba(true), biasa = coba(false);
  assert.ok(tepat.kejadian.some((k) => k.jenis === 'tepat')); assert.ok(!biasa.kejadian.some((k) => k.jenis === 'tepat'));
  assert.ok(tepat.tenaga > biasa.tenaga); assert.ok(tepat.kilat > biasa.kilat);
});
test('Paket Kilat hanya terkirim saat penuh', () => {
  const kirim = (isi: number) => { const d = buatDunia({ ...st, isi: { drone: 1 } }, kapalUji()); while (!d.musuh.length) langkah(d, DIAM); d.kilat = isi; langkah(d, { ...DIAM, kilat: true }); for (let i = 0; i < 20; i++) langkah(d, DIAM); return d.peluru.filter((p) => p.pandu).length; };
  assert.equal(kirim(60), 0); assert.ok(kirim(100) > 0);
});
test('surat hanya muncul kalau belum pernah ketemu', () => {
  const s = PLANET[0].level.flatMap((l): readonly DefStage[] => l.stage).find((q) => q.surat)!, ada = (tanpaSurat: boolean) => { const d = buatDunia({ ...s, isi: {} }, kapalUji(), { tanpaSurat }); let ketemu = false; while (d.hasil === 'jalan') { langkah(d, DIAM); ketemu ||= d.pungutan.some((p) => p.jenis === 'surat'); } return ketemu; };
  assert.equal(ada(false), true); assert.equal(ada(true), false);
});

test('di dalam lingkaran hijau selalu aman dari cincin', () => {
  for (let i = 0; i < 16; i++) {
    const d = buatDunia({ ...stBos, bos: { ...stBos.bos!, serangan: ['cincin'] } }, kapalUji(), { benih: i });
    while (d.bos?.keadaan !== 'serang') langkah(d, DIAM);
    const a = i / 16 * Math.PI * 2;
    d.x = d.bos.tx + Math.cos(a) * JARI_CELAH * 0.98; d.y = Math.max(-BATAS.y, Math.min(BATAS.y, d.bos.ty + Math.sin(a) * JARI_CELAH * 0.98));
    for (let t = 0; t < 110; t++) langkah(d, DIAM);
    assert.equal(d.nyawa, d.kapal.nyawaMaks, `arah ${i}`);
  }
});

// Penjaga keseimbangan. Kalau merah, ubah angka di src/data lalu lihat `npm run seimbang`.
test('level pertama ramah untuk pemain santai', () => { for (const s of l1!.stage) assert.ok(persenMenang(25, s, rata(0)) >= 85, s.nama); });
test('Purnama membantai kapal awal', () => assert.ok(persenMenang(30, stBos, rata(0)) <= 10));
test('stage tengah menggigit kapal awal, tapi adil untuk kapal yang diperkuat', () => {
  const ngarai = PLANET[0].level.find((l) => l.id === 'bumi-kaldera')!.stage[1]!;
  assert.ok(persenMenang(25, ngarai, rata(0)) <= 80); assert.ok(persenMenang(25, ngarai, { ...rata(2), bentuk: 1 }) >= 85);
});
test('Purnama bisa dikalahkan setelah 12 upgrade', () => assert.ok(persenMenang(30, stBos, { ...rata(3), bentuk: 1 }) >= 60));
test('prolog selalu berakhir', () => {
  for (let i = 1; i <= 10; i++) assert.notEqual(mainkan(PLANET[0].prolog.stage, {}, i, 'jago', true).hasil, 'jalan');
});
