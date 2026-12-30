// Mekanik khas Venus. Yang berlaku untuk semua planet ada di prototipe.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { TANPA, buatBot } from '../prototipe/inti/bot.ts';
import { HARGA, buatLaga, langkahLaga, serang } from '../prototipe/inti/laga.ts';
import type { Bekal, Laga } from '../prototipe/inti/laga.ts';
import { dalamSerangan } from '../prototipe/inti/serangan.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import { LAJUR, SURAT, alamatTahu, rumah, rumahKini } from '../prototipe/venus/antar.ts';
import { GEMA, dulu, lapisGema, tertegun } from '../prototipe/venus/gema.ts';
import { jumlahPenagih } from '../prototipe/venus/penagih.ts';
import { RIAK, ROMBONGAN } from '../prototipe/venus/pasar.ts';
import { VENUS } from '../prototipe/venus/planet.ts';
import { SONAR, bekasBunyi, kapanLonceng, loncengAda, sonarNyala } from '../prototipe/venus/sonar.ts';
import type { Masukan } from '../src/aturan/simulasi.ts';
import { BATAS } from '../src/aturan/tetap.ts';

/** Maju tanpa serangan terjadwal, supaya yang diuji cuma satu hal. */
const maju = (d: Laga, ketukan: number, m: Masukan = TANPA, tiap?: () => void) => { const k = d.ketuk + ketukan; while (d.ketuk < k && d.hasil === 'jalan') { d.antre.length = 0; d.ujung = 1e6; tiap?.(); langkahLaga(d, m); } };
const babak = (id: string) => daftarBabak(VENUS).find((b) => b.id === id)!;
const kosong = (id: string, bekal: Bekal = {}) => { const d = buatLaga(VENUS, babak(id), 1, bekal); langkahLaga(d, TANPA); d.serangan = []; maju(d, 0.1); return d; };
const sampai = (d: Laga, ketuk: number, m: Masukan = TANPA, tiap?: () => void) => maju(d, ketuk - d.ketuk, m, tiap);
const TEMBAK = { ...TANPA, tembak: true }, SONARKAN = { ...TANPA, kilat: true }, ada = (d: Laga, id: string) => d.serangan.filter((s) => s.id === id);

