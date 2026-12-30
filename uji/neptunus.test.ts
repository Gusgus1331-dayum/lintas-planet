// Mekanik khas Neptunus dan tiga akhirnya. Yang berlaku untuk semua planet ada di prototipe.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { TANPA, buatBot } from '../prototipe/inti/bot.ts';
import { HARGA, buatLaga, langkahLaga, pasangKalimat, serang } from '../prototipe/inti/laga.ts';
import type { Bekal, Laga } from '../prototipe/inti/laga.ts';
import { dalamSerangan, kunciPada, pada } from '../prototipe/inti/serangan.ts';
import type { Serangan } from '../prototipe/inti/serangan.ts';
import { bacaSimpanan, catatJejak, simpananBaru } from '../prototipe/inti/simpanan.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import { ADEGAN_AKHIR, JEJAK, SYARAT_PULANG, jejakKurang, jumlahKasih, tentukanAkhir } from '../prototipe/neptunus/akhir.ts';
import type { Akhir, Jejak } from '../prototipe/neptunus/akhir.ts';
import { BANTUAN, GERBANG, KURSI, PINJAM, PUSARAN, TUNDA_GEMA, isiKursi, saringFase, waktuKursi } from '../prototipe/neptunus/kembali.ts';
import { NEPTUNUS } from '../prototipe/neptunus/planet.ts';
import { RAGU, letakDulu, samarkan, sedangRagu, sedangYakin } from '../prototipe/neptunus/ragu.ts';
import { SEMPURNA, contoh } from '../prototipe/neptunus/triton.ts';
import { DUDUK, LENTERA, PALU, duduk, lentera, sedangDuduk } from '../prototipe/neptunus/tuntun.ts';
import type { Masukan } from '../src/aturan/simulasi.ts';
import { BATAS, DT } from '../src/aturan/tetap.ts';

const babak = (id: string) => daftarBabak(NEPTUNUS).find((b) => b.id === id)!;
const KASIH: Jejak = Object.fromEntries(JEJAK.map((p) => [p[0], p[1]])), LAIN: Jejak = Object.fromEntries(JEJAK.map((p) => [p[0], p[2]]));
/** Jejak dengan sekian belas kasih pertama, sisanya pilihan lain. */
const campur = (n: number): Jejak => Object.fromEntries(JEJAK.map((p, i) => [p[0], p[i < n ? 1 : 2]]));
/** Maju tanpa serangan terjadwal, supaya yang diuji cuma satu hal. */
const maju = (d: Laga, ketukan: number, m: Masukan = TANPA, tiap?: () => void) => { const k = d.ketuk + ketukan; while (d.ketuk < k && d.hasil === 'jalan') { d.antre.length = 0; d.ujung = 1e6; tiap?.(); langkahLaga(d, m); } };
const kosong = (id: string, bekal: Bekal = {}) => { const d = buatLaga(NEPTUNUS, babak(id), 1, bekal); langkahLaga(d, TANPA); maju(d, 0.1); d.serangan = []; d.khas.maju = 0; return d; };
const sampai = (d: Laga, ketuk: number, tiap?: () => void) => { while (d.ketuk < ketuk && d.hasil === 'jalan') { tiap?.(); langkahLaga(d, TANPA); } };
const ucapan = (d: Laga) => d.kejadian.filter((e) => e.jenis === 'ucap').map((e) => `${e.siapa}: ${e.teks}`);

