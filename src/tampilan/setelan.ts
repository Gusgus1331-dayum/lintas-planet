// Pengaturan grafik, suara, dan kamera. Disimpan terpisah dari kemajuan pemain, jadi "mulai dari awal" tidak menghapusnya.
export interface Setelan {
  paket: 'ringan' | 'sedang' | 'tinggi' | 'ultra' | 'sendiri';
  resolusi: number; tekstur: number; detail: number; bayangan: number; cahaya: number; tepi: number; efek: number; awan: number; pasca: number;
  /** Turunkan resolusi sendiri kalau laptop tidak kuat. */ otomatis: number;
  guncang: number; pandang: number; /** 1: balon dialog mengikuti kapal. 0: di pojok bawah. */ dialog: number; /** 0: garis tipis, bendanya yang utama. 1: tampilan lama yang serba merah. */ tanda: number; suara: number; musik: number;
  /** Milidetik. Positif kalau musik terdengar telat dari permainannya. */ geser: number;
}
type Angka = Exclude<keyof Setelan, 'paket'>;
const PAKET: Record<Exclude<Setelan['paket'], 'sendiri'>, Pick<Setelan, 'resolusi' | 'tekstur' | 'detail' | 'bayangan' | 'cahaya' | 'tepi' | 'efek' | 'awan' | 'pasca'>> = {
  ringan: { resolusi: 0.7, tekstur: 0, detail: 0, bayangan: 0, cahaya: 0, tepi: 0, efek: 0, awan: 0, pasca: 0 },
  sedang: { resolusi: 0.85, tekstur: 1, detail: 1, bayangan: 1, cahaya: 1, tepi: 1, efek: 1, awan: 1, pasca: 1 },
  tinggi: { resolusi: 1, tekstur: 2, detail: 2, bayangan: 2, cahaya: 1, tepi: 1, efek: 1, awan: 1, pasca: 2 },
  ultra: { resolusi: 1, tekstur: 3, detail: 3, bayangan: 3, cahaya: 2, tepi: 2, efek: 2, awan: 2, pasca: 2 },
};
const BAWAAN: Setelan = { paket: 'tinggi', ...PAKET.tinggi, otomatis: 1, guncang: 1, pandang: 62, dialog: 1, tanda: 0, suara: 0.7, musik: 0.5, geser: 0 };

