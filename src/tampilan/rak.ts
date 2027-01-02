// Tombol dan baris barang yang dipakai semua layar dagang: lapak Togar, warung Uni Bara, dan bengkel.
import { MODUL, STAT, TOKO, IKUT, hargaAsing, hargaUpgrade, lebihSakit } from '../data/barang.ts';
import type { IdModul, IdStat, IdToko } from '../data/barang.ts';
import { SENJATA } from '../data/senjata.ts';
import type { IdSenjata } from '../data/senjata.ts';
import * as P from '../aturan/progres.ts';
import type { Simpanan } from '../aturan/progres.ts';
import { jumlahLaras } from '../aturan/kapal.ts';
import { ikon } from './ikon.ts';

export const tombol = (a: string, teks: string, o: { utama?: boolean; mati?: boolean; kelas?: string; ket?: string; batal?: boolean } = {}) =>
  `<button data-a="${a}" class="${o.kelas ?? ''}${o.utama ? ' utama' : ''}"${o.utama ? ' data-utama' : ''}${o.batal ? ' data-batal' : ''}${o.mati ? ' aria-disabled="true"' : ''}${o.ket ? ` data-ket="${o.ket.replaceAll('"', '&quot;')}"` : ''}>${teks}</button>`;
export const serpih = (n: number) => `<span class="harga">${n}<i class="serpih" role="img" aria-label=" serpih"></i></span>`;
/** Isi papan keterangan: nama, guna, dan satu kalimat miring. */
export const ket = (n: string, k: string, r = '') => `<b>${n}</b><span>${k}</span>${r ? `<i>${r}</i>` : ''}`;

export const naik = (s: Simpanan, id: IdStat): Simpanan => ({ ...s, stat: { ...s.stat, [id]: s.stat[id] + 1 } });
/** Laras yang kelihatan. Paku Rel dan Prangko Lebah paling banyak dua, sama seperti `tembak()` dan model.ts. */
export const laras = (s: Simpanan) => { const n = jumlahLaras(s); return s.senjata === 'stempel' || s.senjata === 'sobek' ? n : n > 2 ? 2 : 1; };
/** Yang berubah KELIHATAN di badan kapal tiap naik tingkat. Samakan dengan `kapal()` di model.ts. */
const NAMPAK: Record<Exclude<IdStat, 'meriam'>, readonly string[]> = { // tingkat 6 dan 7 dari mars/kapal.ts
  lambung: ['Tutup panci di sayap', 'Pelat di samping badan', 'Mesin sayap berlapis', 'Dua tutup panci lagi', 'Tutup panci emas', 'Bibir baja di depan sayap', 'Lampu sorot di atas kokpit'],
  reaktor: ['Pipa tembaga', 'Sirip pendingin nambah', 'Pipa tembaga kedua', 'Sirip pendingin nambah', 'Gelang menyala di ekor', 'Dua mesin kecil lagi', 'Gelang besar di ekor'],
  sirip: ['Bulu di ujung sayap', 'Bulu sayap kedua', 'Bulu sayap ketiga', 'Bulu sayap keempat', 'Sayap kecil di depan', 'Bulu ekor panjang', 'Sirip tegak di sayap'],
};
export function wujudBaru(s: Simpanan, id: IdStat): string {
  if (id !== 'meriam') return NAMPAK[id][s.stat[id]]!;
  if (s.stat.meriam > 4) return s.stat.meriam > 5 ? 'Mahkota menyala di ujung' : 'Tabung pendingin di laras';
  const n = laras(naik(s, id));
  return n > laras(s) ? `Laras ${['', '', 'kedua', 'ketiga', 'keempat'][n]}` : s.senjata === 'lebah' ? 'Sarang lebih besar' : 'Moncong lebih panjang';
}
export const takik = (s: Simpanan, id: IdStat) => `<small class="takik" role="img" aria-label="Tingkat ${s.stat[id]} dari ${P.batasStat(s)}">${'<i class="ada"></i>'.repeat(s.stat[id])}${'<i></i>'.repeat(P.batasStat(s) - s.stat[id])}</small>`;