// ---------- Tiga akhir ----------
const terbuka = (j: Jejak) => ADEGAN_AKHIR.filter((a) => a.jenis === 'cerita' && a.syarat!.jika!(j)).map((a) => a.jenis === 'cerita' ? a.baris : []);
test('Neptunus: akhir ditentukan tawaran Elang dan jumlah jejak belas kasih', () => {
  const kasus: [Jejak, Akhir | null][] = [
    [{}, null], [KASIH, null], [{ neptunus: 'tolak' }, 'mengantar'], [{ neptunus: 'terima' }, 'nakhoda'], [{ ...KASIH, neptunus: 'terima' }, 'nakhoda'], [{ ...LAIN, neptunus: 'terima' }, 'nakhoda'],
    [{ ...LAIN, neptunus: 'tolak' }, 'mengantar'], [{ ...campur(3), neptunus: 'tolak' }, 'mengantar'], [{ ...campur(4), neptunus: 'tolak' }, 'pulang'], [{ ...KASIH, neptunus: 'tolak' }, 'pulang'],
    [{ mars: 'ngawur', bumi: 'tolong', neptunus: 'tolak' }, 'mengantar'],
  ];
  for (const [j, a] of kasus) assert.equal(tentukanAkhir(j), a, JSON.stringify(j));
  assert.equal(SYARAT_PULANG, 4); assert.equal(jumlahKasih({}), 0); assert.equal(jejakKurang({}).length, 7); assert.deepEqual(jejakKurang(KASIH), []);
});
test('Neptunus: tepat satu akhir dan satu catatan terbuka untuk semua kemungkinan jejak', () => {
  // Tiap planet: belas kasih, pilihan lain, atau belum dimainkan. 3^7 kemungkinan, dikali dua jawaban.
  for (let n = 0; n < 3 ** 7; n++) for (const neptunus of ['tolak', 'terima']) {
    const j: Record<string, string> = { neptunus }; JEJAK.forEach((p, i) => { const v = Math.floor(n / 3 ** i) % 3; if (v) j[p[0]] = p[v as 1 | 2]; });
    const t = terbuka(j); assert.equal(t.length, 2, JSON.stringify(j)); assert.match(t[0]!.at(-1)![1], /^Akhir: /); const catatan = t[1]!.map((k) => k[1]).join(' '); assert.match(catatan, /Surat Telat belum ada/);
    for (const p of JEJAK) assert.equal(catatan.includes(p[3]), j[p[0]] !== p[1], `${p[3]} di catatan, ${JSON.stringify(j)}`);
  }
});
test('Neptunus: ketiga akhir tercapai dari simpanan yang disimpan lalu dibaca lagi', () => {
  const akhir = (j: Jejak, pilih: string) => { let s = simpananBaru(); for (const [id, v] of Object.entries(j)) s = catatJejak(s, id, v); s = bacaSimpanan(JSON.stringify(catatJejak(s, 'neptunus', pilih)))!; return terbuka(s.jejak)[0]!.at(-1)![1]; };
  assert.equal(akhir({}, 'terima'), 'Akhir: Nakhoda.'); assert.equal(akhir({}, 'tolak'), 'Akhir: Mengantar.'); assert.equal(akhir(campur(3), 'tolak'), 'Akhir: Mengantar.'); assert.equal(akhir(campur(4), 'tolak'), 'Akhir: Pulang.'); assert.equal(akhir(KASIH, 'tolak'), 'Akhir: Pulang.');
  assert.ok(terbuka({}).every((b) => !/^Akhir/.test(b.at(-1)![1])), 'belum memilih tidak boleh membuka akhir');
});

