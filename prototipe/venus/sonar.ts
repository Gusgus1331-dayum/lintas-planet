// Sonar dan bunyi: harga khas Venus. Yang di kabut tidak bisa melihatmu, tapi tiap bunyi memberi tahu letakmu. Gambar, bot, dan tes memakai fungsi yang sama.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { catat, serang, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';

/** Semua dalam ketukan, kecuali disebut lain. */
export const SONAR = {
  lama: 4, jeda: 1, /** Tanda bahaya terlihat sekian ketukan lebih awal selama sonar menyala. */ jauh: 3,
  /** Lonceng kota berbunyi tiap `tiap` ketukan. Sonar yang ditekan paling jauh `lebar` ketukan darinya tidak terdengar. */ tiap: 8, lebar: 0.35, /** Dengan lonceng saku dari Tiga Penagih. */ lebarSaku: 0.7,
  /** Hampir tidak bergerak selama `mulai` ketukan membuat kaca berembun. `laju` satuan per detik. */ embun: { mulai: 6, laju: 6 },
  /** Lonceng pasar tenggelam di ketukan ini. */ tenggelam: 68,
} as const;
export const sonarNyala = (d: Laga) => d.ketuk < (d.khas.sonar ?? -99);
export const loncengAda = (d: Laga) => d.babak.id !== 'pasar' || d.ketuk < SONAR.tenggelam;
/** Ketukan sampai lonceng berikutnya, atau sejak yang barusan kalau itu lebih dekat (negatif). */
export function kapanLonceng(ketuk: number): number { const f = ((ketuk % SONAR.tiap) + SONAR.tiap) % SONAR.tiap; return f < SONAR.tiap / 2 ? -f : SONAR.tiap - f; }
/** Sonar yang ditekan sekarang tertutup bunyi lonceng. */
export const tertutupLonceng = (d: Laga) => loncengAda(d) && Math.abs(kapanLonceng(d.ketuk)) <= (d.bekal.menang?.includes('penagih') ? SONAR.lebarSaku : SONAR.lebar);
/** Tempat bunyi terakhirmu. Ke sinilah semua yang mengincar 'kamu'. */
export const bekasBunyi = (d: Laga) => ({ x: d.khas.bx ?? d.x, y: d.khas.by ?? d.y });
export function terdengar(d: Laga, keras = 1) { d.khas.bx = d.x; d.khas.by = d.y; d.khas.bising = (d.khas.bising ?? 0) + keras; }

/** Mengembalikan true di langkah sonar ditekan dan terdengar. */
export function sonar(d: Laga, m: Masukan): boolean {
  const k = d.khas, dk = d.ketuk - (k.ketuk ?? d.ketuk); k.ketuk = d.ketuk; k.bising = 0; if (k.bx === undefined) terdengar(d, 0);
  // Menembak dan menghindar di luar ketukan itu berisik. Hindaran pas ketukan tertutup musik kota.
  if (d.hitung.tembak > (k.tembak ?? 0)) terdengar(d); k.tembak = d.hitung.tembak;
  if (d.hindarAkhir > (k.hindar ?? -99)) { if (d.hitung.pas === (k.pas ?? 0)) terdengar(d); k.hindar = d.hindarAkhir; k.pas = d.hitung.pas; k.embun = k.diam = 0; }
  if (Math.hypot(d.vx, d.vy) < SONAR.embun.laju) k.diam = (k.diam ?? 0) + dk; else k.diam = Math.max(0, (k.diam ?? 0) - dk * 2);
  if (k.diam >= SONAR.embun.mulai && !k.embun) { k.embun = 1; if (!k.pernah) { k.pernah = 1; ucap(d, ['Pipit', 'Kacaku berembun. Ngebut sebentar, biar kering.']); } }
  let keras = false;
  if (m.kilat && d.ketuk >= (k.sonar ?? -99) + (k.sonar === undefined ? 0 : SONAR.jeda)) {
    k.sonar = d.ketuk + SONAR.lama; k.ping = d.ketuk; k.px = d.x; k.py = d.y; k.senyap = +tertutupLonceng(d);
    if (k.senyap) k.hantu = (k.hantu ?? 0) + 1; else { keras = true; terdengar(d, 4); serang(d, 'sahut', { x: d.x, y: d.y }); }
  }
  for (const s of d.serangan) {
    if (!s.tampil && sonarNyala(d) && s.t - d.ketuk <= s.def.aba + SONAR.jauh) { s.tampil = true; catat(d, 'aba', s.id); }
    if (!s.terkunci) { s.y = k.by!; s.ikutY = false; } // x-nya lewat `incar`
  }
  return keras;
}
export const incarBunyi = (d: Laga) => bekasBunyi(d).x;

export const meterSonar = (d: Laga, depan = '') => {
  const nyala = sonarNyala(d), l = kapanLonceng(d.ketuk), ada = loncengAda(d), pas = ada && tertutupLonceng(d), sisa = Math.ceil(l < 0 ? l + SONAR.tiap : l);
  const nama = nyala ? d.khas.senyap ? 'Sonar, senyap' : 'Sonar, terdengar' : !ada ? 'Lonceng tenggelam' : pas ? 'Lonceng! Tekan Q' : `Lonceng ${sisa} ketukan lagi`;
  return { nama: `${depan}${nama}${d.khas.embun ? ', berembun' : ''}`, isi: nyala ? (d.khas.sonar! - d.ketuk) / SONAR.lama : ada ? 1 - (l < 0 ? l + SONAR.tiap : l) / SONAR.tiap : 0, warna: nyala ? 'linear-gradient(#fff6d8, #cfe6df)' : pas ? 'linear-gradient(#fff1b8, #ffc64a)' : 'linear-gradient(#c9a765, #8a6a35)' };
};
/** Gong lonceng ada di lapis dua. Setelah loncengnya tenggelam, bunyinya ikut hilang dari lagu. */
export const rasaVenus = (d: Laga) => ({ lapis: !loncengAda(d) ? 1 : d.lawan.length || sonarNyala(d) ? 3 : 2, marah: d.fase > 0 || !loncengAda(d) });
