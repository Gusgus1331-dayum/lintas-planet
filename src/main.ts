import * as P from './aturan/progres.ts';
import type { Simpanan } from './aturan/progres.ts';
import { rakitKapal } from './aturan/kapal.ts';
import { DT, buatDunia, langkah } from './aturan/simulasi.ts';
import type { Dunia, Kejadian, Masukan } from './aturan/simulasi.ts';
import { KUNCI, bacaSimpanan } from './aturan/simpanan.ts';
import { PLANET, cariLevel } from './data/planet.ts';
import type { Baris, DefStage, IdTempat } from './data/tipe.ts';
import { bacaMasukan, lepasSemua, pasangKendali } from './kendali.ts';
import { Tampilan } from './tampilan/dunia3d.ts';
import { beriKabar, perbaruiHud, putarRadio, tampilkanHud } from './tampilan/hud.ts';
import * as L from './tampilan/layar.ts';
import { aturMusik, bunyi, nyalakanSuara } from './tampilan/suara.ts';
import type { IdEfek } from './tampilan/suara.ts';

const planet = PLANET[0], opsi = new URLSearchParams(location.search);
const kanvas = document.getElementById('kanvas') as HTMLCanvasElement, statistik = document.getElementById('statistik')!;

let s: Simpanan = P.simpananBaru(), adaSimpanan = false, kabarSimpan = '';
let dunia: Dunia | null = null, jeda = false, usai = 0, henti = 0, radio: { jarak: number; baris: Baris }[] = [], setelah: (d: Dunia) => void = () => {};
let bot: ((d: Dunia) => Masukan) | null = null;
const sudahBaca = new Set<string>();
let cepat = Number(opsi.get('cepat')) || 1;
/** Muncul sekali per sesi, saat boss pertama kali memakai jurusnya. */
const PETUNJUK_BOS: Record<string, string> = {
  kipas: 'Peluru mengejar arah gerakmu. Berbelok atau menghindar.',
  terjang: 'Keluar dari tanda merah!',
  cincin: 'Masuk ke lingkaran hijau!',
  sapu: 'Sinarnya menyapu semuanya. Menghindar tepat saat dia sampai!',
  hujan: 'Batu jatuh ke lingkaran di dekatmu. Terus bergerak!',
  lengah: 'Matanya menyipit. Serang sekarang, kerusakanmu lebih besar.',
};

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
  tampilan?.aturKapal(s.bentuk);
}

// ---------- Alur ----------
function keJudul() {
  tampilan!.menu = 'judul'; tampilan!.latar = 'dermaga'; aturMusik('menu', false);
  L.judul(adaSimpanan, kabarSimpan, {
    main: () => !s.prolog ? prolog() : s.perjalanan ? teruskan() : keHangar(),
    baru: () => { simpan(P.simpananBaru()); sudahBaca.clear(); prolog(); },
  });
}
/** Dialog yang diputar di atas pemandangan tempat ceritanya terjadi. */
function kisah(baris: readonly Baris[], tempat: IdTempat, selesai: () => void) {
  tampilan!.latar = tempat; tampilan!.menu = tempat === 'dermaga' ? 'judul' : 'jelajah'; aturMusik(tempat, false);
  L.cerita(baris, selesai);
}
function prolog() {
  const p = planet.prolog;
  kisah(p.sebelum, 'dermaga', () => terbang(p.stage, { prolog: true }, () => {
    kisah(p.sesudah, 'dermaga', () => { simpan({ ...s, prolog: true }); keHangar(); });
  }));
}
function teruskan() {
  const j = s.perjalanan!;
  if (j.matiDi !== null) keMati(); else if (j.stage > 0) kePos(); else masukStage();
}
function keHangar(tab: 'peta' | 'toko' | 'kapal' = 'peta') {
  const atur = (t: string) => { tampilan!.latar = 'dermaga'; tampilan!.menu = t === 'kapal' ? 'bengkel' : 'judul'; };
  L.sapaan(); atur(tab); aturMusik('dermaga', false);
  L.hangar(s, tab, { ubah: simpan, terbang: (id) => { simpan(P.mulaiLevel(s, id)); masukStage(); }, keluar: keJudul, tab: atur });
}
function kePos() {
  const j = s.perjalanan!; tampilan!.latar = cariLevel(j.level).stage[j.stage - 1]!.tempat; tampilan!.menu = 'jelajah';
  L.pos(s, { ubah: simpan, lanjut: masukStage, pulang: () => { simpan(P.pulang(s)); keHangar('toko'); } });
}

