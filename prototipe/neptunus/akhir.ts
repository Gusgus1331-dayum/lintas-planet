// Tiga akhir cerita. Yang menghitung cuma fungsi murni di sini. Layar dan tes memakai fungsi yang sama.
import type { Adegan, Kata } from '../inti/tipe.ts';

export type Jejak = Readonly<Record<string, string>>;
/** Tujuh pilihan sebelum Neptunus, urut perjalanan: planet, kode belas kasih, kode lainnya, dan sebutannya di layar akhir. */
export const JEJAK = [
  ['mars', 'tolong', 'kejar', 'Mars'], ['merkurius', 'lepas', 'habisi', 'Merkurius'], ['venus', 'namai', 'pecahkan', 'Venus'], ['jupiter', 'tahan', 'jatuhkan', 'Jupiter'],
  ['bumi-padam', 'nyalakan', 'gelap', 'Bumi'], ['saturnus', 'mengaku', 'diam', 'Saturnus'], ['uranus', 'lepas', 'simpan', 'Uranus'],
] as const;
export type IdJejak = (typeof JEJAK)[number][0];
/** Paling sedikit sekian jejak belas kasih untuk akhir Pulang. */
export const SYARAT_PULANG = 4;

/** 'kasih', 'lain', atau null kalau planetnya belum dimainkan. */
export function sikap(j: Jejak, id: IdJejak): 'kasih' | 'lain' | null { const p = JEJAK.find((x) => x[0] === id)!; return j[id] === p[1] ? 'kasih' : j[id] === p[2] ? 'lain' : null; }
/** Planet yang tidak meninggalkan jejak belas kasih, termasuk yang belum dimainkan. */
export const jejakKurang = (j: Jejak): IdJejak[] => JEJAK.filter((p) => sikap(j, p[0]) !== 'kasih').map((p) => p[0]);
export const jumlahKasih = (j: Jejak) => JEJAK.length - jejakKurang(j).length;
export type Akhir = 'nakhoda' | 'pulang' | 'mengantar';
/** null selama tawaran Elang belum dijawab. */
export const tentukanAkhir = (j: Jejak): Akhir | null => j.neptunus === 'terima' ? 'nakhoda' : j.neptunus !== 'tolak' ? null : jumlahKasih(j) >= SYARAT_PULANG ? 'pulang' : 'mengantar';

