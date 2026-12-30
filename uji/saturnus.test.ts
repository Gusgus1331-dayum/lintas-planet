// Mekanik khas Saturnus. Yang berlaku untuk semua planet ada di prototipe.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { TANPA, buatBot } from '../prototipe/inti/bot.ts';
import { HARGA, buatLaga, langkahLaga, serang } from '../prototipe/inti/laga.ts';
import type { Bekal, Laga } from '../prototipe/inti/laga.ts';
import { dalamSerangan } from '../prototipe/inti/serangan.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import { ARUS, JEJAK, LONGGAR, PINTAS, arus, arusBalik, jejak, jejakKalimat, lepas } from '../prototipe/saturnus/arus.ts';
import { LOMBA } from '../prototipe/saturnus/kancil.ts';
import { SATURNUS } from '../prototipe/saturnus/planet.ts';
import { TANYA, TITAN, jumlahTanda, tandaKini, tanyaKini } from '../prototipe/saturnus/titan.ts';
import type { Masukan } from '../src/aturan/simulasi.ts';

const babak = (id: string) => daftarBabak(SATURNUS).find((b) => b.id === id)!, LEPAS: Masukan = { ...TANPA, tembak: true };
/** Maju tanpa serangan terjadwal, supaya yang diuji cuma satu hal. */
const maju = (d: Laga, ketukan: number, m: Masukan | (() => Masukan) = TANPA, tiap?: () => void) => { const k = d.ketuk + ketukan; while (d.ketuk < k && d.hasil === 'jalan') { d.antre.length = 0; d.ujung = 1e6; tiap?.(); langkahLaga(d, typeof m === 'function' ? m() : m); } };
const kosong = (id: string, bekal: Bekal = {}) => { const d = buatLaga(SATURNUS, babak(id), 1, bekal); langkahLaga(d, TANPA); d.serangan = []; maju(d, 0.1); return d; };
/** Memainkan satu babak dengan masukan bot jago yang diubah. */
function mainkan(id: string, benih: number, ubah: (m: Masukan, d: Laga) => Masukan, bekal?: Bekal) { const d = buatLaga(SATURNUS, babak(id), benih, bekal), bot = buatBot('jago', benih); while (d.hasil === 'jalan' && d.waktu < 300) { langkahLaga(d, ubah(bot(d), d)); d.kejadian.length = 0; } return d; }
const rata = (id: string, ubah: (m: Masukan) => Masukan) => { let menang = 0, kena = 0; for (let i = 1; i <= 10; i++) { const d = mainkan(id, i, ubah); menang += +(d.hasil === 'menang') / 10; kena += d.kena / 10; } return { menang, kena }; };
const TANPA_LEPAS = (m: Masukan) => ({ ...m, tembak: false }), LEPAS_TERUS = (m: Masukan) => ({ ...m, tembak: true });

