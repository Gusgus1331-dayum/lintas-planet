// Mekanik khas Uranus. Yang berlaku untuk semua planet ada di prototipe.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { TANPA } from '../prototipe/inti/bot.ts';
import { HARGA, buatLaga, langkahLaga, pasangKalimat, serang } from '../prototipe/inti/laga.ts';
import type { Bekal, Laga } from '../prototipe/inti/laga.ts';
import { dalamSerangan, kunciPada } from '../prototipe/inti/serangan.ts';
import type { Serangan } from '../prototipe/inti/serangan.ts';
import { bacaSimpanan, catatTitipan, simpananBaru } from '../prototipe/inti/simpanan.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import { LIPAT, NAMA_LIPAT, akanPindah, pintu, pintuKini, seloNanti, tepi } from '../prototipe/uranus/lipatan.ts';
import { ACARA, BAWAH, BEKU, ID_MODUL, MODUL, SINYAL, SOBEK, TARIK, TAWARAN, akanPutar, bawah, benangTarik, garisSinyal, jadikan, jendela, lingkarBeku, naikBeku, nomorBarang, sinyal, sobek, tameng, tawaran, terlepas, terpasang, titip } from '../prototipe/uranus/modul.ts';
import type { IdModul } from '../prototipe/uranus/modul.ts';
import { URANUS } from '../prototipe/uranus/planet.ts';
import type { Masukan } from '../src/aturan/simulasi.ts';
import { BATAS } from '../src/aturan/tetap.ts';

/** Maju tanpa serangan terjadwal, supaya yang diuji cuma satu hal. */
const maju = (d: Laga, ketukan: number, m: Masukan = TANPA, tiap?: () => void) => { const k = d.ketuk + ketukan; while (d.ketuk < k && d.hasil === 'jalan') { d.antre = d.antre.filter((a) => a.nama === 'uji' || a.akhir > 9e4); d.ujung = 1e6; tiap?.(); langkahLaga(d, m); } };
const babak = (id: string) => daftarBabak(URANUS).find((b) => b.id === id)!;
const kosong = (id: string, bekal: Bekal = {}) => { const d = buatLaga(URANUS, babak(id), 1, bekal); langkahLaga(d, TANPA); d.serangan = []; d.antre = []; maju(d, 0.1); return d; };
/** Memulai satu kejadian khusus sekarang juga. */
const acara = (d: Laga, nama: string) => { d.antre = [{ nama, awal: d.ketuk, akhir: 1e5, ucap: [] }]; };
/** Gerak kecil bolak-balik supaya tidak beku. */
const goyang = (d: Laga): Masukan => ({ ...TANPA, x: Math.floor(d.ketuk * 4) % 2 ? 1 : -1 });
const TEMBAK = { ...TANPA, tembak: true };

