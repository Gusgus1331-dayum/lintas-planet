# Konsep planet setelah Bumi (berisi bocoran)

Disetujui pemilik proyek 2026-12-30. Ini bahan untuk **prototipe**: gambar polos, tapi vibe, cara main, dan ceritanya sudah terasa. Cerita besarnya ada di `CERITA.md`. Cara mengerjakannya ada di `PROTOKOL.md`.

Angka di sini titik awal. Boleh diubah kalau hasil uji menunjukkan sebaliknya, asal dicatat di laporan. Yang tidak boleh diubah sendiri: vibe, mekanik khas, boss, dan arah cerita tiap planet.

## Aturan yang sama di semua planet

### Setiap gerakan punya harga

| Aksi | Harga |
|---|---|
| Menghindar | Tenaga. Pas ketukan separuh harga, di luar ketukan penuh |
| Menghindar dua kali beruntun | Yang kedua lebih mahal dan jedanya lebih panjang |
| Menembak | Tenaga, dan kapal melambat selama menembak |
| Tenaga habis | Kapal oleng satu ketukan: masih bisa bergerak, tidak bisa menghindar atau menembak |
| Sel pulih | Butuh satu ketukan penuh. Kena serangan saat itu, selnya tetap terpakai |

Tiap planet menambah **satu** harga baru dari mekanik khasnya. Tidak pernah dua sekaligus.

### Upgrade membantu, tapi tidak memenangkan

Arahan pemilik 2027-01-02: menang karena jago, upgrade cuma bantuan, rasanya seperti game soul.

- Mulai planet ketiga, satu upgrade butuh minimal 3 stage. Kodenya sudah siap di `UJI_TERBANG`.
- Tiap stage baru menulis `acuan`, jumlah upgrade yang dipakai waktu angkanya disetel. Di atas itu serangan ikut lebih sakit.
- Tiap planet lebih sulit dari yang sebelumnya dengan `acuan`-nya sendiri. Stage biasa tidak boleh jadi pasti menang karena upgrade.
- Tiap senjata punya untung dan rugi, tapi semua musuh harus tetap bisa dijatuhkan olehnya. Dijaga `uji/regu.test.ts`.

### Kalah yang masuk akal

- Serangan baru diperlihatkan sekali dalam bentuk mudah sebelum dipakai sungguhan.
- Selalu ada aba-aba dan tempat aman yang bisa dicapai dengan sisa tenaga wajar.
- Layar gagal menyebut apa yang mengenai pemain, dan apa yang bisa dilakukan.
- Tidak ada kekalahan yang dipaksa cerita. Boss pembuka sangat sulit pun bisa menang di percobaan pertama.

### Isi satu planet

1. **Pembuka** pendek: suasana dan mekanik khas di tempat aman.
2. **Boss pembuka**: sulit, boleh dilewati, dan bisa dilawan lagi nanti. Tiap planet beda cara melawannya. Yang mengalahkannya dapat hadiah kecil dan dialog tambahan.
3. **Dua stage** dengan kejadian yang tidak dipakai planet lain.
4. **Boss utama** dengan dua fase dan celah menyerang.
5. **Satu pilihan** yang disimpan sebagai jejak.

Peta planet punya jalur utama dan cabang pendek berbintang. Di prototipe cukup titik dan garis.

### Warna arti

Kuning = rumah dan Pipit. Hijau = asing dan tempat aman. Merah bergaris = serangan. Warna dominan planet tidak boleh membuat merah dan hijau itu susah dibaca, terutama di Mars dan Bumi Padam.

### Jejak dan akhir cerita

Tiap planet menyimpan satu pilihan. Dua-duanya punya risiko, dan game tidak bilang mana yang "baik".

