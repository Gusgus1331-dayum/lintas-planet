// Semua menu dan dialog. Tiap layar adalah teks HTML dari data game sendiri plus daftar aksi.
import { BENTUK, MODUL, STAT, TOKO, hargaAsing, hargaUpgrade } from '../data/barang.ts';
import type { IdModul, IdStat, IdToko } from '../data/barang.ts';
import { PLANET, RUTE, cariLevel } from '../data/planet.ts';
import { SEBAB } from '../data/sebab.ts';
import { BEKAL, SENJATA } from '../data/senjata.ts';
import type { IdBekal, IdSenjata } from '../data/senjata.ts';
import type { Baris, DefLevel, DefPilihan, DefPlanet, IdSebab } from '../data/tipe.ts';
import { BISIK_KALAH, CELETUKAN, TOKOH } from '../data/tokoh.ts';
import * as P from '../aturan/progres.ts';
import type { Simpanan } from '../aturan/progres.ts';
import { jumlahLaras, rakitKapal } from '../aturan/kapal.ts';
import type { Kapal } from '../aturan/kapal.ts';
import { version } from '../../package.json';
import { ucapkan } from './dialog.ts';
import { ikon } from './ikon.ts';
import { petaMars } from './mars/peta.ts';
import { kertasPeta } from './peta.ts';
import { potret } from './potret.ts';
import { DAFTAR, NAMA_PAKET, aturPaket, aturSetelan, setelan } from './setelan.ts';
import { bunyi } from './suara.ts';

const el = document.getElementById('layar')!;
let aksi: Record<string, (nilai: string) => void> = {}, dibuka = 0, ketik = 0;

el.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-a]');
  // Tombol tembak atau hindar yang masih tertahan dari pertempuran tidak boleh memilih menu.
  if (!t || t.getAttribute('aria-disabled') === 'true' || performance.now() - dibuka < 350) return;
  const a = t.dataset.a!, i = a.indexOf(':'), nama = i < 0 ? a : a.slice(0, i);
  bunyi(['beli', 'stat', 'asing', 'berubah', 'senjata', 'bekal'].includes(nama) ? 'beli' : 'tekan');
  aksi[nama]?.(i < 0 ? '' : a.slice(i + 1));
});
el.addEventListener('keydown', (e) => {
  if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) e.preventDefault();
  if (e.code === 'Escape') el.querySelector<HTMLElement>('[data-batal]')?.click();
  // Tombol panah berpindah tombol, supaya menu bisa dipakai tanpa mouse.
  const maju = e.code === 'ArrowDown' || e.code === 'ArrowRight' ? 1 : e.code === 'ArrowUp' || e.code === 'ArrowLeft' ? -1 : 0; if (!maju) return;
  const semua = [...el.querySelectorAll<HTMLElement>('button')], i = semua.indexOf(document.activeElement as HTMLElement);
  semua[(i + maju + semua.length) % semua.length]?.focus(); e.preventDefault();
});
/** Keterangan barang tampil di papan bawah saat disorot atau difokus. */
const terangkan = (e: Event) => { const t = (e.target as HTMLElement).closest<HTMLElement>('[data-ket]'), papan = el.querySelector('.papan'); if (t && papan) papan.innerHTML = t.dataset.ket!; };
el.addEventListener('pointerover', terangkan); el.addEventListener('focusin', terangkan);

