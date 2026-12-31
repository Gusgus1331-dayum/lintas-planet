import * as P from './aturan/progres.ts';
import type { Simpanan } from './aturan/progres.ts';
import { rakitKapal, rupaKapal } from './aturan/kapal.ts';
import { DT, LAGU_TEMPAT, buatDunia, langkah } from './aturan/simulasi.ts';
import type { Dunia, Kejadian, Masukan } from './aturan/simulasi.ts';
import { KUNCI, bacaSimpanan } from './aturan/simpanan.ts';
import { PLANET, cariLevel } from './data/planet.ts';
import { SEBAB } from './data/sebab.ts';
import type { Baris, DefStage, IdLagu, IdSebab, IdTempat } from './data/tipe.ts';
import { UCAP_BOS } from './data/tokoh.ts';
import { bacaMasukan, lepasSemua, pasangKendali } from './kendali.ts';
import { Tampilan } from './tampilan/dunia3d.ts';
import { beriKabar, perbaruiHud, putarRadio, seru, tampilkanHud } from './tampilan/hud.ts';
import * as L from './tampilan/layar.ts';
import { aturMusik, bunyi, bunyiTembak, hentiLagu, jamLagu, mulaiLagu, nyalakanSuara, rasaLagu } from './tampilan/suara.ts';
import type { IdEfek } from './tampilan/suara.ts';

const opsi = new URLSearchParams(location.search);
const kanvas = document.getElementById('kanvas') as HTMLCanvasElement, statistik = document.getElementById('statistik')!;

let s: Simpanan = P.simpananBaru(), adaSimpanan = false, kabarSimpan = '';
let dunia: Dunia | null = null, jeda = false, usai = 0, henti = 0, radio: { jarak: number; baris: Baris }[] = [], setelah: (d: Dunia) => void = () => {};
let lagu = ''; // lagu stage yang sedang bunyi
let bot: ((d: Dunia) => Masukan) | null = null;
const sudahBaca = new Set<string>();
let cepat = Number(opsi.get('cepat')) || 1;
let sebab: IdSebab | null = null;
let ucap = { rehat: false, hampir: false, giliran: 0, ejek: 0 }; // yang sudah diucapkan boss di pertarungan ini

// ---------- Simpanan ----------
try {
  const teks = localStorage.getItem(KUNCI);
  if (teks) {
    const b = bacaSimpanan(teks);
    if (b) { s = b; adaSimpanan = true; }
    else { localStorage.setItem(`${KUNCI}-rusak`, teks); kabarSimpan = 'Simpanan lama tidak terbaca, jadi game mulai dari awal. Salinannya tetap disimpan di browser ini.'; }
  }
} catch { kabarSimpan = 'Browser ini memblokir penyimpanan. Game tetap bisa dimainkan, tapi kemajuan hilang saat tab ditutup.'; }
function simpan(baru: Simpanan) {
  s = baru; adaSimpanan = true;
  try { localStorage.setItem(KUNCI, JSON.stringify(s)); } catch { /* sudah diberi tahu di layar judul */ }
  tampilan?.aturKapal(rupaKapal(s));
}