| Planet | Pilihan belas kasih | Risikonya | Pilihan lain | Risikonya |
|---|---|---|---|---|
| Mars | Menolong kapal Jali | Stage kedua dimulai dengan nyawa separuh | Mengejar Suar | Jali tidak pernah datang membantu di Neptunus |
| Merkurius | Membiarkan Induk Laron lewat | Tidak dapat inti untuk upgrade | Menghabisinya | Kawanan di Bumi Padam lebih ganas |
| Venus | Memberi Gema nama | Gema ikut, dan musuh mendengar dua suara | Memecahkan cerminnya | Elang memakai jurus Gema di akhir |
| Jupiter | Menahan tembakan terakhir ke Jali | Jali sempat menembak sekali lagi | Menjatuhkannya | Jurus Jali dipakai Elang |
| Bumi Padam | Menyalakan lampu untuk warga yang tertinggal | Kawanan mengejarmu sepanjang stage | Lewat dalam gelap | Dara berhenti bicara sampai Neptunus |
| Saturnus | Mengaku soal pintu itu | Titan melawan dengan sungguh-sungguh | Diam | Titan membiarkanmu lewat, tapi tidak datang lagi |
| Uranus | Melepas semua modul | Masuk Neptunus dengan kapal polos | Menyimpan satu | Suara Kala terputus-putus, sebagian pesannya hilang |

| Akhir | Syarat |
|---|---|
| **Pulang** (bahagia) | Semua Surat Telat terkirim, minimal 4 dari 7 jejak belas kasih, dan menolak Elang |
| **Mengantar** (sedih) | Menolak Elang, tapi syarat di atas kurang |
| **Nakhoda** (buruk) | Menerima tawaran Elang |

Layar akhir menunjukkan surat dan jejak yang kurang, tanpa menyuruh. Di prototipe Surat Telat belum ada, jadi hitung jejaknya saja dan tulis itu di layar akhir.

---

## 1. Mars: Marah

**Vibe:** perang yang sudah lama selesai, tapi tidak ada yang bilang ke tanahnya. Panas, kering, sesak.
**Warna:** `#7a1712` langit, `#c2452d` pasir, `#1c0f0e` bangkai, `#ffb066` bara.
**Tempat:** gurun bangkai kapal perang, pohon antena yang gosong, dan badai debu di cakrawala.
**Musik:** drum pawai yang pincang, bas kasar. Makin marah, makin banyak drumnya.

**Cerita.** Dulu Mars punya dua penjaga, Fobos dan Deimos. Sebelas tahun lalu Dewan menyuruh salah satunya menembak yang lain demi Suar. Perintahnya dibatalkan, tapi satu tembakan terlanjur lepas. Mereka tidak bicara sejak itu. Sena melihat dirinya dan Kala di sana, dan dia malah tambah marah. Yang kena Pipit.

**Mekanik khas: Amarah.** Meter naik saat kena, saat menembak tanpa mengenai apa pun, dan saat diejek. Meter turun kalau menghindar pas ketukan atau berhenti menembak sebentar.

| Tingkat | Untung | Harga |
|---|---|---|
| Tenang | Menghindar murah | Tembakan biasa |
| Panas | Tembakan 1,5x | Menghindar 1,5x lebih mahal |
| Meledak | Tembakan 2x selama 8 ketukan | Tidak bisa memakai sel pulih, lalu tenaga langsung habis |

**Kapal:** Pipit Baja. Pelat bekas perang, lebih berat, tahan satu tabrakan.
**Debuff:** *Pasir di mesin*. Terlalu lama di badai debu membuat tembakan macet tiap ketukan keempat. Hilang kalau berhenti menembak dua ketukan.
**Lingkungan:** bangkai kapal jadi perlindungan dari badai, tapi bisa runtuh. Ranjau tua meledak berantai dan ikut melukai musuh.

**Boss pembuka: Kompor.** Drone pengejek dengan toa. Dia hampir tidak menyerang. Kerjaannya ngomporin, dan tembakan yang meleset memantul balik. Menang dengan sabar: tembak cuma saat toanya terbuka. Orang yang emosi kalah oleh tembakannya sendiri.

> **Kompor:** Wih, kapal pos. Ada paket buat pecundang? Oh, itu yang nyetir.

**Stage:** *Ladang Bangkai* (badai datang bergelombang, lompat dari bangkai ke bangkai) dan *Pawai Terakhir* (mesin perang tua masih berbaris menuju musuh yang sudah tidak ada. Ikut barisannya aman, memotongnya tidak).