// ---------- Modul ----------
test('Uranus: modul yang dilepas hilang gunanya, lalu serangannya dipakai lawan', () => {
  for (const id of ID_MODUL) {
    const d = kosong('miranda', { titipan: { [id]: 1, [ID_MODUL.find((x) => x !== id)!]: 2 } }); assert.equal(terlepas(d)[0], id);
    serang(d, 'barang1', { x: 'kamu', y: 'kamu' }); maju(d, 1); assert.equal(d.serangan[0]!.id, MODUL[id].jadi, 'tempat kosong harus sudah diganti sebelum terlihat');
  }
  const d = kosong('padang'); assert.equal(terpasang(d).length, 5); assert.equal(d.perisai, 1); assert.ok(d.pengali.rusak > 1 && d.pengali.pulihTenaga > 1 && d.pengali.hindar < 1);
  const seret = (titipan: Record<string, number>) => { const m = kosong('miranda', { titipan }); m.x = 0; maju(m, 1.5); return m.x; }; assert.ok(seret({ laras: 1, pegas: 2 }) > 0.2 && seret({ laras: 1, pegas: 2 }) < seret({ mesin: 1, laras: 2 }) * 0.5, 'mesin sayap menahan tarikan');
  const p = kosong('nol', { titipan: { laras: 1, pegas: 2, pelat: 3 } }); assert.deepEqual(terpasang(p), ['mesin', 'pemanas']); assert.equal(p.perisai, 0); assert.equal(p.pengali.rusak, 1);
});
test('Uranus: letak kapal memilih modulnya, Q melepas, dan yang tidak memilih tetap harus melepas', () => {
  for (const [i, id] of ID_MODUL.entries()) { const d = kosong('padang'); d.x = -BATAS.x + (i + 0.5) * BATAS.x * 2 / 5; acara(d, ACARA.lepas); maju(d, 1.2); assert.equal(jendela(d)!.pilih, id); maju(d, 0.05, { ...TANPA, kilat: true }); assert.deepEqual(terlepas(d), [id]); assert.equal(jendela(d), null); }
  const d = kosong('padang'); acara(d, ACARA.lepas); maju(d, 7.5); assert.equal(terlepas(d).length, 0); maju(d, 1); assert.equal(terlepas(d).length, 1);
});
test('Uranus: pilihan modul terbawa ke babak berikutnya dan tersimpan', () => {
  const d = kosong('padang'); d.khas.pemanas = 1; d.khas.laras = 2; const t = titip(d); assert.deepEqual(t, { pemanas: 1, laras: 2 });
  const s = catatTitipan(simpananBaru(), 'uranus', t); assert.deepEqual(bacaSimpanan(JSON.stringify(s)), s);
  assert.deepEqual(bacaSimpanan('{"versi":1,"titipan":{"uranus":{"a":"x","b":2},"x":3}}')!.titipan, { uranus: { b: 2 } }); assert.ok(!('titipan' in bacaSimpanan('{"versi":1}')!));
  assert.deepEqual(terlepas(kosong('miranda', { titipan: t })), ['pemanas', 'laras']); assert.equal(terlepas(kosong('miranda')).length, 2, 'dibuka dari tengah pun tetap dua');
});
test('Uranus: di pembuka modulnya kembali, karena talinya masih nyambung', () => { const d = kosong('landasan'); acara(d, ACARA.lepas); maju(d, 8.5); assert.equal(terpasang(d).length, 4); maju(d, 7); assert.equal(terpasang(d).length, 5); });

