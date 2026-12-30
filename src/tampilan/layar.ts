// Semua menu dan dialog. Tiap layar adalah teks HTML dari data game sendiri plus daftar aksi.
import { BENTUK, MODUL, STAT, STAT_MAKS, TOKO, hargaUpgrade } from '../data/barang.ts';
import type { IdModul, IdStat, IdToko } from '../data/barang.ts';
import { PLANET, RUTE, cariLevel } from '../data/planet.ts';
import type { Baris } from '../data/tipe.ts';
import * as P from '../aturan/progres.ts';
import type { Simpanan } from '../aturan/progres.ts';
import { rakitKapal } from '../aturan/kapal.ts';

const el = document.getElementById('layar')!;
let aksi: Record<string, (nilai: string) => void> = {}, dibuka = 0;

el.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-a]');
  // Tombol tembak atau hindar yang masih tertahan dari pertempuran tidak boleh memilih menu.
  if (!t || t.getAttribute('aria-disabled') === 'true' || performance.now() - dibuka < 350) return;
  const [nama, nilai = ''] = t.dataset.a!.split(':');
  aksi[nama!]?.(nilai);
});
el.addEventListener('keydown', (e) => { if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) e.preventDefault(); });

function buka(kelas: string, html: string, a: typeof aksi, jaga = true) {
  const fokus = (document.activeElement as HTMLElement | null)?.dataset?.a;
  el.className = kelas; el.innerHTML = html; el.hidden = false; aksi = a;
  if (jaga) dibuka = performance.now();
  // Setelah belanja, fokus kembali ke tombol yang sama supaya bisa diulang lewat keyboard.
  ((!jaga && fokus && el.querySelector<HTMLElement>(`[data-a="${fokus}"]`)) || el.querySelector<HTMLElement>('[data-utama]') || el.querySelector<HTMLElement>('button'))?.focus();
}
export function tutup() { el.hidden = true; el.innerHTML = ''; aksi = {}; }

const tombol = (a: string, teks: string, o: { utama?: boolean; mati?: boolean; kelas?: string } = {}) =>
  `<button data-a="${a}" class="${o.kelas ?? ''}${o.utama ? ' utama' : ''}"${o.utama ? ' data-utama' : ''}${o.mati ? ' aria-disabled="true"' : ''}>${teks}</button>`;
const serpih = (n: number) => `<span class="harga">${n} serpih</span>`;

export function judul(adaSimpanan: boolean, kabar: string, a: { main: () => void; baru: () => void }) {
  buka('judul', `<h1>Lintas Planet</h1>
    <p>Delapan Suar padam dalam satu malam. Kala tidak pernah pulang. Kamu punya satu kapal tua dan banyak pertanyaan.</p>
    ${kabar ? `<p class="kabar-simpan">${kabar}</p>` : ''}
    <div class="aksi">${tombol('main', adaSimpanan ? 'Lanjutkan' : 'Mulai', { utama: true })}${adaSimpanan ? tombol('baru', 'Mulai dari awal') : ''}</div>`,
  { main: a.main, baru: () => tanya('Mulai dari awal?', 'Semua upgrade, modul, dan cerita yang sudah kamu buka akan terhapus.', 'Hapus dan mulai baru', a.baru, () => judul(adaSimpanan, kabar, a)) });
}
export function tanya(j: string, isi: string, ya: string, lanjut: () => void, batal: () => void) {
  buka('kotak', `<h2>${j}</h2><p>${isi}</p><div class="aksi">${tombol('batal', 'Batal', { utama: true })}${tombol('ya', ya)}</div>`, { ya: lanjut, batal });
}

export function cerita(baris: readonly Baris[], selesai: () => void) {
  if (!baris.length) return selesai();
  let i = 0;
  const tampil = () => {
    const [siapa, teks] = baris[i]!;
    buka(`cerita ${siapa ? '' : 'narasi'}`, `<div aria-live="polite">${siapa ? `<h2 data-siapa="${siapa}">${siapa}</h2>` : ''}<p>${teks}</p></div>
      <div class="aksi">${tombol('lanjut', i < baris.length - 1 ? 'Lanjut' : 'Selesai', { utama: true })}${baris.length - i > 1 ? tombol('lewati', 'Lewati cerita') : ''}</div>`,
    { lanjut: () => { if (++i < baris.length) tampil(); else selesai(); }, lewati: selesai }, i === 0);
  };
  tampil();
}