**Boss utama: Fobos dan Deimos.** Fobos dekat, cepat, meninju. Deimos jauh, pelan, menembak panjang. Tembakan Deimos melukai Fobos kalau dipancing. Fase dua mulai saat satu tumbang: yang tersisa memakai jurus saudaranya, dengan canggung, dan memanggil namanya.

> **Fobos:** Bilang ke dia, aku tidak butuh bantuannya.
> **Deimos:** Dia sepuluh meter di sebelahmu.

**Petunjuk twist:** penjaga selalu sudah tahu Sena akan datang. "Kok mereka selalu tahu, ya?"
**Target:** 2–3 percobaan.

## 2. Merkurius: Nekat

**Vibe:** siang yang tidak pernah selesai. Silau, sunyi, dan diam pun berbahaya.
**Warna:** `#fff3d6` langit, `#ff9a2e` cahaya, `#2b2430` bayangan, `#6a4a3c` batu.
**Tempat:** dataran retak, cermin raksasa Dewan, dan bayangan panjang yang bergerak.
**Musik:** nada tinggi yang ditahan, dengan bunyi logam memuai. Di bayangan, musiknya teredam.

**Cerita.** Merkurius tidak punya bulan, jadi tidak punya penjaga. Tidak ada yang memperingatkan Kala, dan di sinilah dia terluka. Sena memaksa Pipit terbang terlalu dekat matahari demi Suar, dan hampir membunuhnya. Di satu-satunya bayangan yang tersisa, dia mengaku: dia yang membuka pintu di Malam Padam.

**Mekanik khas: Bayangan.** Panas naik di bawah matahari dan turun di bayangan. Bayangan bergeser tiap 8 ketukan, dan arah gesernya digambar lebih dulu. Menembak menambah panas. Panas penuh berarti kapal terbakar pelan, bukan langsung hancur.

**Kapal:** Pipit Cermin. Sirip pemantul yang bisa dibuka sebentar untuk memantulkan sinar, tapi menutup tembakan.
**Debuff:** *Terbakar*. Nyawa berkurang tiap ketukan sampai masuk bayangan.
**Lingkungan:** cermin memindahkan sinar kalau ditembak. Bisa jadi jalan, bisa jadi senjata, bisa membakar diri sendiri.

**Boss pembuka: Si Suluh.** Mesin perawat cermin yang matanya buta oleh Suar. Dia menembak benda **terpanas**. Kalau pemain asal menembak, benda terpanas itu pemain. Menang dengan memanaskan bangkai di dekatnya, lalu diam di bayangan.

> **Si Suluh:** Hangat... ada tamu? Maaf, saya cuma bisa lihat yang hangat.

**Stage:** *Garis Fajar* (batas siang dan malam mengejar dari belakang, jangan terkejar) dan *Kebun Cermin* (susun arah sinar sambil terbang).

**Boss utama: Induk Laron.** Laron raksasa yang bersembunyi di silau matahari. Badannya hanya kelihatan dari bayangannya di tanah. Dia tidak mengincar Sena. Dia mengincar inti di kapal, karena itu bagian tubuh anaknya. Fase dua, sayapnya menutup matahari: untuk pertama kalinya gelap, dan musiknya jadi nina bobo.

**Petunjuk twist:** Pipit bercanda bahwa paginya setelah Malam Padam dia ditemukan tanpa kotak hitam. "Mungkin aku mabuk."
**Target:** 3–4 percobaan.

## 3. Venus: Bertanya

**Vibe:** hangat, lembap, dan ramah. Tempat yang membuat orang mau berhenti lari.
**Warna:** `#e8c35a` kabut, `#c98a3b` atap, `#5a6b3c` lumut, `#ffdf9e` lampion.
**Tempat:** kota terapung di dalam awan, jembatan tali, jemuran, dan warung.
**Musik:** petikan pelan dan bunyi hujan. Sonar jadi nada dalam lagu.

**Cerita.** Sena bersembunyi di kota berkabut dengan nama palsu, mengantar surat, dan dipanggil "Nak Roti". Untuk pertama kali dia tenang, dan dia hampir berhenti mencari. Lalu ada yang mulai meniru dia: suaranya, terbangnya, bohongnya.

**Mekanik khas: Sonar.** Pandangan pendek. Satu tekan memperlihatkan semua di sekitar selama 4 ketukan, lalu memudar. Semua yang mendengarnya juga tahu letak pemain. Diam berarti aman tapi buta.