// ---------- Beku ----------
test('Uranus: diam dua ketukan membekukan, dan tombol berikutnya telat sedikit', () => {
  const d = kosong('selo'); maju(d, BEKU.diam - 0.3); assert.ok(!d.khas.beku); maju(d, 0.4); assert.ok(d.khas.beku);
  const y = d.y; d.x = 0; d.vx = 0; maju(d, BEKU.telat - 0.1, { ...TANPA, y: -1 }); assert.ok(Math.abs(d.y - y) < 0.3, 'masih tertahan es'); maju(d, 1, { ...TANPA, y: -1 }); assert.ok(d.y < y - 3); assert.ok(!d.khas.beku);
});
test('Uranus: menghindar pas ketukan memecahkan es seketika, yang tidak pas cuma telat', () => {
  const siap = (f: number) => { const d = kosong('selo'); maju(d, 3); maju(d, 1 - (d.ketuk % 1) + f); d.kejadian = []; assert.ok(d.khas.beku); langkahLaga(d, { ...TANPA, hindar: true, x: 1 }); return d; };
  const pas = siap(0.02); assert.ok(!pas.khas.beku && pas.hindar > 0);
  const telat = siap(0.4); assert.ok(telat.khas.beku && telat.hindar === 0); maju(telat, BEKU.telat + 0.03); assert.ok(!telat.khas.beku && telat.hindar > 0, 'hindaran yang tertahan tetap jalan setelah esnya pecah');
});
test('Uranus: kopi Mang Selo memperlambat beku', () => { const d = kosong('padang', { menang: ['selo'] }); maju(d, 2.4); assert.ok(!d.khas.beku); maju(d, 1); assert.ok(d.khas.beku); });
const bekukan = (id = 'padang') => { const d = kosong(id); maju(d, BEKU.diam + 0.1); assert.ok(d.khas.beku); d.khas.arah = 0; return d; };
test('Uranus: diam di lingkaran es memulihkan nyawa sampai beku, dan pulihnya makin cepat', () => {
  for (const id of ['padang', 'miranda']) {
    const pulih = (dari: number, sampai: number, menang: string[] = []) => { const d = kosong(id, { menang }); maju(d, dari); d.nyawa = 50; maju(d, sampai - dari); return d.nyawa - 50; };
    assert.ok(pulih(1, 1.8) > pulih(0.1, 0.9) && pulih(0.1, 0.9) > 0); assert.ok(pulih(2.2, 4) < 0.01, 'yang sudah beku tidak pulih'); assert.ok(pulih(0, 3.3, ['selo']) > pulih(0, 3.3) * 1.8, 'dengan kopi istirahatnya lebih berguna');
  }
  const d = kosong('selo'); d.nyawa = 50; maju(d, 1.5); assert.equal(d.nyawa, 50);
});
test('Uranus: gerak kecil di tempat tetap dihitung diam, dan keluar dari lingkarannya membatalkan beku', () => {
  const kecil = kosong('padang'); let n = 0; maju(kecil, BEKU.diam + 0.4, TANPA, () => { if (++n % 20 === 0) kecil.x += n % 40 ? 1 : -1; }); assert.ok(kecil.khas.beku);
  const d = kosong('padang'); maju(d, 1.4); assert.ok(naikBeku(d) > 0.5 && lingkarBeku(d)); maju(d, 0.4, { ...TANPA, x: 1 }); assert.ok(!d.khas.beku && naikBeku(d) < 0.3); assert.equal(lingkarBeku(kosong('selo')), null);
});
test('Uranus: selama beku semua tombol telat, sampai pecah pas ketukan atau meleleh karena terus terbang', () => {
  const d = bekukan(); d.x = d.y = 0; maju(d, BEKU.telat - 0.1, { ...TANPA, y: -1 }); assert.ok(Math.abs(d.y) < 1.5, 'masih tertahan es'); maju(d, 0.7, { ...TANPA, y: -1 }); assert.ok(d.y < -4, 'telat, tapi tetap jalan'); assert.ok(d.khas.beku);
  const cair = bekukan(); let k = 0; maju(cair, BEKU.telat + BEKU.leleh + 0.2, { ...TANPA, x: 1 }, () => { if (++k % 30 === 0) cair.x = 0; }); assert.ok(!cair.khas.beku, 'meleleh sendiri');
  const pas = bekukan(); maju(pas, 1.02 - (pas.ketuk % 1)); const t = pas.tenaga; langkahLaga(pas, { ...TANPA, hindar: true, x: 1 }); assert.ok(!pas.khas.beku && pas.hindar > 0); assert.ok(pas.tenaga >= t - 0.01, 'memecahkan es tidak memakai tenaga');
  const telat = bekukan(); maju(telat, 1.4 - (telat.ketuk % 1)); langkahLaga(telat, { ...TANPA, hindar: true, x: 1 }); assert.equal(telat.hindar, 0); maju(telat, BEKU.telat + 0.03); assert.ok(telat.hindar > 0 && telat.khas.beku, 'hindarannya telat, dan esnya belum pecah');
});
test('Uranus: kapal yang beku masih sempat keluar dari semua serangan yang mengejar, tanpa memecahkan esnya', () => {
  const arah = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
  for (const [id, def] of Object.entries(URANUS.serangan)) { if (!['lingkaran', 'jalur', 'baris'].includes(def.bentuk) || ['sandal', 'senter', 'nyasar'].includes(id) || nomorBarang(id)) continue;
    const kejar = arah.some(([x, y]) => { const d = bekukan('padang'); d.x = d.y = 0; serang(d, id, { x: 'kamu', y: 'kamu' }); const s = d.serangan[0]!; maju(d, kunciPada(s) - d.ketuk + 0.03); d.x = d.y = 0; s.x = s.y = 0; assert.ok(d.khas.beku); maju(d, s.t + s.def.lama - d.ketuk + 0.1, { ...TANPA, x, y }); return d.kena === 0; }); assert.ok(kejar, id); }
});

