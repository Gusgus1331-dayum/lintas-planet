// Tes bersama untuk SETIAP planet prototipe di prototipe/daftar.ts. Planet baru ikut diperiksa tanpa mengubah berkas ini.
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { DAFTAR } from '../prototipe/daftar.ts';
import { TANPA, buatBot } from '../prototipe/inti/bot.ts';
import type { Profil } from '../prototipe/inti/bot.ts';
import { HARGA, buatLaga, hargaHindar, langkahLaga, lukai, pasangKalimat, sedangOleng } from '../prototipe/inti/laga.ts';
import type { Bekal, Laga } from '../prototipe/inti/laga.ts';
import { dalamSerangan, kunciPada, pada } from '../prototipe/inti/serangan.ts';
import type { Serangan } from '../prototipe/inti/serangan.ts';
import { bacaSimpanan, bukaPlanet, catatJejak, catatKemajuan, simpananBaru } from '../prototipe/inti/simpanan.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import type { Babak, DefPlanet } from '../prototipe/inti/tipe.ts';
import type { Masukan } from '../src/aturan/simulasi.ts';
import { BATAS, DT, MULAI_LAGU } from '../src/aturan/tetap.ts';
import { LAGU } from '../src/data/lagu.ts';
import { TOKOH } from '../src/data/tokoh.ts';

/** `PLANET=mars` memeriksa satu planet saja. `npm run cek` memakainya supaya semua planet diperiksa bersamaan. */
const HANYA = process.env.PLANET;
const MAKS = 60 * 60 * 6;
function mainkan(p: DefPlanet, b: Babak, gerak: (d: Laga) => Masukan, benih = 1, bekal?: Bekal): Laga {
  const d = buatLaga(p, b, benih, bekal); let n = 0;
  while (d.hasil === 'jalan' && n++ < MAKS) { langkahLaga(d, gerak(d)); d.kejadian.length = 0; }
  return d;
}
const persen = (p: DefPlanet, b: Babak, profil: Profil, kali: number, bekal?: Bekal) => { let n = 0; for (let i = 1; i <= kali; i++) n += +(mainkan(p, b, buatBot(profil, i), i, bekal).hasil === 'menang'); return n / kali * 100; };

// ---------- Tempat aman ----------
// Dihitung mundur di petak 1 x 1: dari petak mana saja pemain masih bisa selamat, dengan laju tiga perempat dan tanpa menghindar.
const NX = BATAS.x * 2 + 1, NY = BATAS.y * 2 + 1, semuaPetak = Array.from({ length: NX * NY }, (_, i) => [i % NX - BATAS.x, Math.floor(i / NX) - BATAS.y] as const);
function selamat(serangan: readonly Serangan[], dari: number, spb: number, laju: number): Uint8Array {
  let kini = new Uint8Array(NX * NY).fill(1); const langkah = 1 / (HARGA.laju * laju * 0.75) / spb, sampai = Math.max(dari, ...serangan.map((s) => s.t + s.def.lama));
  for (let k = Math.ceil((sampai - dari) / langkah); k >= 0; k--) {
    const t = dari + k * langkah, nyala = serangan.filter((s) => t + langkah > s.t && t < s.t + s.def.lama), lalu = new Uint8Array(NX * NY), geser = nyala.map((s) => pada(s, t));
    for (let i = 0; i < lalu.length; i++) {
      const [x, y] = semuaPetak[i]!; if (geser.some((s) => dalamSerangan(s, x, y))) continue;
      lalu[i] = kini[i]! | (x > -BATAS.x ? kini[i - 1]! : 0) | (x < BATAS.x ? kini[i + 1]! : 0) | (y > -BATAS.y ? kini[i - NX]! : 0) | (y < BATAS.y ? kini[i + NX]! : 0);
    }
    kini = lalu;
  }
  return kini;
}
/** Kosong kalau tiap serangan yang muncul masih bisa dihindari dari semua tempat yang tadinya aman. */
function jebakan(p: DefPlanet, urutan: readonly string[], spb: number): string | null {
  const w = { planet: p, serangan: [] as Serangan[], no: 0 }; let awal = 0;
  for (const id of urutan) { const k = p.kalimat[id]!; pasangKalimat(w, k, awal); awal += k.panjang ?? 8; }
  const tetap = w.serangan.filter((s) => s.terkunci), laju = p.kapal?.laju ?? 1, ikut = w.serangan.filter((s) => !s.terkunci), lihat = (s: Serangan) => s.t - s.def.aba;
  const sebut = (s: Serangan, i: number) => `${s.id} di ketukan ${s.t} (${urutan.join(' > ')}) menjebak pemain di ${semuaPetak[i]}`;
  for (const t of new Set(tetap.map(lihat))) {
    const masih = (s: Serangan) => s.t + s.def.lama > t, dulu = selamat(tetap.filter((s) => lihat(s) < t && masih(s)), t, spb, laju), kini = selamat(tetap.filter((s) => lihat(s) <= t && masih(s)), t, spb, laju);
    const i = dulu.findIndex((v, j) => !!v && !kini[j]); if (i >= 0) return sebut(tetap.find((s) => lihat(s) === t)!, i);
  }
  // Yang mengincar pemain: dari tempat dia terkunci, pemain harus masih sempat keluar.
  for (const t of new Set(ikut.map(kunciPada))) {
    const lain = tetap.filter((s) => lihat(s) <= t && s.t + s.def.lama > t), dulu = selamat(lain, t, spb, laju), bareng = ikut.filter((s) => kunciPada(s) <= t && s.t + s.def.lama > t);
    for (let i = 0; i < semuaPetak.length; i++) {
      const [x, y] = semuaPetak[i]!; if (!dulu[i] || x % 2 || y % 3) continue;
      if (!selamat([...lain, ...bareng.map((s) => ({ ...s, x: s.ikutX ? x : s.x, y: s.ikutY ? y : s.y }))], t, spb, laju)[i]) return sebut(bareng[0]!, i);
    }
  }
  return null;
}
/** Semua kalimat yang bisa keluar berurutan di satu babak. */
function urutanMungkin(b: Babak): string[][] {
  if (b.urut) return [[...b.urut]];
  return b.fase!.flatMap((f) => {
    const kenal = [...f.kenal ?? []], pasang = [...f.acak.flatMap((a) => f.acak.filter((c) => c !== a).map((c) => [a, c])), ...f.acak.flatMap((a) => [[a, f.tutup], [f.tutup, a]])];
    return [...(kenal.length ? f.acak.map((a) => [...kenal, a]) : []), ...pasang];
  });
}