test('Saturnus: tidak ada peluru, dan tombol tembak melepas kemudi', () => {
  for (const b of daftarBabak(SATURNUS)) { const d = buatLaga(SATURNUS, b); for (let i = 0; i < 600; i++) langkahLaga(d, LEPAS); assert.equal(d.hitung.tembak, 0, b.id); assert.equal(d.peluru.length, 0); assert.ok(lepas(d)); }
});
test('Saturnus: lepas tangan ikut arus, mengisi tenaga, dan mengurangi kendali', () => {
  const d = kosong('ladang'); d.tenaga = 20; const x = d.x, a = arus(d); maju(d, 2, LEPAS); assert.ok((d.x - x) * a.x > 0 && Math.abs(d.x - x) > 3, 'harus terbawa arus'); assert.ok(d.tenaga > 80);
  const jauh = (m: Masukan) => { const l = kosong('ladang'); maju(l, 1, m); return l.y; }; assert.ok(jauh({ ...TANPA, y: 1 }) - jauh(TANPA) > 3 * (jauh({ ...LEPAS, y: 1 }) - jauh(LEPAS)));
  const h = kosong('ladang'); maju(h, 1, { ...LEPAS, hindar: true, x: 1 }); assert.equal(h.hindar, 0); assert.equal(h.tenaga, HARGA.tenaga, 'saat lepas tangan tidak bisa menghindar');
});
test('Saturnus: melawan arus menguras tenaga, dan searah tidak', () => {
  const sisa = (arah: number) => { const d = kosong('ladang'); maju(d, 3, () => { const a = arus(d); return { ...TANPA, x: Math.sign(a.x) * arah }; }, () => { d.khas.arahX = undefined!; d.khas.gesa = 0; }); return d.tenaga; };
  assert.ok(sisa(-1) < 70, `melawan: ${sisa(-1)}`); assert.equal(sisa(1), 100);
  const d = kosong('ladang'); d.tenaga = 1; maju(d, 0.3, { ...TANPA, x: 1 }); assert.equal(d.khas.kendur, 1); const y = d.x; maju(d, 0.5, { ...TANPA, x: 1 }); assert.ok(d.x - y < 0.5 * d.spb * HARGA.laju * 0.8);
});
test('Saturnus: tergesa karena sering ganti arah, dan baru hilang setelah meluncur empat ketukan', () => {
  const d = kosong('ladang'); let i = 0; maju(d, 6, () => ({ ...TANPA, x: Math.floor(i++ / 12) % 2 ? 1 : -1 })); assert.equal(d.khas.tergesa, 1);
  maju(d, 5); assert.equal(d.khas.tergesa, 1, 'diam saja tidak cukup'); maju(d, 3.8, LEPAS); assert.equal(d.khas.tergesa, 1); maju(d, 0.4, LEPAS); assert.equal(d.khas.tergesa, 0);
});
test('Saturnus: gerbang dan genggaman melebar selama lepas tangan, dan daerah yang digambar ikut', () => {
  for (const id of ['gerbang', 'genggam', 'tatap']) {
    const kena = (m: Masukan) => { const d = kosong('ladang'); serang(d, id, { x: 0, y: 0 }); maju(d, SATURNUS.serangan[id]!.aba + 0.2, m, () => { d.x = 4; d.y = 0; }); return { nyawa: d.nyawa, r: d.serangan[0]!.def.r }; };
    assert.ok(kena(TANPA).nyawa < 100); assert.deepEqual(kena(LEPAS), { nyawa: 100, r: LONGGAR[id] });
  }
});
test('Saturnus: lewat tepat di tengah gerbang memberi hadiah, tapi cuma kalau lepas tangan', () => {
  const t = (m: Masukan) => { const d = kosong('ladang'); d.nyawa = 50; serang(d, 'gerbang', { x: 0, y: 0 }); maju(d, 5.2, m, () => { d.x = d.y = 0; }); return d.nyawa; };
  assert.equal(t(TANPA), 50); assert.equal(t(LEPAS), 50 + ARUS.tepat.nyawa);
});

// ---------- Yang Pernah Lewat ----------
test('Saturnus: jejak nisan selalu aman dan terkejar', () => {
  const b = babak('lewat'), spb = 60 / 84;
  for (const nama of Object.keys(JEJAK)) {
    const k = SATURNUS.kalimat[nama]!, p = k.panjang!; assert.ok(b.urut!.includes(nama), nama);
    for (let t = 0; t <= p; t += 0.05) {
      const j = jejakKalimat(nama, t, p), e = jejakKalimat(nama, t + 0.05, p); assert.ok(Math.hypot(e.x - j.x, e.y - j.y) / (0.05 * spb) < 22 * 0.92 * 0.75, `${nama} terlalu cepat di ${t}`);
      for (const [id, s, o] of k.isi) { const def = SATURNUS.serangan[id]!; if (t >= s && t < s + def.lama) assert.ok(!dalamSerangan({ def, x: Number(o?.x ?? 0), y: Number(o?.y ?? 0), sisi: o?.sisi ?? 'kiri' }, j.x, j.y, 0.6), `${nama}: ${id} menyentuh jejaknya di ketukan ${t.toFixed(2)}`); }
    }
  }
});
/** Terbang persis di atas jejak, kadang mampir ke pintasan. */
const ikutJejak = (belok: boolean) => { const d = buatLaga(SATURNUS, babak('lewat')); while (d.hasil === 'jalan') { const p = belok ? Object.entries(PINTAS).map(([n, q]) => ({ a: d.antre.find((x) => x.nama === n), q })).find(({ a, q }) => a && Math.abs(d.ketuk - a.awal - q[0]) < 0.2) : undefined, j = p ? { x: p.q[1], y: p.q[2] } : jejak(d, d.ketuk); if (p) d.kebal = 0.1; d.x = j.x; d.y = j.y; langkahLaga(d, TANPA); d.kejadian.length = 0; } return d; };
test('Saturnus: mengikuti jejak tidak pernah kena, tapi pintasan lebih cepat', () => {
  const setia = ikutJejak(false), cepat = ikutJejak(true); assert.equal(setia.kena, 0); assert.equal(setia.hasil, 'menang'); assert.equal(cepat.hasil, 'menang'); assert.equal(cepat.kena, 0, 'jejaknya tetap aman walau ada bagian yang dilompati'); assert.ok(cepat.khas.kaliPintas! >= 3); assert.ok(cepat.ketuk < setia.ketuk - 30, `${cepat.ketuk} dan ${setia.ketuk}`);
});
test('Saturnus: kabut mencari yang lama menyimpang, dan arus balik menjauhi jejak', () => {
  const d = kosong('lewat'); d.x = 14; maju(d, 9, TANPA, () => { d.x = 14; d.y = 6; }); assert.ok(d.serangan.some((s) => s.id === 'sergap') || d.kena > 0);
  const e = kosong('lewat'); maju(e, 9, TANPA, () => { e.x = 0; e.y = -2; }); assert.equal(e.kena, 0);
  const l = buatLaga(SATURNUS, babak('lewat')); let balik = 0; for (let i = 0; i < 60 * 110 && l.hasil === 'jalan'; i++) { langkahLaga(l, TANPA); l.nyawa = 100; balik += +arusBalik(l); } assert.ok(balik > 60);
});