// ---------- Ragu ----------
test('Neptunus: berpindah membuat yakin, goyang di tempat dan diam membuat ragu', () => {
  const coba = (gerak: (d: Laga) => void) => { const d = kosong('laut'); maju(d, 9, TANPA, () => gerak(d)); return d; };
  const keliling = coba((d) => { d.x = Math.sin(d.ketuk * 0.8) * 10; }), goyang = coba((d) => { d.x = Math.sin(d.ketuk * 6) * 2; }), diam = coba(() => {});
  assert.ok(sedangYakin(keliling)); assert.equal(keliling.pengali.rusak, RAGU.rusak); assert.ok(sedangRagu(goyang), 'goyang di tempat tidak dihitung maju'); assert.ok(sedangRagu(diam)); assert.equal(diam.pengali.rusak, 1);
});
test('Neptunus: ragu hilang setelah berpindah, dihitung sejak ragunya muncul', () => {
  const d = kosong('laut'); d.khas.langkah = 99; maju(d, 6); assert.ok(sedangRagu(d)); assert.equal(d.khas.langkah, 0, 'gerakan sebelum ragu tidak ikut dihitung');
  maju(d, 4); assert.ok(sedangRagu(d), 'diam tidak menghilangkannya'); const awal = d.ketuk; while (sedangRagu(d) && d.ketuk < awal + 12) maju(d, 0.1, TANPA, () => { d.x += (d.ketuk % 8 < 4 ? 1 : -1) * 12 * DT; });
  assert.ok(d.ketuk - awal >= RAGU.lepas - 0.2 && d.ketuk - awal < 6, `hilang setelah ${(d.ketuk - awal).toFixed(1)} ketukan`);
});
/** Dari semua petak yang aman saat serangannya mulai terlihat (atau terkunci), pemain masih bisa keluar dengan laju tiga perempat. */
function lolos(isi: readonly Serangan[], x: number, y: number, dari: number, spb: number): boolean {
  const langkah = 0.25, lompat = HARGA.laju * 0.75 * spb * langkah, ujung = Math.max(...isi.map((s) => s.t + s.def.lama)); let kini = [[x, y] as const];
  for (let t = dari; t < ujung; t += langkah) {
    const lagi = new Map<string, readonly [number, number]>(), nyala = isi.filter((s) => t + langkah > s.t && t < s.t + s.def.lama).map((s) => pada(s, t));
    for (const [a, b] of kini) for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const p = Math.max(-BATAS.x, Math.min(BATAS.x, a + i * lompat)), q = Math.max(-BATAS.y, Math.min(BATAS.y, b + j * lompat)); if (!nyala.some((s) => dalamSerangan(s, p, q))) lagi.set(`${Math.round(p)},${Math.round(q)}`, [p, q]); }
    kini = [...lagi.values()]; if (!kini.length) return false;
  }
  return true;
}
test('Neptunus: aba-aba yang samar masih selalu bisa dihindari', () => {
  const samar = { ...NEPTUNUS, serangan: Object.fromEntries(Object.entries(NEPTUNUS.serangan).map(([id, s]) => [id, samarkan(s)])) }, spb = kosong('laut').spb;
  for (const [id, s] of Object.entries(NEPTUNUS.serangan)) { const v = samar.serangan[id]!; assert.ok(v.aba >= Math.min(s.aba, RAGU.abaMin), id); assert.ok(v.aba > (s.kunci ?? 1) || s.aba <= RAGU.abaMin, `${id} terkunci sebelum terlihat`); assert.deepEqual({ ...v, aba: s.aba }, s, `${id} cuma boleh berubah aba-abanya`); }
  assert.ok(RAGU.pudar <= 0.3, 'tanda merah dan hijau harus tetap terbaca');
  for (const [id, k] of Object.entries(samar.kalimat)) {
    const w = { planet: samar, serangan: [] as Serangan[], no: 0 }; pasangKalimat(w, k, 0);
    for (const s of w.serangan) for (const [x, y] of [[0, -2], [-14, 0], [14, 0], [6, 5], [-6, -5]] as const) {
      const lihat = s.terkunci ? s.t - s.def.aba : kunciPada(s), bareng = w.serangan.filter((q) => q.t + q.def.lama > lihat && (q.terkunci ? q.t - q.def.aba <= lihat : kunciPada(q) <= lihat)).map((q) => ({ ...q, x: q.ikutX ? x : q.x, y: q.ikutY ? y : q.y }));
      const lain = bareng.filter((q) => q !== s); if (lain.length && !lolos(lain, x, y, lihat, spb)) continue; // tempat itu sudah tidak aman sebelum serangan ini terlihat
      assert.ok(lolos(bareng, x, y, lihat, spb), `${id}: ${s.id} menjebak dari ${x},${y}`);
    }
  }
});
test('Neptunus: ragu cuma memotong aba-aba yang belum terlihat', () => {
  const d = kosong('laut'); serang(d, 'ombak', { y: 0 }); d.serangan[0]!.tampil = true; d.no++; serang(d, 'pilar', { x: 0 }); d.serangan[1]!.t += 4; d.khas.ragu = 1; d.khas.langkah = 0; langkahLaga(d, TANPA);
  assert.equal(d.serangan[0]!.def.aba, NEPTUNUS.serangan.ombak!.aba); assert.ok(d.serangan[1]!.def.aba < NEPTUNUS.serangan.pilar!.aba);
});