type Tab = 'peta' | 'kapal' | 'toko';
export function hangar(s: Simpanan, tab: Tab, a: { ubah: (s: Simpanan) => void; terbang: (id: string) => void; keluar: () => void }) {
  const p = PLANET[0], total = P.totalUpgrade(s), hu = hargaUpgrade(total);
  let isi = '';
  if (tab === 'peta') {
    isi = `<h2>${p.nama}</h2><ul class="daftar">${p.level.map((l) => {
      const buka = P.terbuka(s, l.id), sudah = s.selesai.includes(l.id);
      const ket = !buka ? 'Tamatkan level sebelumnya dulu' : l.bos && total < 8 && !sudah ? `${l.tujuan}. Kapalmu masih lemah, tapi boleh dicoba.` : l.tujuan;
      return `<li>${tombol(`terbang:${l.id}`, `<b>${l.nama}${l.bos ? ' <em>boss</em>' : ''}</b><span>${ket}</span><i>${sudah ? 'Tamat' : l.bos ? '' : `${l.stage.length} stage`}</i>`, { mati: !buka, kelas: 'baris', utama: buka && !sudah && !l.bos && !p.level.some((q) => !q.bos && q !== l && P.terbuka(s, q.id) && !s.selesai.includes(q.id)) })}</li>`;
    }).join('')}</ul>
    <p class="rute">${RUTE.map(([n], i) => i ? `<span>${n}</span>` : `<strong>${n}</strong>`).join(' ')}</p>`;
  } else if (tab === 'kapal') {
    const kini = BENTUK[s.bentuk]!, nanti = BENTUK[s.bentuk + 1], k = rakitKapal(s);
    isi = `<h2>${kini.nama}</h2><p>${kini.ket}</p>
    <p class="angka">${k.nyawaMaks} nyawa, ${k.tenagaMaks} tenaga, ${k.kerusakan.toFixed(1)} kerusakan, ${k.laju.toFixed(0)} laju</p>
    <ul class="daftar">${P.daftarStat.map((id: IdStat) => `<li>${tombol(`stat:${id}`, `<b>${STAT[id].nama} ${s.stat[id]}/${STAT_MAKS}</b><span>${STAT[id].ket}</span><i>${s.stat[id] < STAT_MAKS ? `${STAT[id].satuan}<br>${serpih(hu)}` : 'Penuh'}</i>`, { mati: !P.bisaUpgrade(s, id), kelas: 'baris' })}</li>`).join('')}</ul>
    ${nanti ? `<div class="wujud"><h3>Wujud berikutnya: ${nanti.nama}</h3><p>${nanti.ket}</p><p class="angka">Upgrade ${total}/${nanti.butuhTotal}, inti asing ${s.inti}/${nanti.butuhInti}, ${nanti.harga} serpih</p>${tombol('berubah', 'Ubah kapal', { mati: !P.bisaBerubah(s) })}</div>` : ''}
    <h3>Modul terpasang ${s.dipasang.length}/${P.jumlahSlot(s)}</h3>
    ${s.modul.length ? `<ul class="daftar">${s.modul.map((m: IdModul) => `<li>${tombol(`modul:${m}`, `<b>${MODUL[m].nama}</b><span>${MODUL[m].ket}</span><i>${s.dipasang.includes(m) ? 'Lepas' : 'Pasang'}</i>`, { kelas: 'baris', mati: !s.dipasang.includes(m) && s.dipasang.length >= P.jumlahSlot(s) })}</li>`).join('')}</ul>` : '<p>Belum punya modul. Pedagang di pos antar stage menjualnya. Bawa sampai akhir level supaya jadi milikmu.</p>'}`;
  } else {
    isi = `<h2>Bengkel dermaga</h2><p>Barang di sini langsung aman, tidak perlu dibawa terbang dulu.</p><ul class="daftar">${(Object.keys(TOKO) as IdToko[]).map((id) => {
      const h = P.hargaToko(s, id);
      return `<li>${tombol(`beli:${id}`, `<b>${TOKO[id].nama}</b><span>${TOKO[id].ket}</span><i>Punya ${s.toko[id]}<br>${h === null ? 'Penuh' : serpih(h)}</i>`, { mati: !P.bisaBeliToko(s, id), kelas: 'baris' })}</li>`;
    }).join('')}</ul>`;
  }
  const lagi = (baru: Simpanan) => { if (baru !== s) a.ubah(baru); hangar(baru, tab, a); };
  buka('hangar', `<header><nav aria-label="Hangar">${(['peta', 'kapal', 'toko'] as const).map((t) => `<button data-a="tab:${t}"${t === tab ? ' aria-current="page"' : ''}>${{ peta: 'Peta', kapal: 'Kapal', toko: 'Toko' }[t]}</button>`).join('')}</nav><p class="bank"><strong>${s.bank}</strong> serpih</p></header>${isi}<footer>${tombol('keluar', 'Layar judul')}</footer>`, {
    tab: (t) => hangar(s, t as Tab, a), terbang: a.terbang, keluar: a.keluar,
    stat: (id) => lagi(P.upgrade(s, id as IdStat)), modul: (id) => lagi(P.pasangModul(s, id as IdModul)),
    beli: (id) => lagi(P.beliToko(s, id as IdToko)), berubah: () => lagi(P.berubah(s)),
  }, false);
}

