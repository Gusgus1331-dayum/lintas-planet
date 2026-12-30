import { LAPIS, IRAMA_PENUH } from '../aturan/simulasi.ts';
import type { Dunia } from '../aturan/simulasi.ts';
import type { Baris } from '../data/tipe.ts';
import { TOKOH } from '../data/tokoh.ts';
import { potong, tenang, ucapkan } from './dialog.ts';
import type { Ucapan } from './dialog.ts';
import { potret } from './potret.ts';
import { setelan } from './setelan.ts';

/** Busur di bawah kapal, dari sudut a ke b (derajat, searah jarum jam dari kanan). */
const busur = (a: number, b: number) => { const t = (s: number) => `${(Math.cos(s / 57.3) * 62).toFixed(1)} ${(Math.sin(s / 57.3) * 62).toFixed(1)}`; return `M${t(a)} A62 62 0 0 0 ${t(b)}`; };
const TAKIK = [0, 1, 2, 3].map((i) => busur(144 - i * 28, 120 - i * 28));

const el = document.getElementById('hud')!;
el.innerHTML = `
  <div class="ukur">
    <div class="batang nyawa" data-h="nyawa" role="img" aria-label="Nyawa"><i class="jejak"></i><i class="isi"></i><b></b></div>
    <div class="batang tenaga" data-h="tenaga" role="img" aria-label="Tenaga"><i class="isi"></i><b></b></div>
    <div class="batang kilat" data-h="kilat" role="img" aria-label="Paket Kilat"><i class="isi"></i><b></b></div>
    <div class="sel" data-h="sel"></div>
  </div>
  <div class="jalur" data-h="jalur"><span></span><div class="rel"><i></i></div></div>
  <div class="palka" data-h="palka"><strong></strong><i class="serpih"></i> <span>di palka</span></div>
  <div class="tengah">
    <div class="bos" data-h="bos" hidden><strong></strong><span></span><div class="batang"><i class="jejak"></i><i class="isi"></i><u></u></div></div>
    <div class="panah" data-h="panah" hidden><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L34 32 L20 25 L6 32Z"/></svg><span>Surat</span></div>
    <div class="perintah" data-h="perintah" hidden><b></b><span></span><i></i></div>
    <div class="kabar" data-h="kabar" aria-live="polite"></div>
  </div>
  <div class="irama" data-h="irama" aria-hidden="true">
    <svg class="denyut" data-h="denyut" viewBox="-100 -100 200 200"><path d="${busur(144, 36)}"/></svg>
    <svg class="takik-lagu" data-h="takik" viewBox="-100 -100 200 200">${TAKIK.map((t) => `<path class="alas" d="${t}"/><path class="alas dalam" d="${t}"/><path class="nada" d="${t}" pathLength="1"/>`).join('')}</svg>
    <div class="seru" data-h="seru"></div>
  </div>
  <div class="balon" data-h="balon" aria-hidden="true" hidden><i class="ekor" data-h="ekor"></i><div class="surat-suara" data-h="ucapan"><div class="prangko" data-h="wajah"></div><p><b></b><span class="ketik"></span></p></div></div>
  <p class="baca" data-h="dibacakan" aria-live="polite"></p>
  <div class="tombol" data-h="tombol"><kbd>W A S D</kbd> gerak <kbd>J</kbd> atau klik: tembak <kbd>Spasi</kbd> menghindar <kbd>E</kbd> pulihkan <kbd>Q</kbd> Paket Kilat <kbd>Esc</kbd> jeda</div>`;
const ambil = (n: string) => el.querySelector<HTMLElement>(`[data-h=${n}]`)!;
const nyawa = ambil('nyawa'), tenaga = ambil('tenaga'), kilat = ambil('kilat'), sel = ambil('sel'), jalur = ambil('jalur'), palka = ambil('palka'), bos = ambil('bos'), kabar = ambil('kabar'), panah = ambil('panah'), perintah = ambil('perintah'), irama = ambil('irama'), denyut = ambil('denyut'), takik = ambil('takik'), tulisanSeru = ambil('seru'), balon = ambil('balon'), ekor = ambil('ekor'), ucapan = ambil('ucapan'), wajah = ambil('wajah'), dibacakan = ambil('dibacakan'), tombol = ambil('tombol');
const nadaLapis = [...takik.querySelectorAll<SVGPathElement>('.nada')];

// Menulis ke DOM hanya saat nilainya berubah, supaya tidak ada tata ulang halaman tiap frame.
const lama = new Map<string, string>();
function tulis(kunci: string, nilai: string, f: (v: string) => void) { if (lama.get(kunci) !== nilai) { lama.set(kunci, nilai); f(nilai); } }
const isi = (k: string, b: HTMLElement, r: number) => tulis(k, Math.max(0, r).toFixed(3), (v) => { for (const i of b.querySelectorAll<HTMLElement>('i')) i.style.transform = `scaleX(${v})`; });

