import { LAPIS, IRAMA_PENUH } from '../aturan/simulasi.ts';
import type { Bos, Dunia } from '../aturan/simulasi.ts';
import type { Baris } from '../data/tipe.ts';
import { TOKOH } from '../data/tokoh.ts';
import { layar, pasangBalon } from './balon.ts';
import { tenang } from './dialog.ts';
import { DALAM_IRAMA, DALAM_UKUR, pasangHudMars } from './mars/hud.ts';
import { potret } from './potret.ts';

/** Busur di bawah kapal, dari sudut a ke b (derajat, searah jarum jam dari kanan). */
const busur = (a: number, b: number) => { const t = (s: number) => `${(Math.cos(s / 57.3) * 62).toFixed(1)} ${(Math.sin(s / 57.3) * 62).toFixed(1)}`; return `M${t(a)} A62 62 0 0 0 ${t(b)}`; };
const TAKIK = [0, 1, 2, 3].map((i) => busur(144 - i * 28, 120 - i * 28));

const el = document.getElementById('hud')!;
el.innerHTML = `
  <div class="ukur">
    <div class="batang nyawa" data-h="nyawa" role="img" aria-label="Nyawa"><i class="jejak"></i><i class="isi"></i><b></b></div>
    <div class="batang tenaga" data-h="tenaga" role="img" aria-label="Tenaga"><i class="isi"></i><b></b></div>
    <div class="batang kilat" data-h="kilat" role="img" aria-label="Paket Kilat"><i class="isi"></i><b></b></div>
    <div class="sel" data-h="sel"></div>${DALAM_UKUR}
  </div>
  <div class="jalur" data-h="jalur"><span></span><div class="rel"><i></i></div></div>
  <div class="palka" data-h="palka"><strong></strong><i class="serpih"></i> <span>di palka</span></div>
  <div class="tengah">
    <div class="bos" data-h="bos" hidden><strong></strong><span></span><div class="batang"><i class="jejak"></i><i class="isi"></i><u></u></div></div>
    <div class="bos" data-h="kembar" hidden><strong></strong><span></span><div class="batang"><i class="jejak"></i><i class="isi"></i></div></div>
    <div class="panah" data-h="panah" hidden><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L34 32 L20 25 L6 32Z"/></svg><span>Surat</span></div>
    <div class="perintah" data-h="perintah" hidden><b></b><span></span><i></i></div>
    <div class="kabar" data-h="kabar" aria-live="polite"></div>
  </div>
  <div class="irama" data-h="irama" aria-hidden="true">
    <svg class="denyut" data-h="denyut" viewBox="-100 -100 200 200"><path d="${busur(144, 36)}"/></svg>
    <svg class="takik-lagu" data-h="takik" viewBox="-100 -100 200 200">${TAKIK.map((t) => `<path class="alas" d="${t}"/><path class="alas dalam" d="${t}"/><path class="nada" d="${t}" pathLength="1"/>`).join('')}</svg>
    <div class="seru" data-h="seru"></div>${DALAM_IRAMA}
  </div>
  <div data-h="balon"></div>
  <div class="tombol" data-h="tombol"><kbd>W A S D</kbd> gerak <kbd>J</kbd> atau klik: tembak <kbd>Spasi</kbd> menghindar <kbd>E</kbd> pulihkan <kbd>Q</kbd> Paket Kilat <kbd>Esc</kbd> jeda</div>`;
const ambil = (n: string) => el.querySelector<HTMLElement>(`[data-h=${n}]`)!;
const nyawa = ambil('nyawa'), tenaga = ambil('tenaga'), kilat = ambil('kilat'), sel = ambil('sel'), jalur = ambil('jalur'), palka = ambil('palka'), papanBos = [ambil('bos'), ambil('kembar')], kabar = ambil('kabar'), panah = ambil('panah'), perintah = ambil('perintah'), irama = ambil('irama'), denyut = ambil('denyut'), takik = ambil('takik'), tulisanSeru = ambil('seru'), tombol = ambil('tombol');
const balon = pasangBalon(ambil('balon'), (siapa) => potret(siapa as keyof typeof TOKOH));
export const putarRadio = (b: Baris) => balon.putar(b);
const nadaLapis = [...takik.querySelectorAll<SVGPathElement>('.nada')];