/** Isi menu pengaturan. Pilihan pertama selalu yang paling ringan. */
export const DAFTAR: { kelompok: string; isi: { id: Angka; nama: string; ket: string; pilihan: readonly (readonly [string, number])[] }[] }[] = [
  { kelompok: 'Grafik', isi: [
    { id: 'resolusi', nama: 'Skala resolusi', ket: 'Paling terasa ke fps. Turunkan ini dulu kalau berat.', pilihan: [['50%', 0.5], ['70%', 0.7], ['85%', 0.85], ['100%', 1], ['125%', 1.25], ['150%', 1.5]] },
    { id: 'tekstur', nama: 'Kualitas tekstur', ket: 'Ketajaman permukaan batu, logam, dan tanah.', pilihan: [['Rendah', 0], ['Sedang', 1], ['Tinggi', 2], ['Ultra', 3]] },
    { id: 'detail', nama: 'Detail lingkungan', ket: 'Kerapatan medan, pohon, gedung, dan jarak pandang.', pilihan: [['Rendah', 0], ['Sedang', 1], ['Tinggi', 2], ['Ultra', 3]] },
    { id: 'bayangan', nama: 'Bayangan', ket: 'Bayangan dari matahari dan bulan.', pilihan: [['Mati', 0], ['Rendah', 1], ['Tinggi', 2], ['Ultra', 3]] },
    { id: 'cahaya', nama: 'Cahaya dan pantulan', ket: 'Langit ikut menerangi benda. Penuh menambah berkas sinar matahari.', pilihan: [['Sederhana', 0], ['Pantulan langit', 1], ['Penuh', 2]] },
    { id: 'tepi', nama: 'Penghalus tepi', ket: 'Menghilangkan gerigi di pinggir benda.', pilihan: [['Mati', 0], ['FXAA', 1], ['MSAA 4x', 2]] },
    { id: 'efek', nama: 'Partikel', ket: 'Percikan, asap, bara, kunang-kunang, dan debu.', pilihan: [['Sedikit', 0], ['Sedang', 1], ['Banyak', 2]] },
    { id: 'awan', nama: 'Awan', ket: 'Awan bervolume dihitung per titik cahaya.', pilihan: [['Datar', 0], ['Bervolume', 1], ['Bervolume halus', 2]] },
    { id: 'pasca', nama: 'Efek kamera', ket: 'Pendar, warna film, dan kabur saat melesat.', pilihan: [['Mati', 0], ['Pendar saja', 1], ['Penuh', 2]] },
    { id: 'otomatis', nama: 'Jaga 60 fps', ket: 'Resolusi turun sendiri kalau laptop mulai berat.', pilihan: [['Mati', 0], ['Nyala', 1]] },
  ] },
  { kelompok: 'Saat terbang', isi: [
    { id: 'tanda', nama: 'Tanda bahaya', ket: 'Ramah: garis tipis, bendanya yang kamu lihat. Tegas: daerah bahayanya merah penuh.', pilihan: [['Ramah', 0], ['Tegas', 1]] },
    { id: 'dialog', nama: 'Letak dialog', ket: 'Obrolan radio ikut kapalmu, atau diam di pojok.', pilihan: [['Pojok bawah', 0], ['Dekat kapal', 1]] },
    { id: 'pandang', nama: 'Lebar pandang', ket: 'Makin lebar makin terasa ngebut.', pilihan: [['55', 55], ['62', 62], ['70', 70], ['78', 78]] },
    { id: 'guncang', nama: 'Guncangan', ket: 'Kamera bergetar saat kena dan saat ledakan.', pilihan: [['Mati', 0], ['Setengah', 0.5], ['Penuh', 1]] },
  ] },
  { kelompok: 'Suara', isi: [
    { id: 'suara', nama: 'Efek suara', ket: 'Tembakan, ledakan, dan suara tokoh.', pilihan: [['Mati', 0], ['30%', 0.3], ['70%', 0.7], ['100%', 1]] },
    { id: 'musik', nama: 'Musik', ket: 'Musik latar tiap tempat.', pilihan: [['Mati', 0], ['25%', 0.25], ['50%', 0.5], ['100%', 1]] },
    { id: 'geser', nama: 'Geser irama', ket: 'Naikkan kalau musiknya terdengar telat, biasanya karena earphone bluetooth.', pilihan: Array.from({ length: 13 }, (_, i) => (i - 6) * 20).map((n) => [n ? `${n > 0 ? '+' : ''}${n} ms` : 'Pas', n] as const) },
  ] },
];
export const NAMA_PAKET = { ringan: 'Ringan', sedang: 'Sedang', tinggi: 'Tinggi', ultra: 'Ultra' } as const;

const KUNCI = 'lintas-planet-setelan';
export const setelan: Setelan = { ...BAWAAN };
try {
  const m = JSON.parse(localStorage.getItem(KUNCI) ?? '{}') as Record<string, unknown>;
  // Hanya nilai yang memang ada di menu yang diterima, jadi isi yang rusak kembali ke bawaan.
  for (const { isi } of DAFTAR) for (const o of isi) if (o.pilihan.some(([, v]) => v === m[o.id])) setelan[o.id] = m[o.id] as number;
  if (m.paket === 'sendiri') setelan.paket = 'sendiri';
  else if (typeof m.paket === 'string' && Object.hasOwn(PAKET, m.paket)) aturPaket(m.paket as Exclude<Setelan['paket'], 'sendiri'>, false); // isi paket mengikuti versi game ini
} catch { /* penyimpanan diblokir atau rusak: pakai bawaan */ }

const pendengar: (() => void)[] = [];
export const saatBerubah = (f: () => void) => { pendengar.push(f); };
function simpan() {
  try { localStorage.setItem(KUNCI, JSON.stringify(setelan)); } catch { /* tetap berlaku sampai tab ditutup */ }
  for (const f of pendengar) f();
}
export function aturPaket(p: Exclude<Setelan['paket'], 'sendiri'>, catat = true) { Object.assign(setelan, PAKET[p], { paket: p }); if (catat) simpan(); }
export function aturSetelan(id: Angka, nilai: number) {
  setelan[id] = nilai;
  if (id in PAKET.tinggi) setelan.paket = 'sendiri';
  simpan();
}