// ---------- Alur ----------
function keJudul() {
  tampilan!.menu = 'judul'; tampilan!.latar = 'dermaga'; aturMusik('menu');
  L.judul(adaSimpanan, kabarSimpan, s, {
    main: () => !s.prolog ? prolog() : s.perjalanan ? teruskan() : keHangar(),
    baru: () => { simpan(P.simpananBaru()); sudahBaca.clear(); prolog(); },
  });
}
/** Dialog yang diputar di atas pemandangan tempat ceritanya terjadi. */
function kisah(baris: readonly Baris[], tempat: IdTempat, selesai: () => void, lagu: IdLagu = LAGU_TEMPAT[tempat]) {
  tampilan!.latar = tempat; tampilan!.menu = tempat === 'dermaga' || tempat === 'barak' ? 'judul' : 'jelajah'; if (baris.length) aturMusik(lagu);
  L.cerita(baris, selesai);
}
function prolog() {
  const { id, prolog: p, markas, laguKisah } = P.cariPlanet(s.planet), bumi = id === 'bumi';
  // Di Bumi pertarungannya cuma cerita. Di planet lain pembukanya terbang turun, dan yang jatuh boleh mengulang.
  kisah(p.sebelum, markas.tempat, () => { const coba = () => terbang(p.stage, { prolog: bumi }, (d) => {
    if (!bumi && d.hasil === 'kalah') { coba(); return; }
    kisah(p.sesudah, markas.tempat, () => { simpan(P.catatTiba(s, id)); keHangar(); }, bumi ? 'jatuh' : markas.lagu);
  }); coba(); }, laguKisah[0]);
}
function teruskan() {
  const j = s.perjalanan!;
  if (j.matiDi !== null) keMati(); else if (j.stage > 0) kePos(); else masukStage();
}
function keHangar(tab: 'peta' | 'toko' | 'kapal' = 'peta') {
  if (!P.sudahTiba(s, s.planet)) { prolog(); return; }
  const { markas } = P.cariPlanet(s.planet), atur = (t: string) => { tampilan!.latar = markas.tempat; tampilan!.menu = t === 'kapal' ? 'bengkel' : 'judul'; };
  L.sapaan(); atur(tab); aturMusik(markas.lagu);
  L.hangar(s, tab, { ubah: simpan, terbang: (id) => { simpan(P.mulaiLevel(s, id)); masukStage(); }, keluar: keJudul, tab: atur, pindah: (id) => { simpan(P.pindahPlanet(s, id)); keHangar(); } });
}
function kePos(hasil: Parameters<typeof L.pos>[2] = null) {
  const j = s.perjalanan!; tampilan!.latar = cariLevel(j.level).stage[j.stage - 1]!.tempat; tampilan!.menu = 'jelajah'; aturMusik(P.planetLevel(j.level).markas.lagu);
  L.pos(s, { ubah: simpan, lanjut: masukStage, pulang: () => { simpan(P.pulang(s)); keHangar('toko'); } }, hasil);
}

function masukStage() {
  const j = s.perjalanan!, lv = cariLevel(j.level), st = lv.stage[j.stage]!, kunci = `${lv.id}/${j.stage}`, planet = P.planetLevel(lv.id), tanya = P.pilihanDi(s, lv.id, j.stage);
  if (tanya) {
    tampilan!.latar = st.tempat; tampilan!.menu = 'jelajah';
    L.pilihan(tanya, (id) => { simpan(P.jawab(s, tanya, id)); kisah(tanya.opsi.find((o) => o.id === id)!.akibat, st.tempat, masukStage); }); return;
  }
  const baris = sudahBaca.has(kunci) || (s.selesai.includes(lv.id) && !lv.bos) ? [] : st.masuk ?? [];
  sudahBaca.add(kunci);
  const bangkai = j.bangkai?.stage === j.stage ? j.bangkai : null;
  kisah(baris, st.tempat, () => terbang(st, { bangkai, tanpaSurat: s.surat.includes(lv.id), nyawa: P.nyawaAwal(s, lv.id, j.stage) }, (d) => {
    if (d.hasil === 'kalah') { simpan(P.hancur(s, d.serpih, d.jarak)); keMati(); return; }
    const sebelum = s, pertama = !s.selesai.includes(lv.id), nyawa = d.nyawa / d.kapal.nyawaMaks, hasil = planet.id === 'bumi' ? null : { nyawa, lapis: d.lapis, lama: s.nilai[kunci] ?? 0 };
    simpan(P.catatNilai(P.selesaiStage(s, d.serpih), lv.id, j.stage, P.hitungNilai(nyawa, d.lapis)));
    if (s.perjalanan) { kePos(hasil); return; }
    const penuh = P.siapTamat(s, planet), bos = planet.level.find((l) => l.bos)!;
    if (penuh) simpan(P.catatUsai(s, planet.id));
    const akhir = [...(lv.bos ? [] : pertama ? [...lv.tamat, ...P.tamatPilihan(s, lv.id)] : []), ...(penuh ? bos.tamat : lv.bos && pertama ? planet.tamatTanpaRekaman : [])];
    kisah(akhir, st.tempat, () => L.tamat(lv, s.bank - sebelum.bank, s.inti - sebelum.inti, s.modul.slice(sebelum.modul.length), planet.markas.nama, () => keHangar(), hasil, penuh ? PLANET[PLANET.indexOf(planet) + 1]?.nama : ''), planet.laguKisah[lv.epilog ? 1 : 0]);
  }));
}
function keMati() {
  const j = s.perjalanan!;
  sudahBaca.add(`${j.level}/${j.stage}`); // dialog pembuka tidak diputar lagi setelah gagal
  tampilan!.latar = cariLevel(j.level).stage[j.stage]!.tempat; tampilan!.menu = 'reruntuh'; aturMusik('jatuh');
  const lalu = (f: (s: Simpanan) => Simpanan, ke: () => void) => () => { simpan(f(s)); ke(); };
  L.mati(s, sebab, { ulang: lalu(P.ulangStage, masukStage), asuransi: lalu(P.pakaiAsuransi, masukStage), korbankan: lalu(P.korbankanProgres, masukStage), pulang: lalu(P.pulang, () => keHangar('toko')) });
}

