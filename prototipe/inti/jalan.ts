// Menjalankan satu planet di halamannya: alur adegan, putaran utama, musik, dan simpanan.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { DT, MULAI_LAGU } from '../../src/aturan/tetap.ts';
import type { IdLagu } from '../../src/data/tipe.ts';
import { bacaMasukan, lepasSemua, pasangKendali } from '../../src/kendali.ts';
import { aturMusik, bunyi, hentiLagu, jamLagu, mulaiLagu, nyalakanSuara, rasaLagu } from '../../src/tampilan/suara.ts';
import type { IdEfek } from '../../src/tampilan/suara.ts';
import { buatBot } from './bot.ts';
import { beriKabar, perbaruiHud, seru, tampilkanHud, ucapkan } from './hud.ts';
import { HARGA, buatLaga, jelaskanSebab, langkahLaga } from './laga.ts';
import type { JenisKejadian, Laga } from './laga.ts';
import * as L from './layar.ts';
import { Panggung } from './panggung.ts';
import type { Rupa } from './panggung.ts';
import type { Bentuk } from './serangan.ts';
import { bukaPlanet, catatJejak, catatKemajuan, catatMenang, catatTitipan, muat, tulis } from './simpanan.ts';
import { daftarkan } from './tokoh.ts';
import { daftarBabak } from './tipe.ts';
import type { Babak, DefPlanet, Opsi } from './tipe.ts';

const BUNYI: Partial<Record<JenisKejadian, IdEfek>> = { tembak: 'tembak', kena: 'kena', terluka: 'terluka', hindar: 'hindar', pas: 'pas', lelah: 'lelah', pulih: 'pulih', gagalPulih: 'mental', marah: 'marah', datang: 'datang', kalah: 'kalah' };
/** Bunyi serangan dipinjam dari serangan Bumi yang bentuknya paling mirip. */
const BUNYI_BENTUK: Record<Bentuk, string> = { jalur: 'tinju', baris: 'laser', lingkaran: 'lempar', cincin: 'cincin', sisi: 'pasang', lindung: 'pasang' };