// ---------- Arah bawah ----------
test('Uranus: arah bawah diberi tanda empat ketukan, lalu tarikannya pindah tanpa mengubah kendali', () => {
  const d = kosong('padang'); assert.ok(bawah(d).dx > 0.99, 'di Padang Rebah es jatuh ke kanan'); acara(d, ACARA.putar); langkahLaga(d, TANPA); assert.equal(akanPutar(d)!.ke, 2);
  maju(d, BAWAH.aba - 0.2, goyang(d)); assert.ok(bawah(d).dx > 0.99); maju(d, BAWAH.lama + 0.4); assert.equal(akanPutar(d), null); assert.ok(bawah(d).dy > 0.99);
  d.khas.beku = d.khas.diam = 0; d.x = 0; maju(d, 0.5, { ...TANPA, x: 1 }); assert.ok(d.x > 3, 'kanan tetap kanan'); assert.ok(BAWAH.tarik.padang! < HARGA.laju * HARGA.lambatTembak * 0.3, 'tarikannya selalu bisa dilawan sambil menembak');
});

// ---------- Mang Selo ----------
test('Uranus: pintu berikutnya digaris dulu, dan jaraknya terkejar', () => {
  for (let n = 1; n < 24; n++) for (const ganda of [false, true]) {
    const awal = n * LIPAT.tiap, dulu = pintu(awal - LIPAT.tiap + LIPAT.garis, ganda), kini = pintu(awal + LIPAT.buka, ganda);
    assert.deepEqual(dulu.nanti, { masuk: kini.masuk, keluar: kini.keluar }); assert.ok(!pintu(awal + 0.1, ganda).buka); assert.equal(pintu(awal - LIPAT.tiap + LIPAT.garis - 0.1, ganda).nanti, null);
    assert.ok((Math.abs(kini.masuk - dulu.masuk) - LIPAT.r) / (HARGA.laju * 0.62) / (60 / 92) < LIPAT.tiap - LIPAT.garis + LIPAT.buka, `pintu ke-${n} terlalu jauh`);
    if (ganda) { const f = (k: number) => pintu(awal + k, true); assert.ok(f(LIPAT.kedip).kedip); assert.equal(f(LIPAT.tukar - 0.1).masuk, f(LIPAT.tukar).keluar); assert.ok(Math.abs(kini.masuk - kini.keluar!) >= LIPAT.r * 2, 'dua pintu tidak boleh berimpit'); }
  }
});
test('Uranus: Mang Selo cuma terluka lewat pintunya sendiri', () => {
  const coba = (no: number, fase = 0) => { const d = kosong('selo'); d.fase = fase; maju(d, 9.2 - d.ketuk); const hp = d.lawan[0]!.hp; maju(d, 2.5, TEMBAK, () => { d.x = d.lawan[no]!.x; d.y = d.lawan[no]!.y; d.khas.diam = 0; }); maju(d, 1); return { luka: hp - d.lawan[0]!.hp, d }; };
  assert.equal(coba(0).luka, 0, 'dari depan ditangkis'); assert.ok(coba(1).luka > 20);
  const salah = coba(2, 1); assert.equal(salah.luka, 0); assert.ok(salah.d.kejadian.some((k) => k.jenis === 'aba' && k.teks === 'nyasar'), 'pintu keluar mengembalikan peluru');
});
test('Uranus: tepi yang dilipat menyambungkan kiri dan kanan setelah digaris', () => {
  const d = kosong('selo'); acara(d, NAMA_LIPAT.tepi); langkahLaga(d, TANPA); assert.equal(tepi(d), 'garis'); d.x = 16; maju(d, 0.3, { ...TANPA, x: 1 }); assert.ok(d.x > 15); maju(d, LIPAT.tepi); assert.equal(tepi(d), 'sambung'); d.x = 16; langkahLaga(d, { ...TANPA, x: 1 }); assert.ok(d.x < -14);
});
test('Uranus: pemain dipindah ke seberang setelah tandanya habis, dan tidak ada serangan yang baru terlihat sebelum itu', () => {
  const d = kosong('selo'); acara(d, NAMA_LIPAT.pindah); d.x = 9; langkahLaga(d, TANPA); assert.ok(akanPindah(d)! > 3.9); maju(d, 3.8); assert.ok(d.x > 8.5); maju(d, 0.4); assert.ok(d.x < -8.5); assert.equal(akanPindah(d), null);
  for (const [id, k] of Object.entries(URANUS.kalimat)) if (k.nama === NAMA_LIPAT.pindah) for (const [s, t] of k.isi) assert.ok(t + URANUS.serangan[s]!.lama <= LIPAT.pindah || t - URANUS.serangan[s]!.aba >= LIPAT.pindah, `${id}: ${s} menyala atau terlihat melewati saat pindah`);
});
test('Uranus: letak Mang Selo berikutnya digambar sebelum dia meloncat', () => { const d = kosong('selo'); d.fase = 1; maju(d, 14 - d.ketuk, TANPA); const x = seloNanti(d); assert.ok(x !== null); maju(d, 2.5); assert.equal(d.lawan[0]!.x, x); assert.equal(pintuKini(d).keluar === null, false); });