function masukStage() {
  const j = s.perjalanan!, lv = cariLevel(j.level), st = lv.stage[j.stage]!, kunci = `${lv.id}/${j.stage}`;
  const baris = sudahBaca.has(kunci) || (s.selesai.includes(lv.id) && !lv.bos) ? [] : st.masuk ?? [];
  sudahBaca.add(kunci);
  const bangkai = j.bangkai?.stage === j.stage ? j.bangkai : null;
  kisah(baris, st.tempat, () => terbang(st, { bangkai, tanpaSurat: s.surat.includes(lv.id) }, (d) => {
    if (d.hasil === 'kalah') { simpan(P.hancur(s, d.serpih, d.jarak)); keMati(); return; }
    const sebelum = s, pertama = !s.selesai.includes(lv.id);
    simpan(P.selesaiStage(s, d.serpih));
    if (s.perjalanan) { kePos(); return; }
    const penuh = P.siapTamat(s, planet), bos = planet.level.find((l) => l.bos)!;
    if (penuh) simpan({ ...s, tamat: true });
    const akhir = [...(lv.bos ? [] : pertama ? lv.tamat : []), ...(penuh ? bos.tamat : lv.bos && pertama ? planet.tamatTanpaRekaman : [])];
    kisah(akhir, st.tempat, () => L.tamat(lv, s.bank - sebelum.bank, s.inti - sebelum.inti, s.modul.slice(sebelum.modul.length), () => keHangar()));
  }));
}
function keMati() {
  const j = s.perjalanan!;
  sudahBaca.add(`${j.level}/${j.stage}`); // dialog pembuka tidak diputar lagi setelah gagal
  tampilan!.latar = cariLevel(j.level).stage[j.stage]!.tempat; tampilan!.menu = 'reruntuh'; aturMusik('bulan', false);
  const lalu = (f: (s: Simpanan) => Simpanan, ke: () => void) => () => { simpan(f(s)); ke(); };
  L.mati(s, { ulang: lalu(P.ulangStage, masukStage), asuransi: lalu(P.pakaiAsuransi, masukStage), korbankan: lalu(P.korbankanProgres, masukStage), pulang: lalu(P.pulang, () => keHangar('toko')) });
}

function terbang(st: DefStage, o: Parameters<typeof buatDunia>[2], selesai: (d: Dunia) => void) {
  L.tutup(); lepasSemua();
  dunia = buatDunia(st, rakitKapal(s), o);
  jeda = false; usai = 0; henti = 0; radio = [...(st.radio ?? [])]; setelah = selesai;
  aturMusik(st.tempat, !!dunia.bos);
  tampilkanHud(true, !!o?.prolog || (s.perjalanan?.level === 'bumi-teluk' && s.mati < 4));
  beriKabar(st.nama, 2.5);
}
function mintaJeda() {
  if (!dunia || jeda || dunia.hasil !== 'jalan') return;
  jeda = true;
  const j = s.perjalanan, d = dunia;
  const pesan = !j ? null : cariLevel(j.level).bos ? 'Serpih di bank aman.' : `Pulang sekarang hanya menyelamatkan ${Math.floor((P.nilaiPalka(j) + d.serpih) * P.SISA_KARGO)} serpih dari isi palka.`;
  L.jeda(pesan, {
    lanjut: () => { L.tutup(); lepasSemua(); jeda = false; },
    pulang: () => { simpan(P.pulang(P.hancur(s, d.serpih, d.jarak))); turun(); keHangar('toko'); },
  });
}
function turun() { dunia = null; jeda = false; tampilkanHud(false); lepasSemua(); }