// Menulis ke DOM hanya saat nilainya berubah, supaya tidak ada tata ulang halaman tiap frame.
const lama = new Map<string, string>();
function tulis(kunci: string, nilai: string, f: (v: string) => void) { if (lama.get(kunci) !== nilai) { lama.set(kunci, nilai); f(nilai); } }
const isi = (k: string, b: HTMLElement, r: number) => tulis(k, Math.max(0, r).toFixed(3), (v) => { for (const i of b.querySelectorAll<HTMLElement>('i')) i.style.transform = `scaleX(${v})`; });

const hudMars = pasangHudMars(el, tulis);
/** Jam HUD dalam milidetik. Berhenti saat jeda, jadi tulisan tidak hilang sebelum terbaca. */
let jam = 0, lalu = 0, kabarSampai = 0;
export function beriKabar(teks: string, detik = 2.2) { kabar.textContent = teks; kabarSampai = jam + detik * 1000; }
/** Balasan sekejap di dekat kapal, misalnya "Pas!". */
export function seru(teks: string) { const b = document.createElement('b'); b.textContent = teks; tulisanSeru.replaceChildren(b); }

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

// ---------- Batang boss ----------
/** 'tutup' menahan semua tembakan, 'resah' cuma menahan yang marah, 'lega' tidak menahan. Kosong untuk boss tanpa zirah. */
function zirah(d: Dunia, b: Bos) {
  if (b.def.zirah === undefined && b.def.gelisah === undefined) return '';
  return d.rehat ? 'buka' : b.def.zirah !== undefined ? 'tutup' : d.amarah && d.amarah.tingkat !== 'Tenang' ? 'resah' : 'lega';
}
const MENTAL: Record<string, string> = { tutup: 'Tembakanmu mental. Tunggu celahnya.', resah: 'Dia menahan yang marah. Tenang dulu.' };
/** Waktu bossnya berdua, nama jurus ditulis di bawah yang melakukannya. */
const PELAKU: Record<string, string> = { hantam: 'fobos', laras: 'deimos' };
/** Sisa milidetik petunjuk zirah boleh tampil di pertarungan ini. Sesudah itu nama jurusnya tidak ditutupi lagi. */
let petunjukZirah = 0;
function perbaruiBos(d: Dunia, ms: number) {
  // Tiap papan milik satu boss sejak awal, jadi waktu saudaranya jatuh yang tersisa tidak bertukar batang.
  const def = d.stage.bos, dua = def?.kembar;
  tulis('bosBaru', d.bos ? 'ada' : '', () => { petunjukZirah = 9000; });
  papanBos.forEach((p, i) => {
    const id = i ? dua?.id : def?.id, b = [d.bos, d.kembar].find((q) => q && q.def.id === id), jatuh = !!dua && !b && !!d.bos;
    tulis(`bos${i}`, b ? b.def.nama : jatuh ? 'jatuh' : '', (v) => { p.hidden = !v; if (b) p.firstElementChild!.textContent = v; p.classList.toggle('padam', jatuh); });
    tulis(`bosDua${i}`, dua ? d.kembar || jatuh ? 'dua' : 'sisa' : '', (v) => { if (v) p.dataset.dua = v; else delete p.dataset.dua; });
    if (jatuh) isi(`bosHp${i}`, p, 0);
    if (!b) return;
    isi(`bosHp${i}`, p, b.nyawa / b.def.hp);
    const z = zirah(d, b), mental = z in MENTAL && !!d.amarah && d.amarah.diam < 1 && petunjukZirah > 0;
    if (mental) petunjukZirah -= ms;
    tulis(`zirah${i}`, z, (v) => { if (v) p.dataset.zirah = v; else delete p.dataset.zirah; });
    // Nama kalimat serangan yang sedang berjalan, supaya polanya bisa dihafal.
    const f = d.antre.daftar.find((q) => q.awal <= d.ketuk && d.ketuk < q.akhir), pelaku = d.kembar && f ? d.bahaya.filter((h) => h.awal === f.awal && h.jenis in PELAKU).map((h) => PELAKU[h.jenis]) : [];
    tulis(`jurus${i}`, mental ? MENTAL[z]! : pelaku.length && !pelaku.includes(b.def.id) ? b.def.gelar : f?.nama ?? b.def.gelar, (v) => { p.children[1]!.textContent = v; });
  });
}

