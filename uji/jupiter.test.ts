// Mekanik khas Jupiter. Yang berlaku untuk semua planet ada di prototipe.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { TANPA } from '../prototipe/inti/bot.ts';
import { HARGA, buatLaga, hargaHindar, langkahLaga, serang } from '../prototipe/inti/laga.ts';
import type { Bekal, Laga } from '../prototipe/inti/laga.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import { GRAVITASI as G, MEMBELOK, berat, bisaMeluncur, sumur, tarikan, terdorong, zona } from '../prototipe/jupiter/gravitasi.ts';
import { BALAP, MATA, TARUHAN, bidikan, diMata, jalurCepat, jariMata } from '../prototipe/jupiter/kejadian.ts';
import { BADAI, TANPA_LONCENG } from '../prototipe/jupiter/lagu.ts';
import { JUPITER } from '../prototipe/jupiter/planet.ts';
import type { Masukan } from '../src/aturan/simulasi.ts';

/** Maju tanpa serangan terjadwal, supaya yang diuji cuma satu hal. */
const maju = (d: Laga, ketukan: number, m: Masukan = TANPA, tiap?: () => void) => { const k = d.ketuk + ketukan; while (d.ketuk < k && d.hasil === 'jalan') { d.antre.length = 0; d.ujung = 1e6; tiap?.(); langkahLaga(d, m); } };
const babak = (id: string) => daftarBabak(JUPITER).find((b) => b.id === id)!;
const kosong = (id: string, sampai = 0.1, bekal: Bekal = {}) => { const d = buatLaga(JUPITER, babak(id), 1, bekal); langkahLaga(d, TANPA); d.serangan = []; maju(d, sampai - d.ketuk, TANPA, () => { d.serangan = []; d.nyawa = 100; }); return d; };
const TEMBAK = { ...TANPA, tembak: true }, HINDAR = { ...TANPA, hindar: true, x: 1 };
/** Diam di satu titik selama uji. */
const tahan = (d: Laga, x: number, y: number) => () => { d.x = x; d.y = y; d.vx = d.vy = 0; };

