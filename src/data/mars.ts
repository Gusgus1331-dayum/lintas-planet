import type { DefPlanet, DefStage } from './tipe.ts';
import { KOMANDO, KOMPOR, PENJAGA_MARS, SUSTER } from './bos.ts';

// Rancangan Mars di docs/MARS.md. Kalimat bertanda (*) adalah petunjuk cerita besar. Jangan diubah tanpa membaca docs/CERITA.md.
// Radio dibaca sambil terbang: paling panjang 70 huruf, satu pikiran per baris. `jarak` 40 sama dengan satu detik.
const st = (s: Omit<DefStage, 'amarah' | 'acuan'>): DefStage => ({ ...s, amarah: true, acuan: 12 });

export const MARS: DefPlanet = {
  id: 'mars', nama: 'Mars', rasa: 'Marah',
  markas: { nama: 'Barak Sumbu', tempat: 'barak', lagu: 'barak', penjual: 'Uni Bara' }, laguKisah: ['bangkai', 'senja'],
  prolog: {
    stage: st({ nama: 'Masuk Atmosfer', tujuan: 'Turun ke Mars', panjang: 900, tempat: 'puncak', benih: 101, isi: { puing: 8 }, kuat: 1.6, tenang: true,
          radio: [
            { jarak: 45, baris: ['Pipit', 'Sayapku bunyi. Nggak apa-apa, itu bunyi yang biasa.'] },
            { jarak: 250, baris: ['Sena', 'Merah semua. Kayak kebakaran, tapi dingin.'] },
            { jarak: 420, baris: ['Pipit', 'Itu gunungnya. Suarnya di pucuk. Kita mulai dari bawah.'] },
            { jarak: 640, baris: ['Pipit', 'Mau langsung ke pucuk juga boleh. Babak belurnya ikut.'] },
          ] }),
    sebelum: [
      ['', 'Mars. Perangnya selesai sebelas tahun lalu. Tidak ada yang memberi tahu tanahnya.'],
      ['Sena', 'Kemarin, Pit. Kemarin dia bisa kirim kabar. Berarti dari dulu juga bisa.'],
      ['Pipit', 'Itu udah tujuh kali kamu bilang. Sejak dari Bulan.'],
      ['Sena', 'Setahun aku nunggu di dermaga bawa roti. Setahun!'],
      ['Pipit', 'Aku tahu. Aku kan diparkir di sebelahmu.'],
      ['Elang', 'Suar Mars ada di puncak Olympus, Nak. Penjaganya dua. Tidak usah diajak mengobrol, nanti kamu lelah.'], // (*)
      ['Sena', 'Ambil Suarnya, terus pergi. Cepet.'],
      ['Pipit', 'Pegangan. Anginnya merah.'],
    ],
    sesudah: [
      ['Pipit', 'Nyampe. Sayapku nyangkut di jemuran serbet.'],
      ['Uni Bara', 'Biarkan saja, serbet Uni banyak. Kamu lah makan?'],
      ['Sena', 'Belum. Aku cari kakakku. Kala, navigator. Harusnya dia lewat sini.'],
      ['Uni Bara', 'Duduk dulu. Kakakmu jauh, nasinya dekat.'],
      ['Sena', 'Banyak banget piringnya, Uni. Buat siapa?'],
      ['Uni Bara', 'Buat pasukan. Perangnya lah selesai, Uni tahu. Tapi kalau besok ada yang pulang, masa ndak ada nasi?'],
      ['Togar', 'Bah, baru sampai kau? Sudah dingin kopiku.'],
      ['Sena', 'Togar? Kamu kan masih di Bumi waktu aku berangkat!'],
      ['Togar', 'Jalan pintas, kawan. Mau tahu lewat mana? Ada harganya. Tiga.'],
      ['Uni Bara', 'Naik ke Olympus lewat gerbang depan. Yang jaga mulutnya besar. Jangan dimasukkan ke hati.'],
      ['Sena', 'Aku orangnya sabar, Uni.'],
      ['Pipit', 'Kucatat, ya.'],
    ],
  },
  level: [
    {
      id: 'mars-gerbang', nama: 'Gerbang Debu', tujuan: 'Tembus gerbang yang dijaga toa', bintang: 1, peta: { x: 18, y: 78 },
      bonus: 260, inti: 1, dagangan: ['radiator', 'saringan'],
      surat: { untuk: 'Rudi, regu dua belas', isi: 'Pintu depan nggak Ibu kunci. Kuncinya macet, dan kamu suka pulang malam.', balasan: 'Rudi sekarang bapak dua anak. Dia pulang malam itu juga. Pintunya tidak dikunci.', upah: 140 },
      stage: [
        st({ nama: 'Pendaratan', tujuan: 'Kenali amarahmu, dan tahu kapan berhenti nembak', panjang: 2000, tempat: 'gurun', benih: 111, isi: { regu: 7, drone: 3, puing: 6, toa: 1 }, pola: ['lega', 'gurunPanggil', 'lega', 'gurunPanggil', 'bukitKiri', 'lega', 'gurunBalas', 'gurunPanggil', 'badaiKiri', 'bukitKanan'], kuat: 2.4, saran: 12,
          masuk: [
            ['Sena', 'Itu bulannya? Gede banget.'],
            ['Pipit', 'Fobos. Tiap tahun makin deket ke Mars. Yang satunya, Deimos, malah makin jauh.'],
            ['Sena', 'Lagi berantem, kali.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Kalau kamu kesel, tembakannya kenceng. Ngindarnya yang berat.'] },
            { jarak: 290, baris: ['Sena', 'Aku nggak kesel.'] },
            { jarak: 410, baris: ['Pipit', 'Iya. Tadi kan misalnya.'] },
            { jarak: 540, baris: ['Jali', 'Woi, Sena! Gue udah di Mars dari kemaren. Lu ke mana aja?'] },
            { jarak: 730, baris: ['Jali', 'Ada kiriman penting. Alamatnya rahasia. Ilang, sih.'] },
            { jarak: 925, baris: ['Pipit', 'Itu badai. Sembunyi di belakang bangkai, di lajur hijau.'] },
            { jarak: 1165, baris: ['Pipit', 'Toa kecil itu duluan. Suaranya bikin panas.'] },
            { jarak: 1380, baris: ['Sena', 'Kapal segini banyak dibiarin aja di sini?'] },
            { jarak: 1560, baris: ['Pipit', 'Perangnya bubar. Yang beres-beres nggak ada.'] },
            { jarak: 1740, baris: ['Sena', 'Aku nggak marah.'] },
            { jarak: 1860, baris: ['Pipit', 'Mesinku panas, lho.'] },
          ] }),
        st({ nama: 'Ladang Ranjau', tujuan: 'Tembak satu, sisanya ikut', panjang: 2300, tempat: 'gurun', benih: 112, isi: { regu: 6, turet: 5, tameng: 3, drone: 2 }, pola: ['ranjauJejer', 'ranjauSerong', 'bukitKiri', 'lega', 'ranjauSerong', 'gurunBalas', 'badaiKanan', 'ranjauSerong', 'bukitKanan', 'ranjauJejer', 'gurunPanggil'], kuat: 2.5, saran: 12, surat: { jarak: 1500, x: -9, y: -4 },
          masuk: [
            ['Togar', 'Lama kali kau. Dua kali aku gulung tikar di sini.'],
            ['Sena', 'Barusan kamu masih di warungnya Uni Bara.'],
            ['Togar', 'Itu tadi, kawan. Ini sekarang.'],
            ['Pipit', 'Depan ranjau semua. Tembak satu dari jauh, tetangganya ikut meledak.'],
          ],
          radio: [
            { jarak: 45, baris: ['Kompor', 'Cek, cek. Satu, dua, cupu!'] },
            { jarak: 190, baris: ['Sena', 'Siapa, tuh?'] },
            { jarak: 310, baris: ['Pipit', 'Yang jaga gerbang. Toanya dipasang di mana-mana.'] },
            { jarak: 580, baris: ['Pipit', 'Badai! Cari lajur hijau, jangan keluar dulu.'] },
            { jarak: 810, baris: ['Kompor', 'Halo, kurir! Itu kapal apa bebek-bebekan?'] },
            { jarak: 990, baris: ['Sena', 'Toanya boleh kutembak, nggak?'] },
            { jarak: 1130, baris: ['Pipit', 'Boleh. Asal jangan sambil teriak.'] },
            { jarak: 1345, baris: ['Pipit', 'Kiri bawah! Ada kantong pos, separuh ketimbun pasir.'] },
            { jarak: 1560, baris: ['Sena', 'Pos zaman perang. Telatnya sebelas tahun.'] },
            { jarak: 1770, baris: ['Kompor', 'Kakaknya kabur, ya? Ups. Toanya masih nyala.'] },
            { jarak: 1960, baris: ['Pipit', 'Dia sengaja, Sena.'] },
            { jarak: 2070, baris: ['Sena', 'Aku tahu!'] },
          ] }),
        st({ nama: 'Toa di Gerbang', tujuan: 'Tembak Kompor waktu dia ambil napas', panjang: 900, tempat: 'gurun', benih: 113, isi: { regu: 2, toa: 2, drone: 1 }, pola: ['gurunPanggil', 'gurunBalas'], kuat: 2.5, saran: 13, bos: KOMPOR,
          masuk: [
            ['', 'Di atas gerbang ada drone kecil. Toanya lebih besar dari badannya.'],
            ['Kompor', 'Selamat datang di Mars! Yang lemah parkir di kiri!'],
            ['Sena', 'Kutembak, ya.'],
            ['Pipit', 'Itu yang dia tunggu. Selama toanya ketutup, tembakanmu mantul.'],
            ['Kompor', 'Jangan bisik-bisik! Gue udah dikasih tahu lu bakal ke sini!'], // (*)
          ],
          radio: [
            { jarak: 45, baris: ['Kompor', 'Mukanya udah merah, tuh! Eh, apa debu, ya?'] },
            { jarak: 250, baris: ['Pipit', 'Jangan dibales. Tarik napas, buang.'] },
            { jarak: 420, baris: ['Sena', 'Udah kubuang. Masih kesel.'] },
            { jarak: 560, baris: ['Kompor', 'Sini, sini! Gue punya pantun, lho!'] },
          ] }),
      ],
      tamat: [
        ['Kompor', 'Oke, oke. Lu sabar juga, ternyata. Dikit.'],
        ['Kompor', 'Dulu gue kerjanya nyemangatin prajurit. Terus prajuritnya pada nggak ada. Toanya nggak ada yang matiin.'],
        ['Sena', 'Siapa yang ngasih tahu kamu soal aku?'],
        ['Kompor', 'Radio. Semalem, jam dua. Katanya bakal ada kurir roti naik kapal kuning, tolong ditahan.'], // (*)
        ['Kompor', 'Orangnya sopan, sih. Ngejeknya inisiatif gue sendiri.'],
        ['Sena', 'Itu Kak Kala. Dia mau ngomong sama toa, tapi nggak mau ngomong sama aku!'],
        ['Pipit', 'Mungkin dia takut kamu kenapa-kenapa.'],
        ['Sena', 'Diem dulu, Pit!'],
        ['Pipit', '...Oke.'],
        ['', 'Gerbangnya terbuka. Di baliknya jalan bercabang dua: hutan antena, dan ladang kapal mati.'],
      ],
    },
    {
      id: 'mars-karat', nama: 'Hutan Karat', tujuan: 'Lewati hutan antena yang masih mendengar', butuh: ['mars-gerbang'], bintang: 2, peta: { x: 38, y: 60 },
      bonus: 280, inti: 0, dagangan: ['gema', 'jangkar'],
      surat: { untuk: 'Operator antena nomor 40', isi: 'Kita belum pernah ketemu. Tapi tiap malam kamu bilang "aman", terus aku bisa tidur. Makasih.', balasan: 'Jam sepuluh malam, radionya bunyi sekali. "Aman."', upah: 150 },
      stage: [
        st({ nama: 'Jalan Daun Besi', tujuan: 'Ikuti jalan pucat di antara antena', panjang: 2300, tempat: 'karat', benih: 121, isi: { regu: 9, penyergap: 3, drone: 2 }, pola: ['karatSinkop', 'antenaDua', 'lega', 'antenaTikung', 'antenaDua', 'lega', 'antenaKejar', 'antenaTikung', 'antenaApit', 'antenaDua'], kuat: 2.6, saran: 13,
          masuk: [
            ['Sena', 'Ini pohon semua?'],
            ['Pipit', 'Antena. Karatnya rontok kayak daun. Dulu dipasang buat nguping musuh.'],
            ['Sena', 'Sekarang nguping siapa?'],
            ['Pipit', 'Yang lewat. Yang lewat cuma kita.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Banyak yang keropos. Kalau udah miring, bentar lagi tumbang.'] },
            { jarak: 290, baris: ['Sena', 'Bagus, ya. Kayak musim gugur di kartu pos.'] },
            { jarak: 480, baris: ['Pipit', 'Sena muji pemandangan. Kucatat juga.'] },
            { jarak: 655, baris: ['Pipit', 'Tumbangnya ngikutin kita. Jangan diem di satu tempat.'] },
            { jarak: 980, baris: ['Dara', 'Kak, ini kukirim pas sarapan. Nyampenya jam berapa?'] },
            { jarak: 1190, baris: ['Sena', 'Pas makan siang, Dar. Bumi jauh banget dari sini.'] },
            { jarak: 1430, baris: ['Dara', 'Lama banget jawabnya! Aku udah mandi dua kali.'] },
            { jarak: 1700, baris: ['Elang', 'Hutan itu tidak perlu didengarkan, Nak. Isinya gema tua.'] }, // (*)
            { jarak: 1980, baris: ['Pipit', 'Jangan lihat, jangan ngobrol, jangan denger. Lengkap.'] },
          ] }),
        st({ nama: 'Antena yang Mendengar', tujuan: 'Diamkan toanya dulu, baru yang lain', panjang: 2500, tempat: 'karat', benih: 122, isi: { regu: 5, toa: 5, penembak: 3, turet: 3 }, pola: ['antenaDua', 'antenaKejar', 'lega', 'antenaApit', 'antenaTikung', 'lega', 'antenaBalik', 'antenaKejar', 'antenaApit', 'antenaTikung', 'antenaBalik'], kuat: 2.7, saran: 14, surat: { jarak: 1700, x: 9, y: 3 },
          masuk: [
            ['Togar', 'Di hutan ini jangan kau sebut harga keras-keras.'],
            ['', 'Dari puluhan antena, pelan-pelan, suara Togar menyahut. "Harga. Harga. Harga."'],
            ['Sena', 'Mereka ngerekam?'],
            ['Pipit', 'Semua yang lewat di udara. Dari zaman perang sampai barusan.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Toanya duluan. Makin lama dia hidup, makin kamu emosi.'] },
            { jarak: 290, baris: ['Komando', 'REGU DUA BELAS, JANGAN PULANG DULU.'] },
            { jarak: 510, baris: ['Sena', 'Itu siaran kapan?'] },
            { jarak: 640, baris: ['Pipit', 'Sebelas tahun lalu. Tiangnya masih kepikiran.'] },
            { jarak: 850, baris: ['Uni Bara', '"Makan siang siap. Seribu porsi. Jangan rebutan."'] },
            { jarak: 1080, baris: ['Sena', 'Itu Uni Bara. Suaranya lebih muda.'] },
            { jarak: 1270, baris: ['Pipit', 'Aneh. Antena sehutan nengoknya ke arah kita semua.'] }, // (*)
            { jarak: 1530, baris: ['Pipit', 'Kanan atas! Ada kantong pos nyangkut di dahan.'] },
            { jarak: 1800, baris: ['Kala', '"Namanya Sena. Dia pasti marah."'] },
            { jarak: 2030, baris: ['Sena', 'Pit. Itu... barusan siapa?'] },
            { jarak: 2180, baris: ['Pipit', 'Rekamannya kepotong. Sisanya di antena yang paling tua.'] },
          ] }),
        st({ nama: 'Yang Paling Lama Berdiri', tujuan: 'Cari antena yang paling tua', panjang: 2600, tempat: 'karat', benih: 123, isi: { regu: 8, tameng: 4, penyergap: 3 }, pola: ['antenaTikung', 'antenaBalik', 'lega', 'antenaApit', 'karatSinkop', 'lega', 'antenaKejar', 'antenaBalik', 'lega', 'antenaTikung', 'antenaApit', 'antenaBalik'], kuat: 2.8, saran: 14,
          masuk: [
            ['Sena', 'Yang paling tua yang mana?'],
            ['Pipit', 'Yang di ujung. Yang lain udah pada miring, dia doang yang lurus.'],
          ],
          radio: [
            { jarak: 45, baris: ['Sena', 'Lewat tengah aja. Biar cepet.'] },
            { jarak: 185, baris: ['Pipit', 'Di tengah antenanya paling banyak, Sena.'] },
            { jarak: 360, baris: ['Sena', 'Biar cepet.'] },
            { jarak: 640, baris: ['Mbok Obeng', 'Le, pasirnya dikeluarin tiap malam. Kayak nyuci beras.'] },
            { jarak: 900, baris: ['Sena', 'Mbok nyambung dari mana, coba?'] },
            { jarak: 1060, baris: ['Pipit', 'Dari dapur. Ada bunyi wajannya.'] },
            { jarak: 1270, baris: ['Sena', 'Kalau itu beneran dia, aku mau tanya satu hal.'] },
            { jarak: 1480, baris: ['Pipit', 'Yang mana? Kemarin daftarnya ada empat belas.'] },
            { jarak: 1690, baris: ['Sena', 'Kenapa semua orang boleh denger, aku nggak.'] },
            { jarak: 1960, baris: ['Pipit', 'Itu antenanya. Masih berdiri. Masih dengerin.'] },
            { jarak: 2240, baris: ['Pipit', 'Pelan-pelan. Jangan sampai dia ikut tumbang.'] },
          ] }),
      ],
      tamat: [
        ['Kala', '"Namanya Sena. Dia pasti marah. Jangan dilawan marahnya, tutup aja jalannya."'],
        ['Kala', '"Kalau dia nanya aku di mana, bilang nggak tahu. Tolong, ya."'],
        ['Sena', 'Ini rekaman kapan?'],
        ['Pipit', 'Semalam. Jam dua.'], // (*)
        ['Sena', 'Semalam aku tidur di barak! Dia tinggal ketuk jendela!'], // (*)
        ['Pipit', 'Mungkin dia nggak bisa.'],
        ['Sena', 'Kamu belain dia terus! Kamu tuh di pihak siapa, sih?'],
        ['Pipit', 'Aku kapalmu.'],
        ['Sena', '...Jalan aja.'],
        ['', 'Antena tertua mengulang satu kalimat sampai malam. "Aku kapalmu. Aku kapalmu."'],
      ],
    },
    {
      id: 'mars-bangkai', nama: 'Ladang Bangkai', tujuan: 'Lompat dari bangkai ke bangkai', butuh: ['mars-gerbang'], bintang: 2, peta: { x: 40, y: 82 },
      bonus: 280, inti: 0, dagangan: ['sumbu', 'saringan'],
      surat: { untuk: 'Dimas, bengkel lambung', isi: 'Utangku dua puluh ribu belum kubayar. Kamu jangan mati dulu.', balasan: 'Dimas masih hidup. Uangnya dia bingkai, tidak dibelanjakan.', upah: 150 },
      pilihan: { id: 'jali', sebelum: 2, tanya: 'Mesin Jali mati di jalur pawai. Barisannya sebentar lagi lewat.', opsi: [
        { id: 'tolong', nama: 'Tolong Jali', risiko: 'Pipit yang nahan barisannya. Kamu lanjut dengan nyawa separuh.', nyawa: 0.5, akibat: [
            ['Jali', 'Pelan-pelan nariknya! Cat baru itu!'],
            ['Pipit', 'Berat banget. Kamu ngangkut apa, sih?'],
            ['Jali', 'Paket. ...Kulkas.'],
            ['Sena', 'Pegangan. Barisannya udah kelihatan.'],
            ['Jali', '...Makasih. Jangan bilang siapa-siapa.'],
          ], tamat: [
            ['Jali', 'Mesin gue nyala lagi. Gue duluan, ya. Kulkasnya titip salam.'],
            ['Jali', 'Eh, Sena. Merkurius, sisi terangnya nggak main-main. Serius gue.'],
            ['Jali', 'Kalau lu butuh apa-apa, cari orang lain dulu. Kalau nggak ada, baru gue.'],
            ['Pipit', 'Itu Jali bilang makasih. Pakai bahasa Jali.'],
          ] },
        { id: 'kejar', nama: 'Kejar Suarnya', risiko: 'Kapalmu utuh. Jali keluar sendiri, dan dia bakal ingat.', akibat: [
            ['Jali', 'Iya, sana. Gue juga bakal gitu, kok.'],
            ['Pipit', 'Dia bohong.'],
            ['Sena', 'Aku tahu.'],
            ['Jali', 'Gue masih denger, woi. Radionya nyala.'],
          ], tamat: [
            ['', 'Di jalur pawai tinggal bekas seretan dan sedikit cat biru. Kapalnya sudah tidak ada.'],
            ['Pipit', 'Dia keluar sendiri. Kapalnya diseret sampai ke tepi.'],
            ['Sena', 'Radionya?'],
            ['Pipit', 'Nyala. Dianya yang nggak ngomong.'],
          ] },
      ] },
      stage: [
        st({ nama: 'Semua Menghadap Depan', tujuan: 'Lewati ladang kapal mati', panjang: 2300, tempat: 'bangkai', benih: 131, isi: { regu: 6, puing: 10, seragam: 4, turet: 3 }, pola: ['badaiKiri', 'lega', 'badaiKanan', 'runtuhPindah', 'lega', 'badaiRuntuh', 'runtuhPindah'], kuat: 2.6, saran: 13,
          masuk: [
            ['Sena', 'Ini semua kapal perang?'],
            ['Pipit', 'Kapal perang, kapal angkut, kapal dapur. Ratusan. Nggak ada yang balik badan.'],
            ['Sena', 'Mereka ngadep ke mana?'],
            ['Pipit', 'Ke puncak. Ke Suarnya.'], // (*)
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Badai dari depan. Sembunyi di belakang bangkai, lajur hijau.'] },
            { jarak: 320, baris: ['Sena', 'Kak Kala lewat sini. Terus nggak bilang apa-apa.'] },
            { jarak: 530, baris: ['Pipit', 'Kamu marah ke dia, atau ke aku?'] },
            { jarak: 690, baris: ['Sena', 'Aku NGGAK marah!'] },
            { jarak: 810, baris: ['Pipit', '...Ya udah. Mesinku aja yang marah.'] },
            { jarak: 1030, baris: ['Pipit', 'Di bangkai itu ada goresan cat kuning. Persis warnaku.'] }, // (*)
            { jarak: 1240, baris: ['Sena', 'Kuning kan banyak, Pit.'] },
            { jarak: 1380, baris: ['Pipit', 'Kuning begini cuma satu kaleng. Mbok yang nyampur.'] }, // (*)
            { jarak: 1600, baris: ['Jali', 'Sena? Lu di mana? ...Nanya doang.'] },
            { jarak: 1770, baris: ['Pipit', 'Jali nanya tanpa ngeledek. Ada yang nggak beres.'] },
            { jarak: 1970, baris: ['Jali', 'Mesin gue sehat! Cuma... batuk dikit.'] },
          ] }),
        st({ nama: 'Badai Bergelombang', tujuan: 'Pindah tempat sembunyi sebelum roboh', panjang: 2500, tempat: 'bangkai', benih: 132, isi: { regu: 7, drone: 3, penembak: 3, puing: 5 }, pola: ['badaiRuntuh', 'lega', 'badaiRuntuhBalik', 'runtuhPindah', 'badaiLompat', 'badaiRuntuh'], kuat: 2.7, saran: 14, surat: { jarak: 1600, x: -10, y: 5 },
          masuk: [
            ['Togar', 'Bangkai yang sudah kena badai jangan kau tunggui. Roboh dia. Nasihat gratis, jangan bilang orang.'],
            ['Sena', 'Kok kamu selalu sampai duluan, sih?'],
            ['Togar', 'Karena aku tak singgah buat marah-marah, kawan.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Badainya dua kali. Habis yang pertama, langsung pindah.'] },
            { jarak: 300, baris: ['Sena', 'Seragamnya masih duduk di kokpit. Orangnya nggak ada.'] },
            { jarak: 510, baris: ['Pipit', 'Ada catatan kapten di dalamnya. Nanti kubacain.'] },
            { jarak: 705, baris: ['Pipit', 'Badai lagi! Kanan dulu, terus pindah ke kiri.'] },
            { jarak: 980, baris: ['Jali', 'Woi. Ada yang mau lewat jalur pawai, nggak? Iseng aja.'] },
            { jarak: 1210, baris: ['Pipit', 'Jali. Kamu di mana?'] },
            { jarak: 1430, baris: ['Pipit', 'Kiri atas! Kantong pos, nyangkut di sayap bangkai.'] },
            { jarak: 1660, baris: ['Jali', 'Di jalur pawai. Mesin gue mati. Gue NGGAK minta tolong, ya.'] },
            { jarak: 1920, baris: ['Sena', 'Suarnya udah kelihatan dari sini, Pit.'] },
            { jarak: 2110, baris: ['Pipit', 'Iya. Asap kapalnya Jali juga.'] },
          ] }),
        st({ nama: 'Asap Biru', tujuan: 'Keluar sebelum pawainya sampai', panjang: 2200, tempat: 'bangkai', benih: 133, isi: { regu: 5, seragam: 6, tameng: 3, puing: 4 }, pola: ['runtuhPindah', 'badaiLompat', 'runtuhPindah', 'badaiRuntuhBalik', 'badaiKiri', 'pawaiKanan'], kuat: 2.6, saran: 14,
          masuk: [
            ['Pipit', 'Kedengeran, nggak? Seribu pasang kaki, langkahnya bareng semua.'],
            ['Sena', 'Kita keluar sebelum mereka sampai.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Badai di depan, pawai di belakang. Pilihannya enak semua.'] },
            { jarak: 310, baris: ['Komando', 'LANGKAH KE-600 JUTA. TETAP RAPI.'] },
            { jarak: 560, baris: ['Sena', 'Mesin semua, ya. Nggak ada orangnya.'] },
            { jarak: 930, baris: ['Pipit', 'Keburu nyampe! Masuk barisannya, ikut jalan ke kanan.'] },
            { jarak: 1220, baris: ['Sena', 'Mereka nggak nengok. Kita dikira temennya.'] },
            { jarak: 1420, baris: ['Pipit', 'Ya kita ikut baris. Masa diusir.'] },
            { jarak: 1690, baris: ['Uni Bara', 'Sena, nasinya Uni tutup piring dulu. Hati-hati, ya.'] },
            { jarak: 1920, baris: ['Sena', 'Kok dia tahu kita belum makan.'] },
          ] }),
      ],
      tamat: [
        ['Pipit', 'Catatan kaptennya tadi. Halaman terakhir, hari terakhir perang.'],
        ['Pipit', '"Kami disuruh menembak apa saja yang datang ke Suar. Yang datang banyak sekali. Tidak satu pun membalas."'], // (*)
        ['Sena', 'Musuh macam apa yang nggak nembak balik?'],
        ['Pipit', 'Nggak ditulis. Bawahnya cuma tanda tangan, sama bekas kopi.'],
      ],
    },
    {
      id: 'mars-pawai', nama: 'Pawai Terakhir', tujuan: 'Antar surat ke yang memimpin pawai', butuh: ['mars-karat', 'mars-bangkai'], bintang: 2, peta: { x: 60, y: 72 },
      bonus: 340, inti: 1, dagangan: ['piring', 'pelat'],
      surat: { untuk: 'Nining, jendela di jembatan timur', isi: 'Kalau kamu mau, pasang pita biru waktu pawai lewat. Kalau nggak, nggak apa-apa.', balasan: 'Nining sudah lama menikah dengan orang lain. Besoknya ada pita biru di jendelanya, sehari saja.', upah: 170 },
      stage: [
        st({ nama: 'Tangga Marineris', tujuan: 'Turun ke jurang', panjang: 2400, tempat: 'jurang', benih: 141, isi: { regu: 7, drone: 2, penyergap: 2, penembak: 3, puing: 3 }, pola: ['jembatanGantung', 'tebingZigzag', 'lega', 'pawaiKanan', 'tebingBaris', 'lega', 'jembatanGantung', 'tebingZigzag', 'pawaiKiri', 'lega', 'tebingBaris', 'jembatanGantung'], kuat: 2.9, saran: 15,
          masuk: [
            ['Uni Bara', 'Sena, kamu kan tukang pos. Titip satu surat, boleh? Untuk yang memimpin pawai itu.'],
            ['Sena', 'Isinya apa, Uni?'],
            ['Uni Bara', 'Satu baris saja. Sudah sembilan kali Uni antar sendiri. Dia cuma mau terima yang ada cap posnya.'],
            ['Pipit', 'Cap pos kita punya. Kebetulan bisa nembak juga.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Jurangnya dalem. Kalau jatuh, sempat makan siang dulu.'] },
            { jarak: 260, baris: ['Pipit', 'Jembatannya selang-seling. Naik, turun, naik lagi.'] },
            { jarak: 510, baris: ['Komando', 'REGU SATU SAMPAI SERIBU. MAJU JALAN.'] },
            { jarak: 760, baris: ['Sena', 'Musuhnya di mana?'] },
            { jarak: 900, baris: ['Pipit', 'Udah pulang. Sebelas tahun lalu.'] },
            { jarak: 1100, baris: ['Sena', 'Nggak ada yang bilang ke mereka?'] },
            { jarak: 1290, baris: ['Pipit', 'Mungkin semua orang kira udah ada yang bilang.'] },
            { jarak: 1540, baris: ['Komando', 'JANGAN BERHENTI SEBELUM MENANG.'] },
            { jarak: 1790, baris: ['Uni Bara', 'Tiap sore lewat depan warung. Uni lambaikan serbet saja.'] },
            { jarak: 2060, baris: ['Sena', 'Sebelas tahun, Pit. Masa nggak ada yang ngomong.'] },
          ] }),
        st({ nama: 'Jembatan Seribu Regu', tujuan: 'Melangkah bareng barisannya', panjang: 2600, tempat: 'jurang', benih: 142, isi: { regu: 9, tameng: 4, toa: 2, turet: 3 }, pola: ['pawaiKiri', 'tebingBaris', 'lega', 'jembatanGantung', 'pawaiSalvo', 'lega', 'tebingZigzag', 'pawaiKanan', 'tebingBaris', 'lega', 'pawaiSalvo', 'jembatanGantung'], kuat: 3, saran: 15, surat: { jarak: 1800, x: 10, y: -5 },
          masuk: [
            ['Sena', 'Kompor udah tahu kita bakal datang. Pasti ada yang ngelapor.'],
            ['Togar', 'Jangan kau lihat aku begitu. Tukang lapor itu digaji, kawan. Aku mana ada.'],
            ['Pipit', 'Yang selalu duluan kan cuma kamu, Togar.'],
            ['Togar', 'Duluan itu rajin namanya. Sudah, masuk barisan sana. Ikut langkahnya.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Barisannya ke kiri. Kita di tengahnya, ikut melangkah.'] },
            { jarak: 310, baris: ['Sena', 'Tinggal bilang doang, kan? Perangnya selesai. Susah amat.'] },
            { jarak: 560, baris: ['Pipit', 'Kala juga gitu, kali. Bingung mulai ngomong dari mana.'] },
            { jarak: 800, baris: ['Sena', 'Jangan bawa-bawa Kak Kala.'] },
            { jarak: 950, baris: ['Pipit', 'Aku cuma bilang...'] },
            { jarak: 1060, baris: ['Sena', 'Tahu apa kamu? Kamu tuh cuma kapal!'] },
            { jarak: 1400, baris: ['Pipit', 'Depan kosong. Lurus aja.'] },
            { jarak: 1640, baris: ['Pipit', 'Kanan bawah. Kantong pos.'] },
            { jarak: 1880, baris: ['Sena', 'Biasanya kamu pakai bercanda.'] },
            { jarak: 2070, baris: ['Pipit', 'Lagi hemat.'] },
            { jarak: 2250, baris: ['Sena', '...Pit.'] },
            { jarak: 2370, baris: ['Pipit', 'Ada tameng di depan.'] },
          ] }),
        st({ nama: 'Perintah Terakhir', tujuan: 'Serang Radio Komando waktu dia hormat', panjang: 1000, tempat: 'jurang', benih: 143, isi: { regu: 2, tameng: 1, drone: 1 }, pola: ['pawaiKanan', 'jembatanGantung'], kuat: 3, saran: 16, bos: KOMANDO,
          masuk: [
            ['Komando', 'KAPAL KUNING. SUDAH DILAPORKAN TADI MALAM. DILARANG NAIK KE PUNCAK.'], // (*)
            ['Sena', 'Pak, ada surat.'],
            ['Komando', 'SURAT DITERIMA SETELAH PERANG SELESAI.'],
            ['Sena', 'Isinya itu, Pak. Perangnya udah selesai.'],
            ['Komando', 'SURAT DITERIMA SETELAH PERANG SELESAI.'],
            ['Pipit', 'Pelat depannya tebal. Kebuka waktu dia hormat.'],
          ],
          radio: [
            { jarak: 45, baris: ['Komando', 'PERHATIAN. MUSUH DATANG KALAU LAMPU DINYALAKAN.'] }, // (*)
            { jarak: 330, baris: ['Sena', 'Lampu apa?'] },
            { jarak: 440, baris: ['Komando', 'PERTANYAAN DITOLAK.'] },
            { jarak: 630, baris: ['Pipit', 'Tiap habis baris dia berhenti, terus hormat. Tunggu itu.'] },
          ] }),
      ],
      tamat: [
        ['Komando', 'DIBACAKAN. "PERANGNYA SUDAH SELESAI. PULANGLAH. NASINYA DINGIN."'],
        ['Komando', 'CAP POS: SAH. ISI SURAT: ...SAH.'],
        ['Komando', 'REGU SATU SAMPAI SERIBU. BUBAR, JALAN. HATI-HATI DI JALAN.'],
        ['', 'Malam itu seribu mesin mengantre di Barak Sumbu. Tidak satu pun bisa makan. Uni Bara tetap membagikan piringnya.'],
        ['Uni Bara', 'Sebelas tahun Uni masak seribu porsi. Baru kali ini piringnya habis.'],
        ['Sena', 'Satu baris doang, Pit. Dari dulu cuma butuh satu baris.'],
        ['Pipit', 'Iya.'],
        ['Sena', 'Soal yang di jembatan tadi...'],
        ['Pipit', 'Bangsal Nol ada di dalam gunung. Berangkatnya pagi aja.'],
      ],
    },
    {
      id: 'mars-benteng', nama: 'Bangsal Nol', tujuan: 'Cari siapa yang masih jaga malam di dalam gunung', butuh: ['mars-pawai'], bintang: 3, peta: { x: 66, y: 45 },
      bonus: 380, inti: 1, dagangan: ['gema', 'piring'],
      surat: { untuk: 'Ayah, ranjang nomor tujuh', isi: 'Gigiku copot dua. Yang satu kusimpan, biar Ayah bisa lihat.', balasan: 'Ayahnya masih hidup. Anaknya sekarang dokter gigi. Giginya masih ada, di stoples yang sama.', upah: 180 },
      stage: [
        st({ nama: 'Lorong Seragam', tujuan: 'Jangan percaya yang tergantung', panjang: 2300, tempat: 'benteng', benih: 151, isi: { regu: 5, seragam: 6, laser: 3, turet: 3 }, pola: ['lorongJarum', 'lorongIngat', 'pintuBangsal', 'lega', 'lorongIngat', 'lorongKedip', 'lorongJarum', 'pintuBangsal'], kuat: 3.1, saran: 16,
          masuk: [
            ['Sena', 'Ini rumah sakit?'],
            ['Pipit', 'Bangsal tentara. Kosong sebelas tahun.'],
            ['', 'Seragam masih tergantung di sepanjang lorong. Satu ayunannya belum berhenti.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Seragamnya hilang, muncul, hilang. Tiap muncul makin deket.'] },
            { jarak: 330, baris: ['Suster', 'Selamat malam. Jam besuknya sudah lewat, ya.'] },
            { jarak: 640, baris: ['Sena', 'Pit, kamu denger itu?'] },
            { jarak: 780, baris: ['Pipit', 'Denger.'] },
            { jarak: 890, baris: ['Sena', 'Terus?'] },
            { jarak: 980, baris: ['Pipit', 'Terus aku nggak suka.'] },
            { jarak: 1240, baris: ['Suster', 'Kasur nomor dua belas sudah Suster hangatkan.'] },
            { jarak: 1560, baris: ['Pipit', 'Kiri kosong. Kanan kosong. ...Tadi kiri ada isinya.'] },
            { jarak: 1850, baris: ['Sena', 'Ngomong terus, Pit. Jangan diem.'] },
            { jarak: 2040, baris: ['Pipit', 'Kemarin aku disuruh diem.'] },
          ] }),
        st({ nama: 'Lampu Berkedip', tujuan: 'Lihat waktu terang, ingat waktu gelap', panjang: 2500, tempat: 'benteng', benih: 152, isi: { regu: 6, seragam: 6, penyergap: 2, toa: 2 }, pola: ['lorongIngat', 'lorongKedip', 'pintuBangsal', 'lorongIngatDua', 'lega', 'lorongKedip', 'lorongIngatDua', 'pintuBangsal', 'lorongIngat'], kuat: 3.2, saran: 17, surat: { jarak: 1700, x: 0, y: -6 },
          masuk: [
            ['Togar', 'Cepat kau belanja. Aku tak betah di sini. Tadi ada yang ngukur suhu badanku.'],
            ['Sena', 'Siapa?'],
            ['Togar', 'Itu dia. Tak ada siapa-siapa.'],
            ['Togar', 'Eh. Kalau ada yang tanya-tanya soal kapalmu, jangan kau jawab. Yang ini bukan jualan.'], // (*)
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Lampunya mau mati. Ingat letak barangnya.'] },
            { jarak: 320, baris: ['Suster', 'Siapa yang belum minum obat? Ayo, angkat tangan.'] },
            { jarak: 640, baris: ['Sena', 'Ada yang ngangkat tangan, Pit.'] },
            { jarak: 830, baris: ['Pipit', 'Itu lengan baju. ...Semoga.'] },
            { jarak: 1050, baris: ['Suster', 'Pasien barunya bicara keras. Demam, ya?'] },
            { jarak: 1340, baris: ['Pipit', 'Dia denger kamu. Kalau kamu kesel, dia makin deket.'] },
            { jarak: 1590, baris: ['Pipit', 'Bawah, di tengah. Kantong posnya di lantai.'] },
            { jarak: 1820, baris: ['Sena', 'Aku nggak kesel. Aku takut.'] },
            { jarak: 2000, baris: ['Pipit', 'Ya udah. Aku juga.'] },
            { jarak: 2150, baris: ['Sena', 'Kapal bisa takut?'] },
            { jarak: 2280, baris: ['Pipit', 'Cuma kapal juga bisa.'] },
          ] }),
        st({ nama: 'Bangsal Nol', tujuan: 'Tenangkan diri dulu, baru tembak Suster Nol', panjang: 900, tempat: 'benteng', benih: 153, isi: { regu: 1, seragam: 2 }, pola: ['lorongJarum', 'lorongKedip'], kuat: 3.2, saran: 17, bos: SUSTER,
          masuk: [
            ['Suster', 'Nah, ini pasiennya. Kok datangnya naik kasur kuning?'],
            ['Sena', 'Ini kapal, Sus.'],
            ['Suster', 'Iya, iya. Kita rebahan dulu, ya. Satu pasien marah, satu lagi masih tidur.'], // (*)
            ['Sena', 'Yang tidur siapa?'],
            ['Pipit', 'Aku, kali. Dari tadi pengin tidur.'], // (*)
            ['Pipit', 'Dia ngejar yang gelisah. Tenang dulu, baru tembak.'],
          ],
          radio: [
            { jarak: 45, baris: ['Suster', 'Tidak sakit, kok. Cuma jarum.'] },
            { jarak: 310, baris: ['Suster', 'Lampunya Suster matikan, ya. Biar bisa bobok.'] },
            { jarak: 620, baris: ['Pipit', 'Napas, Sena. Pelan. Kayak Mbok niup kopi.'] },
          ] }),
      ],
      tamat: [
        ['Suster', 'Tidak ada yang sakit lagi? Bajunya masih digantung semua.'],
        ['Sena', 'Orangnya udah pulang, Sus. Bajunya ketinggalan.'],
        ['Suster', 'Oh. Syukurlah. Tadi malam ada titipan pesan lewat radio. Suster putar, ya.'],
        ['Kala', '"Nanti ada yang datang marah-marah. Itu adikku. Yang kena semprot kapalnya, padahal salahnya di aku."'], // (*)
        ['Kala', '"Tolong ditenangin. Terus suruh dia pulang."'],
        ['Sena', '...Dia tahu dari mana aku marah ke kamu?'],
        ['Pipit', 'Nebak, kali. Dia kan kakakmu.'], // (*)
        ['Suster', 'Setahun lalu dia duduk di kasur ini. Tangannya gemetar. Makan roti sudah dingin, tapi dihabiskan.'], // (*)
        ['Suster', 'Rotinya dari adiknya, katanya.'], // (*)
        ['Pipit', 'Roti yang mana, Sena?'],
        ['Sena', '...Nggak tahu. Ayo naik.'], // (*)
        ['Suster', 'Lampunya tolong dimatikan, ya. Suster mau tidur sebentar.'],
        ['', 'Sena mematikan lampu bangsal satu-satu. Lama. Pipit menunggu di pintu.'],
      ],
    },
    {
      id: 'mars-bos', nama: 'Puncak Olympus', tujuan: 'Kalahkan dua penjaga Suar Mars', bos: true, bintang: 3, peta: { x: 70, y: 16 },
      bonus: 700, inti: 1, dagangan: ['cermin', 'gema'],
      stage: [
        st({ nama: 'Di Atas Badai', tujuan: 'Naik sampai langitnya hitam', panjang: 2200, tempat: 'puncak', benih: 161, isi: { regu: 7, drone: 3, penembak: 2, tameng: 3 }, pola: ['puncakAngin', 'puncakMortir', 'lega', 'puncakTahan', 'antenaBalik', 'gurunBalas', 'lega', 'puncakAngin', 'puncakTahan', 'puncakMortir'], kuat: 3.3, saran: 17,
          masuk: [
            ['Pipit', 'Badainya di bawah kita semua. Di atas tinggal bintang.'],
            ['Sena', 'Sama dua orang itu.'],
            ['Pipit', 'Mereka lagi ngobrol?'],
            ['Sena', 'Kayaknya udah lama nggak.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Anginnya nggak jelas maunya apa. Tahan aja di tengah.'] },
            { jarak: 290, baris: ['Elang', 'Bagus, Nak. Kapalnya masih kuat sampai puncak?'] }, // (*)
            { jarak: 560, baris: ['Sena', 'Dia nanyain kamu terus, Pit.'] },
            { jarak: 740, baris: ['Pipit', 'Kamu nggak ditanyain. Kucatat juga.'] },
            { jarak: 960, baris: ['Fobos', 'Deimos! Ada tamu! Geser, dong!'] },
            { jarak: 1150, baris: ['Deimos', 'Kamu yang geser.'] },
            { jarak: 1330, baris: ['Fobos', 'Bilang ke dia, tadi aku udah geser.'] },
            { jarak: 1540, baris: ['Sena', 'Bilang ke siapa? Kalian sebelahan!'] },
            { jarak: 1760, baris: ['Pipit', 'Sebelas tahun diem-dieman. Kamu baru setahun.'] },
            { jarak: 1990, baris: ['Sena', 'Beda.'] },
          ] }),
        st({ nama: 'Dua yang Tidak Bicara', tujuan: 'Pancing tembakan Deimos ke Fobos', panjang: 0, tempat: 'puncak', benih: 162, isi: {}, kuat: 3.3, saran: 18, bos: PENJAGA_MARS,
          masuk: [
            ['Fobos', 'Kurir pos. Kapal kecil. Marah-marah. Cocok sama ceritanya.'], // (*)
            ['Sena', 'Cerita siapa?'],
            ['Deimos', 'Tolong bilang ke dia, jangan banyak bicara.'],
            ['Fobos', 'Tolong bilang ke DIA, aku denger.'],
            ['Sena', 'Aku nganter surat, bukan nganter omongan!'],
            ['Sena', 'Kok mereka selalu tahu, ya?'], // (*)
            ['Pipit', 'Kabarnya selalu nyampe duluan. Padahal kita udah ngebut.'], // (*)
            ['Pipit', 'Pancing yang jauh biar nembak yang deket. Mereka nggak kompak.'],
          ] }),
      ],
      tamat: [
        ['Fobos', 'Sebelas tahun lalu kamu nembak aku. Nggak pernah bilang kenapa.'],
        ['Deimos', 'Disuruh Dewan. Lalu dibatalkan. Tembakannya sudah telanjur lepas.'], // (*)
        ['Deimos', 'Jadi aku teriak. Geser.'],
        ['Fobos', '...Kukira kamu lagi ngomel, kayak biasa.'],
        ['Deimos', 'Aku menunggu kamu tanya.'],
        ['Fobos', 'Aku nunggu kamu cerita!'],
        ['Sena', 'Sebelas tahun? Padahal kalian sebelahan?'],
        ['Pipit', 'Sena.'],
        ['Sena', '...Iya. Aku denger.'],
        ['', 'Suar Mars menyala. Fobos geser sedikit. Deimos duduk di sebelahnya.'],
        ['Sena', 'Orang yang cerita soal aku ke kalian. Dia di mana sekarang?'],
        ['Fobos', 'Nggak bilang. Suaranya capek. Sinyalnya kenceng banget, kayak dari depan pintu.'], // (*)
        ['Elang', 'Dua, Nak. Bagus. Kapalnya masih utuh, kan?'], // (*)
        ['Sena', 'Namanya Pipit.'],
      ],
    },
    {
      id: 'mars-senja', nama: 'Senja Biru', tujuan: 'Bagi roti sebelum berangkat', epilog: true, bintang: 1, peta: { x: 88, y: 30 },
      bonus: 300, inti: 0, dagangan: [],
      stage: [st({ nama: 'Senja Biru', tujuan: 'Terbang pelan sampai mataharinya turun', panjang: 1800, tempat: 'gurun', benih: 171, isi: {}, pola: ['gangKiri', 'lega', 'gangKanan', 'lega', 'gangKiri'], kuat: 1, tenang: true, lagu: 'senja',
          masuk: [
            ['Pipit', 'Mataharinya turun. Kok biru?'],
            ['Sena', 'Gara-gara debunya, kata Uni Bara. Siangnya merah, sorenya biru. Kebalik sama di rumah.'],
            ['Pipit', 'Muter sekali, ya. Habis itu berangkat.'],
          ],
          radio: [
            { jarak: 60, baris: ['Uni Bara', 'Rotinya Uni hangatkan lagi. Biar ndak keras.'] },
            { jarak: 330, baris: ['Fobos', 'Woi, kurir! Kelihatan dari atas! Dadah!'] },
            { jarak: 540, baris: ['Deimos', 'Tanganmu kena mukaku.'] },
            { jarak: 730, baris: ['Fobos', 'Ya geser, dong.'] },
            { jarak: 870, baris: ['Deimos', '...Iya.'] },
            { jarak: 1070, baris: ['Sena', 'Pit, kamu nggak ngomong dari tadi.'] },
            { jarak: 1260, baris: ['Pipit', 'Lagi lihat. Jarang-jarang ada biru di sini.'] },
            { jarak: 1480, baris: ['Sena', 'Habis ini berhenti bentar, ya. Aku mau ngomong.'] },
          ] })],
      tamat: [
        ['Sena', 'Pit. Soal yang di jembatan.'],
        ['Pipit', 'Jembatannya panjang. Yang mana?'],
        ['Sena', 'Yang aku bilang kamu cuma kapal.'],
        ['Pipit', 'Aku emang kapal.'],
        ['Sena', 'Cuma-nya, Pit. Maaf.'],
        ['Pipit', 'Empat kali kamu bentak aku di sini. Yang itu lumayan sakit.'],
        ['Sena', 'Aku marahnya ke Kak Kala.'],
        ['Pipit', 'Aku tahu. Tapi yang ada di sini aku.'], // (*)
        ['', 'Sena mengeluarkan roti yang satu lagi, yang biasanya cuma disimpan. Dia membelahnya dua.'],
        ['Sena', 'Nih. Setengah buat kamu.'],
        ['Pipit', 'Itu kan jatah Kala. Lagian aku kapal. Makannya gimana?'],
        ['Sena', 'Kutaruh di dasbor. Dia telat terus. Kamu nggak pernah.'], // (*)
        ['Pipit', '...Isinya kelapa, ya?'], // (*)
        ['Sena', 'Kok tahu?'],
        ['Pipit', 'Nebak.'],
        ['Dara', 'Kak Sena! Suar yang kedua kelihatan dari atap! Kecil, merah, kayak jerawat!'],
        ['Dara', 'Di lampu jalan banyak laron lagi. Kata Ibu, tanda mau hujan.'], // (*)
        ['Sena', 'Kata Deimos, Kak Kala lanjut ke Merkurius. Di sana nggak ada yang jaga.'],
        ['Pipit', 'Berarti nggak ada yang nahan kita.'],
        ['Sena', 'Nggak ada yang nahan dia juga.'], // (*)
        ['', 'Akhir babak kedua: Mars. Berikutnya, Merkurius.'],
      ],
    },
  ],
  tamatTanpaRekaman: [
    ['Fobos', 'Menang, sih. Tapi kamu belum tahu siapa yang kamu kejar.'],
    ['Deimos', 'Jejaknya ada di bawah. Cari dulu.'],
    ['', 'Suar Mars menyala. Dua penjaga itu masih duduk saling membelakangi.'],
    ['Pipit', 'Rekaman Kala di sini belum ketemu semua, Sena.'],
  ],
};