// ---------- Kancil ----------
test('Saturnus: Kancil dikejar dengan menempel sambil lepas tangan, lalu dengan memotong', () => {
  const kejar = (m: Masukan, fase = 0) => { const d = kosong('kancil'); maju(d, 3); d.fase = fase; const l = d.lawan[0]!, hp = l.hp; maju(d, 4, m, () => { d.x = l.x; d.y = l.y; d.serangan = []; }); return hp - l.hp; };
  assert.ok(kejar(TANPA) > 20); assert.ok(kejar(LEPAS) > kejar(TANPA) * 2); assert.ok(kejar(LEPAS, 1) < kejar(LEPAS) * 0.5, 'asapnya membuat menempel kurang berguna');
  const potong = (fase: number) => { const d = kosong('kancil'); maju(d, 3); d.fase = fase; const l = d.lawan[0]!; d.x = l.x - 4; d.y = l.y + 4.5; const hp = l.hp; maju(d, 0.6, { ...TANPA, hindar: true, x: 1 }); return { jarak: hp - l.hp, es: d.serangan.some((s) => s.id === 'es') }; };
  assert.ok(potong(1).jarak >= LOMBA.potong[1]); assert.ok(potong(1).jarak > potong(0).jarak); assert.ok(potong(0).es, 'yang dipotong melempar es');
});
test('Saturnus: Kancil kalah juga kalau kamu mengalah di tikungan terakhir, dan cuma di sana', () => {
  const ngalah = (ketuk: number) => { const d = kosong('kancil'); d.waktu = ketuk * d.spb + 0.25; d.ketuk = d.khas.ketuk = ketuk; maju(d, LOMBA.ngalah + 1, LEPAS, () => { d.x = d.lawan[0]!.x > 0 ? -12 : 12; d.serangan = []; }); return d; };
  assert.equal(ngalah(60).hasil, 'jalan'); const d = ngalah(LOMBA.tikungan); assert.equal(d.hasil, 'menang'); assert.equal(d.khas.cara, 2);
  const g = kosong('kancil'); g.waktu = (LOMBA.garis - 1) * g.spb; g.ketuk = g.khas.ketuk = LOMBA.garis - 1; maju(g, 2, TANPA, () => { g.serangan = []; }); assert.equal(g.hasil, 'kalah'); assert.equal(g.sebab, 'garis');
});
test('Saturnus: hadiah Kancil menambah kendali saat lepas tangan', () => { const jauh = (b: Bekal) => { const d = kosong('titan', b), y = d.y; maju(d, 2, { ...LEPAS, y: 1 }); return d.y - y; }; assert.ok(jauh({ menang: ['kancil'] }) > jauh({}) + 2); });

