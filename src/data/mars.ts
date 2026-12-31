import type { Baris, DefPlanet, DefStage } from './tipe.ts';
import { KOMANDO, KOMPOR, PENJAGA_MARS, SUSTER } from './bos.ts';

// Rancangan Mars di docs/MARS.md. Kalimat bertanda (*) adalah petunjuk cerita besar. Jangan diubah tanpa membaca docs/CERITA.md.
// Radio dibaca sambil terbang: paling panjang 70 huruf, satu pikiran per baris. `jarak` 40 sama dengan satu detik.
const st = (s: Omit<DefStage, 'amarah'>): DefStage => ({ ...s, amarah: true });
const kosong: readonly Baris[] = [['', '...']];

export const MARS: DefPlanet = {
  id: 'mars', nama: 'Mars', rasa: 'Marah',
  markas: { nama: 'Barak Sumbu', tempat: 'barak', lagu: 'barak', penjual: 'Uni Bara' }, laguKisah: ['bangkai', 'senja'],
  prolog: {
    stage: st({ nama: 'Masuk Atmosfer', tujuan: 'Turun ke Mars', panjang: 900, tempat: 'puncak', benih: 101, isi: { puing: 8 }, kuat: 1.6, tenang: true }),
    sebelum: kosong, sesudah: kosong,
  },
  level: [
    {
      id: 'mars-gerbang', nama: 'Gerbang Debu', tujuan: 'Tembus gerbang yang dijaga toa', bintang: 1, peta: { x: 18, y: 78 },
      bonus: 260, inti: 1, dagangan: ['radiator', 'saringan'],
      surat: { untuk: '...', isi: '...', balasan: '...', upah: 140 },
      stage: [
        st({ nama: 'Pendaratan', tujuan: 'Kenali amarahmu', panjang: 2000, tempat: 'gurun', benih: 111, isi: { drone: 6, puing: 6, toa: 1 }, pola: ['lega', 'gurunPanggil', 'lega', 'gurunPanggil', 'bukitKiri', 'lega', 'gurunBalas', 'gurunPanggil', 'badaiKiri', 'bukitKanan'], kuat: 2.4, saran: 12 }),
        st({ nama: 'Ladang Ranjau', tujuan: 'Tembak satu, sisanya ikut', panjang: 2300, tempat: 'gurun', benih: 112, isi: { turet: 5, tameng: 3, drone: 3 }, pola: ['ranjauJejer', 'ranjauSerong', 'bukitKiri', 'lega', 'ranjauSerong', 'gurunBalas', 'badaiKanan', 'ranjauSerong', 'bukitKanan', 'ranjauJejer', 'gurunPanggil'], kuat: 2.5, saran: 12, surat: { jarak: 1500, x: -9, y: -4 } }),
        st({ nama: 'Toa di Gerbang', tujuan: 'Kalahkan Kompor. Tembak waktu dia ambil napas', panjang: 900, tempat: 'gurun', benih: 113, isi: { toa: 2, drone: 2 }, pola: ['gurunPanggil', 'gurunBalas'], kuat: 2.5, saran: 13, bos: KOMPOR }),
      ],
      tamat: kosong,
    },
    {
      id: 'mars-karat', nama: 'Hutan Karat', tujuan: 'Lewati hutan antena yang masih mendengar', butuh: ['mars-gerbang'], bintang: 2, peta: { x: 38, y: 60 },
      bonus: 280, inti: 0, dagangan: ['gema', 'jangkar'],
      surat: { untuk: '...', isi: '...', balasan: '...', upah: 150 },
      stage: [
        st({ nama: 'Jalan Daun Besi', tujuan: 'Ikuti jalan pucatnya', panjang: 2300, tempat: 'karat', benih: 121, isi: { nyamuk: 4, penyergap: 4, drone: 2 }, pola: ['karatSinkop', 'antenaDua', 'lega', 'antenaTikung', 'antenaDua', 'lega', 'antenaKejar', 'antenaTikung', 'antenaApit', 'antenaDua'], kuat: 2.6, saran: 13 }),
        st({ nama: 'Antena yang Mendengar', tujuan: 'Diamkan toanya dulu', panjang: 2500, tempat: 'karat', benih: 122, isi: { toa: 5, penembak: 3, turet: 2 }, pola: ['antenaDua', 'antenaKejar', 'lega', 'antenaApit', 'antenaTikung', 'lega', 'antenaBalik', 'antenaKejar', 'antenaApit', 'antenaTikung', 'antenaBalik'], kuat: 2.7, saran: 14, surat: { jarak: 1700, x: 9, y: 3 } }),
        st({ nama: 'Yang Paling Lama Berdiri', tujuan: 'Sampai ke pohon tertua', panjang: 2600, tempat: 'karat', benih: 123, isi: { tameng: 3, penyergap: 4, nyamuk: 2 }, pola: ['antenaTikung', 'antenaBalik', 'lega', 'antenaApit', 'karatSinkop', 'lega', 'antenaKejar', 'antenaBalik', 'lega', 'antenaTikung', 'antenaApit', 'antenaBalik'], kuat: 2.8, saran: 14 }),
      ],
      tamat: kosong,
    },
    {
      id: 'mars-bangkai', nama: 'Ladang Bangkai', tujuan: 'Lompat dari bangkai ke bangkai', butuh: ['mars-gerbang'], bintang: 2, peta: { x: 40, y: 82 },
      bonus: 280, inti: 0, dagangan: ['sumbu', 'saringan'],
      surat: { untuk: '...', isi: '...', balasan: '...', upah: 150 },
      pilihan: { id: 'jali', sebelum: 2, tanya: 'Jali terjebak di jalur pawai.', opsi: [
        { id: 'tolong', nama: 'Tolong Jali', risiko: 'Bagian berikutnya dimulai dengan nyawa separuh.', nyawa: 0.5, akibat: kosong, tamat: kosong },
        { id: 'kejar', nama: 'Kejar Suarnya', risiko: 'Jali ingat siapa yang lewat begitu saja.', akibat: kosong, tamat: kosong },
      ] },
      stage: [
        st({ nama: 'Semua Menghadap Depan', tujuan: 'Lewati ladang kapal mati', panjang: 2300, tempat: 'bangkai', benih: 131, isi: { puing: 10, seragam: 4, turet: 3 }, pola: ['badaiKiri', 'lega', 'badaiKanan', 'runtuhPindah', 'lega', 'badaiRuntuh', 'runtuhPindah'], kuat: 2.6, saran: 13 }),
        st({ nama: 'Badai Bergelombang', tujuan: 'Pindah tameng sebelum roboh', panjang: 2500, tempat: 'bangkai', benih: 132, isi: { drone: 5, penembak: 3, puing: 5 }, pola: ['badaiRuntuh', 'lega', 'badaiRuntuhBalik', 'runtuhPindah', 'badaiLompat', 'badaiRuntuh'], kuat: 2.7, saran: 14, surat: { jarak: 1600, x: -10, y: 5 } }),
        st({ nama: 'Asap Biru', tujuan: 'Keluar sebelum pawainya sampai', panjang: 2200, tempat: 'bangkai', benih: 133, isi: { seragam: 6, tameng: 3, puing: 4 }, pola: ['runtuhPindah', 'badaiLompat', 'runtuhPindah', 'badaiRuntuhBalik', 'badaiKiri', 'pawaiKanan'], kuat: 2.6, saran: 14 }),
      ],
      tamat: kosong,
    },
    {
      id: 'mars-pawai', nama: 'Pawai Terakhir', tujuan: 'Hentikan yang memimpin pawainya', butuh: ['mars-karat', 'mars-bangkai'], bintang: 2, peta: { x: 60, y: 72 },
      bonus: 340, inti: 1, dagangan: ['piring', 'pelat'],
      surat: { untuk: '...', isi: '...', balasan: '...', upah: 170 },
      stage: [
        st({ nama: 'Tangga Marineris', tujuan: 'Turun ke jurang', panjang: 2400, tempat: 'jurang', benih: 141, isi: { drone: 4, penyergap: 3, penembak: 2, puing: 3 }, pola: ['jembatanGantung', 'tebingZigzag', 'lega', 'pawaiKanan', 'tebingBaris', 'lega', 'jembatanGantung', 'tebingZigzag', 'pawaiKiri', 'lega', 'tebingBaris', 'jembatanGantung'], kuat: 2.9, saran: 15 }),
        st({ nama: 'Jembatan Seribu Regu', tujuan: 'Melangkah bareng barisannya', panjang: 2600, tempat: 'jurang', benih: 142, isi: { tameng: 4, toa: 2, turet: 3 }, pola: ['pawaiKiri', 'tebingBaris', 'lega', 'jembatanGantung', 'pawaiSalvo', 'lega', 'tebingZigzag', 'pawaiKanan', 'tebingBaris', 'lega', 'pawaiSalvo', 'jembatanGantung'], kuat: 3, saran: 15, surat: { jarak: 1800, x: 10, y: -5 } }),
        st({ nama: 'Perintah Terakhir', tujuan: 'Kalahkan Radio Komando waktu dia hormat', panjang: 1000, tempat: 'jurang', benih: 143, isi: { tameng: 1, drone: 2 }, pola: ['pawaiKanan', 'jembatanGantung'], kuat: 3, saran: 16, bos: KOMANDO }),
      ],
      tamat: kosong,
    },
    {
      id: 'mars-benteng', nama: 'Bangsal Nol', tujuan: 'Cari siapa yang masih merawat', butuh: ['mars-pawai'], bintang: 3, peta: { x: 66, y: 45 },
      bonus: 380, inti: 1, dagangan: ['gema', 'piring'],
      surat: { untuk: '...', isi: '...', balasan: '...', upah: 180 },
      stage: [
        st({ nama: 'Lorong Seragam', tujuan: 'Jangan percaya yang tergantung', panjang: 2300, tempat: 'benteng', benih: 151, isi: { seragam: 6, laser: 3, turet: 2 }, pola: ['lorongJarum', 'lorongIngat', 'pintuBangsal', 'lega', 'lorongIngat', 'lorongKedip', 'lorongJarum', 'pintuBangsal'], kuat: 3.1, saran: 16 }),
        st({ nama: 'Lampu Berkedip', tujuan: 'Lihat waktu terang, ingat waktu gelap', panjang: 2500, tempat: 'benteng', benih: 152, isi: { seragam: 6, penyergap: 3, toa: 2 }, pola: ['lorongIngat', 'lorongKedip', 'pintuBangsal', 'lorongIngatDua', 'lega', 'lorongKedip', 'lorongIngatDua', 'pintuBangsal', 'lorongIngat'], kuat: 3.2, saran: 17, surat: { jarak: 1700, x: 0, y: -6 } }),
        st({ nama: 'Bangsal Nol', tujuan: 'Tenang, baru tembak Suster Nol', panjang: 900, tempat: 'benteng', benih: 153, isi: { seragam: 2 }, pola: ['lorongJarum', 'lorongKedip'], kuat: 3.2, saran: 17, bos: SUSTER }),
      ],
      tamat: kosong,
    },
    {
      id: 'mars-bos', nama: 'Puncak Olympus', tujuan: 'Kalahkan dua penjaga Suar Mars', bos: true, bintang: 3, peta: { x: 70, y: 16 },
      bonus: 700, inti: 1, dagangan: ['cermin', 'gema'],
      stage: [
        st({ nama: 'Di Atas Badai', tujuan: 'Naik sampai langitnya hitam', panjang: 2200, tempat: 'puncak', benih: 161, isi: { drone: 4, penembak: 2, tameng: 3, nyamuk: 2 }, pola: ['puncakAngin', 'puncakMortir', 'lega', 'puncakTahan', 'antenaBalik', 'gurunBalas', 'lega', 'puncakAngin', 'puncakTahan', 'puncakMortir'], kuat: 3.3, saran: 17 }),
        st({ nama: 'Dua yang Tidak Bicara', tujuan: 'Pancing tembakan Deimos ke Fobos', panjang: 0, tempat: 'puncak', benih: 162, isi: {}, kuat: 3.3, saran: 18, bos: PENJAGA_MARS }),
      ],
      tamat: kosong,
    },
    {
      id: 'mars-senja', nama: 'Senja Biru', tujuan: 'Bagi roti sebelum berangkat', epilog: true, bintang: 1, peta: { x: 88, y: 30 },
      bonus: 300, inti: 0, dagangan: [],
      stage: [st({ nama: 'Senja Biru', tujuan: 'Terbang pelan sampai mataharinya turun', panjang: 1800, tempat: 'gurun', benih: 171, isi: {}, pola: ['gangKiri', 'lega', 'gangKanan', 'lega', 'gangKiri'], kuat: 1, tenang: true, lagu: 'senja' })],
      tamat: kosong,
    },
  ],
  tamatTanpaRekaman: kosong,
};