/** Jam HUD dalam milidetik. Berhenti saat jeda, jadi tulisan tidak hilang sebelum terbaca. */
let jam = 0, lalu = 0, kabarSampai = 0;
export function beriKabar(teks: string, detik = 2.2) { kabar.textContent = teks; kabarSampai = jam + detik * 1000; }
/** Balasan sekejap di dekat kapal, misalnya "Pas!". */
export function seru(teks: string) { const b = document.createElement('b'); b.textContent = teks; tulisanSeru.replaceChildren(b); }

// ---------- Balon dialog ----------
/** Kalimat yang menunggu, dan sisa potongan dari kalimat yang sedang diucapkan. */
let antre: Baris[] = [], sisa: Baris[] = [], ucap: Ucapan | null = null, tahan = 0;
const ANTRE_MAKS = 3;
/** Letak balon di layar (pojok kiri atas), kecepatannya, dan sisi kapal yang dipakai: -1 kiri, 1 kanan. */
const letak = { x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, skala: 1, sisi: 0 };
export function putarRadio([siapa, teks]: Baris) {
  if (!siapa) return;
  antre.push([siapa, teks]);
  if (antre.length > ANTRE_MAKS) antre.shift(); // yang paling lama menunggu sudah basi
}
function bukaBalon([siapa, teks]: Baris) {
  const baru = balon.hidden, orang = TOKOH[siapa as keyof typeof TOKOH];
  if (baru || wajah.dataset.siapa !== siapa) {
    wajah.innerHTML = potret(siapa as keyof typeof TOKOH); wajah.dataset.siapa = siapa;
    const nama = ucapan.querySelector('b')!; nama.textContent = orang.panggilan; balon.style.setProperty('--warna', orang.warna);
    ucapan.style.animation = 'none'; void ucapan.offsetWidth; ucapan.style.animation = ''; // orang lain bicara: balonnya muncul lagi
  }
  balon.hidden = false;
  const ketik = ucapan.querySelector<HTMLElement>('.ketik')!; ketik.style.width = '';
  ucap = ucapkan(ketik, wajah, siapa, teks);
  // Kotaknya dirapatkan ke baris terpanjang. Browser tidak melakukannya sendiri kalau teksnya melipat.
  ketik.style.width = `${((Math.max(...[...ketik.children].map((h) => (h as HTMLElement).offsetLeft + (h as HTMLElement).offsetWidth)) - ketik.offsetLeft + 2) / rem).toFixed(2)}rem`;
  tahan = 1000 + teks.length * (tenang.matches ? 60 : 28);
  letak.w = balon.offsetWidth; letak.h = balon.offsetHeight;
  if (baru) letak.sisi = 0;
}

let lebar = innerWidth, tinggi = innerHeight, rem = 16;
const ukur = () => { lebar = innerWidth; tinggi = innerHeight; rem = parseFloat(getComputedStyle(document.documentElement).fontSize); letak.w = balon.offsetWidth; letak.h = balon.offsetHeight; };
ukur(); addEventListener('resize', ukur);

/**
 * Balon tinggal di bawah kapal, atau di sampingnya kalau bawahnya sempit. Tidak pernah di atas, karena bahaya datang dari sana.
 * `menepi`: mengecil ke pojok bawah saat pemain butuh seluruh layar.
 */
