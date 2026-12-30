import * as P from './aturan/progres.ts';
import type { Simpanan } from './aturan/progres.ts';
import { rakitKapal } from './aturan/kapal.ts';
import { DT, buatDunia, langkah } from './aturan/simulasi.ts';
import type { Dunia, Masukan } from './aturan/simulasi.ts';
import { KUNCI, bacaSimpanan } from './aturan/simpanan.ts';
import { PLANET, cariLevel } from './data/planet.ts';
import { bacaMasukan, lepasSemua, pasangKendali } from './kendali.ts';
import { Tampilan } from './tampilan/dunia3d.ts';
import { beriKabar, perbaruiHud, tampilkanHud } from './tampilan/hud.ts';
import * as L from './tampilan/layar.ts';

const planet = PLANET[0], opsi = new URLSearchParams(location.search);
const kanvas = document.getElementById('kanvas') as HTMLCanvasElement, statistik = document.getElementById('statistik')!;

let s: Simpanan = P.simpananBaru(), adaSimpanan = false, kabarSimpan = '';
let dunia: Dunia | null = null, jeda = false, usai = 0, setelah: (d: Dunia) => void = () => {};
let bot: ((d: Dunia) => Masukan) | null = null;
const sudahBaca = new Set<string>();
let cepat = Number(opsi.get('cepat')) || 1;
/** Muncul sekali per sesi, saat boss pertama kali memakai jurusnya. */
const PETUNJUK_BOS: Record<string, string> = {
  kipas: 'Peluru mengejar arah gerakmu. Berbelok atau menghindar.',
  terjang: 'Keluar dari tanda merah!',
  cincin: 'Masuk ke lingkaran hijau!',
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
  L.judul(adaSimpanan, kabarSimpan, {
    main: () => !s.prolog ? prolog() : s.perjalanan ? teruskan() : keHangar(),
    baru: () => { simpan(P.simpananBaru()); prolog(); },
  });
}
function prolog() {
  const p = planet.prolog;
  L.cerita(p.sebelum, () => terbang(p.stage, { prolog: true }, () => {
    L.cerita(p.sesudah, () => { simpan({ ...s, prolog: true }); keHangar(); });
  }));
}
function teruskan() {
  const j = s.perjalanan!;
  if (j.matiDi !== null) keMati(); else if (j.stage > 0) kePos(); else masukStage();
}
function keHangar(tab: 'peta' | 'kapal' = 'peta') {
  L.hangar(s, tab, { ubah: simpan, terbang: (id) => { simpan(P.mulaiLevel(s, id)); masukStage(); }, keluar: keJudul });
}
const kePos = () => L.pos(s, { ubah: simpan, lanjut: masukStage, pulang: () => { simpan(P.pulang(s)); keHangar('kapal'); } });

function masukStage() {
  const j = s.perjalanan!, lv = cariLevel(j.level), st = lv.stage[j.stage]!, kunci = `${lv.id}/${j.stage}`;
  const kisah = sudahBaca.has(kunci) || (s.selesai.includes(lv.id) && !lv.bos) ? [] : st.masuk ?? [];
  sudahBaca.add(kunci);
  const bangkai = j.bangkai?.stage === j.stage ? j.bangkai : null;
  L.cerita(kisah, () => terbang(st, { bangkai }, (d) => {
    if (d.hasil === 'kalah') { simpan(P.hancur(s, d.serpih, d.jarak)); keMati(); return; }
    const sebelum = s, pertama = !s.selesai.includes(lv.id);
    simpan(P.selesaiStage(s, d.serpih));
    if (s.perjalanan) { kePos(); return; }
    const penuh = P.siapTamat(s, planet), bos = planet.level.find((l) => l.bos)!;
    if (penuh) simpan({ ...s, tamat: true });
    const akhir = [...(lv.bos ? [] : pertama ? lv.tamat : []), ...(penuh ? bos.tamat : lv.bos && pertama ? planet.tamatTanpaRekaman : [])];
    L.cerita(akhir, () => L.tamat(lv.nama, s.bank - sebelum.bank, s.inti - sebelum.inti, s.modul.slice(sebelum.modul.length), () => keHangar('kapal')));
  }));
}
function keMati() {
  const j = s.perjalanan!;
  sudahBaca.add(`${j.level}/${j.stage}`); // dialog pembuka tidak diputar lagi setelah gagal
  const lalu = (f: (s: Simpanan) => Simpanan, ke: () => void) => () => { simpan(f(s)); ke(); };
  L.mati(s, { ulang: lalu(P.ulangStage, masukStage), asuransi: lalu(P.pakaiAsuransi, masukStage), korbankan: lalu(P.korbankanProgres, masukStage), pulang: lalu(P.pulang, () => keHangar('kapal')) });
}