function buka(kelas: string, html: string, a: typeof aksi, jaga = true) {
  clearInterval(ketik);
  const fokus = (document.activeElement as HTMLElement | null)?.dataset?.a, gulung = el.querySelector('[data-gulung]')?.scrollTop ?? 0, sama = el.className === kelas;
  el.className = kelas; el.innerHTML = html; el.hidden = false; aksi = a;
  for (const e of el.querySelectorAll<HTMLElement>('[data-gaya]')) e.style.cssText = e.dataset.gaya!; // atribut style ditolak CSP di index.html
  if (jaga) dibuka = performance.now();
  // Setelah belanja, fokus kembali ke tombol yang sama supaya bisa diulang lewat keyboard.
  ((!jaga && fokus && el.querySelector<HTMLElement>(`[data-a="${fokus}"]`)) || el.querySelector<HTMLElement>('[data-dulu]') || el.querySelector<HTMLElement>('[data-utama]') || el.querySelector<HTMLElement>('[aria-current]') || el.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
  if (sama) { const g = el.querySelector('[data-gulung]'); if (g) g.scrollTop = gulung; }
}
export function tutup() { clearInterval(ketik); el.hidden = true; el.className = ''; el.innerHTML = ''; aksi = {}; }
/** Layar ini menutup seluruh pemandangan 3D, jadi pemandangannya tidak perlu digambar. */
export const pekat = () => !el.hidden && el.classList.contains('pekat');

const tombol = (a: string, teks: string, o: { utama?: boolean; mati?: boolean; kelas?: string; ket?: string; batal?: boolean } = {}) =>
  `<button data-a="${a}" class="${o.kelas ?? ''}${o.utama ? ' utama' : ''}"${o.utama ? ' data-utama' : ''}${o.batal ? ' data-batal' : ''}${o.mati ? ' aria-disabled="true"' : ''}${o.ket ? ` data-ket="${o.ket.replaceAll('"', '&quot;')}"` : ''}>${teks}</button>`;
const serpih = (n: number) => `<span class="harga">${n}<i class="serpih" role="img" aria-label=" serpih"></i></span>`;
const angka = (n: number) => n.toLocaleString('id', { maximumFractionDigits: 1 });
/** Bekal yang sedang dibawa. */
const bawaan = (b: readonly IdBekal[]) => b.length ? `<ul class="bawaan" aria-label="Bekal yang dibawa">${b.map((id) => `<li title="${BEKAL[id].ket}">${ikon(id)}<span>${BEKAL[id].nama}</span></li>`).join('')}</ul>` : '';
const saranUpgrade = (butuh: number, punya: number) => butuh ? `<p class="saran${punya >= butuh ? ' cukup' : ''}">Saran ${butuh} upgrade, punyamu ${punya}</p>` : '';
const pilih = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;

export function judul(adaSimpanan: boolean, kabar: string, a: { main: () => void; baru: () => void }) {
  const lagi = () => judul(adaSimpanan, kabar, a);
  buka('judul', `<h1>Lintas<br>Planet</h1><p class="semboyan">Delapan Suar padam dalam satu malam. Satu tukang pos masih menunggu orang yang tidak pulang.</p>
    ${kabar ? `<p class="kabar-simpan">${kabar}</p>` : ''}
    <div class="menu">${tombol('main', adaSimpanan ? 'Lanjutkan' : 'Mulai terbang', { utama: true })}${adaSimpanan ? tombol('baru', 'Mulai dari awal') : ''}${tombol('setelan', 'Pengaturan')}${tombol('tokoh', 'Orang-orang dermaga')}</div>
    <p class="versi"><a class="prototipe" href="./prototipe/">Prototipe planet</a> (kasar, berisi bocoran)<br>Versi ${version}, Bumi Berirama</p>`,
  { main: a.main, setelan: () => pengaturan(lagi), tokoh: () => tokoh(lagi), baru: () => tanya('Mulai dari awal?', 'Semua upgrade, modul, surat, dan cerita yang sudah kamu buka akan terhapus.', 'Hapus dan mulai baru', a.baru, lagi) });
}
export function tanya(j: string, isi: string, ya: string, lanjut: () => void, batal: () => void) {
  buka('kotak', `<h2>${j}</h2><p>${isi}</p><div class="aksi">${tombol('batal', 'Batal', { utama: true, batal: true })}${tombol('ya', ya)}</div>`, { ya: lanjut, batal });
}

const PERAN: Record<Exclude<Baris[0], ''>, string> = {
  Sena: 'Tukang pos yang selalu membawa dua roti. Yang satu tidak pernah dimakan.', Pipit: 'Kapal pos tua yang terlalu jujur. Catnya kuning, sindirannya kering.', Kala: 'Navigator terbaik Bumi. Setahun lalu berangkat, belum pulang.',
  Elang: 'Kepala Dewan Suar. Satu-satunya yang masih percaya pada Sena, katanya.', Dara: 'Menguping radio Dewan dari atap rumah. Sudah lewat jam tidurnya.', Togar: 'Pedagang yang ada di setiap pos. Harganya selalu tiga.',
  'Mbok Obeng': 'Bisa memperbaiki apa saja pakai tutup panci. Baut sisa itu wajar.', Jali: 'Kurir tercepat di teluk, menurut Jali.', Purnama: 'Penjaga Bumi. Dia pernah berjanji kepada seseorang.', Sipir: 'Memegang gerbang Bulan dan satu perintah lama.', Panen: 'Mesin di perut gunung. Lupa dimatikan.',
  Kompor: 'Drone yang tugasnya bikin orang marah.', Komando: 'Masih memimpin pawai yang sudah selesai.', Suster: 'Masih mencari pasien.', Fobos: 'Yang mendekat.', Deimos: 'Yang menjauh.', 'Uni Bara': 'Juru masak yang tahu perangnya sudah selesai.',
};
function tokoh(kembali: () => void) {
  buka('tokoh', `<header class="atas"><h2>Orang-orang dermaga</h2>${tombol('kembali', 'Kembali', { batal: true, utama: true })}</header><ul data-gulung>${(Object.keys(PERAN) as (keyof typeof PERAN)[]).map((t) => `<li>${potret(t)}<h3>${TOKOH[t].panggilan}</h3><p>${PERAN[t]}</p></li>`).join('')}</ul>`, { kembali });
}

export function pengaturan(kembali: () => void) {
  const lagi = () => pengaturan(kembali);
  buka('setelan', `<header class="atas"><h2>Pengaturan</h2>${tombol('kembali', 'Selesai', { utama: true, batal: true })}</header>
    <div class="paket" role="group" aria-label="Paket grafik">${Object.entries(NAMA_PAKET).map(([id, n]) => `<button data-a="paket:${id}" aria-pressed="${setelan.paket === id}">${n}</button>`).join('')}<span>${setelan.paket === 'sendiri' ? 'Racikan sendiri' : 'Pilih paket, lalu ubah satu-satu kalau perlu.'}</span></div>
    <div class="isi" data-gulung>${DAFTAR.map((d) => `<h3>${d.kelompok}</h3><ul>${d.isi.map((o) => {
      const i = Math.max(0, o.pilihan.findIndex(([, v]) => v === setelan[o.id]));
      return `<li><b id="s-${o.id}">${o.nama}</b><span>${o.ket}</span><div class="geser" role="group" aria-labelledby="s-${o.id}">${tombol(`geser:${o.id},-1`, '<span aria-hidden="true">‹</span><span class="baca">Turunkan</span>', { mati: i === 0 })}<output>${o.pilihan[i]![0]}</output>${tombol(`geser:${o.id},1`, '<span aria-hidden="true">›</span><span class="baca">Naikkan</span>', { mati: i === o.pilihan.length - 1 })}</div></li>`;
    }).join('')}</ul>`).join('')}
    <h3>Kendali</h3>${KENDALI}</div>`, {
    kembali, paket: (p) => { aturPaket(p as 'tinggi'); lagi(); },
    geser: (n) => { const [id, arah] = n.split(','), o = DAFTAR.flatMap((d) => d.isi).find((q) => q.id === id)!, i = o.pilihan.findIndex(([, v]) => v === setelan[o.id]); aturSetelan(o.id, o.pilihan[i + Number(arah)]![1]); lagi(); },
  }, false);
}
const KENDALI = `<dl class="kendali">${[['W A S D', 'Terbang'], ['J atau klik', 'Tembak'], ['Spasi', 'Menghindar. Pas sebelum kena, tenagamu kembali'], ['Q atau klik kanan', 'Paket Kilat, kalau sudah penuh'], ['E', 'Pakai Sel Pulih'], ['Esc', 'Jeda']].map(([k, n]) => `<div><dt><kbd>${k}</kbd></dt><dd>${n}</dd></div>`).join('')}</dl>`;

export function cerita(baris: readonly Baris[], selesai: () => void) {
  if (!baris.length) return selesai();
  let i = 0;
  const tampil = () => {
    const [siapa, teks] = baris[i]!, terakhir = i === baris.length - 1;
    buka(`cerita ${siapa ? '' : 'narasi'}`, `${siapa ? `<div class="bingkai" data-siapa="${siapa}">${potret(siapa)}</div>` : ''}<div class="ucap">${siapa ? `<h2 data-gaya="color:${TOKOH[siapa].warna}">${TOKOH[siapa].panggilan}</h2>` : ''}<p class="baca" aria-live="polite">${teks}</p><p class="ketik" aria-hidden="true"></p></div>
      <div class="aksi">${tombol('lanjut', terakhir ? 'Selesai' : 'Lanjut', { utama: true })}${terakhir ? '' : tombol('lewati', 'Lewati cerita', { batal: true })}</div>`,
    { lanjut: () => { if (!ucap.usai) { ucap.penuh(); return; } if (++i < baris.length) tampil(); else selesai(); }, lewati: selesai }, i === 0);
    const ucap = ucapkan(el.querySelector<HTMLElement>('.ketik')!, el.querySelector<HTMLElement>('.bingkai'), siapa, teks);
    let lalu = performance.now();
    if (!ucap.usai) ketik = window.setInterval(() => { const kini = performance.now(); ucap.maju(Math.min(100, kini - lalu)); lalu = kini; if (ucap.usai) clearInterval(ketik); }, 16);
  };
  tampil();
}

// ---------- Dermaga ----------
type Tab = 'peta' | 'toko' | 'kapal' | 'surat';
export interface AksiHangar { ubah: (s: Simpanan) => void; terbang: (id: string) => void; keluar: () => void; tab: (t: Tab) => void; /** Pindah ke planet lain yang sudah terbuka. */ pindah: (planet: string) => void }
let dipilih = '', sapa: { togar: string; mbok: string } = { togar: '', mbok: '' }, balasan = '';
const LILIN = (nyala: boolean) => `<svg class="lilin" viewBox="0 0 40 64" aria-hidden="true">${nyala ? '<ellipse class="cahaya" cx="20" cy="16" rx="19" ry="16"/><path class="api" d="M20 3 Q28 14 24 21 Q20 25 16 21 Q12 14 20 3Z"/><path class="inti" d="M20 11 Q23 17 21.500 21 Q20 22.500 18.500 21 Q17 17 20 11Z"/>' : ''}<path d="M20 26V20" stroke="#2a150a" stroke-width="2"/><path d="M12 28 Q14 24 20 26 Q26 23 28 28 V54 H12Z" fill="${nyala ? '#f6e6c0' : '#c9ac7a'}"/><path d="M12 28 Q14 24 20 26 Q26 23 28 28 V34 Q26 40 24 34 Q22 30 20 36 Q17 42 15 34 Q14 31 12 35Z" fill="${nyala ? '#fff6dc' : '#dcc08c'}"/><path d="M6 54 H34 Q32 62 20 62 Q8 62 6 54Z" fill="#6b3a1c"/><path d="M4 53 H36" stroke="#a86f34" stroke-width="3" stroke-linecap="round"/></svg>`;
const bintang = (n: number, bos = false) => `<span class="bintang" role="img" aria-label="Kesulitan ${n + +bos} dari 4">${'★'.repeat(n + +bos)}<i>${'★'.repeat(4 - n - +bos)}</i></span>`;
const lencana = (n: number) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][n]!;

