import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLANET } from '../src/data/planet.ts';
import { FRASA } from '../src/data/pola.ts';
import { SEBAB } from '../src/data/sebab.ts';
import { SENJATA } from '../src/data/senjata.ts';
import type { IdSenjata } from '../src/data/senjata.ts';
import { SIFAT, adalahBahaya, buatBahaya, kenaBahaya, sudutLengan, xPintu } from '../src/aturan/bahaya.ts';
import { BATAS, DIAM, adalahRintangan, buatDunia, langkah, laserMenyala, mengancam, selaRintangan, susunJadwal } from '../src/aturan/simulasi.ts';
import type { DefBos, DefStage } from '../src/data/tipe.ts';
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
    const d = buatDunia({ ...st, isi: {}, pola: [] }, kapalUji(), { bangkai: { jarak, serpih: 77 } });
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
      d.nyawa = 100; d.hasil = 'jalan'; langkah(d, DIAM);
      // Rintangan dan bahaya berketukan yang sampai bersamaan harus menyisakan satu tempat yang aman dari semuanya.
      const dekat = d.musuh.filter((m) => adalahRintangan(m.jenis) && m.z > -2 && m.z < 2), jatuh = d.bahaya.filter((b) => mengancam(b) && d.ketuk > b.t - 0.1 && d.ketuk < b.t + b.lama); if (!dekat.length && !jatuh.length) continue;
      let ada = false;
      for (let x = -BATAS.x; x <= BATAS.x && !ada; x += 1) for (let y = -BATAS.y; y <= BATAS.y && !ada; y += 1) ada = dekat.every((m) => selaRintangan(m, x, y) > 1.5) && jatuh.every((b) => !kenaBahaya(b, x, y, 0.3));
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
  const s = PLANET[0].level.flatMap((l): readonly DefStage[] => l.stage).find((q) => q.surat)!, ada = (tanpaSurat: boolean) => { const d = buatDunia({ ...s, isi: {}, pola: [] }, kapalUji(), { tanpaSurat }); let ketemu = false; while (d.hasil === 'jalan') { langkah(d, DIAM); ketemu ||= d.pungutan.some((p) => p.jenis === 'surat'); } return ketemu; };
  assert.equal(ada(false), true); assert.equal(ada(true), false);
});

