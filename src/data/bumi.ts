import type { DefPlanet } from './tipe.ts';
import { PANEN, PURNAMA, SIPIR } from './bos.ts';

// Kalimat bertanda (*) adalah petunjuk cerita besar. Jangan diubah tanpa membaca docs/CERITA.md.
export const BUMI: DefPlanet = {
  id: 'bumi', nama: 'Bumi', rasa: 'Menyangkal',
  prolog: {
    stage: { nama: 'Balik Bulan', tujuan: 'Tembus penjaga Suar Bumi', panjang: 0, tempat: 'bulan', benih: 1, isi: {}, kuat: 1, bos: PURNAMA },
    sebelum: [
      ['', 'Dulu ada delapan Suar, satu di tiap planet. Cahayanya memandu semua kapal pulang.'],
      ['', 'Setahun lalu, semuanya padam dalam satu malam. Malam itu giliran Sena yang berjaga. Paginya, namanya dicoret dari papan dermaga.'],
      ['', 'Malam itu juga Kala, navigator terbaik Bumi, tidak pulang.'],
      ['Elang', 'Seluruh Dewan sudah menyerah soal kamu, Nak. Aku belum. Nyalakan delapan Suar, dan aku sendiri yang menulis namamu kembali.'],
      ['Pipit', 'Sena, mesin kita masih batuk. Kita belum siap ke balik Bulan.'],
      ['Sena', 'Suar Bumi ada di sana. Kak Kala terakhir terlihat di sana. Dia cuma telat pulang, Pit.'],
      ['Purnama', 'Pulanglah. Jalan ini sudah ditutup.'],
    ],
    sesudah: [
      ['Purnama', 'Kapal kecil itu... masih ada yang menerbangkannya rupanya.'], // (*)
      ['Pipit', 'Sena? Bangun. Kita jatuh di Teluk Dermaga. Nelayan yang menarik kita ke darat.'],
      ['Mbok Obeng', 'Sayapnya tak tambal pakai tutup panci. Jangan protes, pancinya mahal.'],
      ['Sena', 'Dia bisa menghancurkan kita. Kenapa kita malah didorong pulang?'],
      ['Pipit', 'Entah. Tapi dia mengenali aku. Padahal yang pernah menerbangkanku cuma kamu dan Kala.'],
      ['Togar', 'Bah, kapal jelek, muka jelek, tapi matanya mata pembeli. Mampirlah ke lapakku kalau sudah berduit.'],
      ['Sena', 'Berarti Purnama tahu Kak Kala di mana. Kita perkuat Pipit, lalu balik ke sana.'],
    ],
  },
  level: [
    {
      id: 'bumi-teluk', nama: 'Teluk Dermaga', tujuan: 'Cari orang yang melihat Kala berangkat', bintang: 1, peta: { x: 24, y: 78 },
      bonus: 80, inti: 0, dagangan: ['magnet', 'pelat'],
      surat: { untuk: 'Pak Mirza, menara jaga', isi: 'Kopinya sudah kubelikan. Pulang jam berapa?', balasan: 'Pak Mirza membaca suratnya dua kali, lalu minta dibuatkan kopi.', upah: 60 },
      stage: [
        { nama: 'Laut Senja', tujuan: 'Panaskan mesin di atas teluk', panjang: 1250, tempat: 'laut', benih: 51, isi: { puing: 14, nyamuk: 4, drone: 3 }, pola: ['belokKanan', 'lega', 'ombakSatu', 'belokKiri', 'ombakSatu', 'ombakDua'], kuat: 0.9,
          masuk: [['Pipit', 'Rongsokan dari orbit jatuh ke laut tiap sore. Nelayan sini menyebutnya hujan besi.'], ['Sena', 'Pelan-pelan saja. Kak Kala selalu bilang, lihat dulu baru gerak.']],
          radio: [
            { jarak: 130, baris: ['Jali', 'Woi Sena! Masih hidup? Kirain sudah jadi terumbu karang.'] },
            { jarak: 330, baris: ['Pipit', 'Itu Jali Gas Pol. Kurir paling cepat di teluk, menurut Jali.'] },
            { jarak: 640, baris: ['Jali', 'Barisan nyamuk itu sapu saja sekalian. Tenagamu malah nambah.'] },
          ] },
        { nama: 'Selat Karang', tujuan: 'Menyelinap di antara tiang karang', panjang: 1400, tempat: 'laut', benih: 52, isi: { puing: 7, nyamuk: 4, drone: 3 }, pola: ['karangSlalom', 'lega', 'karangGerbang', 'ombakSatu', 'karangSlalom', 'belokKiri', 'karangGerbang'], kuat: 1.1, surat: { jarak: 760, x: -13, y: -6 },
          radio: [
            { jarak: 120, baris: ['Pipit', 'Karangnya tidak bisa ditembak. Aku sudah coba tahun lalu. Karangnya menang.'] },
            { jarak: 620, baris: ['Pipit', 'Di kiri bawah ada tas pos mengapung. Itu surat kita yang dulu tidak sempat diantar.'] },
          ] },
        { nama: 'Menara Radar', tujuan: 'Capai menara radar pesisir', panjang: 1500, tempat: 'laut', benih: 53, isi: { puing: 10, turet: 3, drone: 3, nyamuk: 2, maling: 1 }, pola: ['belokKiri', 'ombakDua', 'karangGerbang', 'lega', 'ombakDua', 'karangSlalom', 'belokKanan', 'ombakDua'], kuat: 1.3, saran: 1,
          masuk: [['Sena', 'Menara itu mencatat semua yang naik dari teluk. Termasuk malam itu.']],
          radio: [{ jarak: 300, baris: ['Jali', 'Awas maling. Kalau dia sudah ngambil, kejar. Jangan ditangisi.'] }] },
      ],
      tamat: [
        ['Dara', 'Halo? Halo! Ini radio atap rumahku. Kakak yang terbangnya miring-miring itu, ya?'],
        ['Sena', 'Ini frekuensi Dewan Suar. Kamu siapa?'],
        ['Dara', 'Dara. Dewannya tidak pernah jawab, jadi kupakai saja.'],
        ['Dara', 'Malam Padam aku belum tidur. Ada kapal naik dari dermaga. Kecil, kuning, terus hilang ke Sabuk Rongsok.'],
        ['Pipit', 'Kuning. Selera Kala memang bagus.'],
        ['Sena', 'Dia pasti cuma mampir ke sana. Ayo, Pit.'],
      ],
    },
    {
      id: 'bumi-1', nama: 'Sabuk Rongsok', tujuan: 'Temukan kotak hitam kapal Kala', bintang: 1, peta: { x: 42, y: 52 },
      bonus: 100, inti: 0, dagangan: ['kapasitor', 'pelacak'],
      surat: { untuk: 'Ibu Ratih, blok teknisi', isi: 'Satelitnya jadi, Bu. Kalau malam cerah, yang paling terang itu buatanku.', balasan: 'Ibu Ratih menunjuk ke langit. Dia tahu persis yang mana.', upah: 70 },
      stage: [
        { nama: 'Tembus Awan', tujuan: 'Ikuti jalur terbang terakhir Kala', panjang: 1400, tempat: 'awan', benih: 11, isi: { puing: 13, drone: 5, nyamuk: 3 }, pola: ['embusKanan', 'lega', 'embusKiri', 'nanjak', 'embusKanan', 'embusKiri', 'nukik', 'embusKanan'], kuat: 1.4, saran: 2, angin: 5,
          masuk: [['Pipit', 'Ini jalur yang Kala lewati malam itu. Sekarang isinya rongsokan semua.'], ['Sena', 'Anginnya dorong ke samping. Pegangan.']],
          radio: [{ jarak: 700, baris: ['Dara', 'Kak, dari atap kelihatan ada titik kuning masuk awan. Itu Kakak? Dadah!'] }] },
        { nama: 'Kuburan Satelit', tujuan: 'Lewati satelit yang masih menyerang', panjang: 1500, tempat: 'orbit', benih: 12, isi: { puing: 18, drone: 5, turet: 5, ranjau: 5 }, pola: ['belokKiri', 'baling', 'lega', 'hujanBesi', 'baling', 'belokKanan', 'hujanBesi', 'balingDobel'], kuat: 1.5, saran: 2, surat: { jarak: 900, x: 13, y: 7 },
          masuk: [['Pipit', 'Satelit penjaga itu mestinya sudah mati. Ada yang menyalakannya lagi.']],
          radio: [{ jarak: 260, baris: ['Pipit', 'Yang berduri itu ranjau. Tembak satu, tetangganya ikut meledak.'] }] },
        { nama: 'Kotak Hitam', tujuan: 'Ambil kotak hitam Kala', panjang: 1650, tempat: 'orbit', benih: 13, isi: { puing: 18, drone: 7, turet: 4, nyamuk: 4, maling: 1 }, pola: ['baling', 'hujanBesi', 'lega', 'balingDobel', 'nanjak', 'hujanBesi', 'balingDobel', 'lega', 'baling'], kuat: 1.65, saran: 3,
          masuk: [['Pipit', 'Sinyalnya di depan. Lemah, tapi itu nada kapal Kala.']] }, // (*)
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
      id: 'bumi-2', nama: 'Stasiun Merpati', tujuan: 'Cari tahu siapa yang memadamkan Suar Bumi', bintang: 2, peta: { x: 67, y: 40 },
      bonus: 130, inti: 1, dagangan: ['baterai', 'helm'],
      surat: { untuk: 'Siapa saja di ruang jaga', isi: 'Catatan pekerja, hari ke-40. Tabungnya hangat kalau dipegang. Kata Dewan itu normal.', balasan: 'Tidak ada alamat pengirim. Togar menyimpannya di laci yang dikunci.', upah: 90 },
      stage: [
        { nama: 'Lambung Luar', tujuan: 'Masuk lewat lambung yang robek', panjang: 1450, tempat: 'orbit', benih: 21, isi: { puing: 18, drone: 7, turet: 7, nyamuk: 3 }, pola: ['laserBaris', 'belokKanan', 'balingDobel', 'lega', 'laserBaris', 'hujanBesi', 'balingDobel', 'laserBaris'], kuat: 2.1, saran: 4,
          masuk: [['Sena', 'Dulu aku nunggu Kak Kala di dermaga stasiun ini tiap Jumat.'], ['Pipit', 'Aku ingat. Kamu selalu bawa dua roti.']] }, // (*)
        { nama: 'Lorong Tanpa Lampu', tujuan: 'Terobos pintu dan laser stasiun', panjang: 1500, tempat: 'stasiun', benih: 22, isi: { puing: 8, drone: 6, penyergap: 4, nyamuk: 2 }, pola: ['pintuPindah', 'lampuMati', 'laserBaris', 'pintuDobel', 'lega', 'lampuMati', 'pintuPindah', 'laserBaris'], kuat: 2.1, saran: 5, surat: { jarak: 930, x: 12, y: -7 },
          masuk: [['Pipit', 'Yang merah itu mengunci dulu baru menerjang. Tunggu dia bergerak, baru menghindar.']],
          radio: [{ jarak: 150, baris: ['Pipit', 'Pintunya macet setengah. Lewat lubangnya saja.'] }, { jarak: 1000, baris: ['Sena', 'Catatan pintu masih menyala. Dibuka dari dalam, jam dua pagi.'] }, { jarak: 1120, baris: ['Pipit', 'Siapa yang jaga malam itu?'] }, { jarak: 1230, baris: ['Sena', '...Lupa.'] }] },
        { nama: 'Ruang Kendali', tujuan: 'Buka catatan Suar', panjang: 1650, tempat: 'stasiun', benih: 23, isi: { puing: 8, drone: 8, turet: 5, penyergap: 4 }, pola: ['laserBaris', 'pintuDobel', 'lampuMati', 'pintuPindah', 'lega', 'laserBaris', 'pintuDobel', 'lampuMati', 'pintuPindah'], kuat: 2.3, saran: 5,
          masuk: [['Pipit', 'Ada yang tumbuh di dinding stasiun. Itu bukan buatan manusia.']] },
      ],
      tamat: [
        ['Pipit', 'Perintah padamnya dikirim dari dalam. Pakai kode milik Kala.'], // (*)
        ['Sena', 'Kodenya dicuri.'],
        ['Pipit', 'Sena...'],
        ['Sena', 'Dicuri, Pit. Dia yang mengajariku menyalakan lampu dermaga. Dia tidak mungkin memadamkan semuanya.'],
        ['Pipit', 'Inti asing dari dinding itu menempel di sayapku. Rasanya aneh, tapi aku jadi lebih kuat. Coba tanya Mbok Obeng.'],
        ['Elang', 'Kerja bagus, Nak. Gerbang Bulan dikunci dari pemancar tua di dalam Kaldera. Ambil kuncinya. Tidak perlu lihat-lihat.'],
      ],
    },
    {
      id: 'bumi-kaldera', nama: 'Kaldera Tua', tujuan: 'Ambil kunci gerbang Bulan dari perut gunung', bintang: 2, peta: { x: 71, y: 80 },
      bonus: 150, inti: 0, dagangan: ['jangkar', 'vampir'],
      surat: { untuk: 'Istriku, kampung bawah', isi: 'Catatan pekerja, hari ke-61. Malam ini tabungnya bernyanyi. Kami disuruh pura-pura tidak dengar.', balasan: 'Rumahnya sudah lama kosong. Suratnya diselipkan di bawah pintu.', upah: 100 },
      stage: [
        { nama: 'Hutan Kabut', tujuan: 'Terbang rendah di bawah kabut', panjang: 1500, tempat: 'hutan', benih: 61, isi: { nyamuk: 6, drone: 8, turet: 3, maling: 1 }, pola: ['pohonRapat', 'cabang', 'lega', 'cabangDua', 'pohonRapat', 'cabang', 'cabangDua'], kuat: 2.6, saran: 6, surat: { jarak: 1020, x: -14, y: 7 },
          masuk: [['Jali', 'Aku pernah antar paket ke sini. Yang terima cuma mesin. Tidak ada orangnya.'], ['Pipit', 'Jali jarang serius begitu.']],
          radio: [{ jarak: 420, baris: ['Dara', 'Kak, di belakang gunung itu dulu suka ada cahaya hijau. Kata Ibu kunang-kunang.'] }] },
        { nama: 'Ngarai Karat', tujuan: 'Ikuti pipa tua menembus ngarai', panjang: 1550, tempat: 'ngarai', benih: 62, isi: { turet: 6, drone: 4, nyamuk: 3, ranjau: 5 }, pola: ['tikungPipa', 'sergapEmpat', 'tikungCadas', 'keretaLewat', 'lega', 'turunanPipa', 'sergapTikung', 'keretaDua', 'jembatanRuntuh'], kuat: 2.7, saran: 7, angin: 6,
          radio: [{ jarak: 200, baris: ['Pipit', 'Pipa melintang di depan. Lewat atas atau bawah, jangan lewat tengah.'] }] },
        { nama: 'Perut Gunung', tujuan: 'Matikan mesin yang menjaga kunci', panjang: 900, tempat: 'kawah', benih: 63, isi: { puing: 9, nyamuk: 4, drone: 5 }, pola: ['turunanPipa', 'hujanBesi', 'lega', 'jembatanRuntuh', 'hujanBesi'], kuat: 2.6, saran: 8, bos: PANEN,
          masuk: [['Pipit', 'Panasnya bikin catku melepuh. Itu bukan mesin tambang, Sena.'], ['Panen', 'TARGET PANEN BELUM TERCAPAI. LANJUTKAN.']] },
      ],
      tamat: [
        ['Pipit', 'Raknya penuh tabung kosong. Semuanya bekas inti asing. Ratusan.'],
        ['Sena', 'Dewan pasti punya alasan.'],
        ['Elang', 'Alat tua dari sebelum kamu lahir, Nak. Kuncinya sudah dapat?'],
        ['Sena', 'Sudah.'],
        ['Elang', 'Anak baik.'],
        ['Pipit', 'Dia tidak tanya kita luka atau tidak.'],
      ],
    },
    {
      id: 'bumi-3', nama: 'Bayang Bulan', tujuan: 'Buka gerbang menuju Suar Bumi', bintang: 3, peta: { x: 40, y: 22 },
      bonus: 180, inti: 0, dagangan: ['cermin', 'vampir'],
      surat: { untuk: 'Penjaga Suar, giliran Jumat', isi: 'Rotinya kutaruh di laci. Jangan dimakan semua, sisakan satu buat yang pulang telat.', balasan: 'Sena membacanya lama sekali. Surat ini tidak jadi diantar.', upah: 120 },
      stage: [
        { nama: 'Sisi Terang', tujuan: 'Dekati Bulan tanpa ketahuan', panjang: 1550, tempat: 'bulan', benih: 31, isi: { puing: 14, drone: 9, turet: 8 }, pola: ['kawahZigzag', 'laserBaris', 'belokKanan', 'kawahZigzag', 'lega', 'balingDobel', 'kawahZigzag', 'laserBaris'], kuat: 3.1, saran: 9,
          masuk: [['Sena', 'Dari sini Bumi kelihatan kecil sekali.'], ['Pipit', 'Kala juga bilang begitu, dulu. Di kursi yang sama.']] },
        { nama: 'Garis Bayang', tujuan: 'Seberangi batas terang dan gelap', panjang: 1700, tempat: 'bulan', benih: 32, isi: { puing: 12, drone: 7, turet: 5, penyergap: 4, ranjau: 4 }, pola: ['kawahZigzag', 'sisiGelap', 'gelapCincin', 'belokKiri', 'sisiGelap', 'lega', 'gelapCincin', 'sisiGelap', 'gelapCincin'], kuat: 3.1, saran: 10, lagu: 'gelap', surat: { jarak: 1100, x: 14, y: -7 } },
        { nama: 'Gerbang Sipir', tujuan: 'Kalahkan Sipir penjaga gerbang', panjang: 1000, tempat: 'bulan', benih: 33, isi: { puing: 9, drone: 5, penyergap: 3 }, pola: ['laserBaris', 'pintuDobel', 'lega', 'laserBaris', 'pintuPindah'], kuat: 3, saran: 11, bos: SIPIR,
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
      id: 'bumi-bos', nama: 'Purnama', tujuan: 'Kalahkan Penjaga Bumi dan nyalakan Suar', bos: true, bintang: 3, peta: { x: 71, y: 17 },
      bonus: 400, inti: 1, dagangan: [],
      stage: [
        { nama: 'Balik Bulan', tujuan: 'Kalahkan Purnama', panjang: 0, tempat: 'bulan', benih: 41, isi: {}, kuat: 1, saran: 12, bos: PURNAMA,
          masuk: [['Purnama', 'Kamu kembali. Dia bilang kamu memang begitu.']] }, // (*)
      ],
      tamat: [
        ['Purnama', 'Aku berjanji menahan siapa pun. Yang paling dia takutkan datang ke sini... kamu.'],
        ['Sena', 'Jadi itu memang dia. Dia yang memadamkan semuanya. Dia yang pergi.'],
        ['', 'Suar Bumi menyala. Untuk pertama kalinya dalam setahun, orang di bawah sana menengadah.'],
        ['Elang', 'Satu. Lihat, Nak? Kamu memang ditakdirkan untuk ini.'],
        ['Pipit', 'Sena, ada balasan dari Mars. Kode kapal Kala. Dikirim kemarin.'], // (*)
        ['Sena', 'Kemarin? Dia masih hidup, dan dia membiarkan aku menunggu setahun?'],
        ['', 'Jauh di luar sana, sesuatu ikut menoleh ke arah cahaya itu.'],
      ],
    },
    {
      id: 'bumi-kota', nama: 'Kota Dermaga', tujuan: 'Antar surat di malam festival Suar', epilog: true, bintang: 1, peta: { x: 45, y: 88 },
      bonus: 200, inti: 0, dagangan: ['magnet', 'cermin'],
      stage: [
        { nama: 'Pulang Lewat Awan', tujuan: 'Turun pelan ke kota', panjang: 900, tempat: 'awan', benih: 71, isi: {}, pola: ['gangKanan', 'lega', 'gangKiri'], kuat: 1, tenang: true, angin: 3,
          masuk: [['Pipit', 'Sebelum ke Mars, mampir dulu. Sekampung bikin pesta karena Suar menyala.'], ['Sena', 'Aku tidak diundang.'], ['Pipit', 'Kita tukang pos. Tukang pos tidak perlu diundang.']],
          radio: [{ jarak: 160, baris: ['Pipit', 'Lihat itu. Tidak ada yang menembaki kita. Aneh, ya.'] }, { jarak: 480, baris: ['Sena', 'Kak Kala pasti suka langit begini.'] }, { jarak: 640, baris: ['Pipit', '...Iya. Pasti.'] }] },
        { nama: 'Malam Suar', tujuan: 'Terbang lewat lingkaran lampion untuk mengantar surat', panjang: 1500, tempat: 'kota', benih: 72, isi: {}, pola: ['gangKiri', 'lega', 'gangKanan', 'nanjak', 'gangKiri', 'lega', 'gangKanan', 'nukik', 'gangKiri'], kuat: 1, tenang: true,
          antar: [
            { jarak: 260, x: -8, y: 1, teks: 'Pak Mirza melambai dari menara. Kopinya tumpah.' },
            { jarak: 480, x: 7, y: 4, teks: 'Ibu Ratih: "Anakku yang bikin satelit itu, lho!"' },
            { jarak: 700, x: -4, y: -5, teks: 'Anak-anak berebut membukakan suratnya.' },
            { jarak: 920, x: 11, y: -2, teks: 'Seorang nenek mengira kamu Kala. Kamu tidak membetulkannya.' },
            { jarak: 1140, x: -11, y: 5, teks: 'Penjual martabak menyelipkan dua potong ke palka.' },
            { jarak: 1340, x: 0, y: 0, teks: 'Dara melompat-lompat di atap paling tinggi.' },
          ],
          radio: [{ jarak: 60, baris: ['Togar', 'Tiga harga malam ini jadi satu harga. Cuma malam ini. Besok lupa.'] }, { jarak: 1010, baris: ['Mbok Obeng', 'Pelan, Le! Itu jemuran Mbok!'] }] },
        { nama: 'Tamu di Lampu', tujuan: 'Halau makhluk yang mengerubungi lampu kota', panjang: 1300, tempat: 'kota', benih: 73, isi: { nyamuk: 13 }, pola: ['gangKiri', 'pohonRapat', 'lega', 'gangKanan', 'pohonRapat', 'gangKiri'], kuat: 2.6, lagu: 'laron', laron: true,
          masuk: [['Dara', 'Kak, lampu jalannya dikerubungi laron. Tapi laronnya... kok sebesar perahu?'], ['Sena', 'Masuk ke rumah, Dara. Tutup jendelanya.']],
          radio: [{ jarak: 500, baris: ['Pipit', 'Mereka tidak menyerang kita, Sena. Mereka cuma mengejar lampu.'] }] },
      ],
      tamat: [
        ['Dara', 'Kak Sena! Suar kelihatan dari atap rumahku. Sekampung keluar semua.'],
        ['Sena', 'Papan dermaganya masih sama. Namaku masih dicoret.'],
        ['Elang', 'Satu dari delapan, Nak. Sabar. Mars menunggu.'],
        ['Pipit', 'Kamu tidak mau tidur dulu? Rotinya masih satu.'],
        ['Sena', 'Simpan. Buat orang yang utang penjelasan ke aku.'],
        ['', 'Di lampu paling ujung dermaga, seekor laron hinggap. Lampunya padam.'],
        ['', 'Akhir babak pertama: Bumi. Berikutnya, Mars.'],
      ],
    },
  ],
  tamatTanpaRekaman: [
    ['Purnama', 'Kamu mengalahkanku tanpa tahu apa yang kujaga. Cari rekamannya. Dia menitipkannya untukmu.'],
    ['', 'Suar Bumi menyala. Untuk pertama kalinya dalam setahun, orang di bawah sana menengadah.'],
    ['Pipit', 'Ada balasan dari Mars, Sena. Tapi masih ada rekaman Kala yang belum kita temukan di sini.'],
  ],
};