/** Yang diketahui peta buatan planet itu sendiri. `nilai` bintang satu ruangan, 0 sampai 3. */
export interface BahanPeta { planet: DefPlanet; pilih: DefLevel; terbuka: (l: DefLevel) => boolean; nilai: (l: DefLevel, stage: number) => number; syarat: (l: DefLevel) => string; lencana: (n: number) => string }
/** Planet yang punya peta sendiri. Yang tidak terdaftar memakai peta kertas. Tiap level wajib punya tombol `pilih:<id>`. */
const PETA: Partial<Record<string, (b: BahanPeta) => string>> = { mars: petaMars };

const daftarSenjata = Object.keys(SENJATA) as IdSenjata[];
const naik = (s: Simpanan, id: IdStat): Simpanan => ({ ...s, stat: { ...s.stat, [id]: s.stat[id] + 1 } });
/** Laras yang kelihatan. Paku Rel dan Prangko Lebah paling banyak dua, sama seperti `tembak()` dan model.ts. */
const laras = (s: Simpanan) => { const n = jumlahLaras(s); return s.senjata === 'stempel' || s.senjata === 'sobek' ? n : n > 2 ? 2 : 1; };
/** Yang berubah KELIHATAN di badan kapal tiap naik tingkat. Samakan dengan `kapal()` di model.ts. */
const NAMPAK: Record<Exclude<IdStat, 'meriam'>, readonly string[]> = {
  lambung: ['Tutup panci di sayap', 'Pelat di samping badan', 'Mesin sayap berlapis', 'Dua tutup panci lagi', 'Tutup panci emas'],
  reaktor: ['Pipa tembaga', 'Sirip pendingin nambah', 'Pipa tembaga kedua', 'Sirip pendingin nambah', 'Gelang menyala di ekor'],
  sirip: ['Bulu di ujung sayap', 'Bulu sayap kedua', 'Bulu sayap ketiga', 'Bulu sayap keempat', 'Sayap kecil di depan'],
};
function wujudBaru(s: Simpanan, id: IdStat): string {
  if (id !== 'meriam') return NAMPAK[id][s.stat[id]] ?? 'Dilas lagi, lebih tebal';
  const n = laras(naik(s, id));
  return n > laras(s) ? `Laras ${['', '', 'kedua', 'ketiga', 'keempat'][n]}` : s.senjata === 'lebah' ? 'Sarang lebih besar' : 'Moncong lebih panjang';
}
/** Angka kapal yang diubah tiap upgrade. */
const UKURAN: Record<IdStat, [string, (k: Kapal) => number]> = { lambung: ['Nyawa', (k) => k.nyawaMaks], reaktor: ['Tenaga', (k) => k.tenagaMaks], meriam: ['Tembakan', (k) => k.kerusakan], sirip: ['Kecepatan', (k) => k.laju] };
const takik = (s: Simpanan, id: IdStat) => `<small class="takik" role="img" aria-label="Tingkat ${s.stat[id]} dari ${P.batasStat(s)}">${'<i class="ada"></i>'.repeat(s.stat[id])}${'<i></i>'.repeat(P.batasStat(s) - s.stat[id])}</small>`;