**Kapal:** Pipit Lentera. Ringan, senyap, dan lebih rapuh.
**Debuff:** *Berembun*. Pinggir layar mengabur kalau terlalu lama diam di kabut tebal. Ngebut membersihkannya, dan ngebut itu berisik.
**Lingkungan:** lonceng kota menutupi bunyi sonar kalau ditekan bersamaan. Pemain yang ikut irama jadi hantu.

**Boss pembuka: Tiga Penagih.** Tiga siluet yang sama persis datang menagih utang nama palsu. Cuma satu yang asli. Sonar menunjukkan mana yang punya bayangan, tapi setelah itu ketiganya menyerang ke arah bunyi. Menembak yang palsu memunculkan satu lagi.

> **Penagih:** Namamu di buku ini Roti. Roti siapa? Roti apa? Bayar.

**Stage:** *Antar Surat* (tenang, membaca alamat lewat sonar, warganya kenal kamu) dan *Pasar Tenggelam* (awan asam naik pelan, warung satu per satu hilang).

**Boss utama: Gema.** Pantulan suara yang jadi wujud. Dia mengulang gerakan dan tembakan pemain 4 ketukan kemudian. Pemain yang gerakannya asal akan dihajar gerakannya sendiri. Menang dengan sengaja menulis pola yang menjebak dirinya. Fase dua: dua gema, 4 dan 6 ketukan.

> **Gema:** Aku tidak apa-apa. Aku tidak apa-apa. Kamu bilang itu terus. Aku cuma mengulang.

**Petunjuk twist:** sonar menangkap dua detak di posisi kapal. Pipit: "Sonarnya rusak. Kita kebaca dua."
**Target:** 4–5 percobaan.

## 4. Jupiter: Terpuruk

**Vibe:** terlalu besar. Indah dari jauh, menelan dari dekat. Kota judi neon di pinggir badai.
**Warna:** `#3a1460` badai, `#e0218a` neon, `#ff8a3c` pita awan, `#0c0616` jurang.
**Tempat:** jalan layang neon di atas badai raksasa, papan iklan Dewan, dan kapal yang jatuh tanpa pernah sampai dasar.
**Musik:** synth berat dengan bas yang ikut menarik. Setelah suara Pipit dicabut, satu alat musik hilang dan tidak kembali sampai Bumi Padam.

**Cerita.** Elang menawarkan semuanya: senjata, nama, pulang. Jali sudah menerima tawaran itu lebih dulu, karena dia capek selalu nomor dua. Pipit memohon supaya Suar ini tidak dinyalakan. Sena mencabut suara Pipit. Layarnya cuma punya satu tombol. Setelah itu tidak ada candaan, dan tidak ada petunjuk saat bertempur.

**Mekanik khas: Gravitasi.** Sumur tarik muncul pas ketukan. Terbang di pinggirnya memberi dorongan gratis tanpa tenaga. Terlalu dalam, tenaga terkuras untuk keluar. Peluru semua pihak ikut membelok.

**Kapal:** Pipit Badai. Mesin besar buatan Dewan. Tembakannya paling kuat di game, tapi boros.
**Debuff:** *Berat*. Tiap kena petir, gerakan makin lambat, sampai tiga tumpuk. Lepas satu tumpuk tiap berhasil meluncur di pinggir sumur.
**Lingkungan:** peluru yang meleset mengorbit dan kembali, ke siapa pun.

**Boss pembuka: Jali Gas Pol.** Teman yang jadi lawan. Ini balapan sekaligus duel: dia memakai cara main pemain sendiri, dan dia masih memberi peringatan yang benar sebelum menyerang karena kebiasaan. Tembakan terakhir memakai tombol. Tidak menekannya selama 4 ketukan juga sebuah pilihan.

> **Jali:** Kiri, awas. ...Sial. Kebiasaan.

**Stage:** *Jalan Layang Neon* (lompat antar sumur, taruhan jalur cepat atau aman) dan *Mata Badai* (sunyi total di tengah, petir di pinggir).