test('daftar prototipe cocok dengan isi foldernya', () => {
  const folder = readdirSync('prototipe', { withFileTypes: true }).filter((f) => f.isDirectory() && existsSync(`prototipe/${f.name}/index.html`)).map((f) => f.name);
  assert.deepEqual(DAFTAR.map((p) => p.id).sort(), folder.sort(), 'tiap folder yang punya index.html harus ada di prototipe/daftar.ts, dan id-nya sama dengan nama folder');
});

for (const p of DAFTAR.filter((x) => !HANYA || x.id === HANYA)) {
  const babak = daftarBabak(p), spb = (b: Babak) => 60 / (p.lagu[b.lagu] ?? LAGU[b.lagu as keyof typeof LAGU]).bpm;

  test(`${p.nama}: datanya lengkap`, () => {
    for (const b of babak) {
      assert.ok(p.lagu[b.lagu] ?? LAGU[b.lagu as keyof typeof LAGU], `lagu ${b.lagu} tidak ada`);
      assert.ok(!!b.urut !== !!b.lawan, `${b.id}: isi salah satu, urut atau lawan`); assert.equal(!!b.lawan, !!b.fase?.length, `${b.id}: boss butuh fase`);
      for (const id of [...b.urut ?? [], ...(b.fase ?? []).flatMap((f) => [...f.kenal ?? [], ...f.acak, f.tutup])]) assert.ok(p.kalimat[id], `${b.id}: kalimat ${id} tidak ada`);
      for (const f of b.fase ?? []) assert.ok(p.kalimat[f.tutup]!.celah, `${b.id}: ${f.tutup} harus punya celah`);
    }
    assert.equal(new Set(babak.map((b) => b.id)).size, babak.length, 'id babak tidak boleh kembar');
    for (const [id, s] of [...Object.entries(p.serangan), ...Object.entries(p.sebab ?? {})]) assert.ok(s.nama && s.kiat, `${id}: butuh nama dan kiat untuk layar gagal`);
    for (const [id, s] of Object.entries(p.serangan)) assert.ok(s.aba >= 1.5 && s.aba <= 5, `${id}: aba-aba harus 1,5 sampai 5 ketukan`);
    for (const [id, k] of Object.entries(p.kalimat)) for (const [s, t] of k.isi) { assert.ok(p.serangan[s], `${id}: serangan ${s} tidak ada`); assert.ok(t >= 0 && t + p.serangan[s]!.lama <= (k.panjang ?? 8), `${id}: ${s} lewat dari panjang kalimat`); }
    const kenal = new Set([...Object.keys(TOKOH), ...Object.keys(p.tokoh), '']), kata = p.alur.flatMap((a) => a.jenis === 'cerita' ? a.baris : a.jenis === 'pilih' ? a.opsi.flatMap((o) => o.akibat) : [...Object.values(a.babak.ucap ?? {}).flat(), ...(a.babak.radio ?? []).map((r) => r[1])]).concat(Object.values(p.kalimat).flatMap((k) => (k.ucap ?? []).map((u) => u[1])));
    for (const a of p.alur) if (a.jenis === 'cerita' && a.syarat) { assert.ok(!a.syarat.menang || babak.some((b) => b.id === a.syarat!.menang && b.lawan), 'syarat menang harus menyebut boss'); assert.ok(!a.syarat.pilih || p.alur.some((x) => x.jenis === 'pilih' && x.opsi.some((o) => o.id === a.syarat!.pilih)), 'syarat pilih harus menyebut pilihan'); }
    for (const [siapa] of kata) assert.ok(kenal.has(siapa), `tokoh ${siapa} tidak dikenal`);
  });

  test(`${p.nama}: serangan baru dikenalkan sendirian dulu`, () => {
    const sudah = new Set<string>();
    for (const b of babak) {
      const isi = (id: string) => p.kalimat[id]!.isi.map(([s]) => s);
      const perkenalan = (id: string) => { const baru = new Set(isi(id).filter((s) => !sudah.has(s))); assert.ok(!baru.size || isi(id).length === 1, `${b.id}: ${[...baru]} pertama kali muncul di ${id}, dan tidak sendirian`); for (const s of baru) sudah.add(s); };
      b.urut?.forEach(perkenalan);
      for (const f of b.fase ?? []) { f.kenal?.forEach(perkenalan); for (const id of [...f.acak, f.tutup]) for (const s of isi(id)) assert.ok(sudah.has(s), `${b.id}: ${s} di ${id} belum pernah dikenalkan`); }
    }
  });

  test(`${p.nama}: semua serangan bisa dihindari`, () => {
    for (const b of babak) for (const u of urutanMungkin(b)) assert.equal(jebakan(p, u, spb(b)), null, b.id);
  });

  test(`${p.nama}: bot diam kalah, bot jago menang`, () => {
    for (const b of babak) {
      if (!b.aman) assert.equal(mainkan(p, b, () => TANPA).hasil, 'kalah', `${b.id}: pemain yang diam harus kalah`);
      const jago = persen(p, b, 'jago', 20); assert.ok(jago >= 90, `${b.id}: bot jago cuma menang ${jago}%`);
    }
    // Pilihan tidak boleh membuat babak sesudahnya mustahil.
    const i = p.alur.findIndex((a) => a.jenis === 'pilih'), pilih = p.alur[i];
    if (pilih?.jenis === 'pilih') for (const o of pilih.opsi) for (const a of p.alur.slice(i)) if (a.jenis === 'main') { const n = persen(p, a.babak, 'jago', 20, { jejak: o.id }); assert.ok(n >= 80, `${a.babak.id} setelah ${o.id}: bot jago cuma menang ${n}%`); }
  });

  test(`${p.nama}: kesulitannya pas`, () => {
    for (const b of babak) if (b.santai) { const n = persen(p, b, 'santai', 200); assert.ok(n >= b.santai[0] && n <= b.santai[1], `${b.id}: bot santai menang ${n}%, seharusnya ${b.santai.join(' sampai ')}%`); }
  });

  test(`${p.nama}: punya satu pilihan dengan dua risiko`, () => {
    const pilih = p.alur.filter((a) => a.jenis === 'pilih');
    assert.equal(pilih.length, 1); for (const o of pilih[0]!.opsi) assert.ok(o.risiko.length > 5);
  });
}