function perbaruiIrama(d: Dunia, kx: number, ky: number) {
  const f = d.ketuk - Math.floor(d.ketuk), r = irama, main = d.hasil === 'jalan' && d.ketuk > -1 && !(d.perintah && d.perintah.sisa <= 0);
  r.style.transform = `translate3d(${kx.toFixed(1)}px, ${Math.min(ky, layar.tinggi * 0.86).toFixed(1)}px, 0)`;
  // Busur tipis mengecil ke takik dan menempel pas di ketukan: saat itu menghindar paling hemat.
  denyut.style.opacity = main ? (f * f * 0.85).toFixed(2) : '0';
  if (!tenang.matches) denyut.style.transform = `scale(${(1.42 - 0.42 * f).toFixed(3)})`;
  takik.style.opacity = main ? (0.62 + 0.38 * Math.exp(-f * 5)).toFixed(2) : '0.35';
  nadaLapis.forEach((n, i) => tulis(`nada${i}`, Math.max(0, Math.min(1, (d.irama - LAPIS[i]!) / ((LAPIS[i + 1] ?? IRAMA_PENUH) - LAPIS[i]!))).toFixed(1), (v) => { n.style.strokeDashoffset = String(1 - Number(v)); n.classList.toggle('penuh', v === '1.0'); }));
}

export function tampilkanHud(ya: boolean, petunjuk = false) {
  el.hidden = !ya; tombol.hidden = !petunjuk; balon.kosongkan(); tulisanSeru.replaceChildren();
  if (ya) { lama.clear(); kabar.textContent = ''; balon.ukur(); }
}

/** `kapal`: letak kapal di layar, 0 sampai 1 dari kiri atas. */
export function perbaruiHud(d: Dunia, palkaAwal: number, kapal: { x: number; y: number }) {
  const k = d.kapal, b = d.bos, kini = performance.now(), ms = Math.min(50, kini - lalu), kx = kapal.x * layar.lebar, ky = kapal.y * layar.tinggi;
  lalu = kini; jam += ms;
  isi('nyawa', nyawa, d.nyawa / k.nyawaMaks);
  tulis('nyawaT', `${Math.ceil(d.nyawa)} nyawa`, (v) => { nyawa.lastElementChild!.textContent = v; });
  isi('tenaga', tenaga, d.tenaga / k.tenagaMaks);
  tulis('lelah', d.lelah ? 'Lelah' : 'Tenaga', (v) => { tenaga.lastElementChild!.textContent = v; tenaga.classList.toggle('lelah', d.lelah); });
  isi('kilat', kilat, d.kilat / 100);
  tulis('kilatT', d.kilat >= 100 ? 'Paket Kilat siap, tekan Q' : 'Paket Kilat', (v) => { kilat.lastElementChild!.textContent = v; kilat.classList.toggle('siap', d.kilat >= 100); });
  const kunci = !!d.amarah?.ledak; // selama Meledak sel pulih tidak bisa dipakai
  tulis('sel', `${d.sel}/${k.sel}${kunci}`, () => { sel.classList.toggle('kunci', kunci); sel.innerHTML = `${'<i class="ada"></i>'.repeat(d.sel)}${'<i></i>'.repeat(k.sel - d.sel)}<span>${kunci ? 'Sel terkunci' : `Sel pulih ${d.sel}`}</span>`; });
  tulis('palka', String(palkaAwal + d.serpih), (v) => { palka.firstElementChild!.textContent = v; });
  tulis('palkaAda', String(d.stage.panjang > 0), (v) => { palka.hidden = v === 'false'; });
  tulis('jalurAda', String(d.stage.panjang > 0 && !b), (v) => { jalur.hidden = v === 'false'; }); // boss: jalannya sudah habis
  tulis('tujuan', d.stage.tujuan, (v) => { jalur.firstElementChild!.textContent = v; });
  if (d.stage.panjang) isi('jalur', jalur, d.jarak / d.stage.panjang);
  perbaruiBos(d, ms); perbaruiPerintah(d); perbaruiIrama(d, kx, ky); hudMars(d);
  // Kacamata Tukang Pos: panah ke Surat Telat yang sudah kelihatan.
  const s = k.kacamata ? d.pungutan.find((p) => p.jenis === 'surat' && p.z > 0) : undefined;
  tulis('panah', s ? `rotate(${Math.round(Math.atan2(s.x - d.x, s.y - d.y) * 57.3)}deg)` : '', (v) => { panah.hidden = !v; if (v) (panah.firstElementChild as SVGElement).style.transform = v; });
  if (kabarSampai && jam > kabarSampai) { kabar.textContent = ''; kabarSampai = 0; }

  balon.perbarui(kx, ky, ms, !!d.perintah || d.nyawa < k.nyawaMaks * 0.3);
}