test('Jupiter: sumur terlihat dulu sebelum menarik, dan munculnya pas ketukan', () => {
  const d = kosong('neon', 6.5), s = sumur(d)[0]!; assert.equal(s.kuat, 0); assert.ok(Math.abs(s.nanti - 1.5) < 0.05); assert.equal(zona(d, s.x, s.y), 'jauh', 'yang belum menarik tidak menguras');
  maju(d, 1.6); const t = sumur(d)[0]!; assert.equal(t.kuat, 1); assert.deepEqual([t.x, t.y], [s.x, s.y]);
});
test('Jupiter: tarikannya tidak pernah lebih dari seperempat laju kapal, jadi tempat aman di tes bersama tetap bisa dicapai', () => {
  const s = { x: 0, y: 0, inti: G.inti, pinggir: G.pinggir, jangkau: G.jangkau, kuat: 1, nanti: 0 }; for (let r = 0; r < 40; r += 0.1) assert.ok(tarikan(s, r) <= HARGA.laju * 0.25);
  const d = kosong('mata', 1); d.khas.mata = 1; maju(d, 0.05, TANPA, tahan(d, 5, 0)); assert.ok(Math.hypot(d.dorong.x, d.dorong.y) <= HARGA.laju * 0.25, 'tarikan ditambah angin');
});
test('Jupiter: yang mengincar pemain masih bisa dihindari dalam keadaan terberat', () => {
  const laju = HARGA.laju * (1 - G.berat.lambat * G.berat.maks) - G.tarik, spb = 60 / BADAI.bpm;
  for (const [id, s] of Object.entries(JUPITER.serangan)) if (['berondong', 'bongkah', 'hantam', 'petir', 'knalpot', 'pulang', 'gelombang'].includes(id)) assert.ok(laju * (s.kunci ?? 1) * spb > s.r, `${id}: tiga tumpuk berat dan melawan tarikan`);
});
test('Jupiter: menghindar di pinggir sumur gratis, mendorong, dan melepas satu berat', () => {
  const d = kosong('neon', 9), s = sumur(d)[0]!, letak = tahan(d, s.x + 4, s.y); d.khas.berat = 3; d.tenaga = 50; maju(d, 0.03, TANPA, letak); assert.ok(bisaMeluncur(d)); assert.equal(hargaHindar(d), 0);
  const tenaga = d.tenaga; langkahLaga(d, HINDAR); assert.ok(d.tenaga >= tenaga); langkahLaga(d, TANPA); assert.equal(berat(d), 2); assert.ok(terdorong(d)); assert.ok(!bisaMeluncur(d), 'tidak bisa meluncur terus-terusan');
  const jauh = kosong('neon', 9); jauh.khas.berat = 3; maju(jauh, 0.03, TANPA, tahan(jauh, 14, -8)); langkahLaga(jauh, HINDAR); langkahLaga(jauh, TANPA); assert.equal(berat(jauh), 3); assert.ok(jauh.tenaga < 100);
});
test('Jupiter: di dalam inti tenaga terkuras, dan kalau habis, nyawanya yang terkuras', () => {
  const d = kosong('mata', 1), diam = tahan(d, 0, 0); d.tenaga = 100; maju(d, 3, TANPA, diam); assert.ok(Math.abs(d.tenaga - (100 - 3 * G.kuras)) < 3, `tenaga ${d.tenaga}`); assert.equal(d.nyawa, 100);
  maju(d, 8, TANPA, diam); assert.equal(d.tenaga, 0); assert.ok(d.nyawa < 90); assert.equal(d.sebab, 'tertelan'); assert.ok(JUPITER.sebab!.tertelan);
});
test('Jupiter: petir menambah berat sampai tiga, dan sirip Jali membatasinya jadi dua', () => {
  for (const [bekal, maks] of [[{}, 3], [{ menang: ['jali'] }, 2]] as const) {
    const d = kosong('neon', 1, bekal); for (let i = 0; i < 5; i++) { d.nyawa = 100; serang(d, 'petir', { x: 14 }); maju(d, 5, TANPA, tahan(d, 14, -8)); } assert.equal(berat(d), maks);
  }
  const laju = (b: number) => { const d = kosong('neon', 1); d.x = -14; d.khas.berat = b; maju(d, 1, { ...TANPA, x: 1 }); return d.x + 14; }; assert.ok(laju(3) < laju(0) * 0.8);
});
test('Jupiter: mesin Dewan boros, kecuali selama terdorong', () => {
  const pakai = (dorong: boolean) => { const d = kosong('neon', 1); if (dorong) d.khas.dorongan = 1e6; maju(d, 3, TEMBAK, tahan(d, 14, -8)); return 100 - d.tenaga; }; assert.ok(pakai(false) > pakai(true) * 1.6);
});
test('Jupiter: peluru pemain membelok ke sumur', () => {
  const arah = (ada: boolean) => { const d = kosong('neon', ada ? 9 : 1), s = { x: 8, y: 4 }; tahan(d, s.x - 7, s.y)(); langkahLaga(d, TEMBAK); const p = d.peluru[0]!; for (let i = 0; i < 18; i++) langkahLaga(d, TANPA); return p.x - (s.x - 7); };
  assert.ok(arah(true) > 0.5); assert.ok(Math.abs(arah(false)) < 0.01);
});
test('Jupiter: tiga peluru yang luput pulang ke pemain, atau ke boss yang kebetulan di situ', () => {
  const d = kosong('io', 1); d.khas.orbit = G.pulang.butir; maju(d, 0.05, TANPA, tahan(d, 0, -2)); const s = d.serangan.find((x) => x.id === 'pulang')!; assert.ok(s); assert.equal(d.khas.orbit, 0);
  const hp = d.lawan[0]!.hp; maju(d, 3.2, TANPA, () => { d.lawan[0]!.x = 0; tahan(d, d.ketuk < s.t - 0.9 ? 0 : 12, -2)(); }); assert.equal(d.nyawa, 100); assert.equal(hp - d.lawan[0]!.hp, G.pulang.rusak);
});
test('Jupiter: tembakan musuh yang tersangkut di sumur kembali ke dia', () => {
  assert.ok(MEMBELOK.has('berondong')); const d = kosong('jali', 9), w = sumur(d)[0]!, hp = d.lawan[0]!.hp;
  serang(d, 'berondong', { x: 'kamu', y: 'kamu' }); maju(d, 1.6, TANPA, tahan(d, w.x + 6, w.y)); const s = d.serangan.at(-1)!; assert.ok(s.x < w.x + 4, 'bidikannya tertarik ke sumur');
  maju(d, 5, TANPA, tahan(d, w.x + 12, w.y)); assert.equal(d.nyawa, 100); assert.equal(hp - d.lawan[0]!.hp, G.tersangkut.rusak);
});
test('Jupiter: peringatan Jali selalu benar', () => {
  const arah = ['kiri', 'kanan', 'atas', 'bawah'] as const; let n = 0;
  for (const [id, k] of Object.entries(JUPITER.kalimat)) {
    const salip = k.isi.filter(([s]) => s === 'salip'); if (!salip.length) continue; n++;
    const kata = (k.ucap ?? []).filter(([, u]) => u[0] === 'Jali'), sebut = kata.flatMap(([, u]) => u[1].toLowerCase().match(/kiri|kanan|atas|bawah/g) ?? []); assert.ok(kata[0]![0] < salip[0]![1] - JUPITER.serangan.salip!.aba + 0.01, `${id}: diucapkan sebelum tandanya muncul`);
    assert.deepEqual([...new Set(sebut)], salip.map(([, , o]) => o!.sisi), id); assert.ok(salip.every(([, , o]) => arah.includes(o!.sisi!)));
  }
  assert.ok(n >= 6);
});
test('Jupiter: menembak bikin Jali menjauh, meluncur mendekatkan, dan dari jauh tembakannya lemah', () => {
  const d = kosong('jali', 1), awal = d.khas.jarak!; maju(d, 2, TEMBAK, tahan(d, 14, -8)); assert.ok(d.khas.jarak! > awal + 2); const lalu = d.khas.jarak!; d.khas.luncuran = 1; maju(d, 0.02); assert.ok(d.khas.jarak! < lalu - BALAP.luncur + 1);
  const luka = (jarak: number) => { const l = kosong('jali', 1), hp = l.lawan[0]!.hp; maju(l, 4, TEMBAK, () => { l.khas.jarak = jarak; l.lawan[0]!.x = 0; tahan(l, 0, 0)(); }); return (hp - l.lawan[0]!.hp) / l.hitung.kena; }; assert.ok(luka(BALAP.batas + 6) < luka(45) * 0.7);
});
test('Jupiter: sel pulih Jali memakai aturan pemain, batal kalau dia cukup kena', () => {
  const hasil = (luka: number) => { const d = kosong('jali', 1), l = d.lawan[0]!; d.fase = 1; l.hp = 500; d.ujung = 1e6; const k = { nama: 'Sel Pulih Jali', celah: 'x', awal: d.ketuk, akhir: d.ketuk + 4, ucap: [] }; d.antre = [k]; langkahLaga(d, TANPA); l.hp -= luka; while (d.ketuk < k.akhir + 0.2) langkahLaga(d, TANPA); return l.hp; };
  assert.equal(hasil(0), 500 + BALAP.pulih); assert.equal(hasil(BALAP.batal), 500 - BALAP.batal);
});
test('Jupiter: tembakan terakhir ke Jali adalah pilihan, dan diam empat ketukan juga pilihan', () => {
  const akhir = (m: (d: Laga) => Masukan) => { const d = kosong('jali', 1); d.lawan[0]!.hp = 0; langkahLaga(d, TEMBAK); assert.ok(bidikan(d)); assert.equal(d.hasil, 'jalan'); assert.equal(d.lawan[0]!.hp, 1); const k = d.ketuk; while (d.hasil === 'jalan') langkahLaga(d, m(d)); return { pilih: d.babak.putusan!(d), lama: d.ketuk - k }; };
  const diam = akhir(() => TANPA), tekan = akhir((d) => bidikan(d)?.siap ? TEMBAK : TANPA), tertahan = akhir(() => TEMBAK);
  assert.equal(diam.pilih, 'tahan'); assert.ok(Math.abs(diam.lama - BALAP.bicara - BALAP.pilih) < 0.1); assert.equal(tekan.pilih, 'jatuhkan'); assert.ok(tekan.lama < BALAP.bicara + 0.2);
  assert.equal(tertahan.pilih, 'tahan', 'tombol yang masih tertahan sejak bertarung tidak boleh memilih');
  const id = JUPITER.alur.flatMap((a) => a.jenis === 'pilih' ? a.opsi.map((o) => o.id) : []); assert.deepEqual(id, ['tahan', 'jatuhkan']);
});
test('Jupiter: menahan tembakan membuat stage berikutnya dimulai dengan nyawa 70', () => { assert.equal(buatLaga(JUPITER, babak('neon'), 1, { jejak: 'tahan' }).nyawa, 70); assert.equal(buatLaga(JUPITER, babak('neon'), 1, { jejak: 'jatuhkan' }).nyawa, 100); });
test('Jupiter: taruhan jalur cepat dibayar kalau lolos, hangus kalau kena, dan jalur aman tidak menambah petir', () => {
  const lewat = (x: number, kena: boolean) => { const d = kosong('neon', 1); d.sel = 1; d.khas.taruhan = d.ketuk + 0.5; maju(d, 1, TANPA, tahan(d, x, -8)); const cepat = jalurCepat(d); let petir = 0; maju(d, TARUHAN.lama + 1, TANPA, () => { petir = Math.max(petir, d.serangan.filter((s) => s.id === 'petir').length); if (!kena) d.serangan = []; tahan(d, x, -8)(); d.nyawa = 100; }); return { cepat, sel: d.sel, petir: petir > 0 }; };
  assert.deepEqual(lewat(-14, false), { cepat: true, sel: 2, petir: true }); assert.deepEqual(lewat(-14, true), { cepat: true, sel: 1, petir: true }); assert.deepEqual(lewat(14, true), { cepat: false, sel: 1, petir: false });
});
test('Jupiter: di dalam mata badai tidak ada petir yang mengejar, dan musiknya berhenti. Di luar sebaliknya', () => {
  const di = (x: number) => { const d = kosong('mata', 1); let petir = 0; maju(d, 7, TANPA, () => { petir += d.serangan.filter((s) => s.id === 'petir' && s.no >= 0 && !s.mendarat).length; tahan(d, x, 0)(); d.nyawa = 100; }); return { petir: petir > 0, sunyi: !!(d.babak.rasa!(d) as { hening?: unknown }).hening }; };
  assert.deepEqual(di(4), { petir: false, sunyi: true }); assert.deepEqual(di(15), { petir: true, sunyi: false });
  const d = kosong('mata', 1); assert.ok(diMata(d, 4, 0)); d.antre = [{ nama: 'Mata Menutup', awal: d.ketuk - 3, akhir: d.ketuk + 6, ucap: [] }]; for (let i = 0; i < 180; i++) langkahLaga(d, TANPA); assert.ok(jariMata(d) < 0.5); assert.ok(MATA.sedang - MATA.napas > sumur(d)[0]!.pinggir, 'cincin amannya tidak pernah lebih sempit dari pinggir sumur');
});
test('Jupiter: palu Io menarik ke tempat yang aman, dan dia melangkah ke sana', () => {
  const d = kosong('io', 13); serang(d, 'palu', { x: -7, y: 1 }); maju(d, 3, TANPA, tahan(d, 10, 0)); const s = sumur(d)[0]!; assert.deepEqual([s.x, s.y, s.kuat], [-7, 1, 1]); assert.ok(d.dorong.x < 0); assert.ok(Math.abs(d.lawan[0]!.x + 7) < 1.5, `Io di ${d.lawan[0]!.x}`);
});
test('Jupiter: retakan Io bisa diseberangi sambil menghindar', () => {
  const seberang = (m: Masukan) => { const d = kosong('io', 13); d.x = 1; d.y = 0; serang(d, 'retakTegak', { x: 6 }); maju(d, 4.5, TANPA, tahan(d, 1, 0)); maju(d, 0.7, m); return { x: d.x > 7.1, nyawa: d.nyawa }; };
  assert.deepEqual(seberang(HINDAR), { x: true, nyawa: 100 }); assert.ok(seberang({ ...TANPA, x: 1 }).nyawa < 100);
});
test('Jupiter: setelah suaranya dicabut, Pipit dan Kala tidak bicara lagi, dan satu alat musik hilang', () => {
  const i = JUPITER.alur.findIndex((a) => a.jenis === 'cerita' && a.baris.length === 1 && a.baris[0]![1].includes('satu tombol')); assert.ok(i > JUPITER.alur.findIndex((a) => a.jenis === 'main' && a.babak.id === 'io'));
  for (const a of JUPITER.alur.slice(i)) for (const [siapa] of a.jenis === 'cerita' ? a.baris : a.jenis === 'main' ? a.babak.radio ?? [] : []) assert.ok(siapa !== 'Pipit' && siapa !== 'Kala');
  const d = kosong('sunyi', 1); for (let n = 0; n < 4; n++) { serang(d, 'petir', { x: 0 }); maju(d, 5, TANPA, tahan(d, 0, 0)); } assert.equal(d.hitung.ucap, 0); assert.equal(babak('sunyi').meter!(d), null);
  const alat = (l: typeof BADAI) => new Set([...l.drum, ...l.bas, ...l.iring, ...l.petik, ...l.nada].map((b) => b[1])); assert.deepEqual([...alat(BADAI)].filter((x) => !alat(TANPA_LONCENG).has(x)), ['lonceng']);
});