// ---------- Titan ----------
const sampaiTanda = (bekal: Bekal = {}) => { const d = kosong('titan', bekal); while (!tandaKini(d)?.siap && d.ketuk < 60) maju(d, 0.2); return d; };
const diTanda = (d: Laga, ketukan: number, m: Masukan, sisi = 0) => maju(d, ketukan, m, () => { const t = tandaKini(d); if (t) { d.x = t.x; d.y = t.y; } else d.x = sisi; });
test('Saturnus: tanda Titan cuma tersentuh sambil lepas tangan', () => {
  const d = sampaiTanda(); diTanda(d, 2, TANPA); assert.equal(jumlahTanda(d), 0); diTanda(d, 1, LEPAS); assert.equal(jumlahTanda(d), 1); assert.equal(tanyaKini(d)!.tanya, TANYA[0]!.tanya);
});
test('Saturnus: jawaban dipilih dengan letak kapal, dan mengubah gerakan Titan berikutnya', () => {
  const jawab = (x: number) => { const d = sampaiTanda(); diTanda(d, 1, LEPAS); d.serangan = []; maju(d, TITAN.jawab, TANPA, () => { d.x = x; }); return d; };
  const kiri = jawab(-9), kanan = jawab(9); assert.equal(kiri.khas.sikap, 1); assert.equal(kanan.khas.sikap, -1); assert.equal(kiri.kocok[0], 'telapakDua'); assert.equal(kanan.kocok[0], 'ombakDua'); assert.ok(kiri.khas.nanti! < kanan.khas.nanti!, 'yang mendekat memberi tanda lebih cepat');
});
test('Saturnus: jawaban sambil lepas tangan tidak dihitung, dan Titan bertanya lagi', () => {
  const d = sampaiTanda(); diTanda(d, 1, LEPAS); d.serangan = []; maju(d, TITAN.jawab, LEPAS); assert.equal(d.khas.sikap, undefined); assert.equal(tanyaKini(d)!.tanya, TANYA[0]!.tanya); maju(d, TITAN.jawab + 0.2, TANPA, () => { d.serangan = []; }); assert.ok(d.khas.sikap);
});
test('Saturnus: di fase kedua tandanya ada di dalam genggaman', () => {
  const d = kosong('titan'); d.fase = 1; d.khas.ada = 0; maju(d, 14); assert.equal(tandaKini(d), null); serang(d, 'genggam', { x: 4, y: 2 }); maju(d, 0.1); assert.deepEqual([tandaKini(d)!.x, tandaKini(d)!.y, tandaKini(d)!.siap], [4, 2, false]);
  const n = d.nyawa; diTanda(d, 5.5, LEPAS); assert.equal(jumlahTanda(d), 1); assert.ok(d.nyawa >= n);
});
test('Saturnus: tujuh tanda kalau mengaku, dan yang diam dibiarkan lewat setelah empat tanpa ditanya', () => {
  const main = (jejak: string) => { let d: Laga | undefined, tanya = 0; for (let i = 1; i < 9 && d?.hasil !== 'menang'; i++) { tanya = 0; d = mainkan('titan', i, (m, l) => { tanya = Math.max(tanya, l.khas.tanya ?? 0); return m; }, { jejak }); } return { tanda: jumlahTanda(d!), tanya, hasil: d!.hasil }; };
  assert.deepEqual(main('mengaku'), { tanda: 7, tanya: 6, hasil: 'menang' }); assert.deepEqual(main('diam'), { tanda: 4, tanya: 0, hasil: 'menang' });
});

// ---------- Mekanik khasnya tidak bisa diabaikan ----------
test('Saturnus: bot jago yang tidak pernah lepas tangan kalah dari kedua boss', () => { for (const id of ['kancil', 'titan']) assert.equal(rata(id, TANPA_LEPAS).menang, 0, id); });
test('Saturnus: menahan lepas tangan terus jauh lebih buruk daripada memilih waktunya', () => {
  for (const id of ['ladang', 'lewat', 'titan']) { const biasa = rata(id, (m) => m), terus = rata(id, LEPAS_TERUS); assert.ok(terus.menang <= 0.5 || terus.kena > biasa.kena * 1.6, `${id}: ${JSON.stringify({ biasa, terus })}`); }
  assert.ok(rata('ladang', TANPA_LEPAS).kena > rata('ladang', (m) => m).kena * 1.6);
});
test('Saturnus: menahan tombol tanpa mengemudi tidak pernah cukup', () => { for (const b of daftarBabak(SATURNUS)) if (!b.aman) { const d = buatLaga(SATURNUS, b); while (d.hasil === 'jalan') { langkahLaga(d, LEPAS); d.kejadian.length = 0; } assert.equal(d.hasil, 'kalah', b.id); } });
test('Saturnus: lagunya cuma memakai satu alat musik', () => { const l = SATURNUS.lagu.saturnus!; assert.deepEqual([...new Set([...l.drum, ...l.bas, ...l.iring, ...l.petik, ...l.nada].map((b) => b[1]))], ['gitar']); });