**Boss utama: Io.** Prajurit yang yakin dia pahlawan di cerita ini. Kotanya habis dihinggapi laron, dan Suar satu-satunya yang membuatnya bisa tidur. Dia memegang sumur gravitasi seperti palu. Dia menarik pemain ke dekatnya, jadi ruang aman justru di dekat, bukan jauh. Fase dua, dia memecah arena jadi pulau kecil. Dia bisa dikalahkan di percobaan pertama, dan dialognya berbeda kalau itu terjadi.

> **Io:** Kamu mencari satu orang. Aku menjaga sisanya. Siapa di antara kita yang egois?

**Petunjuk twist:** sejak suara Pipit dicabut, pesan Kala berhenti juga. Tidak ada yang membahasnya.
**Target:** 6–8 percobaan.

## 5. Bumi Padam: Menyesal

**Vibe:** pulang, dan rumahnya masih ada tapi tidak ada yang membukakan pintu.
**Warna:** `#0d0b10` langit, `#2c2126` kota, `#b3202a` bunga, `#ffcf6b` satu-satunya lampu.
**Tempat:** Kota Dermaga yang sama, terbungkus sayap. Bunga merah tumbuh di jalan yang dulu dipakai festival.
**Musik:** lagu festival, dimainkan setengah kecepatan dengan nada yang hilang.

**Cerita.** Dewan menyambut Sena dengan upacara. Namanya ditulis kembali dengan cat emas, di kota yang tidak punya orang untuk membacanya. Dara selamat, dan dia marah. Sena menyambungkan suara Pipit lagi, dan Pipit cuma tanya, "Kamu sudah makan?"

**Mekanik khas: Lampu.** Satu tombol. Menyala: melihat jauh, dan laron mengejar. Mati: aman dari laron, cuma melihat siluet. Lampu kota bisa dinyalakan untuk memancing kawanan ke tempat lain.

**Kapal:** Pipit Pulang. Kapal kuning yang lama, penyok, tanpa mesin Dewan.
**Debuff:** *Dihinggapi*. Laron yang menempel memperlambat dan meredupkan lampu. Lepas dengan mematikan lampu dua ketukan.
**Lingkungan:** jalan yang sama dengan level VII Bumi, jadi pemain hafal belokannya walau gelap. Jangan mengubah level Bumi. Salin yang diperlukan.

**Boss pembuka: Regu Upacara.** Kapal Dewan berbaris menyambut pahlawan, dan menembak siapa pun yang keluar dari formasi. Tetap di barisan sesuai ketukan sampai barisannya sendiri kacau, lalu serang celahnya. Boleh juga membubarkan upacara dengan memancing laron.

> **Pembawa Acara:** Tepuk tangan untuk Sena Dua Roti! ...Tepuk tangan. ...Baik, saya saja.

**Stage:** *Langit Sayap* dan *Jalan Festival* (rute yang dulu terang, sekarang diingat).

**Boss utama: Purnama Gerhana.** Purnama tertutup kawanan. Dia berjuang menahan diri. Pemain membersihkan laron dari badannya, dan tembakan yang mengenai Purnama sendiri membuatnya kesakitan dan jurusnya lebih ganas. Menang berarti menyelamatkan. Ditutup dengan memadamkan Suar Bumi.

> **Purnama:** Tanganmu gemetar. Tangan dia juga, waktu itu.

**Target:** 5–6 percobaan.

## 6. Saturnus: Merenung

**Vibe:** padang emas di dalam kabut. Lapang, pelan, dan setiap suara terdengar jelas.
**Warna:** `#d9c08a` padang, `#8c8372` kabut, `#f4ead0` cahaya, `#3b352c` reruntuhan.
**Tempat:** cincin yang terlihat seperti ladang gandum, gerbang batu sendirian, dan nisan transparan yang menyala saat dilewati.
**Musik:** satu alat musik saja. Diam juga bagian lagunya.

**Cerita.** Tidak ada Suar yang harus dikejar di sini. Sena belajar terbang lagi dari awal, dan minta maaf ke orang yang tidak wajib memaafkan. Titan sudah tua dan sudah mendengar semua alasan.