// ---------- Bertahan atau pindah di stage ----------
test('Neptunus: lentera selalu muncul di seberang, cuma terbuka saat yakin, dan padam oleh ragu', () => {
  const muncul = (gerak: (d: Laga) => void) => { const d = kosong('laut'); d.nyawa = 50; d.tenaga = 20; while (!lentera(d) && d.ketuk < 40) maju(d, 0.05, TANPA, () => gerak(d)); return d; };
  const keliling = (d: Laga) => { d.x = Math.sin(d.ketuk * 0.8) * 10; }, d = muncul(keliling), l = lentera(d)!; assert.ok(l.terbuka); assert.ok(Math.hypot(l.x - d.x, l.y - d.y) > LENTERA.jauh - 1.5);
  const ragu = muncul(keliling); ragu.khas.maju = 0; ragu.x = l.x; ragu.y = l.y; const kotakLentera = lentera(ragu)!; maju(ragu, 0.05, TANPA, () => { ragu.x = kotakLentera.x; ragu.y = kotakLentera.y; }); assert.equal(ragu.khas.ambil, undefined, 'belum yakin, belum terbuka'); assert.ok(lentera(ragu)); ragu.khas.ragu = 1; ragu.khas.langkah = 0; maju(ragu, 0.05); assert.equal(lentera(ragu), null);
  maju(d, 0.05, TANPA, () => { d.x = l.x; d.y = l.y; }); assert.equal(d.khas.ambil, 1); assert.equal(d.nyawa, 50 + LENTERA.nyawa); assert.ok(d.tenaga >= 20 + LENTERA.tenaga); assert.equal(lentera(d), null);
  assert.ok((26 - LENTERA.r) / (HARGA.laju * 0.75) / d.spb < LENTERA.lama, 'lentera paling jauh harus masih terkejar');
});
test('Neptunus: duduk menahan serangan tapi membuat ragu, lalu dudukannya retak', () => {
  const d = kosong('dewan'); while (!duduk(d) && d.ketuk < 40) maju(d, 0.05, TANPA, () => { d.khas.maju = 1; }); const k = duduk(d)!, awal = d.ketuk; d.khas.maju = RAGU.penuh; const diam = () => { d.x = k.x; d.y = k.y; };
  serang(d, 'laras', { x: k.x }); d.serangan[0]!.t = d.ketuk + 1; maju(d, 1.5, TANPA, diam); assert.ok(sedangDuduk(d)); assert.equal(d.nyawa, 100); assert.equal(d.khas.terhalang, 1);
  while (!sedangRagu(d) && d.ketuk < awal + 10) maju(d, 0.05, TANPA, diam); assert.ok(d.ketuk - awal > 2 && d.ketuk - awal < 5, `ragu setelah ${(d.ketuk - awal).toFixed(1)} ketukan`); maju(d, 0.05, TANPA, diam); assert.equal(duduk(d), null); assert.ok(!sedangDuduk(d));
  assert.ok(d.serangan.some((s) => s.id === 'palu'), 'palunya sudah datang'); maju(d, 3.5, TANPA, diam); assert.ok(d.nyawa < 100, 'palu tidak ditahan dudukan'); assert.equal(d.sebab, 'palu'); assert.ok(DUDUK.lama < DUDUK.tiap);
});
test('Neptunus: palu cuma datang ke yang ragu, dan selalu masih bisa dihindari', () => {
  const yakin = kosong('dewan'); maju(yakin, 30, TANPA, () => { yakin.x = Math.sin(yakin.ketuk * 0.8) * 10; yakin.y = 8; }); assert.equal(yakin.khas.kaliPalu, undefined);
  let banyak = 0;
  for (const benih of [1, 2, 3, 4]) { const d = buatLaga(NEPTUNUS, babak('dewan'), benih), bot = buatBot('santai', benih), lihat = new Set<number>(); // main sungguhan, nyawa diisi terus supaya semua bagian terlewati
    while (d.hasil === 'jalan') { d.nyawa = 100; langkahLaga(d, benih % 2 ? bot(d) : TANPA); d.kejadian.length = 0;
      for (const p of d.serangan) if (p.id === 'palu' && p.terkunci && !p.mendarat && !lihat.has(p.no) && d.ketuk > PALU.mulai) { lihat.add(p.no); banyak++;
        const bareng = d.serangan.filter((s) => s.tampil && s.t + s.def.lama > d.ketuk), lain = bareng.filter((s) => s !== p); if (!lain.length || lolos(lain, d.x, d.y, d.ketuk, d.spb)) assert.ok(lolos(bareng, d.x, d.y, d.ketuk, d.spb), `palu menjebak di ketukan ${d.ketuk.toFixed(1)}`);
        for (const s of lain) assert.ok(s.t > p.t + p.def.lama || s.t + s.def.lama < p.t, `${s.id} berbarengan dengan palu`); } } }
  assert.ok(banyak >= 15, `cuma ${banyak} palu yang diperiksa`);
});
test('Neptunus: di kedua stage, yang memakai yakin menang jauh lebih sering daripada yang mengabaikannya', () => {
  const persen = (id: string, planet: typeof NEPTUNUS) => { let n = 0; for (let i = 1; i <= 60; i++) { const d = buatLaga(planet, babak(id), i), bot = buatBot('santai', i); while (d.hasil === 'jalan') { langkahLaga(d, bot(d)); d.kejadian.length = 0; } n += +(d.hasil === 'menang'); } return n / 60 * 100; };
  for (const id of ['laut', 'dewan']) { const pakai = persen(id, NEPTUNUS), abai = persen(id, { ...NEPTUNUS, nilai: undefined, akal: undefined }); assert.ok(pakai - abai >= 15, `${id}: memakai ${pakai.toFixed(0)}%, mengabaikan ${abai.toFixed(0)}%`); }
});