// ---------- Miranda ----------
test('Uranus: jahitan yang ditembaki sampai putus membatalkan serangannya', () => {
  const d = kosong('miranda'), hp = d.lawan[0]!.hp; serang(d, 'barang1', { x: 'kamu', y: 'kamu' }); d.serangan[0]!.t += 6;
  for (let i = 0; i < SOBEK.kena; i++) assert.equal(d.babak.saatTembakan!(d, d.lawan[1]!), false);
  assert.ok(sobek(d, 1)); assert.equal(hp - d.lawan[0]!.hp, SOBEK.luka); assert.equal(d.serangan.length, 0); maju(d, 0.2); assert.ok(d.lawan[1]!.x > 900); maju(d, SOBEK.lama); assert.ok(!sobek(d, 1)); assert.ok(d.lawan[1]!.x < 30);
});
test('Uranus: modul yang terjahit melindungi badan Miranda, dan perlindungannya hilang waktu celah atau fase kedua', () => {
  const d = kosong('miranda'), luka = () => { const hp = d.lawan[0]!.hp; d.babak.saatTembakan!(d, d.lawan[0]!); return hp - d.lawan[0]!.hp; };
  const utuh = luka(); d.khas.sobek1 = d.ketuk + 9; const satu = luka(); d.khas.sobek2 = d.ketuk + 9; const lepas = luka(); assert.ok(utuh < satu && satu < lepas && utuh <= lepas * 0.3); d.khas.sobek1 = d.khas.sobek2 = -99; d.celah = 'x'; assert.equal(luka(), lepas * 2); d.celah = null; d.fase = 1; assert.equal(tameng(d), 1);
});
test('Uranus: benang Miranda menarik setelah terlihat, bisa dilawan, dan putus oleh hindaran pas ketukan', () => {
  const siap = () => { const d = kosong('miranda'); d.fase = 1; acara(d, ACARA.tarik); d.x = 14; return d; }, diam = () => { const d = siap(); maju(d, TARIK.mulai - 0.1); assert.equal(benangTarik(d), 'aba'); assert.ok(Math.abs(d.x - 14) < 2.2); maju(d, 3); return d; };
  assert.ok(diam().x < 9, 'tertarik'); assert.ok(TARIK.kuat < HARGA.laju * HARGA.lambatTembak, 'masih bisa dilawan sambil menembak');
  const d = siap(); maju(d, TARIK.mulai + 0.5, goyang(d)); maju(d, 1.02 - (d.ketuk % 1), goyang(d)); d.khas.beku = d.khas.diam = 0; langkahLaga(d, { ...TANPA, hindar: true, x: 1 }); langkahLaga(d, TANPA); assert.equal(benangTarik(d), null);
  assert.ok(URANUS.serangan.peluk!.r / (HARGA.laju * 0.75 - TARIK.kuat) < (URANUS.serangan.peluk!.kunci! * 60) / 92, 'keluar dari pelukan harus sempat tanpa memutus benangnya');
});
test('Uranus: mengambil tawaran Miranda mengembalikan modul dan memutus sinyalnya', () => {
  const coba = (ambil: boolean) => { const d = kosong('miranda', { titipan: { pelat: 1, laras: 2 } }); d.fase = 1; d.khas.pegas = 3; acara(d, ACARA.tawaran); d.x = -8; langkahLaga(d, TANPA); assert.equal(tawaran(d)!.id, 'pelat'); if (ambil) { d.x = TAWARAN.x; d.y = TAWARAN.y; maju(d, 1); assert.equal(terlepas(d).length, 3, 'belum bisa disentuh sebelum waktunya'); } maju(d, 9, TANPA, () => { if (ambil) { d.x = TAWARAN.x; d.y = TAWARAN.y; } }); return d; };
  const ya = coba(true); assert.deepEqual(titip(ya), { laras: 1, pegas: 2, putus: 1 }); assert.equal(ya.perisai, 1); assert.equal(sinyal(ya), null);
  const tidak = coba(false); assert.equal(terlepas(tidak).length, 3); assert.equal(sinyal(tidak), 240); assert.equal(titip(tidak).putus, undefined);
  for (const [d, n] of [[ya, 0], [tidak, SINYAL.hangat]] as const) { d.nyawa = 50; d.antre = [{ nama: 'uji', celah: 'x', awal: d.ketuk, akhir: 1e5, ucap: [] }]; maju(d, 0.2); assert.equal(d.nyawa, 50 + n, 'sinyalnya menghangatkan tiap celah, selama tersambung'); }
});