export function sapaan() { sapa = { togar: pilih(CELETUKAN.Togar), mbok: pilih(CELETUKAN['Mbok Obeng']) }; dipilih = ''; balasan = ''; }
export function hangar(s: Simpanan, tab: Tab, a: AksiHangar) {
  const p = P.cariPlanet(s.planet), lain = PLANET.filter((q) => q !== p && P.planetTerbuka(s, q.id)), total = P.totalUpgrade(s), hu = hargaUpgrade(total), belumAntar = s.surat.filter((l) => !s.diantar.includes(l)).length;
  const lagi = (baru: Simpanan) => { if (baru !== s) a.ubah(baru); hangar(baru, tab, a); };
  const atas = `<header class="atas"><nav aria-label="${p.markas.nama}">${([['peta', 'Peta'], ['toko', p.markas.penjual === 'Togar' ? 'Lapak Togar' : `Warung ${p.markas.penjual}`], ['kapal', 'Kapal'], ['surat', 'Surat Telat']] as const).map(([t, n]) => `<button data-a="tab:${t}"${t === tab ? ' aria-current="page"' : ''}>${n}${t === 'surat' && belumAntar ? ` <em>${belumAntar}</em>` : ''}</button>`).join('')}</nav><p class="bank"><strong>${s.bank}</strong><i class="serpih"></i><span>serpih di bank</span></p>${tombol('keluar', 'Menu utama', { batal: true })}</header>`;
  const umum = { tab: (t: string) => { a.tab(t as Tab); hangar(s, t as Tab, a); }, keluar: a.keluar, pindah: a.pindah };
  if (tab === 'peta') {
    const tersedia = (l: DefLevel) => P.terbuka(s, l.id) && !s.selesai.includes(l.id), arah = p.level.find((l) => tersedia(l) && !l.bos) ?? p.level.find(tersedia) ?? p.level[0]!;
    const l = p.level.find((q) => q.id === dipilih) ?? arah, bukaL = P.terbuka(s, l.id), sudah = s.selesai.includes(l.id), nomorL = p.level.indexOf(l), sendiri = PETA[p.id];
    const syarat = (q: DefLevel) => q.epilog ? `Kalahkan ${p.level.find((r) => r.bos)!.nama} dulu.` : `Tamatkan ${q.butuh ? q.butuh.map((id) => cariLevel(id).nama).join(' atau ') : p.level[p.level.indexOf(q) - 1]!.nama} dulu.`;
    const nilai = (q: DefLevel, i: number) => Math.max(s.nilai[`${q.id}/${i}`] ?? 0, +s.selesai.includes(q.id)), semua = p.level.flatMap((q) => q.stage.map((_, i) => nilai(q, i))), sebelum = p.level.slice(0, nomorL).reduce((n, q) => n + q.stage.length, 0);
    buka(`hangar peta pekat${sendiri ? ` peta-${p.id}` : ''}`, `${atas}${sendiri ? sendiri({ planet: p, pilih: l, terbuka: (q) => P.terbuka(s, q.id), nilai, syarat, lencana }) : `<div class="jalan"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${p.level.slice(1).map((q, i) => { const d = p.level[i]!.peta, e = q.peta, mx = (d.x + e.x) / 2 + (e.y - d.y) * 0.16, my = (d.y + e.y) / 2 - (e.x - d.x) * 0.1; return `<path class="${s.selesai.includes(p.level[i]!.id) ? 'lewat' : ''}" d="M${d.x} ${d.y} Q${mx} ${my} ${e.x} ${e.y}"/>`; }).join('')}</svg>
      <ol>${p.level.map((q, i) => { const bk = P.terbuka(s, q.id), sd = s.selesai.includes(q.id); return `<li data-gaya="left:${q.peta.x}%;top:${q.peta.y}%"><button data-a="pilih:${q.id}" class="titik${bk ? '' : ' kunci'}${q.bos ? ' bos' : ''}" aria-pressed="${q === l}">${LILIN(sd)}<span class="kartu"><b>${lencana(i)}</b><span>${bk || q.bos ? q.nama : '? ? ?'}</span>${bintang(q.bintang, q.bos)}</span></button></li>`; }).join('')}</ol></div>`}
      <aside class="catatan"><p class="nomor">${l.bos ? 'Penjaga planet' : l.epilog ? sendiri ? 'Malam terakhir' : 'Malam festival' : `Perhentian ${lencana(nomorL)}`}</p><h2>${bukaL || l.bos ? l.nama : 'Belum terpetakan'}</h2>${bintang(l.bintang, l.bos)}<p>${bukaL ? `${l.tujuan}.` : syarat(l)}</p>
        ${bukaL ? `<ol class="stage"${sendiri ? ` data-gaya="counter-reset:s ${sebelum}"` : ''}>${l.stage.map((q, i) => `<li>${q.nama}${sendiri ? ` <span class="nilai" role="img" aria-label="${nilai(l, i)} dari 3 bintang">${'★'.repeat(nilai(l, i))}<i>${'★'.repeat(3 - nilai(l, i))}</i></span>` : ''}</li>`).join('')}</ol>${saranUpgrade(Math.max(0, ...l.stage.map((q) => q.saran ?? 0)), total)}${sudah ? `<p class="sudah">Sudah tamat. Boleh diulang untuk cari serpih${l.surat && !s.surat.includes(l.id) ? ' dan surat yang belum ketemu' : ''}.</p>` : ''}` : ''}
        ${sendiri ? `<p class="total">Bintang <strong>${semua.reduce((n, q) => n + q, 0)}</strong> dari ${semua.length * 3}</p>` : ''}
        ${tombol(`terbang:${l.id}`, bukaL ? 'Berangkat' : 'Terkunci', { utama: true, mati: !bukaL })}
        ${lain.map((q) => tombol(`pindah:${q.id}`, `Terbang ke ${q.nama}`)).join('')}
        <p class="rute">${RUTE.map(([n]) => n === p.nama ? `<strong>${n}</strong>` : n).join(', ')}</p></aside>`, { ...umum, terbang: a.terbang, pilih: (id) => { dipilih = id; hangar(s, 'peta', a); el.querySelector<HTMLElement>('[data-utama]')?.focus(); } }, false);
    el.querySelector('.jalan')?.prepend(kertasPeta());
    return;
  }
  if (tab === 'toko') {
    const ket = (n: string, k: string, r: string) => `<b>${n}</b><span>${k}</span>${r ? `<i>${r}</i>` : ''}`, bekas = P.modulLapak(s);
    buka('hangar lapak pekat', `${atas}<h2 class="papan-nama">Lapak Togar Tiga Harga</h2>
      <div class="togar">${potret('Togar', false)}</div>
      <div class="rak">
        <section><h3>${ikon('kantong')}Perbekalan</h3><ul>${(Object.keys(TOKO) as IdToko[]).map((id) => { const h = P.hargaToko(s, id); return `<li>${tombol(`beli:${id}`, `${ikon(id)}<b>${TOKO[id].nama}</b><small>Punya ${s.toko[id]}</small>${h === null ? '<span class="harga">Habis</span>' : serpih(h)}`, { kelas: 'barang', mati: !P.bisaBeliToko(s, id), ket: ket(TOKO[id].nama, TOKO[id].ket, TOKO[id].rahasia) })}</li>`; }).join('')}</ul></section>
        <section><h3>${ikon('palu')}Meja Mbok Obeng</h3><ul>${P.daftarStat.map((id) => `<li>${tombol(`stat:${id}`, `${ikon(id)}<b>${STAT[id].nama}</b>${takik(s, id)}${s.stat[id] < P.batasStat(s) ? `<small class="baru">${wujudBaru(s, id)}</small>${serpih(hu)}` : '<span class="harga">Penuh</span>'}`, { kelas: 'barang', mati: !P.bisaUpgrade(s, id), ket: ket(STAT[id].nama, `${STAT[id].ket} ${STAT[id].satuan}.`, `Mbok Obeng: "${sapa.mbok}"`) })}</li>`).join('')}</ul></section>
        <section><h3>${ikon('meriam')}Senjata</h3><ul>${daftarSenjata.map((id) => { const punya = s.gudang.includes(id), pakai = s.senjata === id; return `<li>${tombol(`senjata:${id}`, `${ikon(id)}<b>${SENJATA[id].nama}</b><small>${pakai ? 'Sedang dipakai' : punya ? 'Punyamu, tekan untuk pakai' : 'Belum punya'}</small>${punya ? '' : serpih(SENJATA[id].harga)}`, { kelas: `barang${pakai ? ' pakai' : ''}`, mati: !punya && !P.bisaBeliSenjata(s, id), ket: ket(SENJATA[id].nama, SENJATA[id].ket, SENJATA[id].rahasia) })}</li>`; }).join('')}</ul></section>
        <section><h3>${ikon('laci')}Laci Rahasia</h3>${bekas.length ? `<ul>${bekas.map((m) => { const punya = s.modul.includes(m); return `<li>${tombol(`asing:${m}`, `${ikon(m)}<b>${MODUL[m].nama}</b><small>${punya ? 'Punyamu' : 'Harga orang asing'}</small>${punya ? '<span class="harga">Lunas</span>' : serpih(hargaAsing(m))}`, { kelas: 'barang', mati: !P.bisaBeliAsing(s, m), ket: ket(MODUL[m].nama, MODUL[m].ket, MODUL[m].rahasia) })}</li>`; }).join('')}</ul>` : '<p>Lacinya masih kosong. Tamatkan satu perhentian, nanti Togar menjual modul bekas dari sana.</p>'}</section>
      </div>
      <div class="papan" aria-live="polite"><b>Togar</b><span>"${sapa.togar}"</span></div>`, { ...umum, beli: (id) => lagi(P.beliToko(s, id as IdToko)), stat: (id) => lagi(P.upgrade(s, id as IdStat)), senjata: (id) => lagi(P.pilihSenjata(s, id as IdSenjata)), asing: (id) => lagi(P.beliAsing(s, id as IdModul)) }, false);
    return;
  }
  if (tab === 'kapal') {
    const kini = BENTUK[s.bentuk]!, nanti = BENTUK[s.bentuk + 1], k = rakitKapal(s), syarat = (ada: number, butuh: number, n: string) => `<li class="${ada >= butuh ? 'cukup' : ''}">${n} ${ada}/${butuh}</li>`;
    buka('hangar kapal', `${atas}<div class="lembar" data-gulung><h2>${kini.nama}</h2><p>${kini.ket} Bawa ${k.sel} Sel Pulih tiap stage.</p>
      <ul class="rakitan">${P.daftarStat.map((id) => { const [n, isi] = UKURAN[id], penuh = s.stat[id] >= P.batasStat(s); return `<li>${tombol(`stat:${id}`, `${ikon(id)}<b>${STAT[id].nama}</b>${takik(s, id)}<span class="ukuran">${n} <strong>${angka(isi(k))}</strong>${penuh ? '' : `<span class="baca">jadi</span><em>${angka(isi(rakitKapal(naik(s, id))))}</em>`}</span>${penuh ? '<span class="harga">Penuh</span>' : `<small class="baru">${wujudBaru(s, id)}</small>${serpih(hu)}`}`, { kelas: 'barang', mati: !P.bisaUpgrade(s, id) })}</li>`; }).join('')}</ul>
      <section class="senjata"><h3>${SENJATA[s.senjata].nama}, ${laras(s)} laras</h3><p>${SENJATA[s.senjata].ket}</p>${s.gudang.length > 1 ? `<div class="pilihan" role="group" aria-label="Ganti senjata">${s.gudang.map((id) => `<button data-a="senjata:${id}" aria-pressed="${id === s.senjata}">${ikon(id)}${SENJATA[id].nama}</button>`).join('')}</div>` : '<p class="redup">Togar menjual tiga senjata lain di lapaknya.</p>'}</section>
      ${nanti ? `<section class="wujud"><h3>Wujud berikutnya: ${nanti.nama}</h3><p>${nanti.ket}</p><ul>${syarat(total, nanti.butuhTotal, 'Upgrade')}${syarat(s.inti, nanti.butuhInti, 'Inti asing')}${syarat(s.bank, nanti.harga, 'Serpih')}</ul>${tombol('berubah', 'Ubah wujud kapal', { mati: !P.bisaBerubah(s) })}</section>` : ''}
      <h3>Modul terpasang ${s.dipasang.length}/${P.jumlahSlot(s)}</h3>
      ${s.modul.length ? `<ul class="daftar">${s.modul.map((m: IdModul) => `<li>${tombol(`modul:${m}`, `${ikon(m)}<b>${MODUL[m].nama}</b><span>${MODUL[m].ket}</span><i>${s.dipasang.includes(m) ? 'Lepas' : 'Pasang'}</i>`, { kelas: `baris${s.dipasang.includes(m) ? ' pakai' : ''}`, mati: !s.dipasang.includes(m) && s.dipasang.length >= P.jumlahSlot(s) })}</li>`).join('')}</ul>` : '<p>Belum punya modul. Togar menjualnya di pos antar stage. Bawa sampai perhentian itu tamat supaya jadi milikmu.</p>'}</div>`,
    { ...umum, stat: (id) => lagi(P.upgrade(s, id as IdStat)), senjata: (id) => lagi(P.pilihSenjata(s, id as IdSenjata)), modul: (id) => lagi(P.pasangModul(s, id as IdModul)), berubah: () => lagi(P.berubah(s)) }, false);
    return;
  }
  const punyaSurat = p.level.filter((l) => l.surat);
  buka('hangar surat', `${atas}<div class="lembar" data-gulung><h2>Surat Telat</h2><p>Setahun lalu Sena berhenti mengantar pos. Tasnya masih tercecer di jalur terbang. Ketemu ${s.surat.length} dari ${punyaSurat.length}.</p>
    <ul class="surat-surat">${punyaSurat.map((l) => { const q = l.surat!; if (!s.surat.includes(l.id)) return `<li class="hilang">Belum ketemu. Cari tas pos di ${P.terbuka(s, l.id) ? `${l.nama}, ${l.stage.find((t) => t.surat)!.nama}` : 'tempat yang belum kamu datangi'}.</li>`;
      return `<li><h3>${q.untuk}</h3><p>"${q.isi}"</p>${s.diantar.includes(l.id) ? `<p class="balas">${q.balasan}</p>` : tombol(`antar:${l.id}`, `Antar, upah ${q.upah} serpih`, { utama: !balasan })}</li>`; }).join('')}</ul></div>`,
  { ...umum, antar: (id) => { balasan = id; lagi(P.antarSurat(s, id)); } }, false);
}

