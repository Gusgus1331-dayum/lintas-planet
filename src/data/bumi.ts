import type { DefBos, DefPlanet } from './tipe.ts';

const PURNAMA: DefBos = { id: 'purnama', nama: 'Purnama, Penjaga Bumi', hp: 3500, radius: 6.5, kuat: 1.12, serangan: ['kipas', 'terjang', 'cincin'], serpih: 0 };
const SIPIR: DefBos = { id: 'sipir', nama: 'Sipir Gerbang', hp: 750, radius: 3.6, kuat: 0.6, serangan: ['kipas', 'terjang'], serpih: 80 };

export const BUMI: DefPlanet = {
  id: 'bumi', nama: 'Bumi', rasa: 'Menyangkal',
  warna: { langit: 0x1d4560, kabut: 0x2f6a80, planet: 0x3f8fb0, daratan: 0x8fb573, puing: 0x9fb0b3, musuh: 0xee6352 },
  prolog: {
    stage: { nama: 'Balik Bulan', tujuan: 'Tembus penjaga Suar Bumi', panjang: 0, benih: 1, isi: {}, kuat: 1, bos: PURNAMA },
    sebelum: [
      ['', 'Dulu ada delapan Suar, satu di tiap planet. Cahayanya memandu semua kapal pulang.'],
      ['', 'Setahun lalu, semuanya padam dalam satu malam. Malam itu juga Kala, navigator terbaik Bumi, tidak pulang.'],
      ['Pipit', 'Sena, mesin kita masih batuk. Kita belum siap ke balik Bulan.'],
      ['Sena', 'Suar Bumi ada di sana. Kak Kala terakhir terlihat di sana. Dia cuma telat pulang, Pit.'],
      ['Purnama', 'Pulanglah. Jalan ini sudah ditutup.'],
    ],
    sesudah: [
      ['Purnama', 'Kapal kecil itu... masih ada yang menerbangkannya rupanya.'],
      ['Pipit', 'Sena? Bangun. Kita hanyut sampai orbit Bumi.'],
      ['Sena', 'Dia bisa menghancurkan kita. Kenapa kita malah didorong pulang?'],
      ['Pipit', 'Entah. Tapi dia mengenali aku. Padahal yang pernah menerbangkanku cuma kamu dan Kala.'],
      ['Sena', 'Berarti dia tahu Kak Kala di mana. Perkuat kapalnya. Kita balik lagi ke sana.'],
    ],
  },
  level: [
    {
      id: 'bumi-1', nama: 'Sabuk Rongsok', tujuan: 'Temukan kotak hitam kapal Kala',
      bonus: 90, inti: 0, dagangan: ['magnet', 'pelat'],
      stage: [
        { nama: 'Jalur Pulang', tujuan: 'Ikuti jalur terbang terakhir Kala', panjang: 1300, benih: 11, isi: { puing: 18, drone: 3 }, kuat: 1,
          masuk: [['Pipit', 'Ini jalur yang Kala lewati malam itu. Sekarang isinya rongsokan semua.'], ['Sena', 'Pelan-pelan saja. Kak Kala selalu bilang, lihat dulu baru gerak.']] },
        { nama: 'Kuburan Satelit', tujuan: 'Lewati satelit yang masih menyerang', panjang: 1500, benih: 12, isi: { puing: 22, drone: 4, turet: 4 }, kuat: 1,
          masuk: [['Pipit', 'Satelit penjaga itu mestinya sudah mati. Ada yang menyalakannya lagi.']] },
        { nama: 'Kotak Hitam', tujuan: 'Ambil kotak hitam Kala', panjang: 1700, benih: 13, isi: { puing: 26, drone: 6, turet: 4 }, kuat: 1.2,
          masuk: [['Pipit', 'Sinyalnya di depan. Lemah, tapi itu nada kapal Kala.']] },
      ],
      tamat: [
        ['Kala', '"Kalau rekaman ini ketemu, berarti aku tidak pulang. Sena, tolong jangan menyusul."'],
        ['Sena', 'Rekaman lama. Dia pasti bikin ini buat jaga-jaga.'],
        ['Pipit', 'Tanggalnya Malam Padam, Sena.'],
        ['Sena', 'Jamnya bisa salah. Dari mana kotak ini dikirim?'],
        ['Pipit', '...Stasiun Merpati.'],
      ],
    },
    {
      id: 'bumi-2', nama: 'Stasiun Merpati', tujuan: 'Cari tahu siapa yang memadamkan Suar Bumi',
      bonus: 130, inti: 1, dagangan: ['kapasitor', 'pelacak'],
      stage: [
        { nama: 'Lambung Luar', tujuan: 'Masuk lewat lambung yang robek', panjang: 1500, benih: 21, isi: { puing: 26, drone: 6, turet: 7 }, kuat: 1.6,
          masuk: [['Sena', 'Dulu aku nunggu Kak Kala di dermaga ini tiap Jumat.'], ['Pipit', 'Aku ingat. Kamu selalu bawa dua roti.']] },
        { nama: 'Lorong Tanpa Lampu', tujuan: 'Terobos penyergap di lorong', panjang: 1600, benih: 22, isi: { puing: 24, drone: 5, penyergap: 9 }, kuat: 1.7,
          masuk: [['Pipit', 'Yang merah itu mengunci dulu baru menerjang. Tunggu dia bergerak, baru menghindar.']] },
        { nama: 'Ruang Kendali', tujuan: 'Buka catatan Suar', panjang: 1800, benih: 23, isi: { puing: 26, drone: 8, turet: 5, penyergap: 7 }, kuat: 1.7,
          masuk: [['Pipit', 'Ada yang tumbuh di dinding stasiun. Itu bukan buatan manusia.']] },
      ],
      tamat: [
        ['Pipit', 'Perintah padamnya dikirim dari dalam. Pakai kode milik Kala.'],
        ['Sena', 'Kodenya dicuri.'],
        ['Pipit', 'Sena...'],
        ['Sena', 'Dicuri, Pit. Dia yang mengajariku menyalakan lampu dermaga. Dia tidak mungkin memadamkan semuanya.'],
        ['Pipit', 'Inti asing dari dinding itu menempel di sayapku. Rasanya aneh, tapi aku jadi lebih kuat. Coba cek di hangar.'],
      ],
    },
    {
      id: 'bumi-3', nama: 'Bayang Bulan', tujuan: 'Buka gerbang menuju Suar Bumi',
      bonus: 180, inti: 0, dagangan: ['vampir', 'jangkar'],
      stage: [
        { nama: 'Sisi Terang', tujuan: 'Dekati Bulan tanpa ketahuan', panjang: 1600, benih: 31, isi: { puing: 30, drone: 9, turet: 9 }, kuat: 2.1,
          masuk: [['Sena', 'Dari sini Bumi kelihatan kecil sekali.'], ['Pipit', 'Kala juga bilang begitu, dulu. Di kursi yang sama.']] },
        { nama: 'Garis Bayang', tujuan: 'Seberangi batas terang dan gelap', panjang: 1800, benih: 32, isi: { puing: 30, drone: 8, turet: 6, penyergap: 11 }, kuat: 2.2 },
        { nama: 'Gerbang Sipir', tujuan: 'Kalahkan Sipir penjaga gerbang', panjang: 1100, benih: 33, isi: { puing: 20, drone: 6, penyergap: 6 }, kuat: 2, bos: SIPIR,
          masuk: [['Sipir', 'Perintah navigator: tidak ada yang lewat.'], ['Sena', 'Navigator yang mana?']] },
      ],
      tamat: [
        ['Kala', '"Suar itu bukan cuma lampu. Tiap kali menyala, ada yang ikut melihat ke arah kita."'],
        ['Kala', '"Jadi aku padamkan. Purnama kuminta menjaga pintunya, dari siapa pun."'],
        ['Sena', '...Itu cuma suara yang mirip.'],
        ['Pipit', 'Purnama menunggu di balik gerbang. Kita bisa tanya langsung.'],
      ],
    },
    {
      id: 'bumi-bos', nama: 'Purnama', tujuan: 'Kalahkan Penjaga Bumi dan nyalakan Suar', bos: true,
      bonus: 400, inti: 1, dagangan: [],
      stage: [
        { nama: 'Balik Bulan', tujuan: 'Kalahkan Purnama', panjang: 0, benih: 41, isi: {}, kuat: 1, bos: PURNAMA,
          masuk: [['Purnama', 'Kamu kembali. Dia bilang kamu memang begitu.']] },
      ],
      tamat: [
        ['Purnama', 'Aku berjanji menahan siapa pun. Yang paling dia takutkan datang ke sini... kamu.'],
        ['Sena', 'Jadi itu memang dia. Dia yang memadamkan semuanya. Dia yang pergi.'],
        ['', 'Suar Bumi menyala. Untuk pertama kalinya dalam setahun, orang di bawah sana menengadah.'],
        ['Pipit', 'Sena, ada balasan dari Mars. Kode kapal Kala. Dikirim kemarin.'],
        ['Sena', 'Kemarin? Dia masih hidup, dan dia membiarkan aku menunggu setahun?'],
        ['', 'Jauh di luar sana, sesuatu ikut menoleh ke arah cahaya itu.'],
      ],
    },
  ],
  tamatTanpaRekaman: [
    ['Purnama', 'Kamu mengalahkanku tanpa tahu apa yang kujaga. Cari rekamannya. Dia menitipkannya untukmu.'],
    ['', 'Suar Bumi menyala. Untuk pertama kalinya dalam setahun, orang di bawah sana menengadah.'],
    ['Pipit', 'Ada balasan dari Mars, Sena. Tapi masih ada rekaman Kala yang belum kita temukan di sini.'],
  ],
};