function terbang(st: DefStage, o: Parameters<typeof buatDunia>[2], selesai: (d: Dunia) => void) {
  L.tutup(); lepasSemua();
  dunia = buatDunia(st, rakitKapal(s), o);
  jeda = false; usai = 0; henti = 0; radio = [...(st.radio ?? [])]; setelah = selesai;
  lagu = ''; ucap = { rehat: false, hampir: false, giliran: 0, ejek: 0 };
  tampilkanHud(true, !!o?.prolog || (s.perjalanan?.level === 'bumi-teluk' && s.mati < 4));
  beriKabar(st.nama, 2.5);
}
function mintaJeda() {
  if (!dunia || jeda || dunia.hasil !== 'jalan') return;
  jeda = true; hentiLagu(0.2); lagu = '';
  const j = s.perjalanan, d = dunia;
  const pesan = !j ? null : cariLevel(j.level).bos ? 'Serpih di bank aman.' : `Pulang sekarang hanya menyelamatkan ${Math.floor((P.nilaiPalka(j) + d.serpih) * P.SISA_KARGO)} serpih dari isi palka.`;
  L.jeda(pesan, {
    lanjut: () => { L.tutup(); lepasSemua(); jeda = false; },
    pulang: () => { simpan(P.pulang(P.hancur(s, d.serpih, d.jarak))); turun(); keHangar('toko'); },
  }, j?.bekal ?? []);
}
function turun() { sebab = dunia?.sebab ?? null; dunia = null; hentiLagu(1.2); jeda = false; tampilkanHud(false); lepasSemua(); }