export function pos(s: Simpanan, a: { ubah: (s: Simpanan) => void; lanjut: () => void; pulang: () => void }) {
  const j = s.perjalanan!, l = cariLevel(j.level), st = l.stage[j.stage]!;
  buka('pos', `<h2>Pos ${j.stage} dari ${l.stage.length - 1}</h2>
    <p>Kapal diperbaiki penuh. Kalau hancur di stage berikutnya, kamu mulai lagi dari sini.</p>
    <p class="angka">Palka: ${j.palka.serpih} serpih${j.palka.modul.length ? `, ${j.palka.modul.map((m) => MODUL[m].nama).join(', ')}` : ''}</p>
    <h3>Dagangan si Rongsok</h3>
    <ul class="daftar">${l.dagangan.map((m) => {
      const punya = s.modul.includes(m) || j.palka.modul.includes(m);
      return `<li>${tombol(`beli:${m}`, `<b>${MODUL[m].nama}</b><span>${MODUL[m].ket}</span><i>${punya ? 'Sudah punya' : serpih(MODUL[m].harga)}</i>`, { mati: !P.bisaBeliModul(s, m), kelas: 'baris' })}</li>`;
    }).join('')}</ul>
    <p>Isi palka baru aman setelah level ini tamat. Gagal di tengah jalan menghilangkan 75% nilainya.</p>
    <div class="aksi">${tombol('lanjut', `Terbang ke ${st.nama}`, { utama: true })}${tombol('pulang', `Pulang, simpan ${P.sisaPalka(j)} serpih`)}</div>`, {
    beli: (m) => { const b = P.beliModul(s, m as IdModul); if (b !== s) a.ubah(b); pos(b, a); }, lanjut: a.lanjut, pulang: a.pulang,
  }, false);
}

export function mati(s: Simpanan, a: { ulang: () => void; korbankan: () => void; asuransi: () => void; pulang: () => void }) {
  const j = s.perjalanan!, l = cariLevel(j.level), nilai = P.nilaiPalka(j), sisa = P.sisaPalka(j);
  const ulang = nilai > sisa ? `Palka tinggal ${sisa} dari ${nilai} serpih. Sisanya mengapung di tempatmu hancur dan bisa diambil sekali.` : 'Mulai lagi dari awal stage ini.';
  const pilihan = [
    tombol('ulang', `<b>Ulang ${l.stage[j.stage]!.nama}</b><span>${ulang}</span>`, { utama: true, kelas: 'baris' }),
    j.stage > 0 && nilai > 0 ? tombol('korbankan', `<b>Korbankan kemajuan</b><span>Isi palka utuh, tapi kamu kembali ke stage pertama level ini.</span>`, { kelas: 'baris' }) : '',
    s.toko.asuransi > 0 && nilai > 0 ? tombol('asuransi', `<b>Pakai Asuransi Kargo</b><span>Ulang stage ini dengan palka utuh. Sisa ${s.toko.asuransi}.</span>`, { kelas: 'baris' }) : '',
    tombol('pulang', `<b>Pulang ke hangar</b><span>${nilai ? `Bawa pulang ${sisa} serpih. Kemajuan stage hilang.` : 'Perkuat kapal dulu.'}</span>`, { kelas: 'baris' }),
  ].filter(Boolean);
  buka('mati', `<h2>Kapal hancur</h2><ul class="daftar">${pilihan.map((p) => `<li>${p}</li>`).join('')}</ul>`, a);
}

export function jeda(bisaPulang: string | null, a: { lanjut: () => void; pulang: () => void }) {
  buka('kotak', `<h2>Jeda</h2><p><kbd>W A S D</kbd> gerak, <kbd>J</kbd> tembak, <kbd>Spasi</kbd> menghindar, <kbd>E</kbd> pulihkan.</p>${bisaPulang ? `<p>${bisaPulang}</p>` : ''}
    <div class="aksi">${tombol('lanjut', 'Lanjut terbang', { utama: true })}${bisaPulang ? tombol('pulang', 'Pulang ke hangar') : ''}</div>`, a);
}

export function tamat(nama: string, dapat: number, inti: number, modul: IdModul[], lanjut: () => void) {
  buka('kotak', `<h2>${nama} tamat</h2><p>${dapat} serpih masuk hangar.${modul.length ? ` ${modul.map((m) => MODUL[m].nama).join(' dan ')} sekarang milikmu.` : ''}${inti ? ' Kamu mendapat satu inti asing.' : ''}</p><div class="aksi">${tombol('lanjut', 'Ke hangar', { utama: true })}</div>`, { lanjut });
}
export function galat(teks: string) { buka('kotak', `<h2>Game tidak bisa dibuka</h2><p>${teks}</p>`, {}); }