const daftar = <T extends string>(id: readonly T[], isi: (id: T) => string) => `<ul>${id.map((q) => `<li>${isi(q)}</li>`).join('')}</ul>`;
export const rakToko = (s: Simpanan) => daftar(Object.keys(TOKO) as IdToko[], (id) => { const h = P.hargaToko(s, id); return tombol(`beli:${id}`, `${ikon(id)}<b>${TOKO[id].nama}</b><small>Punya ${s.toko[id]}</small>${h === null ? '<span class="harga">Habis</span>' : serpih(h)}`, { kelas: 'barang', mati: !P.bisaBeliToko(s, id), ket: ket(TOKO[id].nama, TOKO[id].ket, TOKO[id].rahasia) }); });
/** Kapan kapalnya boleh dilas lagi, dan akibatnya ke musuh di planet ini. Di Bumi sebelum tamat tidak ada aturannya, jadi tidak ada tulisannya. */
export function kabarLas(s: Simpanan): string {
  const tiap = P.stagePerUpgrade(s), sisa = P.sisaUji(s), p = P.cariPlanet(s.planet), acuan = p.level[0]!.stage[0]!.acuan, persen = (n: number) => Math.round(n * 100);
  if (!tiap) return '';
  return `<p class="las"><strong>${sisa ? `Terbang ${sisa} stage lagi, baru bisa upgrade.` : 'Siap upgrade.'}</strong> Jatahnya satu tiap ${tiap} stage.${acuan === undefined ? '' : ` Tiap upgrade, serangan di ${p.nama} ${persen(IKUT.tiap)}% lebih sakit. Sekarang ${persen(lebihSakit(P.totalUpgrade(s), acuan) - 1)}%.`}</p>`;
}
/** `catatan`: kalimat tukang lasnya, tampil di papan keterangan. */
export const rakStat = (s: Simpanan, catatan: string) => kabarLas(s) + daftar(P.daftarStat, (id) => tombol(`stat:${id}`, `${ikon(id)}<b>${STAT[id].nama}</b>${takik(s, id)}${s.stat[id] < P.batasStat(s) ? `<small class="baru">${wujudBaru(s, id)}</small>${serpih(hargaUpgrade(P.totalUpgrade(s)))}` : '<span class="harga">Penuh</span>'}`, { kelas: 'barang', mati: !P.bisaUpgrade(s, id), ket: ket(STAT[id].nama, `${STAT[id].ket} ${STAT[id].satuan}.`, catatan) }));
export const rakSenjata = (s: Simpanan, id: readonly IdSenjata[]) => daftar(id, (q) => { const punya = s.gudang.includes(q), pakai = s.senjata === q; return tombol(`senjata:${q}`, `${ikon(q)}<b>${SENJATA[q].nama}</b><small>${pakai ? 'Sedang dipakai' : punya ? 'Punyamu, tekan untuk pakai' : 'Belum punya'}</small>${punya ? '' : serpih(SENJATA[q].harga)}`, { kelas: `barang${pakai ? ' pakai' : ''}`, mati: !punya && !P.bisaBeliSenjata(s, q), ket: ket(SENJATA[q].nama, SENJATA[q].ket, SENJATA[q].rahasia) }); });
export const rakModul = (s: Simpanan, id: readonly IdModul[]) => daftar(id, (m) => { const punya = s.modul.includes(m); return tombol(`asing:${m}`, `${ikon(m)}<b>${MODUL[m].nama}</b><small>${punya ? 'Punyamu' : 'Harga orang asing'}</small>${punya ? '<span class="harga">Lunas</span>' : serpih(hargaAsing(m))}`, { kelas: 'barang', mati: !P.bisaBeliAsing(s, m), ket: ket(MODUL[m].nama, MODUL[m].ket, MODUL[m].rahasia) }); });