const semuaBos: DefBos[] = [...new Map(PLANET.flatMap((p) => p.level.flatMap((l) => l.stage.flatMap((q: DefStage) => q.bos ? [[q.bos.id, q.bos] as const] : [])))).values()];
test('tiap boss punya jurus sendiri, dan semua kalimatnya ada', () => {
  const punya = new Map<string, string>();
  for (const b of semuaBos) for (const id of new Set(b.fase.flatMap((f) => f ? [...f.acak, f.tutup] : []))) {
    assert.ok(FRASA[id], `${b.nama}: ${id} belum ditulis`); assert.ok(!punya.has(id), `${id} dipakai ${punya.get(id)} dan ${b.nama}`); punya.set(id, b.nama);
    assert.ok(FRASA[id]!.isi.every(([j]) => adalahBahaya(j)), `${id}: boss cuma boleh memakai bahaya`);
  }
  for (const b of semuaBos) for (const f of b.fase) if (f) assert.ok(FRASA[f.tutup]!.isi.some(([j]) => j === 'rehat'), `${b.nama}: tidak ada celah menyerang`);
});
test('semua serangan punya aba-aba, dan selalu menyisakan tempat aman yang terjangkau', () => {
  for (const [id, f] of Object.entries(FRASA)) for (const cermin of [1, -1] as const) {
    const isi = f.isi.flatMap(([j, t, o]) => adalahBahaya(j) ? [buatBahaya(1, j, 0, t, o, cermin)] : []);
    for (const b of isi) if (!SIFAT[b.jenis].aman) assert.ok(b.aba >= 1.5, `${id}: ${b.jenis} datang tanpa aba-aba`);
    for (const [px, py] of [[0, 0], [15, 8], [-15, -8], [-6, 3]] as const) for (const saat of new Set(isi.map((b) => b.t))) {
      const jatuh = isi.filter((b) => mengancam(b) && saat >= b.t && saat < b.t + b.lama);
      for (const b of jatuh) { b.xs = b.xs.map((v, i) => b.kejarX[i] ? b.jenis === 'tinju' ? (px < -5.25 ? -10.5 : px > 5.25 ? 10.5 : 0) : px : v); b.ys = b.ys.map((v, i) => b.kejarY[i] ? py : v); }
      let dekat = Infinity;
      for (let x = -BATAS.x; x <= BATAS.x; x++) for (let y = -BATAS.y; y <= BATAS.y; y++) if (jatuh.every((b) => !kenaBahaya(b, x, y, 0.3))) dekat = Math.min(dekat, Math.hypot(x - px, y - py));
      assert.ok(dekat < 21, `${id} ketukan ${saat}: tempat aman terlalu jauh (${dekat.toFixed(1)}) dari ${px},${py}`);
    }
  }
});
test('pintu dan baling berhenti di letak akhirnya dua ketukan sebelum sampai', () => {
  const p = buatBahaya(1, 'pintuIrama', 0, 10, { x: [-8, 0, 8] }), l = buatBahaya(1, 'lengan', 0, 10, { sudut: 25 });
  for (const k of [8, 9, 10]) { assert.equal(xPintu(p, k), 8); assert.ok(Math.abs(sudutLengan(l, k) - 25 * Math.PI / 180) < 1e-9); }
  assert.equal(xPintu(p, 6.9), 0); assert.ok(sudutLengan(l, 6.9) > sudutLengan(l, 8));
});
test('serangan mendarat pas ketukan yang ditulis, dan sebab kalahnya tercatat', () => {
  const d = buatDunia({ ...stBos, bos: { ...stBos.bos!, fase: [{ acak: ['pasangNaik'], tutup: 'nahanDiri' }, { acak: ['pasangNaik'], tutup: 'nahanDiri' }] } }, kapalUji());
  for (let i = 0; i < 60 * 60 && d.hasil === 'jalan'; i++) { langkah(d, DIAM); for (const k of d.kejadian) if (k.jenis === 'mendarat') assert.ok(Math.abs(d.ketuk - Math.round(d.ketuk)) * d.spb < 0.02, `${k.teks} meleset`); d.kejadian.length = 0; }
  assert.equal(d.hasil, 'kalah'); assert.ok(SEBAB[d.sebab!]);
});
const satuKalimat = (id: string) => { const f = { acak: [id], tutup: id }; return buatDunia({ ...stBos, bos: { ...stBos.bos!, fase: [f, f], hp: 1e9 } }, kapalUji()); };
test('DIAM dan JALAN hanya menghukum yang melanggar', () => {
  const coba = (id: string, gerak: boolean) => { const d = satuKalimat(id); for (let i = 0; i < 60 * 12; i++) langkah(d, gerak ? { ...DIAM, y: Math.floor(i / 30) % 2 ? 1 : -1 } : DIAM); return d.nyawa === d.kapal.nyawaMaks; };
  assert.deepEqual([coba('pasalDiam', false), coba('pasalDiam', true), coba('pasalJalan', true), coba('pasalJalan', false)], [true, false, true, false]);
});
test('rongsokan lemparan bisa dipantulkan ke boss', () => {
  const d = satuKalimat('buangRongsok'); let pantul = 0;
  for (let i = 0; i < 60 * 15; i++) { langkah(d, { ...DIAM, tembak: true }); d.nyawa = 100; d.hasil = 'jalan'; pantul += d.kejadian.filter((k) => k.jenis === 'pantul').length; d.kejadian.length = 0; }
  assert.ok(pantul > 0);
});
test('hindaran pas ketukan lebih murah, dan yang telat tidak dihukum lebih', () => {
  const coba = (geser: number) => { const d = buatDunia({ ...st, isi: {}, pola: [] }, kapalUji()); while (d.ketuk < 4 + geser) langkah(d, DIAM); const t = d.tenaga; langkah(d, { ...DIAM, hindar: true }); return t - d.tenaga; };
  assert.ok(Math.abs(coba(0) - d0.biayaHindar / 2) < 0.01); assert.ok(Math.abs(coba(0.5) - d0.biayaHindar) < 0.01);
});
const d0 = kapalUji();
test('semua senjata setara, tidak ada yang jauh lebih kuat dari Stempel Pos', () => {
  const sakit = (senjata: IdSenjata, meriam: number) => { const f = { acak: ['nahanDiri'], tutup: 'nahanDiri' }, d = buatDunia({ ...stBos, bos: { ...stBos.bos!, hp: 1e6, fase: [f, f] } }, kapalUji({ senjata, gudang: [senjata], stat: { lambung: 0, reaktor: 0, meriam, sirip: 0 } })); for (let i = 0; i < 60 * 20; i++) { d.tenaga = 100; langkah(d, { ...DIAM, tembak: true, x: Math.max(-1, Math.min(1, ((d.bos?.x ?? 0) - d.x) / 4)), y: Math.max(-1, Math.min(1, ((d.bos?.y ?? 0) - d.y) / 4)) }); } return 1e6 - d.bos!.nyawa; };
  for (const m of [0, 4]) { const dasar = sakit('stempel', m); for (const id of Object.keys(SENJATA) as IdSenjata[]) { const r = sakit(id, m) / dasar; assert.ok(r > 0.6 && r < 1.35, `${id} meriam ${m}: ${r.toFixed(2)}x`); } }
});

// Penjaga keseimbangan. Kalau merah, ubah angka di src/data lalu lihat `npm run seimbang`.
test('level pertama ramah untuk pemain santai', () => { for (const s of l1!.stage) assert.ok(persenMenang(25, s, rata(0)) >= 85, s.nama); });
test('Purnama membantai kapal awal', () => assert.ok(persenMenang(30, stBos, rata(0)) <= 10));
test('stage tengah menggigit kapal awal, tapi adil untuk kapal yang diperkuat', () => {
  const ngarai = PLANET[0].level.find((l) => l.id === 'bumi-kaldera')!.stage[1]!;
  assert.ok(persenMenang(60, ngarai, rata(0)) <= 80); assert.ok(persenMenang(60, ngarai, { ...rata(2), bentuk: 1 }) >= 85);
});
test('tiap level lebih susah dari level sebelumnya untuk kapal polos', () => {
  const rataLevel = PLANET[0].level.filter((l) => !l.epilog).map((l) => l.stage.reduce((n, s) => n + persenMenang(24, s, rata(0)), 0) / l.stage.length);
  for (let i = 1; i < rataLevel.length; i++) assert.ok(rataLevel[i]! <= rataLevel[i - 1]! + 3, `level ke-${i + 1} lebih gampang: ${rataLevel.map(Math.round)}`);
});
test('Purnama bisa dikalahkan setelah 12 upgrade', () => assert.ok(persenMenang(30, stBos, { ...rata(3), bentuk: 1 }) >= 60));
test('prolog selalu berakhir', () => {
  for (let i = 1; i <= 10; i++) assert.notEqual(mainkan(PLANET[0].prolog.stage, {}, i, 'jago', true).hasil, 'jalan');
});