function terbang(st: Parameters<typeof buatDunia>[0], o: Parameters<typeof buatDunia>[2], selesai: (d: Dunia) => void) {
  L.tutup(); lepasSemua();
  dunia = buatDunia(st, rakitKapal(s), o);
  jeda = false; usai = 0; setelah = selesai;
  tampilkanHud(true, !!o?.prolog || (s.perjalanan?.level === 'bumi-1' && s.mati < 3));
  beriKabar(st.nama, 2.5);
}
function mintaJeda() {
  if (!dunia || jeda || dunia.hasil !== 'jalan') return;
  jeda = true;
  const j = s.perjalanan, d = dunia;
  const pesan = !j ? null : cariLevel(j.level).bos ? 'Serpih di hangar aman.' : `Pulang sekarang hanya menyelamatkan ${Math.floor((P.nilaiPalka(j) + d.serpih) * P.SISA_KARGO)} serpih dari isi palka.`;
  L.jeda(pesan, {
    lanjut: () => { L.tutup(); lepasSemua(); jeda = false; },
    pulang: () => { simpan(P.pulang(P.hancur(s, d.serpih, d.jarak))); turun(); keHangar('kapal'); },
  });
}
function turun() { dunia = null; jeda = false; tampilkanHud(false); lepasSemua(); }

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

  if (dunia && !jeda) {
    for (let i = n * cepat; i > 0 && dunia.hasil === 'jalan'; i--) langkah(dunia, bot ? bot(dunia) : bacaMasukan());
    for (const k of dunia.kejadian) {
      if (k.jenis === 'lelah') beriKabar('Tenaga habis. Berhenti menembak sebentar.');
      else if (k.jenis === 'bangkai') beriKabar(`Kargo lama terambil: ${k.nilai} serpih`);
      else if (k.jenis === 'marah') beriKabar(`${dunia.bos?.def.nama ?? 'Boss'} mulai serius`);
    }
    const b = dunia.bos, jurus = b?.keadaan === 'aba' ? b.serangan : b?.keadaan === 'pulih' ? 'lengah' : '';
    if (jurus && !sudahBaca.has(jurus)) { sudahBaca.add(jurus); beriKabar(PETUNJUK_BOS[jurus]!, 2.6); }
    tampilan!.tanggapi(dunia);
    dunia.kejadian.length = 0;
    perbaruiHud(dunia, s.perjalanan?.palka.serpih ?? 0);
    if (dunia.hasil !== 'jalan' && (usai += n * DT * cepat) > 0.9) { const d = dunia, f = setelah; turun(); f(d); }
  }
  tampilan!.gambar(dunia, jeda ? 0 : n);

  hitungFrame++;
  if (kini - mulaiHitung >= 1000) {
    fps = hitungFrame * 1000 / (kini - mulaiHitung); hitungFrame = 0; mulaiHitung = kini;
    if (!document.hidden) tampilan!.catatFps(fps);
    if (!statistik.hidden) { const i = tampilan!.info(); statistik.textContent = `${fps.toFixed(0)} fps\n${i.perintah} perintah gambar\n${i.segitiga} segitiga\n${i.digambar} benda terlihat\n${i.dibuang} benda dilewati\nresolusi x${i.resolusi}`; }
  }
}

let tampilan: Tampilan | null = null;
async function mulai() {
  try { tampilan = new Tampilan(kanvas, planet); }
  catch { L.galat('Browser ini tidak bisa menampilkan 3D (WebGL). Coba Chrome, Edge, atau Firefox terbaru, dan nyalakan akselerasi hardware di setelannya.'); return; }
  tampilan.aturKapal(s.bentuk);
  pasangKendali(kanvas, () => !!dunia && !jeda);
  addEventListener('keydown', (e) => {
    if (e.code === 'F3') { e.preventDefault(); statistik.hidden = !statistik.hidden; }
    if (e.code === 'Escape') mintaJeda();
  });
  addEventListener('blur', () => { if (!bot) mintaJeda(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) mintaJeda(); });
  // ?bot=santai atau ?bot=jago: game main sendiri. Dipakai uji layar, bukan pemain.
  if (opsi.has('bot')) bot = (await import('./aturan/bot.ts')).buatBot(1, opsi.get('bot') === 'santai' ? 'santai' : 'jago');
  Object.defineProperty(window, 'lintas', { value: { get dunia() { return dunia; }, get simpanan() { return s; }, get fps() { return fps; }, set cepat(v: number) { cepat = v; }, info: () => tampilan!.info() } });
  keJudul();
  requestAnimationFrame((t) => { lalu = mulaiHitung = t; putar(t); });
}
void mulai();