function letakkanBalon(kx: number, ky: number, dt: number, menepi: boolean) {
  const l = letak, dekat = setelan.dialog === 1, baru = l.sisi === 0, tepi = 1.2 * rem;
  const skala = menepi ? 0.78 : 1, w = l.w * skala, h = l.h * skala, bawah = tinggi - 3.7 * rem - h;
  // Setengah lebar dan tinggi yang disisakan untuk badan kapal dan busur iramanya.
  const sx = tinggi * 0.19, sy = tinggi * 0.145, muat = (s: number) => s > 0 ? lebar - tepi - w - kx - sx : kx - sx - w - tepi;
  let pindah = baru;
  if (baru || muat(l.sisi) < 0) { const s = muat(1) >= muat(-1) ? 1 : -1; pindah ||= s !== l.sisi && ky + sy > bawah; l.sisi = s; }
  // Makin sempit ruang di bawah kapal, makin jauh balonnya bergeser ke samping.
  const sempit = Math.max(0, Math.min(1, (ky + sy - bawah) / (tinggi * 0.07) + 0.35)), geser = sempit * sempit * (3 - 2 * sempit);
  const samping = l.sisi > 0 ? kx + sx : kx - sx - w;
  let x = kx - w / 2 + (samping - kx + w / 2) * geser, y = Math.min(ky + sy, bawah);
  if (!dekat) { x = tepi; y = bawah; } else if (menepi) { x = l.sisi > 0 ? lebar - tepi - w : tepi; y = bawah; }
  x = Math.max(tepi, Math.min(lebar - tepi - w, x));
  if (pindah || tenang.matches) { l.x = x; l.y = y; l.vx = l.vy = 0; l.skala = skala; }
  // Pegas teredam penuh: menyusul halus tanpa bergoyang.
  const k = 13; for (let i = 0; i < 2; i++) { const t = dt / 2; l.vx += ((x - l.x) * k * k - 2 * k * l.vx) * t; l.vy += ((y - l.y) * k * k - 2 * k * l.vy) * t; l.x += l.vx * t; l.y += l.vy * t; }
  l.skala += (skala - l.skala) * (1 - Math.exp(-10 * dt));
  if (dekat) { // kapal melesat lebih cepat dari pegasnya: balon didorong keluar dari badan kapal
    const bx = tinggi * 0.13, by = tinggi * 0.1;
    if (l.x < kx + bx && l.x + w > kx - bx && l.y < ky + by && l.y + h > ky - by) { if (ky + by <= bawah && geser < 0.6) l.y = ky + by; else l.x = l.sisi > 0 ? kx + bx : kx - bx - w; }
  }
  l.x = Math.max(tepi, Math.min(lebar - tepi - w, l.x));
  balon.style.transform = `translate3d(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px, 0) scale(${l.skala.toFixed(3)})`;
  // Ekornya menunjuk ke kapal dari titik terdekat di pinggir balon.
  const s = l.skala, q = 1.1 * rem, ux = (kx - l.x) / s, uy = (ky - l.y) / s, ex = Math.max(q, Math.min(l.w - q, ux)), ey = Math.max(q, Math.min(l.h - q, uy));
  const diAtas = uy < 0 && Math.abs(uy) > Math.max(-ux, ux - l.w), px = diAtas ? ex : ux < 0 ? 0 : ux > l.w ? l.w : ex, py = diAtas ? 0 : ux < 0 || ux > l.w ? ey : 0;
  ekor.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) rotate(${Math.atan2(ux - px, py - uy).toFixed(2)}rad)`;
  tulis('ekor', String(dekat && !menepi), (v) => { ekor.hidden = v === 'false'; });
}

// ---------- Perintah dan celah menyerang ----------
/** Sisa ketukan perintah yang sedang berlaku, 0 sampai 1. */
function sisaAktif(d: Dunia, jenis: string) { const b = d.bahaya.find((q) => q.jenis === jenis && d.ketuk >= q.t && d.ketuk < q.t + q.lama); return b ? 1 - (d.ketuk - b.t) / b.lama : 0; }
function perbaruiPerintah(d: Dunia) {
  const p = d.perintah, jenis = p?.jenis ?? (d.rehat ? 'rehat' : ''), hitung = p && p.sisa > 0 ? Math.ceil(p.sisa) : 0;
  tulis('perintah', `${jenis}${hitung}${d.rehat}`, () => {
    perintah.hidden = !jenis; if (!jenis) return;
    perintah.dataset.jenis = jenis; perintah.classList.toggle('aba', hitung > 0);
    const [besar, kecil] = jenis === 'rehat' ? [d.rehat, 'Serang sekarang'] : [`${jenis.toUpperCase()}${hitung ? ` dalam ${hitung}` : ''}`, jenis === 'diam' ? 'Lepas tombol gerak' : 'Terus bergerak'];
    perintah.firstElementChild!.textContent = besar; perintah.children[1]!.textContent = kecil;
    if (!tenang.matches) perintah.animate([{ scale: hitung ? 1.08 : 1.2 }, { scale: 1 }], { duration: 180, easing: 'ease-out' });
  });
  if (jenis && !hitung) tulis('perintahSisa', sisaAktif(d, jenis).toFixed(2), (v) => { (perintah.lastElementChild as HTMLElement).style.transform = `scaleX(${v})`; });
}

function perbaruiIrama(d: Dunia, kx: number, ky: number) {
  const f = d.ketuk - Math.floor(d.ketuk), r = irama, main = d.hasil === 'jalan' && d.ketuk > -1 && !(d.perintah && d.perintah.sisa <= 0);
  r.style.transform = `translate3d(${kx.toFixed(1)}px, ${Math.min(ky, tinggi * 0.86).toFixed(1)}px, 0)`;
  // Busur tipis mengecil ke takik dan menempel pas di ketukan: saat itu menghindar paling hemat.
  denyut.style.opacity = main ? (f * f * 0.85).toFixed(2) : '0';
  if (!tenang.matches) denyut.style.transform = `scale(${(1.42 - 0.42 * f).toFixed(3)})`;
  takik.style.opacity = main ? (0.62 + 0.38 * Math.exp(-f * 5)).toFixed(2) : '0.35';
  nadaLapis.forEach((n, i) => tulis(`nada${i}`, Math.max(0, Math.min(1, (d.irama - LAPIS[i]!) / ((LAPIS[i + 1] ?? IRAMA_PENUH) - LAPIS[i]!))).toFixed(1), (v) => { n.style.strokeDashoffset = String(1 - Number(v)); n.classList.toggle('penuh', v === '1.0'); }));
}

export function tampilkanHud(ya: boolean, petunjuk = false) {
  el.hidden = !ya; tombol.hidden = !petunjuk; antre = []; sisa = []; ucap = null; balon.hidden = true; tulisanSeru.replaceChildren(); dibacakan.textContent = '';
  if (ya) { lama.clear(); kabar.textContent = ''; ukur(); }
}

/** `kapal`: letak kapal di layar, 0 sampai 1 dari kiri atas. */
export function perbaruiHud(d: Dunia, palkaAwal: number, kapal: { x: number; y: number }) {
  const k = d.kapal, b = d.bos, kini = performance.now(), ms = Math.min(50, kini - lalu), kx = kapal.x * lebar, ky = kapal.y * tinggi;
  lalu = kini; jam += ms;
  isi('nyawa', nyawa, d.nyawa / k.nyawaMaks);
  tulis('nyawaT', `${Math.ceil(d.nyawa)} nyawa`, (v) => { nyawa.lastElementChild!.textContent = v; });
  isi('tenaga', tenaga, d.tenaga / k.tenagaMaks);
  tulis('lelah', d.lelah ? 'Lelah' : 'Tenaga', (v) => { tenaga.lastElementChild!.textContent = v; tenaga.classList.toggle('lelah', d.lelah); });
  isi('kilat', kilat, d.kilat / 100);
  tulis('kilatT', d.kilat >= 100 ? 'Paket Kilat siap, tekan Q' : 'Paket Kilat', (v) => { kilat.lastElementChild!.textContent = v; kilat.classList.toggle('siap', d.kilat >= 100); });
  tulis('sel', `${d.sel}/${k.sel}`, () => { sel.innerHTML = `${'<i class="ada"></i>'.repeat(d.sel)}${'<i></i>'.repeat(k.sel - d.sel)}<span>Sel pulih ${d.sel}</span>`; });
  tulis('palka', String(palkaAwal + d.serpih), (v) => { palka.firstElementChild!.textContent = v; });
  tulis('palkaAda', String(d.stage.panjang > 0), (v) => { palka.hidden = v === 'false'; });
  tulis('jalurAda', String(d.stage.panjang > 0 && !b), (v) => { jalur.hidden = v === 'false'; }); // boss: jalannya sudah habis
  tulis('tujuan', d.stage.tujuan, (v) => { jalur.firstElementChild!.textContent = v; });
  if (d.stage.panjang) isi('jalur', jalur, d.jarak / d.stage.panjang);
  tulis('bos', b ? b.def.nama : '', (v) => { bos.hidden = !v; bos.firstElementChild!.textContent = v; });
  if (b) {
    isi('bosHp', bos, b.nyawa / b.def.hp);
    // Nama kalimat serangan yang sedang berjalan, supaya polanya bisa dihafal.
    tulis('jurus', d.antre.daftar.find((f) => f.awal <= d.ketuk && d.ketuk < f.akhir)?.nama ?? b.def.gelar, (v) => { bos.children[1]!.textContent = v; });
  }
  perbaruiPerintah(d); perbaruiIrama(d, kx, ky);
  // Kacamata Tukang Pos: panah ke Surat Telat yang sudah kelihatan.
  const s = k.kacamata ? d.pungutan.find((p) => p.jenis === 'surat' && p.z > 0) : undefined;
  tulis('panah', s ? `rotate(${Math.round(Math.atan2(s.x - d.x, s.y - d.y) * 57.3)}deg)` : '', (v) => { panah.hidden = !v; if (v) (panah.firstElementChild as SVGElement).style.transform = v; });
  if (kabarSampai && jam > kabarSampai) { kabar.textContent = ''; kabarSampai = 0; }

  if (ucap?.usai && (tahan -= ms * (antre.length || sisa.length ? 1.5 : 1)) <= 0) { ucap = null; balon.hidden = !antre.length && !sisa.length; }
  if (!ucap && !sisa.length && antre.length) {
    const [siapa, teks] = antre.shift()!; sisa = potong(teks).map((p) => [siapa, p]);
    dibacakan.textContent = `${TOKOH[siapa as keyof typeof TOKOH].panggilan}: ${teks}`; // utuh, sekali, untuk pembaca layar
  }
  if (!ucap && sisa.length) bukaBalon(sisa.shift()!);
  if (ucap) { ucap.maju(ms); letakkanBalon(kx, ky, ms / 1000, !!d.perintah || d.nyawa < k.nyawaMaks * 0.3); }
}