// ---------- Aturan bersama ----------
const POLOS: DefPlanet = { id: 'x', nama: 'x', rasa: '', lagu: {}, tokoh: {}, serangan: {}, kalimat: { kosong: { nama: '', panjang: 999, isi: [] } }, alur: [] };
const polos = (tambah: Partial<Babak> = {}) => buatLaga(POLOS, { id: 'x', nama: 'x', tujuan: '', lagu: 'panen', kuat: 1, urut: ['kosong'], ...tambah });
/** Maju sampai tepat di ketukan ke-k. */
const sampai = (d: Laga, k: number, m: Masukan = TANPA) => { while (d.ketuk < k) langkahLaga(d, m); };
const HINDAR: Masukan = { ...TANPA, hindar: true, x: 1 };

test('harga: menghindar pas ketukan separuh harga, dan yang beruntun lebih mahal', () => {
  const pas = polos(); sampai(pas, 8 - DT / 2); langkahLaga(pas, HINDAR);
  const luar = polos(); sampai(luar, 8.5); langkahLaga(luar, HINDAR);
  assert.equal(HARGA.tenaga - pas.tenaga, HARGA.hindar / 2); assert.equal(HARGA.tenaga - luar.tenaga, HARGA.hindar);
  assert.ok(luar.kejadian.some((k) => k.jenis === 'hindar') && pas.kejadian.some((k) => k.jenis === 'pas'));
  sampai(luar, 10.4); assert.equal(hargaHindar(luar), HARGA.hindar * HARGA.mahalBeruntun);
  langkahLaga(luar, HINDAR); assert.ok(luar.jedaHindar > HARGA.lamaHindar + HARGA.jeda, 'jeda hindaran kedua harus lebih panjang');
});
test('harga: menembak memakai tenaga dan melambatkan kapal', () => {
  const a = polos(), b = polos(); sampai(a, 0.9, { ...TANPA, x: 1 }); sampai(b, 0.9, { ...TANPA, x: 1, tembak: true });
  assert.ok(b.x < a.x * 0.8); assert.ok(b.tenaga < a.tenaga);
});
test('harga: tenaga habis membuat kapal oleng satu ketukan, tapi masih bisa bergerak', () => {
  const d = polos(); d.tenaga = 1; langkahLaga(d, { ...TANPA, tembak: true });
  assert.ok(sedangOleng(d)); const x = d.x, n = d.peluru.length, k = d.ketuk;
  sampai(d, k + 0.9, { ...HINDAR, tembak: true }); assert.ok(d.x > x + 2); assert.equal(d.hindar, 0); assert.ok(d.peluru.length <= n);
  sampai(d, k + 1.1); assert.ok(!sedangOleng(d));
});
test('harga: sel pulih butuh satu ketukan, dan hangus kalau kena', () => {
  const pulih = () => { const d = polos(); d.nyawa = 40; langkahLaga(d, { ...TANPA, pulih: true }); return d; };
  const a = pulih(), k = a.ketuk; assert.equal(a.nyawa, 40); sampai(a, k + 1.05); assert.equal(a.nyawa, 40 + HARGA.isiSel); assert.equal(a.sel, HARGA.sel - 1);
  const b = pulih(); lukai(b, 10, 'x'); sampai(b, k + 2); assert.equal(b.nyawa, 30); assert.equal(b.sel, HARGA.sel - 1);
});
test('babak aman tidak mengurangi nyawa', () => { const d = polos({ aman: true }); assert.ok(lukai(d, 999, 'x')); assert.equal(d.nyawa, HARGA.nyawa); });
test('mekanik khas dipanggil tiap langkah dan pengalinya berlaku', () => {
  const d = polos({ siapkan: (q) => { q.khas.n = 0; }, khas: (q) => { q.khas.n!++; q.pengali.hindar = 2; q.dorong.x = 5; } });
  sampai(d, 8.5); assert.ok(d.khas.n! > 100); assert.ok(d.x > 10); assert.equal(hargaHindar(d), HARGA.hindar * 2);
});
test('tembakan yang luput dilaporkan', () => {
  const d = polos({ urut: undefined, lawan: [{ nama: '', gelar: '', hp: 100, r: 1 }], fase: [{ acak: [], tutup: 'kosong' }] }); d.x = -16; let luput = 0;
  for (let i = 0; i < 120; i++) { langkahLaga(d, { ...TANPA, tembak: true, x: -1 }); luput += d.kejadian.filter((k) => k.jenis === 'meleset').length; d.kejadian.length = 0; }
  assert.ok(luput > 0); assert.equal(d.lawan[0]!.hp, 100);
});

test('simpanan: pulang pergi, menolak yang rusak, dan jejaknya tersimpan', () => {
  const s = catatKemajuan(catatJejak(bukaPlanet(simpananBaru(), 'arena'), 'arena', 'bawa'), 'arena', 3);
  assert.deepEqual(bacaSimpanan(JSON.stringify(s)), s); assert.equal(catatKemajuan(s, 'arena', 1).kemajuan.arena, 3, 'kemajuan tidak pernah mundur');
  for (const t of ['', '{', 'null', '[]', '{"versi":99}']) assert.equal(bacaSimpanan(t), null);
  assert.deepEqual(bacaSimpanan('{"versi":1,"jejak":{"a":1,"b":"c"},"dibuka":["a",3,"a"],"kemajuan":{"a":-1,"b":2}}'), { versi: 1, jejak: { b: 'c' }, dibuka: ['a'], kemajuan: { b: 2 }, menang: [] });
});
test('ketukan pertama jatuh setelah jeda awal lagu', () => { const d = polos(); assert.ok(Math.abs(d.ketuk * d.spb + MULAI_LAGU) < 1e-9); });