// ---------- Nol Meter ----------
test('Uranus: di Nol Meter angkanya turun di garis sinyal, dan berhenti sampai modulnya dilepas', () => {
  const d = kosong('nol'); maju(d, 0.5 - d.ketuk); const turun = (x: () => number) => { const s = d.khas.jarak!; maju(d, 2, TANPA, () => { d.x = x(); }); return s - d.khas.jarak!; };
  assert.ok(turun(() => garisSinyal(d)) > turun(() => garisSinyal(d) > 0 ? -12 : 12) * 4);
});
test('Uranus: Nol Meter selalu sampai ke 0, dan menyimpan berarti satu modul tetap menempel', () => {
  for (const titipan of [{ laras: 1, pegas: 2, mesin: 3 }, { laras: 1, pegas: 2, putus: 1 }] as Record<string, number>[]) for (const jejak of ['lepas', 'simpan']) for (const ikut of [true, false]) {
    const d = buatLaga(URANUS, babak('nol'), 1, { jejak, titipan }); let n = 0; while (d.hasil === 'jalan' && n++ < 60 * 400) langkahLaga(d, ikut ? { ...TANPA, x: Math.sign(garisSinyal(d) - d.x) } : TANPA);
    assert.equal(d.hasil, 'menang'); assert.equal(sinyal(d), 0); assert.equal(terpasang(d).length, jejak === 'simpan' ? 1 : 0, `${jejak}, ikut ${ikut}`); if (ikut) assert.ok(d.waktu < 75, `${d.waktu} detik`);
  }
});