// ---------- Triton ----------
test('Neptunus: contoh Triton persis kebalikan dari yang mendarat', () => {
  for (const [id, k] of Object.entries(NEPTUNUS.kalimat).filter(([id]) => /^(tiga|empat|lima|enam)/.test(id))) {
    const d = kosong('triton'); d.serangan = []; d.antre = [{ ...k, awal: Math.ceil(d.ketuk) + 1, akhir: Math.ceil(d.ketuk) + 1 + k.panjang! } as unknown as Laga['antre'][number]]; const awal = d.antre[0]!.awal, lihat: string[] = [];
    for (let i = 0; i < k.isi.length; i++) { d.ketuk = awal + i + 0.5; const c = contoh(d)!; assert.equal(c.ke, i + 1); lihat.push(c.id + JSON.stringify(c.o)); }
    d.ketuk = awal + k.isi.length + 0.1; assert.equal(contoh(d), null);
    assert.deepEqual(lihat.reverse(), k.isi.map(([s, , o]) => s + JSON.stringify(o)), id); assert.ok(k.isi[0]![1] >= k.isi.length + 2, `${id} mendarat sebelum contohnya selesai`);
  }
});
test('Neptunus: rangkaian tanpa kena membuat Triton pusing, kena sekali tidak', () => {
  const coba = (kena: boolean) => {
    const d = buatLaga(NEPTUNUS, babak('triton'), 1); d.lawan[0]!.hp = 1e5; let mulai: number | undefined; const hp = () => 1e5 - d.lawan[0]!.hp;
    while (d.hasil === 'jalan' && (mulai === undefined || d.khas.rangkai === mulai) && d.ketuk < 90) { d.nyawa = 100; if (mulai === undefined || !kena) for (const s of d.serangan) s.kena = true; else for (const s of d.serangan) if (!s.mendarat) s.kena = false; langkahLaga(d, TANPA); mulai ??= d.khas.rangkai; }
    return { hafal: d.khas.hafal ?? 0, luka: hp() };
  };
  const sempurna = coba(false); assert.equal(sempurna.hafal, 1); assert.equal(sempurna.luka, SEMPURNA); assert.deepEqual(coba(true), { hafal: 0, luka: 0 });
});