// ---------- Kejadian saat terbang ----------
/** Kejadian yang namanya sama dengan bunyinya tidak perlu ditulis. */
const BUNYI: Partial<Record<Kejadian['jenis'], IdEfek>> = { bangkai: 'hadiah', surat: 'hadiah', antar: 'hadiah' };
const KABAR: Partial<Record<Kejadian['jenis'], (k: Kejadian) => string>> = {
  lelah: () => 'Tenaga habis. Lepas tembakan dulu bentar.', bangkai: (k) => `Kargo lama terambil: ${k.nilai} serpih`, tepat: () => 'Hindaran tepat!',
  maling: (k) => `Maling nyambar ${k.nilai} serpih. Kejar!`, surat: () => `Surat Telat ketemu! Bacanya nanti di ${P.cariPlanet(s.planet).markas.nama}.`, antar: (k) => k.teks ?? 'Surat sampai.', marah: () => `${dunia?.bos?.def.nama ?? 'Boss'} mulai serius`,
  perisai: () => 'Pelatnya nahan satu pukulan', meledak: () => 'Meledak! Tembakanmu dua kali lipat', habis: () => 'Tenagamu habis. Tarik napas dulu.', macet: () => 'Pasir masuk mesin. Berhenti nembak dua ketukan.', bersih: () => 'Mesinnya bersih lagi', salahTembak: () => 'Deimos malah kena Fobos!',
  lapis: (k) => ['', 'Melodinya masuk', 'Belnya masuk', 'Lagunya penuh!'][k.nilai]!, balik: () => 'Balik ke sana!',
};
/** Boss bicara saat datang, marah, berhenti, hampir kalah, dan kalah. */
function ucapkan(d: Dunia) {
  const u = UCAP_BOS[d.prolog ? 'purnama-prolog' : d.stage.bos?.id ?? '']; if (!u) return;
  const putar = (b: readonly Baris[]) => { for (const x of b) putarRadio(x); };
  for (const k of d.kejadian) {
    if (k.jenis === 'datang') putar(u.datang);
    if (k.jenis === 'marah' && !d.prolog) putar(u.marah);
    if (k.jenis === 'ejek' && u.ejek) putar([u.ejek[ucap.ejek++ % u.ejek.length]!]);
    if (k.jenis === 'tumbang') putar(u.tumbang?.[k.teks!] ?? []);
    if (k.jenis === 'hancur' && k.teks === 'bos') putar(u.kalah);
  }
  if (d.prolog && d.hasil === 'menang' && !ucap.hampir) { ucap.hampir = true; putar(u.kalah); } // di prolog dia berhenti sendiri
  const b = d.bos; if (!b) return;
  const rehat = d.kembar ? u.rehat : u.sisa?.[b.def.id] ?? u.rehat;
  if (!ucap.hampir && !d.kembar && b.nyawa < b.def.hp * 0.15) { ucap.hampir = true; putar(u.hampir); }
  else if (d.rehat && !ucap.rehat) putar([rehat[ucap.giliran++ % rehat.length]!]);
  ucap.rehat = !!d.rehat;
}
function dengar(d: Dunia) {
  ucapkan(d);
  for (const k of d.kejadian) {
    if (k.jenis === 'tembak') bunyiTembak(k.nilai, d.kapal.senjata, d.kapal.laras); else bunyi(BUNYI[k.jenis] ?? k.jenis as IdEfek, k.teks);
    if (k.jenis === 'pas') seru('Pas!'); else if (k.jenis === 'balas') seru('Balas!');
    // Kiat muncul sekali per sesi, saat serangannya pertama kali kelihatan.
    if (k.jenis === 'aba' && !sudahBaca.has(k.teks!)) { sudahBaca.add(k.teks!); beriKabar(SEBAB[k.teks as IdSebab].kiat, 3); }
    const f = KABAR[k.jenis]; if (f) beriKabar(f(k), k.jenis === 'antar' || k.jenis === 'surat' ? 3.6 : k.jenis === 'tepat' || k.jenis === 'lapis' || k.jenis === 'balik' ? 0.8 : 2.2);
    if (k.jenis === 'surat' && s.perjalanan) simpan(P.temukanSurat(s, s.perjalanan.level));
    // Waktu berhenti sekejap supaya pukulan besar terasa.
    if (cepat === 1) henti = Math.max(henti, k.jenis === 'tepat' ? 5 : k.jenis === 'terluka' || k.jenis === 'pantul' || k.jenis === 'perisai' || k.jenis === 'salahTembak' ? 3 : k.jenis === 'tumbang' ? 12 : k.jenis === 'hancur' && k.teks === 'bos' ? 16 : 0);
  }
  while (radio[0] && radio[0].jarak <= d.jarak) putarRadio(radio.shift()!.baris);
}