export function pos(s: Simpanan, a: { ubah: (s: Simpanan) => void; lanjut: () => void; pulang: () => void }, awal = true) {
  const jl = s.perjalanan!, l = cariLevel(jl.level), st = l.stage[jl.stage]!, lagi = (baru: Simpanan) => { if (baru !== s) a.ubah(baru); pos(baru, a, false); };
  buka('pos', `<div class="bingkai">${potret('Togar')}</div><div class="lembar" data-gulung><p class="nomor">Pos ${jl.stage} dari ${l.stage.length - 1}, ${l.nama}</p><h2>Togar sudah di sini duluan</h2>
    <p>Kapal diperbaiki penuh. Kalau hancur di stage berikutnya, kamu mulai lagi dari sini.</p>
    ${jl.tawaran.length ? `<section class="bekal"><h3>Pilih satu bekal</h3><p>Gratis, dan berlaku sampai ${l.nama} selesai.</p><ul>${jl.tawaran.map((b, i) => `<li><button data-a="bekal:${b}"${i ? '' : ' data-dulu'}>${ikon(b)}<b>${BEKAL[b].nama}</b><span>${BEKAL[b].ket}</span></button></li>`).join('')}</ul></section>` : ''}
    <div class="isi-palka"><p class="bank"><strong>${jl.palka.serpih}</strong><i class="serpih"></i><span>di palka${jl.palka.modul.length ? `, plus ${jl.palka.modul.map((m) => MODUL[m].nama).join(', ')}` : ''}</span></p>${bawaan(jl.bekal)}</div>
    <ul class="daftar">${l.dagangan.map((m) => {
      const punya = s.modul.includes(m) || jl.palka.modul.includes(m);
      return `<li>${tombol(`beli:${m}`, `${ikon(m)}<b>${MODUL[m].nama}</b><span>${MODUL[m].ket}</span><i>${punya ? 'Sudah punya' : serpih(MODUL[m].harga)}</i>`, { mati: !P.bisaBeliModul(s, m), kelas: 'baris' })}</li>`;
    }).join('')}</ul>
    <p class="awas">Isi palka baru aman setelah ${l.nama} tamat. Gagal di tengah jalan menghilangkan 75% nilainya.</p>
    ${saranUpgrade(st.saran ?? 0, P.totalUpgrade(s))}
    <div class="aksi">${tombol('lanjut', `Terbang ke ${st.nama}`, { utama: true })}${tombol('pulang', `Pulang, simpan ${P.sisaPalka(jl)} serpih`)}</div></div>`, {
    beli: (m) => lagi(P.beliModul(s, m as IdModul)), bekal: (b) => lagi(P.ambilBekal(s, b as IdBekal)), lanjut: a.lanjut, pulang: a.pulang,
  }, awal);
}

