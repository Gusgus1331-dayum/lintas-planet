// Senjata dan bekal. Ubah angkanya di sini, lalu jalankan `npm run seimbang`.

/** Satu dipakai, bisa ditukar di dermaga. Tiap senjata punya wujud di hidung Pipit dan bentuk tembakan sendiri. */
export const SENJATA = {
  stempel: { nama: 'Stempel Pos', ket: 'Lurus dan bisa diandalkan. Larasnya nambah tiap Meriam naik.', harga: 0, rahasia: 'Capnya masih tanggal Malam Padam.' },
  sobek: { nama: 'Amplop Sobek', ket: 'Nyebar kayak kipas. Sakit dari dekat, nggak sampai kalau jauh.', harga: 220, rahasia: 'Kertasnya dari surat yang nggak pernah dibuka.' },
  paku: { nama: 'Paku Rel', ket: 'Pelan, tapi nembus semua yang dilewati.', harga: 320, rahasia: 'Dicabut dari rel di ngarai. Keretanya tetap jalan.' },
  lebah: { nama: 'Prangko Lebah', ket: 'Ngejar sasaran sendiri. Sakitnya dikit, tapi nggak pernah meleset.', harga: 420, rahasia: 'Dengungnya berhenti kalau ada laron di dekatnya.' },
} as const;
export type IdSenjata = keyof typeof SENJATA;

/** Pilih satu dari tiga di tiap pos. Berlaku sampai perhentian itu selesai. */
export const BEKAL = {
  kopi: { nama: 'Kopi Tubruk', ket: 'Tembakan 20% lebih sakit.' },
  roti: { nama: 'Roti Sobek', ket: 'Tambah satu Sel Pulih tiap stage.' },
  sandal: { nama: 'Sandal Jepit', ket: 'Terbang 12% lebih gesit.' },
  senter: { nama: 'Senter Dara', ket: 'Hindaran pas ketukan jauh lebih gampang.' },
  karet: { nama: 'Karet Gelang', ket: 'Rongsokan yang kamu balikin dua kali lebih sakit.' },
  jamu: { nama: 'Jamu Pahit', ket: 'Tiap musuh hancur, nyawa balik 3.' },
  payung: { nama: 'Payung Bocor', ket: 'Semua yang kena kamu 12% lebih ringan.' },
  kerupuk: { nama: 'Kerupuk', ket: 'Tembakan pertama di tiap ketukan dua kali lebih sakit.' },
  radio: { nama: 'Radio Jali', ket: 'Makin lengkap lagunya, makin sakit tembakanmu.' },
  termos: { nama: 'Termos Mbok', ket: 'Tenaga lebih banyak dan cepat pulih.' },
  kaset: { nama: 'Kaset Lama', ket: 'Kena serangan nggak bikin lagunya putus.' },
  stiker: { nama: 'Stiker Ngebut', ket: 'Paket Kilat terisi 35% lebih cepat.' },
} as const;
export type IdBekal = keyof typeof BEKAL;