// ---------- Putaran utama ----------
/** Lagu mengikuti stage, lalu permainan mengejar jam lagu yang terdengar. Hasilnya pengali laju waktu. */
function selaras(d: Dunia): number {
  const kini = d.waktu - d.mulaiLagu;
  if (cepat !== 1) return 1; // dipercepat untuk uji: tanpa lagu
  if (lagu !== d.lagu) { lagu = d.lagu; mulaiLagu(d.lagu, kini); return 1; }
  const jam = jamLagu(); if (jam === null) return 1;
  const beda = jam - kini;
  if (Math.abs(beda) > 0.35) { mulaiLagu(d.lagu, kini); return 1; } // tersendat lama: lagunya yang pindah
  return Math.abs(beda) < 0.012 ? 1 : 1 + Math.max(-0.08, Math.min(0.12, beda * 1.5));
}
let lalu = 0, sisa = 0, hitungFrame = 0, mulaiHitung = 0, fps = 0;
function putar(kini: number) {
  requestAnimationFrame(putar);
  let dt = (kini - lalu) / 1000;
  lalu = kini;
  if (dt > 0.25) dt = DT; // tab baru dibuka lagi
  if (Math.abs(dt - DT) < 0.0015) dt = DT; // layar 60 Hz: tepat satu langkah per frame, tanpa sentakan
  sisa = Math.min(sisa + dt * (dunia && !jeda ? selaras(dunia) : 1), 5 * DT);
  let n = 0;
  while (sisa >= DT - 1e-6) { sisa -= DT; n++; }
  if (!n) return; // layar di atas 60 Hz: tidak menggambar frame yang isinya sama, jadi laptop lebih adem

  if (dunia && !jeda && henti > 0) henti -= n;
  else if (dunia && !jeda) {
    for (let i = n * cepat; i > 0 && dunia.hasil === 'jalan'; i--) langkah(dunia, bot ? bot(dunia) : bacaMasukan());
    dengar(dunia);
    const diam = dunia.bahaya.find((b) => b.jenis === 'diam' && b.tampil && !b.lewat);
    rasaLagu({ hening: diam ? [diam.t, diam.t + diam.lama] : undefined, lapis: dunia.lapis, diam: dunia.perintah?.jenis === 'diam' && dunia.perintah.sisa <= 0, gelap: dunia.gelap, rehat: !!dunia.rehat, marah: !!dunia.bos?.marah, genting: dunia.nyawa < dunia.kapal.nyawaMaks * 0.3, kalimat: dunia.antre.daftar });
    tampilan!.tanggapi(dunia);
    dunia.kejadian.length = 0;
    perbaruiHud(dunia, s.perjalanan?.palka.serpih ?? 0, tampilan!.kapalDiLayar);
    if (dunia.hasil !== 'jalan' && (usai += n * DT * cepat) > (dunia.hasil === 'menang' && (dunia.prolog || dunia.stage.bos) ? 7.5 : 1.3)) { const d = dunia, f = setelah; turun(); f(d); }
  }
  if (!L.pekat()) tampilan!.gambar(dunia, jeda || henti > 0 ? 0 : n);

  hitungFrame++;
  if (kini - mulaiHitung >= 1000) {
    fps = hitungFrame * 1000 / (kini - mulaiHitung); hitungFrame = 0; mulaiHitung = kini;
    if (!document.hidden) tampilan!.catatFps(fps);
    if (!statistik.hidden) { const i = tampilan!.info(); statistik.textContent = `${fps.toFixed(0)} fps\n${i.perintah} perintah gambar\n${i.segitiga} segitiga\n${i.digambar} benda terlihat\n${i.dibuang} benda dilewati\nresolusi x${i.resolusi}`; }
  }
}