/** `sebab`: yang terakhir melukai. Kosong kalau game dimuat ulang di layar ini. */
export function mati(s: Simpanan, sebab: IdSebab | null, a: { ulang: () => void; korbankan: () => void; asuransi: () => void; pulang: () => void }) {
  const jl = s.perjalanan!, l = cariLevel(jl.level), nilai = P.nilaiPalka(jl), sisa = P.sisaPalka(jl);
  const ulang = nilai > sisa ? `Palka tinggal ${sisa} dari ${nilai} serpih. Sisanya mengapung di tempatmu hancur dan bisa diambil sekali.` : 'Mulai lagi dari awal stage ini.';
  const pilihan = [
    tombol('ulang', `<b>Ulang ${l.stage[jl.stage]!.nama}</b><span>${ulang}</span>`, { utama: true, kelas: 'baris' }),
    jl.stage > 0 && nilai > 0 ? tombol('korbankan', '<b>Korbankan kemajuan</b><span>Isi palka utuh, tapi kamu kembali ke stage pertama.</span>', { kelas: 'baris' }) : '',
    s.toko.asuransi > 0 && nilai > 0 ? tombol('asuransi', `<b>Pakai Asuransi Kargo</b><span>Ulang stage ini dengan palka utuh. Sisa ${s.toko.asuransi}.</span>`, { kelas: 'baris' }) : '',
    tombol('pulang', `<b>Pulang ke dermaga</b><span>${nilai ? `Bawa pulang ${sisa} serpih. Kemajuan stage hilang.` : 'Perkuat kapal dulu.'}</span>`, { kelas: 'baris' }),
  ].filter(Boolean);
  // "Kena Kepalan", tapi "Melanggar DIAM" sudah jadi kalimatnya sendiri.
  const nama = sebab && SEBAB[sebab].nama, judul = !nama ? 'Kapal hancur' : /^Melanggar/.test(nama) ? nama : `Kena ${nama[0]!.toLowerCase()}${nama.slice(1)}`;
  bunyi('kalah');
  buka('mati', `<h2>${judul}</h2>
    <div class="kiat"><div class="prangko">${potret('Pipit')}</div><p><b>${pilih(BISIK_KALAH)}</b>${sebab ? `<span>${SEBAB[sebab].kiat}</span>` : ''}</p></div><ul class="daftar">${pilihan.map((p) => `<li>${p}</li>`).join('')}</ul>`, a);
}

