import type { DefPlanet } from './tipe.ts';
import { PANEN, PURNAMA, SIPIR } from './bos.ts';

// Kalimat bertanda (*) adalah petunjuk cerita besar. Jangan diubah tanpa membaca docs/CERITA.md.
// Radio dibaca sambil terbang: paling panjang 70 huruf, satu pikiran per baris. `jarak` 40 sama dengan satu detik.
export const BUMI: DefPlanet = {
  id: 'bumi', nama: 'Bumi', rasa: 'Menyangkal',
  markas: { nama: 'Dermaga', tempat: 'dermaga', lagu: 'dermaga', penjual: 'Togar' }, laguKisah: ['sendu', 'kota'],
  prolog: {
    stage: { nama: 'Balik Bulan', tujuan: 'Tembus penjaga Suar Bumi', panjang: 0, tempat: 'bulan', benih: 1, isi: {}, kuat: 1, bos: PURNAMA },
    sebelum: [
      ['', 'Dulu ada delapan Suar, satu di tiap planet. Selama cahayanya nyala, semua kapal tahu jalan pulang.'],
      ['', 'Setahun lalu, semuanya padam dalam semalam. Yang jaga malam itu Sena. Paginya, namanya dicoret dari papan dermaga.'],
      ['', 'Malam itu juga Kala tidak pulang. Dia navigator terbaik di Bumi, dan kakaknya Sena.'],
      ['Elang', 'Seluruh Dewan sudah menyerah soal kamu, Nak. Saya belum. Nyalakan delapan Suar itu, dan saya sendiri yang menulis namamu kembali.'],
      ['Pipit', 'Sena, mesinku masih batuk-batuk. Ke balik Bulan sekarang? Serius?'],
      ['Sena', 'Suar Bumi ada di sana. Kak Kala juga terakhir kelihatan di sana. Dia cuma telat, Pit. Tinggal dijemput.'],
      ['Purnama', 'Pulanglah. Jalan ini sudah ditutup.'],
    ],
    sesudah: [
      ['Purnama', 'Kapal kecil itu... masih ada yang menerbangkannya, rupanya.'], // (*)
      ['Pipit', 'Sena? Bangun. Kita nyemplung di Teluk Dermaga. Ditarik nelayan. Jaringnya sobek, kita yang ganti.'],
      ['Mbok Obeng', 'Sayapnya tak tambal pakai tutup panci, Le. Ndak usah protes. Itu panci Mbok yang paling bagus.'],
      ['Sena', 'Dia tadi bisa ngancurin kita. Kok malah didorong pulang?'],
      ['Pipit', 'Nggak tahu. Tapi dia kenal aku. Padahal yang pernah nerbangin aku cuma kamu sama Kala.'],
      ['Togar', 'Bah! Kapalmu jelek, mukamu kusut, tapi matamu itu, mata pembeli! Mampir kau ke lapakku kalau sudah ada duit.'],
      ['Sena', 'Berarti Purnama tahu Kak Kala di mana. Kita kuatin kamu dulu, Pit. Habis itu balik ke sana.'],
    ],
  },
  level: [
    {
      id: 'bumi-teluk', nama: 'Teluk Dermaga', tujuan: 'Cari orang yang lihat Kala berangkat', bintang: 1, peta: { x: 24, y: 78 },
      bonus: 80, inti: 0, dagangan: ['magnet', 'pelat'],
      surat: { untuk: 'Pak Mirza, menara jaga', isi: 'Kopinya udah kubeliin. Pulang jam berapa?', balasan: 'Pak Mirza baca suratnya dua kali, terus minta dibikinin kopi.', upah: 60 },
      stage: [
        { nama: 'Laut Senja', tujuan: 'Manasin mesin di atas teluk', panjang: 1250, tempat: 'laut', benih: 51, isi: { puing: 14, nyamuk: 4, drone: 3 }, pola: ['belokKanan', 'lega', 'ombakSatu', 'belokKiri', 'ombakSatu', 'ombakDua'], kuat: 0.9,
          masuk: [['Pipit', 'Tiap sore rongsokan dari orbit jatuh ke laut. Nelayan sini nyebutnya hujan besi.'], ['Sena', 'Pelan-pelan aja. Kata Kak Kala, lihat dulu, baru gerak.']],
          radio: [
            { jarak: 40, baris: ['Jali', 'Woi, Sena! Masih idup? Gue kira udah jadi terumbu karang.'] },
            { jarak: 190, baris: ['Pipit', 'Itu Jali Gas Pol. Kurir tercepat di teluk. Kata Jali.'] },
            { jarak: 440, baris: ['Pipit', 'Ombak gede! Untung mercusuarnya masih mau kerja.'] },
            { jarak: 650, baris: ['Jali', 'Nyamuk satu barisan? Sapu aja. Tenaga lu malah nambah.'] },
            { jarak: 880, baris: ['Sena', 'Kak Kala pasti udah deket. Dia emang suka telat.'] },
          ] },
        { nama: 'Selat Karang', tujuan: 'Nyelip di antara karang', panjang: 1400, tempat: 'laut', benih: 52, isi: { puing: 7, nyamuk: 4, drone: 3 }, pola: ['karangSlalom', 'lega', 'karangGerbang', 'ombakSatu', 'karangSlalom', 'belokKiri', 'karangGerbang'], kuat: 1.1, surat: { jarak: 760, x: -13, y: -6 },
          radio: [
            { jarak: 40, baris: ['Pipit', 'Karangnya jangan ditembak. Tahun lalu kucoba. Karangnya menang.'] },
            { jarak: 205, baris: ['Jali', 'Gue lewat sini sambil merem. Makanya spion gue ilang dua.'] },
            { jarak: 405, baris: ['Pipit', 'Karang kembar di depan. Lewat tengah, terus minggir.'] },
            { jarak: 610, baris: ['Pipit', 'Kiri bawah! Dulu tas pos kita jatuh di sekitar situ.'] },
            { jarak: 860, baris: ['Sena', 'Surat telat itu tetep surat, Pit. Cuma telat.'] },
          ] },
        { nama: 'Menara Radar', tujuan: 'Sampai ke menara radar', panjang: 1500, tempat: 'laut', benih: 53, isi: { puing: 10, turet: 3, drone: 3, nyamuk: 2, maling: 1 }, pola: ['belokKiri', 'ombakDua', 'karangGerbang', 'lega', 'ombakDua', 'karangSlalom', 'belokKanan', 'ombakDua'], kuat: 1.3, saran: 1,
          masuk: [['Sena', 'Menara itu nyatet semua kapal yang naik dari teluk. Termasuk malam itu.'], ['Pipit', 'Semoga yang nyatet nggak ketiduran.']],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Depan belok kiri. Kita bakal kebuang ke kanan. Lawan.'] },
            { jarak: 455, baris: ['Jali', 'Awas maling! Kalau keburu diambil, kejar. Jangan ditangisin.'] },
            { jarak: 745, baris: ['Pipit', 'Ombaknya dobel. Sinarnya pindah, kita ikut pindah.'] },
            { jarak: 1190, baris: ['Sena', 'Kalau Kak Kala naik dari sini, pasti kecatat. Pasti.'] },
            { jarak: 1335, baris: ['Pipit', 'Pastinya dua kali. Berarti nggak yakin.'] },
          ] },
      ],
      tamat: [
        ['Dara', 'Halo? Halo! Ini radio atap rumahku. Kakak yang terbangnya miring-miring itu, ya?'],
        ['Sena', 'Ini frekuensi Dewan Suar, lho. Kamu siapa?'],
        ['Dara', 'Dara! Dewannya nggak pernah jawab. Ya udah, kupakai aja.'],
        ['Dara', 'Pas Malam Padam aku belum tidur, Kak. Ada kapal naik dari dermaga. Kecil, kuning, terus ngilang ke Sabuk Rongsok.'],
        ['Pipit', 'Kuning. Selera Kala emang bagus.'],
        ['Sena', 'Paling dia cuma mampir. Ayo, Pit.'],
      ],
    },
    {
      id: 'bumi-1', nama: 'Sabuk Rongsok', tujuan: 'Cari kotak hitam kapal Kala', bintang: 1, peta: { x: 42, y: 52 },
      bonus: 100, inti: 0, dagangan: ['kapasitor', 'pelacak'],
      surat: { untuk: 'Ibu Ratih, blok teknisi', isi: 'Satelitnya jadi, Bu! Kalau langit cerah, cari yang paling terang. Itu buatanku.', balasan: 'Ibu Ratih langsung menunjuk ke langit. Dia sudah hafal yang mana.', upah: 70 },
      stage: [
        { nama: 'Tembus Awan', tujuan: 'Ikuti jalur terbang terakhir Kala', panjang: 1400, tempat: 'awan', benih: 11, isi: { puing: 13, drone: 5, nyamuk: 3 }, pola: ['embusKanan', 'lega', 'embusKiri', 'nanjak', 'embusKanan', 'embusKiri', 'nukik', 'embusKanan'], kuat: 1.4, saran: 2, angin: 5,
          masuk: [['Pipit', 'Ini jalur yang dilewatin Kala malam itu. Sekarang isinya rongsokan semua.'], ['Sena', 'Anginnya kenceng. Pegangan, Pit.'], ['Pipit', 'Pegangan pakai apa? Aku kapal.']],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Angin dari kiri, kita kedorong ke kanan. Tahan ke kiri.'] },
            { jarak: 285, baris: ['Dara', 'Kak! Ada titik kuning masuk awan. Itu Kakak? Dadah!'] },
            { jarak: 435, baris: ['Sena', 'Kedipin lampu, Pit. Dua kali, buat Dara.'] },
            { jarak: 555, baris: ['Pipit', 'Udah. Tiga kali. Tadi kepencet.'] },
            { jarak: 1010, baris: ['Pipit', 'Jalannya nukik. Kita bakal keangkat, jadi tahan ke bawah.'] },
          ] },
        { nama: 'Kuburan Satelit', tujuan: 'Lewati satelit yang masih galak', panjang: 1500, tempat: 'orbit', benih: 12, isi: { puing: 18, drone: 5, turet: 5, ranjau: 5 }, pola: ['belokKiri', 'baling', 'lega', 'hujanBesi', 'baling', 'belokKanan', 'hujanBesi', 'balingDobel'], kuat: 1.6, saran: 2, surat: { jarak: 900, x: 13, y: 7 },
          masuk: [['Pipit', 'Satelit jaga di sini harusnya udah mati semua.'], ['Sena', 'Itu barusan ada yang nengok.'], ['Pipit', 'Iya. Berarti ada yang nyalain lagi.']],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Itu ranjau. Tembak dari jauh, tetangganya ikut meledak.'] },
            { jarak: 250, baris: ['Pipit', 'Baling satelit! Udah pensiun, masih aja muter.'] },
            { jarak: 535, baris: ['Jali', 'Dilemparin rongsokan? Tembak balik, lah. Masa diterima.'] },
            { jarak: 980, baris: ['Dara', 'Kak, satelit yang paling terang itu ada di situ, nggak?'] },
            { jarak: 1125, baris: ['Pipit', 'Ada. Masih nyala. Masih galak juga.'] },
          ] },
        { nama: 'Kotak Hitam', tujuan: 'Ambil kotak hitam Kala', panjang: 1650, tempat: 'orbit', benih: 13, isi: { puing: 18, drone: 7, turet: 4, nyamuk: 4, maling: 1 }, pola: ['baling', 'hujanBesi', 'lega', 'balingDobel', 'nanjak', 'hujanBesi', 'balingDobel', 'lega', 'baling'], kuat: 1.9, saran: 3,
          masuk: [
            ['Pipit', 'Sinyalnya di depan. Lemah, tapi itu nada kapal Kala. Aku hafal.'], // (*)
            ['Sena', 'Tuh, kan. Dia di depan!'], ['Pipit', 'Sinyalnya, Sena. Yang di depan sinyalnya.'],
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Balingnya geser tiap ketukan. Dengerin, jangan ditebak.'] },
            { jarak: 250, baris: ['Jali', 'Awas, maling di situ panjang tangan. Ya namanya juga maling.'] },
            { jarak: 560, baris: ['Sena', 'Kalau ketemu Kak Kala, aku mau ngambek dulu lima menit.'] },
            { jarak: 705, baris: ['Pipit', 'Kemarin bilangnya sepuluh.'] },
            { jarak: 1235, baris: ['Pipit', 'Sinyalnya makin kenceng. Kok rasanya deket banget, ya.'] }, // (*)
          ] },
      ],
      tamat: [
        ['Kala', '"Kalau rekaman ini ketemu, berarti aku nggak pulang. Sena, tolong, jangan nyusul."'],
        ['Sena', 'Rekaman lama. Paling dia bikin buat jaga-jaga.'],
        ['Pipit', 'Tanggalnya Malam Padam, Sena.'],
        ['Sena', 'Ya jamnya rusak, kali. Dikirim dari mana?'],
        ['Pipit', '...Stasiun Merpati.'],
      ],
    },
    {
      id: 'bumi-2', nama: 'Stasiun Merpati', tujuan: 'Cari tahu siapa yang memadamkan Suar Bumi', bintang: 2, peta: { x: 67, y: 40 },
      bonus: 130, inti: 1, dagangan: ['baterai', 'helm'],
      surat: { untuk: 'Siapa saja di ruang jaga', isi: 'Catatan pekerja, hari ke-40. Tabungnya anget kalau dipegang. Kata Dewan, itu normal.', balasan: 'Tanpa nama pengirim. Togar menyimpannya di laci, lalu lacinya dikunci.', upah: 90 },
      stage: [
        { nama: 'Lambung Luar', tujuan: 'Masuk lewat lambung yang sobek', panjang: 1450, tempat: 'orbit', benih: 21, isi: { puing: 18, drone: 7, turet: 7, nyamuk: 3 }, pola: ['laserBaris', 'belokKanan', 'balingDobel', 'lega', 'nanjak', 'hujanBesi', 'balingDobel', 'laserBaris'], kuat: 2.1, saran: 4,
          masuk: [
            ['Sena', 'Dulu tiap Jumat aku nungguin Kak Kala di dermaga stasiun ini.'],
            ['Pipit', 'Aku ingat. Kamu selalu bawa dua roti. Yang satu pasti keburu dingin.'], // (*)
          ],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Garis tipis itu calon laser. Cari sela yang kosong.'] },
            { jarak: 310, baris: ['Sena', 'Catnya masih sama. Bangku nunggunya juga masih ada.'] },
            { jarak: 450, baris: ['Pipit', 'Bangkunya bolong, Sena.'] },
            { jarak: 920, baris: ['Elang', 'Lajumu bagus, Nak. Kapalnya tidak rusak, kan?'] }, // (*)
            { jarak: 1060, baris: ['Dara', 'Kak, itu siapa? Suaranya kayak kepala sekolah.'] },
          ] },
        { nama: 'Lorong Tanpa Lampu', tujuan: 'Terobos pintu dan laser stasiun', panjang: 1500, tempat: 'stasiun', benih: 22, isi: { puing: 8, drone: 7, penyergap: 5, nyamuk: 3 }, pola: ['pintuPindah', 'lampuMati', 'laserBaris', 'pintuDobel', 'lega', 'lampuMati', 'pintuPindah', 'laserBaris'], kuat: 2.6, saran: 5, surat: { jarak: 930, x: 12, y: -7 },
          masuk: [['Sena', 'Lampunya ke mana semua?'], ['Pipit', 'Padam. Barengan sama yang lain.'], ['Pipit', 'Yang merah itu ngunci dulu, baru nerjang. Tunggu dia gerak, baru geser.']],
          radio: [
            { jarak: 50, baris: ['Pipit', 'Lubang pintunya pindah-pindah. Tunggu diem, baru masuk.'] },
            { jarak: 255, baris: ['Pipit', 'Lampunya mati. Dengerin ketukannya. Paniknya nanti.'] },
            { jarak: 830, baris: ['Sena', 'Catatan pintunya masih nyala. Dibuka dari dalam, jam dua pagi.'] },
            { jarak: 990, baris: ['Pipit', 'Siapa yang jaga malam itu?'] },
            { jarak: 1105, baris: ['Sena', '...Lupa.'] },
          ] },
        { nama: 'Ruang Kendali', tujuan: 'Buka catatan malam itu', panjang: 1650, tempat: 'stasiun', benih: 23, isi: { puing: 8, drone: 8, turet: 5, penyergap: 4 }, pola: ['laserBaris', 'pintuDobel', 'lampuMati', 'pintuPindah', 'lega', 'pintuPindah', 'pintuDobel', 'lampuMati', 'pintuPindah'], kuat: 2.5, saran: 5,
          masuk: [['Pipit', 'Ada yang tumbuh di dindingnya. Bukan karat, bukan lumut.'], ['Sena', 'Terus apa?'], ['Pipit', 'Nggak tahu. Tapi anget.']],
          radio: [
            { jarak: 45, baris: ['Sena', 'Aku hafal lorong ini. Dulu sering diomelin di sini.'] },
            { jarak: 245, baris: ['Pipit', 'Pintunya dua. Lolos satu, jangan bangga dulu.'] },
            { jarak: 820, baris: ['Pipit', 'Sena, kok kamu diem aja dari lorong tadi?'] },
            { jarak: 940, baris: ['Sena', 'Konsentrasi. Ini... lagi konsentrasi.'] },
            { jarak: 1165, baris: ['Pipit', 'Dua pintu lagi, terus gelap. Habis itu beneran sampai.'] },
          ] },
      ],
      tamat: [
        ['Pipit', 'Perintah padamnya dikirim dari dalam. Pakai kode Kala.'], // (*)
        ['Sena', 'Kodenya dicuri orang.'],
        ['Pipit', 'Sena...'],
        ['Sena', 'Dicuri, Pit. Dia yang ngajarin aku nyalain lampu dermaga. Masa dia juga yang matiin semuanya?'],
        ['Pipit', 'Ya udah. Dicuri.'],
        ['Pipit', 'Eh, inti asing dari dinding tadi nempel di sayapku. Aneh, tapi badanku jadi enteng. Tanya Mbok Obeng, deh.'],
        ['Elang', 'Kerja bagus, Nak. Gerbang Bulan dikunci dari pemancar tua di dalam Kaldera.'],
        ['Elang', 'Tolong ambilkan kuncinya. Tidak perlu lihat-lihat, nanti kamu lelah.'],
      ],
    },
    {
      id: 'bumi-kaldera', nama: 'Kaldera Tua', tujuan: 'Ambil kunci gerbang Bulan dari perut gunung', bintang: 2, peta: { x: 71, y: 80 },
      bonus: 150, inti: 0, dagangan: ['jangkar', 'vampir'],
      surat: { untuk: 'Istriku, kampung bawah', isi: 'Catatan pekerja, hari ke-61. Malam ini tabungnya nyanyi. Kami disuruh pura-pura nggak denger.', balasan: 'Rumahnya sudah lama kosong. Suratnya diselipkan di bawah pintu.', upah: 100 },
      stage: [
        { nama: 'Hutan Kabut', tujuan: 'Terbang rendah di bawah kabut', panjang: 1500, tempat: 'hutan', benih: 61, isi: { nyamuk: 6, drone: 9, turet: 4, maling: 1 }, pola: ['pohonRapat', 'cabang', 'lega', 'cabangDua', 'pohonRapat', 'cabang', 'cabangDua'], kuat: 2.7, saran: 6, surat: { jarak: 1020, x: -14, y: 7 },
          masuk: [['Jali', 'Gue pernah nganter paket ke sini. Yang nerima mesin doang. Serem, sumpah.'], ['Pipit', 'Jali nggak pakai sombong. Berarti beneran serem.']],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Pohonnya rapat. Lewat samping, jangan diadu.'] },
            { jarak: 255, baris: ['Pipit', 'Ada pohon tumbang di tengah! Kiri apa kanan, buruan pilih.'] },
            { jarak: 490, baris: ['Dara', 'Kak, dulu di belakang gunung suka ada ijo-ijo nyala.'] },
            { jarak: 625, baris: ['Dara', 'Kata Ibu sih kunang-kunang. Kok gede banget, ya?'] },
            { jarak: 1185, baris: ['Pipit', 'Cabang sempit lagi. Kanan dulu, terus langsung kiri.'] },
          ] },
        { nama: 'Ngarai Karat', tujuan: 'Ikuti pipa tua sampai ke kaldera', panjang: 1550, tempat: 'ngarai', benih: 62, isi: { turet: 6, drone: 4, nyamuk: 3, ranjau: 5 }, pola: ['tikungPipa', 'sergapEmpat', 'tikungCadas', 'keretaLewat', 'lega', 'turunanPipa', 'sergapTikung', 'keretaDua', 'jembatanRuntuh'], kuat: 2.2, saran: 7, angin: 6,
          masuk: [['Pipit', 'Pegangan, Sena. Habis ini jalannya belok semua.'], ['Sena', 'Itu kereta? Masih jalan?'], ['Pipit', 'Masih. Nggak ada yang ngasih tahu dia buat berhenti.']],
          radio: [
            { jarak: 40, baris: ['Pipit', 'Awas pipa! Atas atau bawah aja. Catku baru kering.'] },
            { jarak: 455, baris: ['Pipit', 'Ada kereta lewat! Eh, masinisnya mana?'] },
            { jarak: 700, baris: ['Sena', 'Tepat waktu banget keretanya. Padahal nggak ada yang naik.'] },
            { jarak: 1010, baris: ['Pipit', 'Keretanya dua! Di tengah aja, jangan minggir.'] },
            { jarak: 1415, baris: ['Pipit', 'Sampai. Sayapku masih dua, kan? Coba hitung.'] },
          ] },
        { nama: 'Perut Gunung', tujuan: 'Matikan mesin yang menjaga kunci', panjang: 900, tempat: 'kawah', benih: 63, isi: { puing: 9, nyamuk: 4, drone: 5 }, pola: ['turunanPipa', 'hujanBesi', 'lega', 'jembatanRuntuh', 'hujanBesi'], kuat: 2.6, saran: 8, bos: PANEN,
          masuk: [['Pipit', 'Catku sampai melepuh. Ini bukan mesin tambang, Sena.'], ['Panen', 'TARGET PANEN BELUM TERCAPAI. LANJUTKAN.'], ['Sena', 'Dia ngomong sama siapa?'], ['Pipit', 'Sama regunya. Kayaknya dia belum sadar mereka udah pulang.']],
          radio: [
            { jarak: 45, baris: ['Panen', 'PENGUMUMAN. LEMBUR HARI KE-4.015. TETAP SEMANGAT.'] },
            { jarak: 245, baris: ['Pipit', 'Rongsokannya tembak aja. Nanti balik ke yang ngelempar.'] },
            { jarak: 455, baris: ['Panen', 'REGU B HARAP KEMBALI KE POS. REGU B. HALO.'] },
            { jarak: 690, baris: ['Pipit', 'Kalau belnya bunyi, dia istirahat. Itu giliran kita.'] },
          ] },
      ],
      tamat: [
        ['Pipit', 'Raknya penuh tabung kosong. Bekas inti asing semua. Ratusan, Sena.'],
        ['Sena', 'Dewan pasti ada alasannya. ...Kan?'],
        ['Elang', 'Itu alat tua dari sebelum kamu lahir, Nak. Kuncinya sudah dapat?'], // (*)
        ['Sena', 'Udah.'],
        ['Elang', 'Anak baik.'],
        ['Pipit', 'Dia nggak nanya kamu luka apa nggak.'],
      ],
    },
    {
      id: 'bumi-3', nama: 'Bayang Bulan', tujuan: 'Buka gerbang ke Suar Bumi', bintang: 3, peta: { x: 40, y: 22 },
      bonus: 180, inti: 0, dagangan: ['cermin', 'vampir'],
      surat: { untuk: 'Penjaga Suar, giliran Jumat', isi: 'Rotinya kutaruh di laci. Jangan dihabisin, sisain satu buat yang pulang telat.', balasan: 'Sena lama sekali membacanya. Surat yang ini batal diantar.', upah: 120 },
      stage: [
        { nama: 'Sisi Terang', tujuan: 'Dekati Bulan tanpa ketahuan', panjang: 1550, tempat: 'bulan', benih: 31, isi: { puing: 14, drone: 9, turet: 8 }, pola: ['kawahZigzag', 'laserBaris', 'belokKanan', 'kawahZigzag', 'lega', 'balingDobel', 'kawahZigzag', 'laserBaris'], kuat: 2.9, saran: 9,
          masuk: [['Sena', 'Dari sini Bumi kecil banget.'], ['Pipit', 'Kala dulu juga bilang gitu. Di kursi yang sama.']],
          radio: [
            { jarak: 45, baris: ['Pipit', 'Tebingnya selang-seling. Pinggir, tengah, pinggir lagi.'] },
            { jarak: 300, baris: ['Pipit', 'Peluru drone ngejar arah gerakmu. Belok mendadak.'] },
            { jarak: 790, baris: ['Sena', 'Kalau Kak Kala marah aku nyusul, gimana?'] },
            { jarak: 930, baris: ['Pipit', 'Paling marah bentar. Habis itu nanyain rotinya.'] },
            { jarak: 1290, baris: ['Jali', 'Lu udah di Bulan? ...Biasa aja, sih. Fotoin, ya.'] },
          ] },
        { nama: 'Garis Bayang', tujuan: 'Nyeberang ke sisi gelap', panjang: 1700, tempat: 'bulan', benih: 32, isi: { puing: 14, drone: 9, turet: 7, penyergap: 5, ranjau: 5 }, pola: ['kawahZigzag', 'sisiGelap', 'gelapCincin', 'belokKiri', 'sisiGelap', 'lega', 'gelapCincin', 'sisiGelap', 'gelapCincin'], kuat: 3.1, saran: 10, lagu: 'gelap', surat: { jarak: 1100, x: 14, y: -7 },
          masuk: [['Sena', 'Garis hitam di depan itu apa?'], ['Pipit', 'Batas terangnya. Lewat situ, mataku nggak banyak gunanya.']],
          radio: [
            { jarak: 50, baris: ['Sena', 'Pit, aku nggak takut gelap, ya. Cuma ngasih tahu.'] },
            { jarak: 205, baris: ['Pipit', 'Bagus. Soalnya bentar lagi gelap. Ikutin ketukannya.'] },
            { jarak: 430, baris: ['Pipit', 'Cari lubangnya. Dia berhenti pindah sebelum kita sampai.'] },
            { jarak: 975, baris: ['Dara', 'Kak, suaranya kresek-kresek. Kakak masih di situ?'] },
            { jarak: 1110, baris: ['Sena', 'Masih, Dar. Tidur, gih. Udah malem.'] },
          ] },
        { nama: 'Gerbang Sipir', tujuan: 'Lewati Sipir dan gerbangnya', panjang: 1000, tempat: 'bulan', benih: 33, isi: { puing: 9, drone: 5, penyergap: 3 }, pola: ['laserBaris', 'pintuDobel', 'lega', 'laserBaris', 'pintuPindah'], kuat: 3, saran: 11, bos: SIPIR,
          masuk: [
            ['Sipir', 'Pasal satu, dilarang lewat. Pasal dua, lihat pasal satu.'], ['Sena', 'Kalau mau pulang juga nggak boleh?'], ['Sipir', 'Pulang diatur di pasal enam. Halamannya hilang.'],
            ['Sena', 'Ini yang bikin aturan siapa, sih?'], ['Sipir', 'Seorang navigator. Beliau belum kembali untuk mencabutnya.'],
          ],
          radio: [
            { jarak: 45, baris: ['Sipir', 'Mohon berbaris. Antrean satu orang tetap antrean.'] },
            { jarak: 255, baris: ['Pipit', 'Pintunya dua. Kayaknya dia jarang ada tamu.'] },
            { jarak: 460, baris: ['Sipir', 'Jam kunjungan sudah habis. Sebetulnya belum pernah mulai.'] },
            { jarak: 780, baris: ['Pipit', 'Disuruh DIAM, ya diem. Disuruh JALAN, jangan berhenti.'] },
          ] },
      ],
      tamat: [
        ['Kala', '"Suar itu bukan cuma lampu. Tiap nyala, ada yang ikut nengok ke arah kita."'],
        ['Kala', '"Jadi kumatiin. Purnama kuminta jaga pintunya. Siapa pun jangan sampai lewat."'],
        ['Sena', '...Itu cuma suaranya yang mirip.'],
        ['Pipit', 'Purnama nunggu di balik gerbang. Tanya langsung aja.'],
      ],
    },
    {
      id: 'bumi-bos', nama: 'Purnama', tujuan: 'Kalahkan Penjaga Bumi dan nyalakan Suar', bos: true, bintang: 3, peta: { x: 71, y: 17 },
      bonus: 400, inti: 1, dagangan: [],
      stage: [
        { nama: 'Balik Bulan', tujuan: 'Kalahkan Purnama', panjang: 0, tempat: 'bulan', benih: 41, isi: {}, kuat: 1, saran: 12, bos: PURNAMA,
          masuk: [
            ['Purnama', 'Kamu kembali. Dia bilang kamu memang begitu.'], // (*)
            ['Sena', 'Minggir. Aku nggak mau berantem.'], ['Purnama', 'Aku juga tidak. Tapi aku sudah janji.'],
          ] },
      ],
      tamat: [
        ['Purnama', 'Aku berjanji menahan siapa pun. Yang paling dia takutkan datang ke sini... kamu.'],
        ['Sena', 'Jadi emang dia. Dia yang matiin semuanya. Dia yang pergi.'],
        ['', 'Suar Bumi menyala. Untuk pertama kalinya dalam setahun, orang-orang di bawah sana menengadah.'],
        ['Elang', 'Satu. Lihat, Nak? Saya tidak salah memilih orang.'], // (*)
        ['Pipit', 'Sena, ada balasan dari Mars. Kode kapal Kala. Dikirim kemarin.'], // (*)
        ['Sena', 'Kemarin? Jadi dia masih hidup, dan aku dibiarin nunggu setahun?'],
        ['', 'Jauh di luar sana, ada yang ikut menoleh ke arah cahaya itu.'],
      ],
    },
    {
      id: 'bumi-kota', nama: 'Kota Dermaga', tujuan: 'Antar surat di malam festival Suar', epilog: true, bintang: 1, peta: { x: 45, y: 88 },
      bonus: 200, inti: 0, dagangan: ['magnet', 'cermin'],
      stage: [
        { nama: 'Pulang Lewat Awan', tujuan: 'Turun pelan-pelan ke kota', panjang: 900, tempat: 'awan', benih: 71, isi: {}, pola: ['gangKanan', 'lega', 'gangKiri'], kuat: 1, tenang: true, angin: 3,
          masuk: [['Pipit', 'Sebelum ke Mars, mampir dulu. Sekampung lagi pesta gara-gara Suarnya nyala.'], ['Sena', 'Aku nggak diundang.'], ['Pipit', 'Kita tukang pos. Mana ada tukang pos nunggu diundang.']],
          radio: [
            { jarak: 50, baris: ['Pipit', 'Nggak ada yang nembakin kita. Aneh, ya.'] },
            { jarak: 265, baris: ['Dara', 'Kakaaak! Dari atap udah kelihatan! Cepetan turun!'] },
            { jarak: 480, baris: ['Sena', 'Kak Kala pasti suka langit kayak gini.'] },
            { jarak: 610, baris: ['Pipit', '...Iya. Pasti.'] },
          ] },
        { nama: 'Malam Suar', tujuan: 'Lewati lingkaran lampion buat nganter surat', panjang: 1500, tempat: 'kota', benih: 72, isi: {}, pola: ['gangKiri', 'lega', 'gangKanan', 'nanjak', 'gangKiri', 'lega', 'gangKanan', 'nukik', 'gangKiri'], kuat: 1, tenang: true,
          antar: [
            { jarak: 260, x: -8, y: 1, teks: 'Pak Mirza melambai dari menara. Kopinya tumpah.' },
            { jarak: 480, x: 7, y: 4, teks: 'Ibu Ratih: "Itu satelit bikinan anakku, lho!"' },
            { jarak: 700, x: -4, y: -5, teks: 'Anak-anak rebutan mau bukain suratnya.' },
            { jarak: 920, x: 11, y: -2, teks: 'Seorang nenek memanggilmu Kala. Kamu iyain aja.' },
            { jarak: 1140, x: -11, y: 5, teks: 'Penjual martabak nyelipin dua potong ke palka.' },
            { jarak: 1340, x: 0, y: 0, teks: 'Dara lompat-lompat di atap paling tinggi.' },
          ],
          radio: [
            { jarak: 50, baris: ['Dara', 'Lewat tengah lampionnya, Kak! Di situ orangnya nunggu.'] },
            { jarak: 330, baris: ['Togar', 'Malam ini cuma satu harga, kawan! Besok aku lupa.'] },
            { jarak: 590, baris: ['Jali', 'Surat gue udah abis dari tadi. Lu masih berapa?'] },
            { jarak: 1010, baris: ['Mbok Obeng', 'Pelan, Le! Itu jemuran Mbok!'] },
            { jarak: 1230, baris: ['Pipit', 'Soal nenek yang tadi... kamu nggak apa-apa?'] },
          ] },
        { nama: 'Tamu di Lampu', tujuan: 'Usir yang ngerubungin lampu kota', panjang: 1300, tempat: 'kota', benih: 73, isi: { nyamuk: 13 }, pola: ['gangKiri', 'pohonRapat', 'lega', 'gangKanan', 'pohonRapat', 'gangKiri'], kuat: 2.6, lagu: 'laron', laron: true,
          masuk: [['Dara', 'Kak, lampu jalannya dikerubungin laron. Tapi laronnya... kok segede perahu?'], ['Sena', 'Masuk rumah, Dara. Tutup jendelanya.']],
          radio: [
            { jarak: 50, baris: ['Dara', 'Udah kututup, Kak. Tapi aku ngintip dikit, ya.'] },
            { jarak: 260, baris: ['Pipit', 'Awas, banyak menara. Lewat sampingnya.'] },
            { jarak: 550, baris: ['Pipit', 'Mereka nggak nyerang kita, Sena. Cuma ngejar lampu.'] },
            { jarak: 690, baris: ['Sena', 'Iya. Kok jadi nggak enak nembaknya.'] },
            { jarak: 900, baris: ['Togar', 'Bah! Lampu lapakku jangan ikut kau tembak!'] },
          ] },
      ],
      tamat: [
        ['Dara', 'Kak Sena! Suarnya kelihatan dari atapku! Sekampung keluar semua!'],
        ['Sena', 'Papan dermaganya masih sama. Namaku masih dicoret.'],
        ['Elang', 'Satu dari delapan, Nak. Sabar. Mars menunggu.'],
        ['Pipit', 'Nggak tidur dulu? Rotinya masih satu.'],
        ['Sena', 'Simpan aja. Buat orang yang utang penjelasan ke aku.'],
        ['', 'Di lampu paling ujung dermaga, seekor laron hinggap. Lampunya padam.'],
        ['', 'Akhir babak pertama: Bumi. Berikutnya, Mars.'],
      ],
    },
  ],
  tamatTanpaRekaman: [
    ['Purnama', 'Kamu mengalahkanku tanpa tahu apa yang kujaga. Cari rekamannya. Dia menitipkannya untukmu.'],
    ['', 'Suar Bumi menyala. Untuk pertama kalinya dalam setahun, orang-orang di bawah sana menengadah.'],
    ['Pipit', 'Ada balasan dari Mars, Sena. Tapi rekaman Kala di sini belum ketemu semua.'],
  ],
};