// ---------- Laut ----------
test('Neptunus: tarikan pusaran bisa dilawan, dan pinggirnya mengisi tenaga', () => {
  assert.ok(PUSARAN.tarik <= HARGA.laju * 0.25, 'tes tempat aman memakai tiga perempat laju, jadi tarikannya maksimal seperempat');
  const d = kosong('laut'); serang(d, 'pusaran', { x: 0, y: 0 }); d.serangan[0]!.t = d.ketuk + 1; maju(d, 0.5, TANPA, () => { d.x = 5; d.y = 0; }); assert.equal(d.pengali.pulihTenaga, PUSARAN.tenaga); assert.ok(d.dorong.x < 0 && Math.hypot(d.dorong.x, d.dorong.y) <= PUSARAN.tarik);
  maju(d, 0.1, TANPA, () => { d.x = 15; d.y = 0; }); assert.equal(d.pengali.pulihTenaga, 1);
});
test('Neptunus: celah Kala mengisi tenaga dan nyawa, celah Pipit membuat yakin, dan modul yang disimpan memutus suaranya', () => {
  for (const [nama, g] of Object.entries(GERBANG)) {
    const k = Object.entries(NEPTUNUS.kalimat).find(([, x]) => x.nama === nama)![1], pilar = k.isi.filter(([id]) => id === 'pilar').map(([id, , o]) => ({ def: NEPTUNUS.serangan[id]!, x: o!.x as number, y: 0, sisi: 'kiri' as const }));
    for (const [a, b] of [g.pipit, g.kala]) for (let x = a + 0.1; x < b; x += 0.1) assert.ok(!pilar.some((s) => dalamSerangan(s, x, 0)), `${nama}: celahnya tertutup di ${x.toFixed(1)}`);
    assert.ok(g.pipit[1] - g.pipit[0] > (g.kala[1] - g.kala[0]) * 2);
  }
  const lewat = (x: number, bekal: Bekal = {}) => {
    const d = buatLaga(NEPTUNUS, { ...babak('laut'), urut: ['suaraKanan', 'sunyi'] }, 1, bekal), dengar: string[] = []; let isi = 0; while (d.hasil === 'jalan' && d.ketuk < 13) { d.x = x; d.y = 0; d.vx = d.vy = 0; if (d.ketuk < 9.9) { d.tenaga = 20; d.nyawa = 60; } const n = d.nyawa; langkahLaga(d, TANPA); if (d.nyawa > n + 1) isi = Math.round(d.nyawa - n); dengar.push(...ucapan(d)); d.kejadian.length = 0; } return { d, dengar, isi };
  };
  const kala = lewat(8.4), pipit = lewat(-8), simpan = lewat(8.4, { semua: { uranus: 'simpan' } });
  assert.equal(kala.d.khas.ikutKala, 1); assert.equal(kala.isi, 8); assert.ok(kala.d.tenaga > 90); assert.equal(pipit.d.khas.ikutPipit, 1); assert.equal(pipit.isi, 0);
  assert.equal(simpan.d.khas.ikutKala, undefined); assert.equal(simpan.isi, 0); assert.ok(simpan.dengar.filter((u) => u.startsWith('Kala')).every((u) => u.includes('...')) && simpan.dengar.some((u) => u.startsWith('Kala')));
});

// ---------- Dewan ----------
test('Neptunus: gema jatuh di tempatmu empat ketukan lalu', () => {
  const d = kosong('dewan'); maju(d, TUNDA_GEMA, TANPA, () => { d.x = -7; }); maju(d, 0.5, TANPA, () => { d.x = 6; }); assert.equal(Math.round(letakDulu(d, 2).x), -7);
  serang(d, 'gema', { x: 'kamu' }); maju(d, 1.4, TANPA, () => { d.x = 6; }); assert.equal(Math.round(d.serangan.find((s) => s.id === 'gema')!.x), -7);
});
test('Neptunus: kursi terisi, kosong, atau ditutup kain sesuai jejak', () => {
  const isi = (semua: Jejak, menang: string[] = []) => KURSI.map((k) => isiKursi({ bekal: { semua, menang } }, k)).join('');
  assert.equal(isi({}), '33333332'); assert.equal(isi(KASIH, ['triton']), '11111111'); assert.equal(isi(LAIN), '22222222');
  const waktu = waktuKursi(babak('dewan').urut!, NEPTUNUS.kalimat); assert.ok(waktu.every((t, i) => t > 0 && (!i || t > waktu[i - 1]!)));
  const main = (semua: Jejak) => { const d = buatLaga(NEPTUNUS, babak('dewan'), 1, { semua }); let mendarat = 0; sampai(d, 158, () => { d.nyawa = 50; mendarat += d.kejadian.filter((e) => e.jenis === 'mendarat').length; d.kejadian.length = 0; }); return { mendarat, ditahan: d.khas.ditahan ?? 0 }; };
  const kasih = main(KASIH), lain = main(LAIN); assert.equal(kasih.ditahan, 7); assert.equal(lain.ditahan, 0); assert.ok(kasih.mendarat < lain.mendarat, `${kasih.mendarat} dan ${lain.mendarat}`);
});