**Mekanik khas: Tanpa senjata.** Tombol tembak diganti **lepas tangan**: kapal meluncur mengikuti arus cincin, tenaga pulih cepat, tapi kendali berkurang. Terbang melawan arus menghabiskan tenaga. Nilai datang dari ketepatan, bukan kecepatan.

**Kapal:** Pipit Layar. Mesin mati, memakai layar cahaya.
**Debuff:** *Tergesa*. Terlalu sering mengubah arah membuat arus melawan pemain. Hilang dengan meluncur 4 ketukan.
**Lingkungan:** nisan bercahaya menunjukkan jalur orang yang pernah lewat. Mengikutinya selalu aman, tapi tidak pernah paling cepat.

**Boss pembuka: Kancil.** Komet kecil yang ngajak balapan dan curang terang-terangan. Memotong jalurnya bikin dia ngambek dan melempar es. Bisa dimenangkan dengan ngebut, atau dengan mengalah di tikungan terakhir, dan yang kedua membuatnya bingung.

> **Kancil:** Aturannya gampang! Aku menang!

**Stage:** *Ladang Cincin* dan *Yang Pernah Lewat* (rute mengikuti jejak Kala, tanpa Sena sadari).

**Boss utama: Titan.** Tidak membenci Sena dan tidak berniat membunuh. Dia mengulurkan tangan raksasa, membuat ombak cincin, dan pemain harus menyentuh tujuh tanda di badannya sambil terbang. Tiap tanda disentuh, dia bertanya satu hal. Jawaban mengubah gerakan berikutnya. Kalah berarti diturunkan pelan ke padang, bukan hancur.

> **Titan:** Kamu minta maaf supaya dimaafkan, atau karena kamu salah?

**Target:** 4–5 percobaan. Sengaja lebih ringan dari Jupiter supaya pemain bisa bernapas.

## 7. Uranus: Melepaskan

**Vibe:** dingin yang cantik. Dunia yang rebah, dan langit yang lebih dekat dari tanah.
**Warna:** `#1b2a5c` langit, `#7fd8e8` es, `#a78bfa` bunga, `#e9f6ff` napas.
**Tempat:** padang bunga bercahaya di atas es, bangunan miring 98 derajat, dan salju yang jatuh ke samping.
**Musik:** kotak musik yang makin sederhana tiap modul dilepas. Di 0 meter cuma detak.

**Cerita.** Sena akhirnya bisa melacak sinyal Kala. Angkanya turun: 900, 240, 30. Modul harus dilepas supaya sinyalnya jernih. Di 0 meter tidak ada kapal lain di layar. *"Kamu bawa dua roti lagi, ya?"* Itu kalimat Kala pertama tanpa tanda kutip.

**Mekanik khas: Melepas.** Pemain mulai dengan 5 modul. Tiap sekian jarak harus melepas satu. Yang dilepas dipakai boss. Memilih mana yang dilepas sama dengan memilih musuh macam apa yang akan dihadapi.

**Kapal:** Pipit Telanjang. Mulai paling lengkap, berakhir tinggal badan dan wajahnya.
**Debuff:** *Beku*. Diam lebih dari 2 ketukan membuat tombol berikutnya telat sedikit, dan telatnya terlihat di layar. Menghindar pas ketukan memecahkan es.
**Lingkungan:** arah "bawah" berputar 90 derajat pas ketukan yang ditandai. Kendali tetap mengikuti layar, yang berputar dunianya. Hormati setelan kurangi gerakan.

**Boss pembuka: Mang Selo.** Tukang ronda sandal jepit yang belum tidur sejak Malam Padam, dan bisa **melipat ruang**. Tepi kiri layar jadi tepi kanan, jalur tertukar, pintu keluar jadi pintu masuk. Semua lipatan digambar dulu sebagai garis. Dia tidak bisa ditembak dari depan. Menang dengan menembak lewat lipatannya sendiri supaya peluru datang dari belakangnya. Dia ngobrol santai sepanjang pertarungan, dan satu kalimatnya tidak bercanda.

> **Mang Selo:** Santai aja. Jalannya nggak ke mana-mana. Kamu yang aku pindahin.

Dia lucu, malas, dan paling berbahaya di antara semua boss pembuka. Tokoh asli, jangan meniru rupa, jurus, atau kalimat tokoh game lain.