// ---------- Kejadian saat terbang ----------
/** Kejadian yang namanya sama dengan bunyinya tidak perlu ditulis. */
const BUNYI: Partial<Record<Kejadian['jenis'], IdEfek>> = { bangkai: 'hadiah', surat: 'hadiah', antar: 'hadiah', jatuh: 'ledak' };
const KABAR: Partial<Record<Kejadian['jenis'], (k: Kejadian) => string>> = {
  lelah: () => 'Tenaga habis. Berhenti menembak sebentar.', bangkai: (k) => `Kargo lama terambil: ${k.nilai} serpih`, tepat: () => 'Hindaran tepat!',
  maling: (k) => `Maling menyambar ${k.nilai} serpih. Kejar!`, surat: () => 'Surat Telat ketemu. Bacanya nanti di dermaga.', antar: (k) => k.teks ?? 'Surat sampai.', marah: () => `${dunia?.bos?.def.nama ?? 'Boss'} mulai serius`,
};
function dengar(d: Dunia) {
  for (const k of d.kejadian) {
    bunyi(BUNYI[k.jenis] ?? k.jenis as IdEfek);
    const f = KABAR[k.jenis]; if (f) beriKabar(f(k), k.jenis === 'antar' || k.jenis === 'surat' ? 3.6 : k.jenis === 'tepat' ? 0.8 : 2.2);
    if (k.jenis === 'surat' && s.perjalanan) simpan(P.temukanSurat(s, s.perjalanan.level));
    if (k.jenis === 'datang') aturMusik(d.stage.tempat, true);
    // Waktu berhenti sekejap supaya pukulan besar terasa.
    if (cepat === 1) henti = Math.max(henti, k.jenis === 'tepat' ? 5 : k.jenis === 'terluka' ? 3 : k.jenis === 'hancur' && k.teks === 'bos' ? 16 : 0);
  }
  while (radio[0] && radio[0].jarak <= d.jarak) putarRadio(radio.shift()!.baris);
}

// ---------- Putaran utama ----------
let lalu = 0, sisa = 0, hitungFrame = 0, mulaiHitung = 0, fps = 0;
function putar(kini: number) {
  requestAnimationFrame(putar);
  let dt = (kini - lalu) / 1000;
  lalu = kini;
  if (dt > 0.25) dt = DT; // tab baru dibuka lagi
  if (Math.abs(dt - DT) < 0.0015) dt = DT; // layar 60 Hz: tepat satu langkah per frame, tanpa sentakan
  sisa = Math.min(sisa + dt, 5 * DT);
  let n = 0;
  while (sisa >= DT - 1e-6) { sisa -= DT; n++; }
  if (!n) return; // layar di atas 60 Hz: tidak menggambar frame yang isinya sama, jadi laptop lebih adem

  if (dunia && !jeda && henti > 0) henti -= n;
  else if (dunia && !jeda) {
    for (let i = n * cepat; i > 0 && dunia.hasil === 'jalan'; i--) langkah(dunia, bot ? bot(dunia) : bacaMasukan());
    dengar(dunia);
    const b = dunia.bos, jurus = b?.keadaan === 'aba' ? b.serangan : b?.keadaan === 'pulih' ? 'lengah' : '';
    if (jurus && !sudahBaca.has(jurus)) { sudahBaca.add(jurus); beriKabar(PETUNJUK_BOS[jurus]!, 2.6); }
    tampilan!.tanggapi(dunia);
    dunia.kejadian.length = 0;
    perbaruiHud(dunia, s.perjalanan?.palka.serpih ?? 0);
    if (dunia.hasil !== 'jalan' && (usai += n * DT * cepat) > 1.3) { const d = dunia, f = setelah; turun(); f(d); }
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
  tampilan.aturKapal(s.bentuk);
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
  Object.defineProperty(window, 'lintas', { value: { get dunia() { return dunia; }, get simpanan() { return s; }, get fps() { return fps; }, set cepat(v: number) { cepat = v; }, info: () => tampilan!.info(), masuk(level: string, stage: number) { s = { ...s, prolog: true, perjalanan: { level, stage, palka: { serpih: 0, modul: [] }, bangkai: null, matiDi: null } }; sudahBaca.add(`${level}/${stage}`); masukStage(); }, set simpanan(v: Simpanan) { s = v; }, hangar: keHangar } });
  keJudul();
  document.getElementById('muat')?.remove();
  requestAnimationFrame((t) => { lalu = mulaiHitung = t; putar(t); });
}
void mulai();