// ---------- Tempat aman untuk serangan yang isinya dipilih pemain ----------
// Tes bersama cuma melihat tempat kosongnya. Di sini tiap pasangan modul dicoba sungguhan, dengan laju tiga perempat, tanpa modul, dan melawan tarikan.
const NX = 33, NY = 19, X = (i: number) => i % NX - 16, Y = (i: number) => Math.floor(i / NX) - 9, SPB = 60 / 92, LAJU = HARGA.laju * 0.75 - BAWAH.tarik.padang!;
function selamat(s: readonly Serangan[], dari: number): Uint8Array {
  let kini = new Uint8Array(NX * NY).fill(1); const langkah = 1 / LAJU / SPB, sampai = Math.max(dari, ...s.map((b) => b.t + b.def.lama));
  for (let k = Math.ceil((sampai - dari) / langkah); k >= 0; k--) {
    const t = dari + k * langkah, nyala = s.filter((b) => t + langkah > b.t && t < b.t + b.def.lama), lalu = new Uint8Array(NX * NY);
    for (let i = 0; i < lalu.length; i++) if (!nyala.some((b) => dalamSerangan(b, X(i), Y(i)))) lalu[i] = kini[i]! | (X(i) > -16 ? kini[i - 1]! : 0) | (X(i) < 16 ? kini[i + 1]! : 0) | (Y(i) > -9 ? kini[i - NX]! : 0) | (Y(i) < 9 ? kini[i + NX]! : 0);
    kini = lalu;
  }
  return kini;
}
function jebakan(serangan: readonly Serangan[]): string | null {
  const lihat = (s: Serangan) => s.t - s.def.aba, tahu = (s: Serangan, t: number) => (s.terkunci ? lihat(s) : kunciPada(s)) <= t;
  for (const t of new Set(serangan.map((s) => s.terkunci ? lihat(s) : kunciPada(s)))) {
    const masih = serangan.filter((s) => s.t + s.def.lama > t && tahu(s, t)), baru = masih.filter((s) => (s.terkunci ? lihat(s) : kunciPada(s)) === t), lama = masih.filter((s) => !baru.includes(s) && s.terkunci), dulu = selamat(lama, t);
    for (let i = 0; i < NX * NY; i++) { if (!dulu[i] || X(i) % 8 || Y(i) % 9 && Y(i) % 4) continue; if (!selamat([...lama, ...baru.map((s) => ({ ...s, x: s.ikutX ? X(i) : s.x, y: s.ikutY ? Y(i) : s.y }))], t)[i]) return `${baru[0]!.id} di ketukan ${baru[0]!.t} menjebak ${X(i)}, ${Y(i)}`; }
  }
  return null;
}
test('Uranus: semua pasangan modul buangan bisa dihindari, di tiap kalimat yang memakainya', () => {
  const sudah = new Set<string>(), urutan: IdModul[][] = ID_MODUL.flatMap((a) => ID_MODUL.filter((b) => b !== a).map((b) => [a, b, ID_MODUL.find((c) => c !== a && c !== b && ID_MODUL.indexOf(c) > ID_MODUL.indexOf(b)) ?? ID_MODUL.find((c) => c !== a && c !== b)!]));
  for (const [id, k] of Object.entries(URANUS.kalimat)) if (k.isi.some(([s]) => nomorBarang(s))) for (const u of urutan) for (let geser = 0; geser < 3; geser++) {
    const w = { planet: URANUS, serangan: [] as Serangan[], no: geser }; pasangKalimat(w, k, 0); for (const s of w.serangan) if (nomorBarang(s.id)) jadikan(URANUS, s, u[nomorBarang(s.id) - 1]!);
    const kunci = JSON.stringify(w.serangan.map((s) => [s.id, s.t, s.ikutX || s.x, s.ikutY || s.y, s.def.bentuk === 'sisi' && s.sisi])); if (sudah.has(kunci)) continue; sudah.add(kunci); assert.equal(jebakan(w.serangan), null, `${id} dengan ${u.join(', ')}`);
  }
});