const ISI: Record<Akhir, readonly Kata[]> = {
  pulang: [
    ['', 'Kawanan menutup separuh langit. Suar terakhir menyala, dan semuanya datang ke sini.'], ['Kala', 'Kalau mati, mereka mengamuk. Kalau nyala terus, mereka hinggap.'],
    ['Sena', 'Kalau gantian?'], ['Pipit', 'Gantian?'], ['Sena', 'Kayak ronda. Satu nyala, tujuh tidur. Terus pindah. Mereka muter terus, nggak sempat hinggap.'],
    ['', 'Radio berbunyi. Satu suara, lalu dua, lalu banyak sekali. Semua yang pernah kamu tolong menjawab.'], ['Dara', 'Bumi siap jaga, Kak. Aku kebagian malam Jumat.'],
    ['', 'Delapan Suar menyala bergantian. Kawanan berputar pelan, seperti galaksi kecil, dan tidak pernah turun.'], ['', 'Di dalam Pipit, kepompong itu punya waktu. Tidak ada yang membukanya paksa.'],
    ['', 'Hari Jumat. Dermaga yang baru setengah dibangun.'], ['Dara', 'Kok bawa tiga roti?'], ['Sena', 'Satu buat kamu.'], ['Kala', 'Aku telat, ya?'], ['Pipit', 'Setahun lebih. Dan kamu ngorok.'],
    ['', 'Dara mengambil rotinya. Papan dermaga masih kosong. Mereka sepakat menulisnya besok.'], ['', 'Akhir: Pulang.'],
  ],
  mengantar: [
    ['', 'Kawanan menutup separuh langit. Suar terakhir menyala, dan semuanya datang ke sini.'], ['Sena', 'Kalau dijaga gantian, bisa. Satu nyala, tujuh tidur.'],
    ['', 'Kamu memanggil lewat radio. Yang menjawab tidak cukup untuk delapan Suar.'], ['Kala', 'Mereka ikut cahaya, Sena. Berarti harus ada cahaya yang pergi duluan.'],
    ['Sena', 'Jangan.'], ['Pipit', 'Lampuku masih bagus.'], ['Sena', 'Pit, jangan bercanda.'], ['Pipit', 'Aku nggak bercanda. Aku kapal pos. Ini kiriman paling jauh yang pernah ada.'],
    ['Kala', 'Malam itu kamu bukain aku pintu. Sekali lagi, ya.'], ['', 'Sena turun di tangga katedral. Lama sekali tangannya di pintu. Lalu dia membukanya.'],
    ['', 'Satu lampu kuning terbang ke luar peta. Seluruh kawanan berbalik mengikutinya, pelan, seperti pawai.'], ['', 'Di dermaga, Sena mencoret namanya sendiri dari papan. Di bawahnya dia menulis: Kala. Lalu: Pipit.'],
    ['', 'Dia tetap membawa dua roti. Yang satu dia taruh di ujung dermaga, menghadap ke langit.'], ['', 'Akhir: Mengantar.'],
  ],
  nakhoda: [
    ['', 'Kursinya pas. Seperti sudah lama diukur.'], ['Elang', 'Lihat ke depan, Nak. Jangan ke bawah.'], ['', 'Kawanan turun ke dalam cahaya. Tidak satu pun naik lagi. Delapan planet hangat musim dingin itu.'],
    ['Sena', 'Pit? Mesinmu kok dingin?'], ['', 'Pipit tidak menjawab. Radionya menyala, tapi tidak ada yang mendengkur di dalamnya.'], ['', 'Bertahun-tahun kemudian, satu Suar padam. Anak yang berjaga malam itu namanya dicoret dari papan.'],
    ['', 'Radio anak itu berbunyi. Suaranya kebapakan, dan terlalu sopan.'], ['Sena', 'Halo, Nak. Kapalmu tidak rusak, kan?'], ['Sena', 'Nyalakan delapan Suar. Saya sendiri yang akan menulis namamu kembali.'], ['', 'Akhir: Nakhoda.'],
  ],
};
const ANGKA = ['Tidak satu pun', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Ketujuh'];
/** Catatan terakhir: jejak mana yang ada dan mana yang tidak, tanpa menyuruh apa-apa. */
export function catatan(kurang: readonly IdJejak[]): Kata[] {
  const sebut = JEJAK.filter((p) => kurang.includes(p[0])).map((p) => p[3]), n = JEJAK.length - sebut.length;
  return [
    ['', n === 7 ? 'Ketujuh kursi di belakangmu terisi.' : `${ANGKA[n]} dari tujuh kursi terisi. Yang kosong: ${sebut.join(', ')}.`],
    ['', 'Surat Telat belum ada di prototipe ini, jadi suratnya belum ikut dihitung.'],
  ];
}
const cocok = (kurang: readonly IdJejak[], j: Jejak) => { const k = jejakKurang(j); return k.length === kurang.length && k.every((id) => kurang.includes(id)); };
/** Tiga akhir, lalu satu catatan untuk tiap kemungkinan jejak yang kurang (128). Cuma satu akhir dan satu catatan yang terbuka. */
export const ADEGAN_AKHIR: readonly Adegan[] = [
  ...(Object.keys(ISI) as Akhir[]).map((a): Adegan => ({ jenis: 'cerita', syarat: { jika: (j) => tentukanAkhir(j) === a }, baris: ISI[a] })),
  ...Array.from({ length: 2 ** JEJAK.length }, (_, i): Adegan => { const kurang = JEJAK.filter((_, k) => i >> k & 1).map((p) => p[0]); return { jenis: 'cerita', syarat: { jika: (j) => cocok(kurang, j) }, baris: catatan(kurang) }; }),
];