// ---------- Elang ----------
test('Neptunus: jurus yang dipinjam Elang cuma milik yang tidak ditolong, dan putarannya tidak memanjang', () => {
  const fase = babak('elang').fase!, bersih = saringFase(fase, {}), kasih = saringFase(fase, KASIH), lain = saringFase(fase, LAIN), pinjam = (f: typeof bersih) => f[0]!.acak.filter((id) => PINJAM[id]);
  assert.deepEqual(kasih, bersih); assert.deepEqual(pinjam(bersih), []); assert.deepEqual(pinjam(lain), ['pinjamGema', 'pinjamJali', 'pinjamMars']); assert.ok(lain.every((f) => f.acak.length <= 5 && f.acak.length >= 3)); assert.ok(lain[1]!.acak.includes('kawananMarah') && !bersih[1]!.acak.includes('kawananMarah'));
  for (const [id, planet] of Object.entries(PINJAM)) { const p = JEJAK.find((x) => x[0] === planet)!; assert.deepEqual(pinjam(saringFase(fase, { [planet]: p[2] })), [id]); }
});
test('Neptunus: yang ditolong datang membantu, dan Jali cuma datang kalau dia selamat dua kali', () => {
  const datang = (j: Jejak) => BANTUAN.filter((b) => b.datang(j)).map((b) => b.id);
  assert.deepEqual(datang({}), []); assert.deepEqual(datang(KASIH), ['gema', 'jali', 'titan', 'laron', 'warga']); assert.deepEqual(datang(LAIN), ['dara']);
  assert.ok(datang({ mars: 'tolong' }).includes('jali')); assert.ok(!datang({ mars: 'tolong', jupiter: 'jatuhkan' }).includes('jali')); assert.ok(!datang({ jupiter: 'tahan' }).includes('jali'));
  const d = kosong('elang', { semua: KASIH }), hp = d.lawan[0]!.hp; maju(d, 6); assert.equal(hp - d.lawan[0]!.hp, 90); d.fase = 1; d.khas.fase = 0; const p = d.perisai; maju(d, 16); assert.equal(hp - d.lawan[0]!.hp, 230); assert.equal(d.perisai, p + 1);
  d.serangan = []; serang(d, 'laron', { x: 9, y: 5 }); d.serangan[0]!.t += 3; langkahLaga(d, TANPA); assert.equal(d.serangan.length, 0, 'laronnya menyingkir');
});
test('Neptunus: bekal Uranus dan Triton terbawa', () => {
  const sel = (b: Bekal) => { const d = buatLaga(NEPTUNUS, babak('elang'), 1, b); return [d.sel, d.perisai]; }, [s, p] = sel({}) as [number, number];
  assert.deepEqual(sel({ semua: { uranus: 'lepas' } }), [s - 1, p]); assert.deepEqual(sel({ semua: { uranus: 'simpan' } }), [s, p + 1]); assert.deepEqual(sel({ menang: ['triton'] }), [s, p + 1]);
});
test('Neptunus: kapten pindah pos tiap delapan ketukan, dan orang tua berjalan ke arahmu', () => {
  const d = kosong('elang'); const letak = [0, 1, 2, 3].map((n) => { d.ketuk = n * 8 + 0.1; maju(d, 6); return Math.round(d.lawan[0]!.x); }); assert.deepEqual(letak, [-9, 0, 9, 0]);
  d.fase = 2; d.lawan[0]!.x = 0; maju(d, 2, TANPA, () => { d.x = 12; }); assert.ok(d.lawan[0]!.x > 2 && d.lawan[0]!.x < 12); serang(d, 'ayunan', { x: 'kamu' }); maju(d, 1, TANPA, () => { d.x = -14; }); assert.ok(d.serangan.find((s) => s.id === 'ayunan')!.x > 0, 'ayunannya jatuh di depan dia, bukan di kamu');
});
test('Neptunus: Elang bisa dikalahkan bot jago dengan semua jejak belas kasih dan semua jejak lainnya', () => {
  for (const semua of [KASIH, LAIN]) { let n = 0; for (let i = 1; i <= 20; i++) { const d = buatLaga(NEPTUNUS, babak('elang'), i, { semua }), bot = buatBot('jago', i); while (d.hasil === 'jalan' && d.waktu < 360) { langkahLaga(d, bot(d)); d.kejadian.length = 0; } n += +(d.hasil === 'menang'); } assert.ok(n >= 16, `${n} dari 20, ${JSON.stringify(semua)}`); }
});