test('Venus: sonar terdengar di luar lonceng, dan senyap kalau ditekan bersamaan', () => {
  const pada = (ketuk: number, bekal: Bekal = {}) => { const d = kosong('kabut', bekal); sampai(d, ketuk); langkahLaga(d, SONARKAN); assert.ok(sonarNyala(d)); return ada(d, 'sahut').length; };
  assert.equal(pada(12), 1); assert.equal(pada(16), 0); assert.equal(pada(15.75), 0); assert.equal(pada(16.6), 1);
  assert.equal(pada(16.6, { menang: ['penagih'] }), 0, 'lonceng saku memperpanjang waktu senyapnya');
});
test('Venus: sonar menyala empat ketukan, lalu perlu jeda', () => {
  const d = kosong('kabut'); sampai(d, 8); langkahLaga(d, SONARKAN); const sampaiKe = d.khas.sonar!; maju(d, 2); langkahLaga(d, SONARKAN); assert.equal(d.khas.sonar, sampaiKe);
  maju(d, SONAR.lama); assert.ok(!sonarNyala(d)); langkahLaga(d, SONARKAN); assert.ok(sonarNyala(d));
});
test('Venus: sonar memperlihatkan tanda bahaya empat ketukan lebih awal', () => {
  const lihat = (pakai: boolean) => { const d = kosong('antar'); sampai(d, 8); serang(d, 'tiang', { x: 9 }); const s = d.serangan.at(-1)!; s.t = d.ketuk + 9; if (pakai) { maju(d, 3); langkahLaga(d, SONARKAN); } while (!s.tampil) maju(d, 0.05); return s.t - d.ketuk; };
  assert.ok(Math.abs(lihat(false) - 2) < 0.1); assert.ok(Math.abs(lihat(true) - 6) < 0.1);
});
test('Venus: serangan mencari tempat bunyi terakhir, bukan tempat kapal', () => {
  const d = kosong('antar'); d.x = -8; d.y = 3; maju(d, 0.6, TEMBAK, () => { d.x = -8; d.y = 3; }); const b = bekasBunyi(d); assert.ok(Math.abs(b.x + 8) < 0.5 && Math.abs(b.y - 3) < 0.5);
  serang(d, 'tetes', { x: 'kamu', y: 'kamu' }); maju(d, 1.5, { ...TANPA, x: 1 }); const s = ada(d, 'tetes')[0]!; assert.ok(d.x > 4); assert.ok(Math.abs(s.x - b.x) < 0.5 && Math.abs(s.y - b.y) < 0.5);
});
test('Venus: menghindar pas ketukan senyap, di luar ketukan terdengar', () => {
  const bunyi = (k: number) => { const d = kosong('antar'); d.khas.bx = 99; sampai(d, k); langkahLaga(d, { ...TANPA, hindar: true, x: 1 }); maju(d, 0.2); return d.khas.bx !== 99; };
  assert.equal(bunyi(8), false); assert.equal(bunyi(8.5), true);
});
test('Venus: diam terlalu lama membuat kaca berembun, dan cuma menghindar yang membersihkannya', () => {
  const d = kosong('kabut'); d.hindarAkhir = d.ketuk; maju(d, SONAR.embun.mulai + 0.5); assert.equal(d.khas.embun, 1); maju(d, 3, { ...TANPA, x: 1 }); assert.equal(d.khas.embun, 1, 'hindaran sebelum berembun tidak dihitung');
  maju(d, 0.1, { ...TANPA, hindar: true, x: -1 }); assert.equal(d.khas.embun, 0);
});
test('Venus: alamat cuma terbaca lewat sonar, surat yang sampai memulihkan nyawa, dan lima yang balik berarti gagal', () => {
  const d = kosong('antar'); d.nyawa = 50; sampai(d, 15.9); assert.ok(!alamatTahu(d)); langkahLaga(d, SONARKAN); maju(d, 0.1); assert.ok(alamatTahu(d)); assert.equal(ada(d, 'sahut').length, 0);
  const x = LAJUR[rumahKini(d)!.benar]!; sampai(d, SURAT.awal + 0.1, TANPA, () => { d.x = x; }); assert.equal(d.khas.surat, 1); assert.equal(d.nyawa, 50 + SURAT.roti);
  sampai(d, 200, TANPA, () => { const r = rumahKini(d); if (r) d.x = LAJUR[(r.benar + 1) % 3]!; }); assert.equal(d.hasil, 'kalah'); assert.equal(d.sebab, 'suratBalik'); assert.equal(d.khas.balik, SURAT.balik);
  assert.equal(new Set(Array.from({ length: SURAT.jumlah }, (_, i) => rumah(i)!.benar)).size, 3, 'semua lajur pernah jadi alamat yang benar');
});
test('Venus: di pasar bunyi membuat asam naik, tapi selalu tersisa ruang di atasnya', () => {
  const d = kosong('pasar'); serang(d, 'asam', { sisi: 'bawah', y: -5 }); const s = ada(d, 'asam')[0]!; s.t = d.ketuk; d.y = 6; maju(d, 1); assert.equal(s.y, -5);
  maju(d, 3, TEMBAK); assert.ok(s.y > -4.5, `asam di ${s.y}`); maju(d, 10); assert.equal(s.y, -5);
  const tinggi = Math.max(...Object.values(VENUS.kalimat).flatMap((k) => k.isi.filter((i) => i[0] === 'asam').map((i) => i[2]!.y as number))) + RIAK.maks; assert.ok(BATAS.y - tinggi > 7, 'ruang di atas asam terlalu sempit');
});
test('Venus: asam melukai lagi kalau pemain tetap terendam, dan loncengnya tenggelam di tengah pasar', () => {
  const d = kosong('pasar'); serang(d, 'asam', { sisi: 'bawah', y: 0 }); ada(d, 'asam')[0]!.t = d.ketuk; maju(d, 8, TANPA, () => { d.y = -6; }); assert.ok(d.kena >= 3 && d.kena <= 4, `kena ${d.kena}`);
  assert.ok(loncengAda(d)); d.serangan = []; sampai(d, 72); assert.ok(!loncengAda(d)); langkahLaga(d, SONARKAN); assert.equal(ada(d, 'sahut').length, 1);
});
test('Venus: tidak ada tempat aman yang tertutup riak, dari tiap titik di atas asam', () => {
  // Bagian pasar yang paling tinggi asamnya, dengan riak penuh: di setiap saat masih ada petak yang tidak kena.
  for (const id of ['pasar5', 'pasar6', 'pasar7']) { const k = VENUS.kalimat[id]!, d = kosong('pasar'); for (const [s, t, o] of k.isi) { serang(d, s, { ...o, x: o?.x === 'kamu' ? 0 : o?.x, y: o?.y === 'kamu' ? 0 : o?.y }); const n = d.serangan.at(-1)!; n.t = t; if (s === 'asam') n.y += RIAK.maks; }
    for (let t = 0; t < 16; t += 0.1) { const nyala = d.serangan.filter((s) => t >= s.t && t < s.t + s.def.lama); let aman = 0; for (let x = -16; x <= 16; x++) for (let y = -9; y <= 9; y++) aman += +!nyala.some((s) => dalamSerangan(s, x, y)); assert.ok(aman > 25, `${id} ketukan ${t.toFixed(1)}: ${aman} petak aman`); } }
});
test('Venus: menembak penagih palsu tidak melukai, memanggil satu lagi, dan dibalas', () => {
  const d = kosong('penagih'); sampai(d, 22); const hp = d.lawan[0]!.hp, palsu = d.lawan[1]!; maju(d, 3, TEMBAK, () => { d.x = palsu.x; d.y = palsu.y; d.serangan = d.serangan.filter((s) => s.id === 'stempel'); d.kebal = 1; });
  assert.equal(d.lawan[0]!.hp, hp); assert.ok(jumlahPenagih(d) > 3 && jumlahPenagih(d) <= 5); assert.ok(d.hitung.luput > 0); assert.ok(ada(d, 'stempel').length > 0);
});
test('Venus: penagih asli selalu pindah saat bertukar, dan sonar yang terdengar mengundang mereka semua', () => {
  const d = kosong('penagih'); let lalu = d.khas.t0; for (let i = 0; i < 6; i++) { d.khas.tukar = d.ketuk; maju(d, 4); assert.notEqual(d.khas.t0, lalu); lalu = d.khas.t0; d.serangan = []; d.nyawa = 100; }
  sampai(d, Math.ceil(d.ketuk / 8) * 8 + 3); d.serangan = []; langkahLaga(d, SONARKAN); assert.equal(ada(d, 'sahut').length + ada(d, 'stempel').length, jumlahPenagih(d)); assert.equal(d.khas.tahu, 1);
});
test('Venus: Gema berada di tempat pemain empat ketukan lalu, dan mengulang tembakannya', () => {
  const d = kosong('gema'); sampai(d, 24); d.serangan = []; const x = d.x, y = d.y; langkahLaga(d, TEMBAK); langkahLaga(d, TANPA); const s = ada(d, 'ulangTembak')[0]!; assert.ok(Math.abs(s.x - x) < 0.5 && Math.abs(s.y - y) < 0.5); assert.ok(Math.abs(s.t - d.ketuk - 4) < 0.1);
  maju(d, 3.9, { ...TANPA, x: 1 }); assert.ok(d.x > 12); assert.ok(Math.abs(d.lawan[0]!.x - dulu(d, GEMA.tunda[0]).x) < 1.5); assert.ok(d.lawan[0]!.x < d.x - 5);
});
test('Venus: pemain yang diam tidak membuat Gema ikut diam', () => {
  const d = kosong('gema'); sampai(d, 12); const xs: number[] = []; let detak = 0; maju(d, 20, TANPA, () => { d.nyawa = 100; xs.push(d.lawan[0]!.x); detak += d.kejadian.filter((k) => k.jenis === 'mendarat' && k.teks === 'detak').length; d.kejadian = []; });
  assert.ok(Math.max(...xs) - Math.min(...xs) > 10, 'Gema harus bergerak sendiri'); assert.ok(detak >= 5, `cuma ${detak} serangan`);
  const m = buatLaga(VENUS, babak('gema')); while (m.hasil === 'jalan' && m.waktu < 200) langkahLaga(m, TANPA); assert.equal(m.hasil, 'kalah');
});
test('Venus: lonceng menimpa Gema kalau pemain lewat di situ empat ketukan sebelumnya', () => {
  const coba = (lewat: boolean) => { const d = kosong('gema'); sampai(d, 24); d.x = -10; const hp = d.lawan[0]!.hp; serang(d, 'lonceng', { x: 8 }); const s = d.serangan.at(-1)!; s.t = d.ketuk + 8; maju(d, 5, TANPA, () => { d.x = lewat && Math.abs(s.t - d.ketuk - 4) < 0.6 ? 8 : -10; d.khas.sunyi = 0; }); maju(d, 3.2, TANPA, () => { d.khas.sunyi = 0; d.x = -10; }); return { rusak: hp - d.lawan[0]!.hp, tertegun: tertegun(d), celah: !!d.celah }; };
  assert.deepEqual(coba(true), { rusak: GEMA.jebak, tertegun: true, celah: true }); assert.deepEqual(coba(false), { rusak: 0, tertegun: false, celah: false });
});
test('Venus: dua gema bertabrakan kalau pemain lari jauh lalu berhenti mendadak', () => {
  const d = kosong('gema'); d.fase = 1; sampai(d, 24); d.x = -14; maju(d, 7, TANPA, () => { d.x = -14; d.khas.sunyi = 0; }); d.khas.pisah = 0; const hp = d.lawan[0]!.hp;
  maju(d, 5, TANPA, () => { d.x = 12; d.khas.sunyi = 0; d.nyawa = 100; }); assert.equal(d.lawan[0]!.hp, hp); maju(d, 2, TANPA, () => { d.x = 12; d.khas.sunyi = 0; }); assert.equal(hp - d.lawan[0]!.hp, GEMA.tabrak);
});
test('Venus: rekaman Gema bertambah lapis kalau tidak pernah dijebak, dan terhapus setelah terjebak', () => {
  const d = kosong('gema'); d.khas.jebak = 10; sampai(d, 10 + GEMA.tumpuk + 1, TANPA, () => { d.khas.sunyi = 0; }); assert.equal(lapisGema(d), 1); d.serangan = []; langkahLaga(d, TEMBAK); langkahLaga(d, TANPA); assert.equal(ada(d, 'ulangTembak').length, 2); d.khas.jebak = d.ketuk; assert.equal(lapisGema(d), 0);
});
test('Venus: bot yang mengabaikan sonar, bunyi, dan rekaman tidak bisa lewat', () => {
  // Bot yang sama jagonya, tapi tidak tahu apa-apa soal mekanik khas planet ini.
  const buta = { ...VENUS, akal: undefined, nilai: undefined }, menang = (id: string) => { let n = 0; for (let i = 1; i <= 20; i++) { const d = buatLaga(buta, babak(id), i), bot = buatBot('jago', i); while (d.hasil === 'jalan' && d.waktu < 360) { langkahLaga(d, bot(d)); d.kejadian.length = 0; } n += +(d.hasil === 'menang'); } return n / 20 * 100; };
  for (const id of ['penagih', 'antar', 'pasar', 'gema']) { const n = menang(id); assert.ok(n <= 25, `${id}: masih menang ${n}%`); }
});
test('Venus: rombongan cuma ikut kalau sonarnya terdengar, dan tiga yang tertinggal berarti gagal', () => {
  const coba = (ketuk: number) => { const d = kosong('pasar'); sampai(d, ketuk); langkahLaga(d, SONARKAN); return d.khas.ikut ?? 0; };
  assert.equal(coba(ROMBONGAN.awal + 3), 1); assert.equal(coba(ROMBONGAN.awal + 8 - 0.2), 0, 'tertutup lonceng, jadi tidak terdengar'); assert.equal(coba(ROMBONGAN.awal - 3), 0);
  const d = kosong('pasar'); sampai(d, 200); assert.equal(d.sebab, 'wargaTertinggal'); assert.ok(d.ketuk < ROMBONGAN.awal + ROMBONGAN.tiap * 2 + ROMBONGAN.lama + 1);
});
test('Venus: lonceng dihitung dari dua arah', () => { assert.equal(kapanLonceng(16), -0); assert.equal(kapanLonceng(15), 1); assert.equal(kapanLonceng(17), -1); assert.equal(kapanLonceng(12), 4); assert.equal(HARGA.nyawa, 100); });