export function jeda(bisaPulang: string | null, a: { lanjut: () => void; pulang: () => void }, bekal: readonly IdBekal[] = []) {
  buka('kotak', `<h2>Jeda</h2>${KENDALI}${bawaan(bekal)}${bisaPulang ? `<p>${bisaPulang}</p>` : ''}
    <div class="aksi">${tombol('lanjut', 'Lanjut terbang', { utama: true, batal: true })}${tombol('setelan', 'Pengaturan')}${bisaPulang ? tombol('pulang', 'Pulang ke dermaga') : ''}</div>`, { ...a, setelan: () => pengaturan(() => jeda(bisaPulang, a, bekal)) });
}

/** Pilihan cerita. Tidak ada tombol batal: jawabannya tersimpan dan ikut menentukan akhir. */
export function pilihan(p: DefPilihan, jawab: (id: string) => void) {
  buka('kotak pilihan-cerita', `<h2>${p.tanya}</h2><ul class="daftar">${p.opsi.map((o, i) => `<li>${tombol(`jawab:${o.id}`, `<b>${o.nama}</b><span>${o.risiko}</span>`, { kelas: 'baris', utama: !i })}</li>`).join('')}</ul>`, { jawab });
}
export function tamat(l: DefLevel, dapat: number, inti: number, modul: IdModul[], markas: string, lanjut: () => void) {
  bunyi('hadiah');
  buka('kotak tamat', `${LILIN(true)}<h2>${l.nama} tamat</h2><p class="bank"><strong>${dapat}</strong><i class="serpih"></i><span>masuk bank</span></p>${modul.length ? `<p>${modul.map((m) => MODUL[m].nama).join(' dan ')} sekarang milikmu.</p>` : ''}${inti ? '<p>Kamu mendapat satu inti asing. Tunjukkan ke Mbok Obeng di tab Kapal.</p>' : ''}<div class="aksi">${tombol('lanjut', `Kembali ke ${markas}`, { utama: true })}</div>`, { lanjut });
}
export function galat(teks: string) { buka('kotak', `<h2>Game tidak bisa dibuka</h2><p>${teks}</p>`, {}); }