**Stage:** *Padang Rebah* dan *Nol Meter* (tanpa musuh, cuma angka jarak yang turun).

**Boss utama: Miranda.** Badannya tambal sulam dari pecahan, sesuai bulan aslinya. Dia mengumpulkan yang dibuang orang, dan memasang modul yang pemain lepas ke badannya. Fase dua, dia menawarkan satu modul kembali di tengah pertarungan. Mengambilnya membantu, dan memutus sinyal Kala.

> **Miranda:** Semua orang membuang sesuatu di sini. Kamu yang pertama menoleh.

**Target:** 7–9 percobaan.

## 8. Neptunus: Merelakan

**Vibe:** ujung peta. Megah, berbintang, dan sudah lama ditinggalkan.
**Warna:** `#0a1a4a` laut, `#6d3fc4` langit, `#ff9ad5` nebula, `#c9b37a` emas tua.
**Tempat:** katedral Dewan di atas laut gelap, jembatan pilar, dan kawanan laron seperti galaksi.
**Musik:** semua tema planet kembali sebagai potongan, lalu menyatu.

**Cerita.** Elang mau menyalakan Suar terakhir dan memanen seluruh kawanan. Dia bukan jahat karena suka jahat. Dia menghitung: tanpa inti, delapan planet gelap dan orang mati kedinginan. Dia pernah kehilangan satu kota karena ragu, dan bersumpah tidak ragu lagi. Dia menawari Sena kursinya.

**Mekanik khas: Semua kembali.** Tiap fase memakai satu mekanik planet lama. Tidak pernah lebih dari dua bersamaan.

**Kapal:** Pipit dan Kala. Untuk pertama kali dua suara membantu, dan kadang mereka tidak sepakat.
**Debuff:** *Ragu*. Muncul kalau pemain terlalu lama tidak bergerak maju. Suara Elang makin jelas, dan aba-aba serangannya sedikit lebih samar, tapi tetap memenuhi batas baca yang dites.
**Lingkungan:** penjaga lama datang sesuai jejak. Yang tidak ditolong tidak datang, dan kursinya terlihat kosong.

**Boss pembuka: Triton.** Mengorbit terbalik, seperti bulan aslinya. Dia memperlihatkan rangkaian serangan sekali, lalu memainkannya **dari belakang**. Pertarungan ingatan. Rangkaiannya mulai dari 3 dan sampai 6.

> **Triton:** Selamat tinggal. Kamu kalah. Kita bertarung. Halo.

**Stage:** *Laut Tanpa Dasar* dan *Kursi Dewan* (delapan kursi, satu per penjaga).

**Boss utama: Elang, Nakhoda Suar.** Tiga fase, pengecualian dari aturan dua fase:
1. **Kapten.** Rapi, sopan, dan memakai jurus penjaga yang tidak kamu tolong.
2. **Suar.** Dia menyatu dengan Suar. Arena penuh cahaya, bayangan jadi tempat aman.
3. **Orang tua.** Tanpa inti. Pelan, jurusnya gampang dibaca, dan dia tetap berdiri. Tawaran terakhir datang di sini.

> **Elang:** Saya tidak memilihmu karena kamu hebat, Nak. Saya memilihmu karena kamu tidak akan berhenti.

**Setelah itu:** pilih akhir. Lihat tabel di atas dan adegan di `IDE.md` bagian 1.
**Target:** 10–15 percobaan.

---

## Cek cepat: tidak ada yang kembar

| Planet | Cara melawan boss pembuka | Cara melawan boss utama |
|---|---|---|
| Mars | Menahan emosi | Mengadu dua lawan |
| Merkurius | Jadi yang paling dingin | Membaca bayangan |
| Venus | Menebak yang asli | Menjebak rekaman gerakan sendiri |
| Jupiter | Balapan dan duel dengan teman | Bertahan di dekat, bukan jauh |
| Bumi Padam | Ikut barisan | Membersihkan, bukan melukai |
| Saturnus | Balapan tanpa senjata | Menyentuh dan menjawab |
| Uranus | Menembak lewat lipatan ruang | Melawan barang buangan sendiri |
| Neptunus | Mengingat terbalik | Semua pelajaran, tiga wujud |