export function mulai(planet: DefPlanet, rupa: Rupa) {
  daftarkan(planet);
  const opsi = new URLSearchParams(location.search), statistik = document.getElementById('statistik')!, kanvas = document.getElementById('kanvas') as HTMLCanvasElement;
  const profil = opsi.get('bot'), sudahKiat = new Set<string>();
  let s = bukaPlanet(muat(), planet.id), laga: Laga | null = null, ke = 0, jeda = false, usai = 0, henti = 0, lagu = '', bot: ((d: Laga) => Masukan) | null = null, cepat = Number(opsi.get('cepat')) || 1, percobaan = 0, kabarKe = 0, radioKe = 0, putusan: string | null = null;
  const simpan = (baru: typeof s) => { s = baru; tulis(s); }; simpan(s);

  // ---------- Alur ----------
  function keAwal() { laga = null; tampilkanHud(false); aturMusik('menu'); L.awal(planet, s.kemajuan[planet.id] ?? 0, { mulai: () => adegan(0), ke: adegan }); }
  const pernahMenang = (id: string) => s.menang.includes(`${planet.id}/${id}`);
  function adegan(i: number) {
    ke = i; const a = planet.alur[i], y = a?.jenis === 'cerita' ? a.syarat : undefined;
    if (y && (y.menang && !pernahMenang(y.menang) || y.pilih && s.jejak[planet.id] !== y.pilih || y.jika && !y.jika(s.jejak))) { adegan(i + 1); return; }
    simpan(catatKemajuan(s, planet.id, i)); const lanjut = () => adegan(i + 1);
    if (!a) { aturMusik('menu'); L.akhir(planet, s.jejak[planet.id], { kembali: keAwal }); return; }
    if (a.jenis === 'cerita') { aturMusik('sendu'); L.cerita(a.baris, lanjut); }
    else if (a.jenis === 'pilih') { aturMusik('sendu'); const ambil = (o: Opsi) => { simpan(catatJejak(s, planet.id, o.id)); L.cerita(o.akibat, lanjut); }, sudah = a.opsi.find((o) => o.id === putusan); putusan = null; if (sudah) ambil(sudah); else L.pilihan(a, ambil); }
    else main(a.babak);
  }
  function main(b: Babak) {
    L.tutup(); lepasSemua(); laga = buatLaga(planet, b, ++percobaan, { jejak: s.jejak[planet.id], menang: daftarBabak(planet).map((x) => x.id).filter(pernahMenang), semua: s.jejak, titipan: s.titipan?.[planet.id] }); jeda = false; usai = henti = kabarKe = radioKe = 0; lagu = '';
    bot = profil ? buatBot(profil === 'santai' ? 'santai' : 'jago', percobaan) : null;
    tampilkanHud(true); if (!b.kabar) beriKabar(b.nama, 2.5);
  }
  function turun(d: Laga) {
    laga = null; hentiLagu(1.2); tampilkanHud(false); lepasSemua();
    if (d.hasil === 'menang') { putusan = d.babak.putusan?.(d) ?? null; if (d.babak.titip) simpan(catatTitipan(s, planet.id, d.babak.titip(d))); if (d.lawan.length) simpan(catatMenang(s, `${planet.id}/${d.babak.id}`)); adegan(ke + 1); return; }
    aturMusik('jatuh'); L.gagal(d.babak, jelaskanSebab(planet, d.sebab ?? ''), { ulangi: () => main(d.babak), lewati: () => adegan(ke + 1), kembali: keAwal });
  }
  function mintaJeda() {
    if (!laga || jeda || laga.hasil !== 'jalan') return;
    jeda = true; hentiLagu(0.2); lagu = '';
    L.jeda(laga.babak, { lewati: () => { jeda = false; laga = null; tampilkanHud(false); lepasSemua(); adegan(ke + 1); }, lanjut: () => { L.tutup(); lepasSemua(); jeda = false; }, kembali: () => { jeda = false; keAwal(); } });
  }

  // ---------- Kejadian ----------
  function tanggapi(d: Laga) {
    const u = d.babak.ucap;
    for (const { jenis, teks, siapa } of d.kejadian) {
      if (jenis === 'aba' || jenis === 'kunci' || jenis === 'mendarat') bunyi(jenis, BUNYI_BENTUK[planet.serangan[teks]!.bentuk]);
      else if (jenis === 'tumbang') bunyi('hancur', 'bos'); else if (BUNYI[jenis]) bunyi(BUNYI[jenis], teks);
      if (jenis === 'pecah') bunyi('ledak'); if (jenis === 'perisai') { bunyi('mental'); beriKabar('Pelat bajanya menahan satu tabrakan.'); } if (jenis === 'macet') bunyi('mental'); if (jenis === 'ucap') ucapkan([siapa!, teks]);
      if (jenis === 'pantul') { bunyi('mental'); seru('Pantul!'); } if (jenis === 'pas') seru('Pas!'); if (jenis === 'lelah') beriKabar('Tenaga habis. Kapal oleng sebentar.'); if (jenis === 'gagalPulih') beriKabar('Kena saat memulihkan. Selnya hangus.');
      if (jenis === 'aba' && !sudahKiat.has(teks)) { sudahKiat.add(teks); beriKabar(planet.serangan[teks]!.kiat, 3); }
      if (jenis === 'datang' || jenis === 'marah' || jenis === 'hampir') u?.[jenis]?.forEach(ucapkan); if (jenis === 'menang') u?.kalah?.forEach(ucapkan);
      if (cepat === 1) henti = Math.max(henti, jenis === 'terluka' ? 3 : jenis === 'tumbang' ? 16 : 0); // waktu berhenti sekejap supaya pukulan terasa
    }
    for (const k = d.babak.kabar ?? []; kabarKe < k.length && d.ketuk >= k[kabarKe]![0]; kabarKe++) beriKabar(k[kabarKe]![1], 3);
    for (const r = d.babak.radio ?? []; radioKe < r.length && d.ketuk >= r[radioKe]![0]; radioKe++) ucapkan(r[radioKe]![1]);
  }
  /** Permainan mengejar jam lagu yang terdengar, sama seperti di src/main.ts. */
  function selaras(d: Laga): number {
    if (cepat !== 1) return 1;
    const kini = d.waktu - MULAI_LAGU, id = d.babak.lagu as IdLagu;
    if (lagu !== id) { lagu = id; mulaiLagu(id, kini); return 1; }
    const jam = jamLagu(); if (jam === null) return 1; const beda = jam - kini;
    if (Math.abs(beda) > 0.35) { mulaiLagu(id, kini); return 1; }
    return Math.abs(beda) < 0.012 ? 1 : 1 + Math.max(-0.08, Math.min(0.12, beda * 1.5));
  }

  // ---------- Putaran utama ----------
  let lalu = 0, sisa = 0, hitung = 0, mulaiHitung = 0, fps = 0, panggung: Panggung;
  function putar(kini: number) {
    requestAnimationFrame(putar);
    let dt = (kini - lalu) / 1000; lalu = kini; if (dt > 0.25 || Math.abs(dt - DT) < 0.0015) dt = DT;
    sisa = Math.min(sisa + dt * (laga && !jeda && laga.hasil === 'jalan' ? selaras(laga) : 1), 5 * DT);
    let n = 0; while (sisa >= DT - 1e-6) { sisa -= DT; n++; }
    if (!n) return;
    const d = laga, diam = jeda || henti > 0;
    if (d && !jeda && henti > 0) henti -= n;
    else if (d && !jeda) {
      for (let i = n * cepat; i > 0 && d.hasil === 'jalan'; i--) langkahLaga(d, bot ? bot(d) : bacaMasukan());
      tanggapi(d);
      const r = d.babak.rasa?.(d) ?? { lapis: d.lawan.length ? Math.min(3, 1 + d.fase) : 2, marah: d.fase > 0 };
      rasaLagu({ gelap: false, ...r, diam: false, rehat: !!d.celah, genting: !d.babak.aman && d.nyawa < HARGA.nyawa * 0.3 });
      perbaruiHud(d, panggung.kapalDiLayar);
    }
    panggung.gambar(d, diam ? 0 : n); if (d) d.kejadian.length = 0;
    if (d && !diam && d.hasil !== 'jalan' && (usai += n * DT * cepat) > (d.hasil === 'menang' && d.lawan.length ? 3.5 : 1.3)) turun(d);
    hitung++;
    if (kini - mulaiHitung >= 1000) { fps = hitung * 1000 / (kini - mulaiHitung); hitung = 0; mulaiHitung = kini; if (!statistik.hidden) { const i = panggung.info(); statistik.textContent = `${fps.toFixed(0)} fps\n${i.perintah} perintah gambar\n${i.segitiga} segitiga`; } }
  }

  try { panggung = new Panggung(kanvas, rupa); }
  catch { document.getElementById('muat')?.remove(); L.galat('Browser ini tidak bisa menampilkan 3D (WebGL). Coba Chrome, Edge, atau Firefox terbaru.'); return; }
  pasangKendali(kanvas, () => !!laga && !jeda);
  addEventListener('pointerdown', nyalakanSuara); addEventListener('keydown', nyalakanSuara);
  addEventListener('keydown', (e) => { if (e.code === 'F3') { e.preventDefault(); statistik.hidden = !statistik.hidden; } if (e.code === 'Escape') mintaJeda(); });
  addEventListener('blur', () => { if (!bot) mintaJeda(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) mintaJeda(); });
  // Untuk uji dan konsol browser, misalnya `lintas.adegan(2)`.
  Object.defineProperty(window, 'lintas', { value: { get laga() { return laga; }, get ke() { return ke; }, get simpanan() { return s; }, get fps() { return fps; }, set cepat(v: number) { cepat = v; }, adegan, info: () => panggung.info() } });
  // Panel layar dan busur irama digambar beberapa frame di balik layar memuat. Tanpa ini Chrome tersentak 0,4 detik di awal babak pertama dan di tembakan pertama.
  const semua = daftarBabak(planet), contoh = buatLaga(planet, semua.find((b) => b.lawan) ?? semua[0]!); tampilkanHud(true); beriKabar(planet.nama);
  let sisaPanas = 12;
  requestAnimationFrame(function panaskan(t) {
    contoh.ketuk = sisaPanas / 12; contoh.tenaga = contoh.nyawa = 40 + sisaPanas * 4; contoh.celah = sisaPanas > 6 ? planet.nama : null; for (const l of contoh.lawan) l.hp *= 0.95; perbaruiHud(contoh, panggung.kapalDiLayar);
    if (sisaPanas-- > 0) { requestAnimationFrame(panaskan); return; }
    keAwal(); document.getElementById('muat')?.remove(); lalu = mulaiHitung = t; requestAnimationFrame(putar);
  });
}