test('Jupiter: mata badai menyempit kalau kamu tidak meluncur, dan melebar lagi sesudahnya', () => {
  const lebar = (meluncur: boolean) => { const d = kosong('mata', 1); let r = 0; for (let i = 0; i < 60 * 40; i++) { d.nyawa = 100; d.serangan = []; d.antre = []; if (meluncur && i % 300 === 0) d.khas.luncuran = (d.khas.luncuran ?? 0) + 1; langkahLaga(d, TANPA); if (i > 60 * 32) r = Math.max(r, jariMata(d)); } return r; };
  assert.ok(lebar(false) < sumur(kosong('mata', 1))[0]!.pinggir, `tanpa meluncur ${lebar(false)}`); assert.ok(lebar(true) > MATA.sedang, `sambil meluncur ${lebar(true)}`);
});

test('Jupiter: tembakan ke Io cuma terasa penuh setelah meluncur', () => {
  const rusak = (terdorong: boolean) => { const d = kosong('io', 1), l = d.lawan[0]!; let n = 0; const awal = l.hp; for (let i = 0; i < 150; i++) { d.nyawa = d.tenaga = 100; d.x = l.x; d.y = l.y; if (terdorong) d.khas.dorongan = d.ketuk + 3; const p = l.hp; langkahLaga(d, TEMBAK); n += +(l.hp < p); } return (awal - l.hp) / Math.max(1, n); };
  assert.ok(rusak(true) > rusak(false) * 3, `terdorong ${rusak(true)}, biasa ${rusak(false)}`);
});

test('Jupiter: berdiri terlalu lama di Jalan Layang Neon ditagih petir, dan meluncur menghentikannya', () => {
  const petir = (meluncur: boolean) => { const d = kosong('neon', 1); let n = 0, lalu = -1; for (let i = 0; i < 60 * 24; i++) { d.nyawa = 100; d.antre = []; d.khas.taruhan = 0; if (meluncur && i % 300 === 0) d.khas.luncuran = (d.khas.luncuran ?? 0) + 1; langkahLaga(d, TANPA); for (const s of d.serangan) if (s.id === 'petir' && s.no > lalu) { lalu = s.no; n++; } } return n; };
  assert.equal(petir(true), 0); assert.ok(petir(false) >= 3, `cuma ${petir(false)}`);
});