let tampilan: Tampilan | null = null;
async function mulai() {
  await new Promise((r) => setTimeout(r, 40)); // beri browser waktu menampilkan tulisan memuat
  try { tampilan = await Tampilan.buat(kanvas); }
  catch { document.getElementById('muat')?.remove(); L.galat('Browser ini tidak bisa menampilkan 3D (WebGL). Coba Chrome, Edge, atau Firefox terbaru, dan nyalakan akselerasi hardware di setelannya.'); return; }
  tampilan.aturKapal(rupaKapal(s));
  pasangKendali(kanvas, () => !!dunia && !jeda);
  addEventListener('pointerdown', nyalakanSuara); addEventListener('keydown', nyalakanSuara);
  addEventListener('keydown', (e) => {
    if (e.code === 'F3') { e.preventDefault(); statistik.hidden = !statistik.hidden; }
    if (e.code === 'Escape') mintaJeda();
  });
  addEventListener('blur', () => { if (!bot) mintaJeda(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) mintaJeda(); });
  // ?bot=santai atau ?bot=jago: game main sendiri. Dipakai uji layar, bukan pemain.
  if (opsi.has('bot')) bot = (await import('./aturan/bot.ts')).buatBot(1, opsi.get('bot') === 'santai' ? 'santai' : 'jago');
  Object.defineProperty(window, 'lintas', { value: { get dunia() { return dunia; }, get simpanan() { return s; }, get fps() { return fps; }, set cepat(v: number) { cepat = v; }, info: () => tampilan!.info(), masuk(level: string, stage: number) { const p = P.planetLevel(level); s = { ...P.catatTiba({ ...s, prolog: true }, p.id), perjalanan: { level, stage, palka: { serpih: 0, modul: [] }, bangkai: null, bekal: [], tawaran: [], matiDi: null } }; tampilan!.aturKapal(rupaKapal(s)); sudahBaca.add(`${level}/${stage}`); masukStage(); }, uji(o: { level: string; stage: number; bos: boolean; frasa: string | null }) {
    // Untuk uji/foto.ts: langsung ke boss, kebal, dan kalau diminta satu kalimat serangan diulang terus.
    const st = cariLevel(o.level).stage[o.stage]!, f = o.frasa ? { acak: [o.frasa], tutup: o.frasa } : null;
    s = { ...s, planet: P.planetLevel(o.level).id };
    terbang({ ...st, ...(o.bos ? { panjang: 0, isi: {}, pola: [] } : {}), ...(o.bos && st.bos ? { bos: { ...st.bos, ...(f ? { fase: [f, f] as const, hp: 1e9 } : {}) } } : {}) }, {}, () => keHangar());
    dunia!.nyawa = 1e6;
  }, set simpanan(v: Simpanan) { s = v; tampilan!.aturKapal(rupaKapal(v)); }, hangar: keHangar } });
  // Panel layar digambar beberapa frame di balik layar memuat. Tanpa ini Chrome macet hampir 1 detik di awal penerbangan pertama.
  const contoh = buatDunia(cariLevel('bumi-teluk').stage[0]!, rakitKapal(s)); tampilkanHud(true, true); beriKabar(contoh.stage.nama); seru('Pas!'); putarRadio(contoh.stage.radio![0]!.baris);
  let sisaPanas = 12;
  requestAnimationFrame(function panaskan(t) {
    contoh.ketuk = sisaPanas / 12; contoh.nyawa = contoh.tenaga = 40 + sisaPanas * 4; contoh.kilat = sisaPanas * 8; contoh.irama = sisaPanas; perbaruiHud(contoh, 0, tampilan!.kapalDiLayar);
    if (sisaPanas-- > 0) { requestAnimationFrame(panaskan); return; }
    tampilkanHud(false); keJudul(); document.getElementById('muat')?.remove(); lalu = mulaiHitung = t; requestAnimationFrame(putar);
  });
}
void mulai();
