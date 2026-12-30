# Ide pengembangan (berisi bocoran)

**Konsep planet yang berlaku sekarang ada di `PLANET.md`, dan antreannya di `ANTREAN.md`.** Bagian 6, 7, dan 8 di bawah tinggal riwayat. Bagian 1 masih dipakai untuk adegan cerita.

Sejak 2.0.0, cerita besar dan semua bagian Bumi sudah resmi dan dipindah ke `CERITA.md` dan `SPEC.md`. Kalau berbeda, ikuti kedua berkas itu. Yang masih USULAN di sini: papan taktis (bagian 4), adegan planet setelah Bumi, dan T5 serta T8. Bagian 3 dan 5 menggambarkan keadaan versi 0.1.

Cara pakai: baca bagian 1 sampai 5, pilih yang cocok, lalu suruh Claude Code: `kerjakan T2 dari docs/IDE.md`. Daftar tugasnya di bagian 7.

## 1. Cerita

Arah dari pemilik proyek: perkembangan tokoh seperti Zuko, plot twist yang tidak terduga seperti film Psycho, misteri ala Resident Evil dan Elden Ring, dan ada ending bahagia. Yang dipinjam cuma cara berceritanya. Tokoh dan kejadiannya milik game ini.

### Ringkasan satu napas

Sena dipermalukan karena Suar padam saat dia berjaga. Dia mengejar Kala untuk membersihkan namanya, dan menyalakan Suar satu per satu. Dia mendapat semua yang dia mau, lalu pulang dan melihat harganya. Orang yang dia kejar ternyata tidak pernah meninggalkannya.

### Laron

Semua orang Indonesia tahu laron: datang ke lampu, dan jawabannya matikan lampunya. Laron di sini sebesar kapal dan hidup di luar tata surya. Mereka tidak jahat. Mereka cuma tertarik cahaya, dan yang mereka hinggapi rusak karena jumlahnya.

### Tokoh

| Tokoh | Yang pemain kira | Yang sebenarnya |
|---|---|---|
| **Sena** | Adik yang mencari kakaknya | Dia juga lari dari rasa malu. Dia sendiri yang membukakan pintu untuk Kala di Malam Padam, dan tidak pernah mengaku |
| **Pipit** | Kapal tua yang lucu dan hangat | Ada orang lain di dalamnya, dan Pipit sendiri tidak tahu |
| **Kala** | Menghilang, mungkin berkhianat | Lihat twist 1 |
| **Nakhoda Elang** (baru) | Kepala Dewan Suar. Suara kebapakan di radio, satu-satunya yang masih percaya Sena | Lihat twist 2 |
| **Dara** (baru) | Anak di atap rumah yang mengirim pesan lucu | Memang begitu. Dia jujur dari awal sampai akhir |
| **Purnama** | Penjaga yang menghalangi jalan | Dia tahu semuanya, dan terikat janji |

### Twist 1: Kala ada di dalam Pipit

Di Malam Padam, Kala terbang memakai Pipit untuk mengunci Suar satu per satu. Di Merkurius dia terluka parah. Inti asing membungkusnya di dalam badan kapal, seperti kepompong, dan membuatnya tetap hidup. Pipit terbang pulang sendiri. Paginya dia ditemukan di dermaga tanpa ingatan semalam dan tanpa kotak hitam.

Sejak itu, setiap Sena tidur, Kala setengah bangun. Dia memakai radio Pipit untuk memperingatkan penjaga planet berikutnya. Pipit cuma tahu bahwa catatannya punya jam yang hilang.

**Cara membukanya, di Uranus.** Sena akhirnya bisa melacak asal pesan Kala. Di layar ada angka jarak ke sumber sinyal. Pemain terbang mengikutinya sepanjang level, dan modul harus dilepas satu per satu supaya sinyalnya makin jelas.

```
Sumber sinyal: 900 m
Sumber sinyal: 240 m
Sumber sinyal: 30 m
Sumber sinyal: 0 m
```

Tidak ada kapal lain di layar. Cuma kamu.

> **Pipit:** Alatnya rusak. Di sini tidak ada siapa-siapa.
> **Sena:** Pit. Kotak hitammu di mana?
> **Pipit:** ...
> **Kala:** Kamu bawa dua roti lagi, ya?

Itu kalimat Kala pertama yang tidak memakai tanda kutip, karena baru kali ini bukan rekaman.

**Petunjuk yang SUDAH ADA di dialog Bumi sekarang.** Tidak perlu diubah, artinya saja yang berubah saat dimainkan ulang:

| Kalimat | Dikira | Artinya |
|---|---|---|
| Purnama: "Kapal kecil itu... masih ada yang menerbangkannya rupanya." | Dia ingat kapalnya | Dia tahu siapa di dalamnya. Karena itu dia mendorong mereka pulang, bukan menghancurkan |
| Pipit: "Aku ingat. Kamu selalu bawa dua roti." | Pipit setia | Roti kedua untuk Kala. Itu ingatan Kala |
| Pipit: "Sinyalnya di depan. Lemah, tapi itu nada kapal Kala." | Kapal lain milik Kala | Itu kotak hitam Pipit sendiri |
| Pipit: "Perintah padamnya dikirim dari dalam. Pakai kode milik Kala." | Kala masuk stasiun | Benar, dan yang membukakan pintu adalah Sena |
| Purnama: "Kamu kembali. Dia bilang kamu memang begitu." | Kata Kala, dulu | Kata Kala, tadi malam |
| Pipit: "Kode kapal Kala. Dikirim kemarin." | Kala ada di Mars | Dikirim ke Mars dari hangar, waktu Sena tidur |

**Petunjuk baru yang ditambah:**

- **Mars:** "Kok mereka selalu tahu kita datang?" Pemain mulai mencari pengkhianat. Dibuat mencurigai si Rongsok, pedagang di pos, yang selalu ada di mana-mana.
- **Merkurius:** Pipit bercerita sambil bercanda bahwa pagi setelah Malam Padam dia ditemukan tanpa kotak hitam. "Mungkin aku mabuk." Tidak ada yang menghubungkannya dengan kotak hitam di Sabuk Rongsok.
- **Venus:** sonar menangkap dua detak di posisi kapalmu. Pipit: "Sonarnya rusak. Kita kebaca dua."
- **Jupiter:** begitu suara Pipit dicabut, pesan Kala juga berhenti. Tidak ada yang membahasnya.

**Kenapa Purnama diam?** Kala memintanya. Kalau Sena tahu, dia akan membongkar Pipit, dan kepompong yang dibuka paksa membunuh isinya.

### Twist 2: Suar itu umpan

Suar tidak pernah dibuat untuk memandu kapal. Dewan Suar membangunnya untuk **memancing laron**, lalu memanen inti asingnya. Inti itu yang menggerakkan semua kapal dan kota, termasuk setiap perubahan wujud yang pemain banggakan di hangar.

Kala tahu, lalu mematikan semuanya. Elang butuh orang yang cukup putus asa untuk menyalakannya lagi. Dia memilih anak yang namanya baru saja dicoret.

Pemain merasakannya dua kali: saat tahu, dan saat sadar mereka sudah memakai inti asing sejak planet pertama.

### Perjalanan Sena

Yang membuat Zuko berkesan: dia mendapat yang dia kejar, dan rasanya kosong. Sena juga harus salah pilih dulu, dan pemain yang menekan tombolnya.

| # | Planet | Tahap | Yang terjadi pada Sena |
|---|---|---|---|
| 1 | Bumi | Menyangkal | Namanya dicoret dari papan dermaga. Elang menjanjikan: nyalakan delapan Suar, namamu kutulis kembali |
| 2 | Mars | Marah | Marah ke Kala, tapi yang kena Pipit. Dia meninggalkan kapal yang minta tolong demi mengejar Suar |
| 3 | Merkurius | Nekat | Hampir membunuh Pipit demi Suar. Dia mengaku ke Pipit: dia yang membuka pintu malam itu |
| 4 | Venus | Bertanya | Bersembunyi di kota berkabut dengan nama lain. Mengantar surat, membantu orang. Pertama kalinya dia tenang. Hampir berhenti |
| 5 | Jupiter | Terpuruk | Kalah telak dari Io. Elang menawarkan senjata dan namanya kembali. Pipit memohon supaya dia tidak menyalakan Suar. **Sena mencabut suara Pipit** |
| 6 | *Bumi Padam* | Menyesal | Pulang sebagai pahlawan. Tidak ada yang menyambut |
| 7 | Saturnus | Merenung | Tanpa musuh. Belajar terbang lagi, dan minta maaf ke orang yang tidak wajib memaafkan |
| 8 | Uranus | Melepaskan | Twist 1 |
| 9 | Neptunus | Merelakan | Melawan Elang, lalu memilih |

**Jupiter: tombol yang berat.** Layarnya cuma satu tombol, "Cabut suara Pipit", dan tidak bisa dilewati. Setelah itu Pipit diam di semua dialog. Tidak ada candaan, tidak ada petunjuk saat bertempur. Pemain harus merasa sepi.

### Bumi Padam

Peta yang sama dengan Kota Dermaga waktu festival. Sekarang gelap dan terbungkus sayap laron.

Pesan Dara muncul di hangar tiap selesai satu planet, supaya pemain mengenalnya dulu:

| Setelah | Pesan |
|---|---|
| Bumi | "Kak Sena! Suar kelihatan dari atap rumahku. Sekampung keluar semua." |
| Mars | "Banyak laron di lampu jalan. Kata Ibu, tanda mau hujan." |
| Merkurius | "Laronnya makin besar. Satu hinggap di antena, jadi miring. Lucu." |
| Venus | "Kampung sebelah gelap. Kami nyalakan lampu lebih banyak, biar mereka tidak takut." |
| Jupiter | "Kak Sena, sekarang mereka di atas ru" |

| Level | Isi |
|---|---|
| 1. Langit Sayap | Kapal Dewan menyambut Sena dengan upacara di orbit. Di belakang mereka, Stasiun Merpati patah dua |
| 2. Kota Dermaga | Papan dermaga masih berdiri. Nama Sena sudah ditulis kembali dengan cat emas. Tidak ada orang yang tersisa untuk membacanya. Kapal Dewan sedang memanen laron di atas reruntuhan |
| 3. Bayang Bulan | Sena menyambungkan suara Pipit lagi dan kembali ke Suar yang dulu dia nyalakan |
| Boss: **Purnama Gerhana** | Purnama tertutup kawanan laron. Jurusnya sama seperti dulu, tapi di dalam gelap. Kamu membersihkan laron dari tubuhnya |

Saat suara Pipit tersambung lagi:

> **Sena:** Pit, aku...
> **Pipit:** Kamu sudah makan?

Pipit tidak marah. Itu yang paling berat buat Sena.

Dara dan sebagian orang kota selamat, bersembunyi tanpa lampu. Dara marah, dan dia berhak:

> **Dara:** Kamu dengar peringatannya, kan?
> **Sena:** Dengar.
> **Dara:** Terus tetap kamu nyalakan.
> **Sena:** Iya.

Dara ikut terbang karena tidak punya tempat lain, bukan karena memaafkan. Dia membantu membaca radar, dan jawabannya pendek-pendek. Kepercayaannya kembali pelan-pelan sampai Neptunus.

Babak ini ditutup dengan Sena memadamkan Suar Bumi:

> **Purnama:** Tanganmu gemetar. Tangan dia juga, waktu itu.

Cara main khusus: **lampu Pipit**, nyala atau mati dengan satu tombol. Menyala, kamu melihat jauh tapi laron mengejarmu. Mati, kamu aman dari laron tapi cuma melihat bayangan.

### Neptunus dan tiga ending

Elang datang untuk menyalakan Suar terakhir dan memanen seluruh kawanan. Sudah terlalu lama dia memakai inti asing, jadi tubuh dan kapalnya sudah menyatu. Boss terakhir: **Elang, Nakhoda Suar**. Penjaga yang dulu kamu lawan datang membantu, satu per satu.

Setelah Elang kalah, kawanan masih di sana, dan cahaya Suar menarik semuanya ke arah kalian.

| Ending | Cara membuka | Yang terjadi |
|---|---|---|
| **Pulang** (bahagia) | Semua Surat Telat sudah diantar | Orang-orang yang suratnya kamu antar menjawab panggilanmu. Delapan Suar menyala bergantian, dijaga bergiliran seperti ronda malam, jadi kawanan terus berputar dan tidak pernah hinggap. Kepompong punya waktu untuk terbuka sendiri |
| **Mengantar** (sedih) | Surat belum lengkap | Tidak ada yang bisa berjaga. Kala dan Pipit memimpin kawanan pergi dari tata surya. Sena mencoret namanya sendiri dari papan, dan menulis nama Kala |
| **Nakhoda** (buruk) | Terima tawaran Elang | Sena menggantikan Elang. Adegan terakhir: dia menghubungi seorang anak lewat radio dan berjanji menulis namanya kembali |

Adegan terakhir ending Pulang:

> *Hari Jumat. Dermaga yang baru setengah dibangun.*
> **Dara:** Kok bawa tiga roti?
> **Sena:** Satu buat kamu.
> **Kala:** Aku telat, ya?
> **Pipit:** Setahun lebih. Dan kamu ngorok.

Pipit tetap Pipit setelah Kala keluar. Tidak ada yang hilang. Dara mengambil rotinya, dan itu cara dia memaafkan.

Kalau pemain mendapat ending Mengantar, layar akhir menunjukkan jumlah surat yang belum terkirim. Mereka tahu ada akhir lain, dan tahu cara mencapainya.

### Cerita yang harus dicari

- **Gaya Elden Ring:** tiap modul dan barang punya satu kalimat yang tidak dijelaskan. Contoh Sel Serap: *"Dibuat Dewan sebelum Malam Padam. Tidak ada yang bertanya apa yang diserapnya."* Pemain yang teliti bisa menebak twist 2 sejak Bumi.
- **Gaya Resident Evil:** catatan pekerja Dewan yang makin lama makin ketakutan, tercampur di antara Surat Telat.

### Yang harus berubah di `CERITA.md` kalau ini disetujui

- Kala tidak lagi menunggu di Neptunus. Dia ada di Pipit sejak awal.
- "Semua padam bersamaan" dan "Kala terluka di Suar kedua" sekarang cocok: perintahnya serentak tapi cuma bertahan sebentar, jadi tiap Suar harus dikunci langsung.
- Urutan jadi sembilan babak, karena ada Bumi Padam.
- Kala kakak kandung Sena. Twist 1 paling kuat kalau begitu.

## 2. Surat Telat

Pipit itu kapal pos, tapi game belum memakainya. Di palkanya masih ada surat yang setahun tidak terkirim.

- Satu surat tersembunyi per level, di jalur yang lebih berbahaya. Boss tidak punya.
- Isinya dua atau tiga kalimat dari orang biasa. Contoh: *"Untuk Pak Mirza di menara jaga. Kopinya sudah kubelikan. Pulang jam berapa?"*
- Di Bumi Padam, sebagian alamatnya sudah kosong.
- Mengantar semuanya membuka ending bahagia.
- Surat terakhir untuk Sena, dari Kala. Baru bisa dibuka di Neptunus.

Murah dibuat karena hampir semuanya teks, dan pemain punya alasan mengulang level lama.

## 3. Kroco dan rintangan

Sekarang ada empat jenis: puing, drone, turet, penyergap. Semuanya datang satu-satu. Yang belum ada: kawanan kecil yang enak disapu.

### Kroco baru

| Nama | Perilaku | Jawaban pemain | Ukuran |
|---|---|---|---|
| **Nyamuk** | Robot kecil, 6 sampai 10 sekaligus dalam barisan (V, ular, lingkaran). Hancur sekali tembak | Sapu barisannya | Sedang |
| **Laron** | Nyamuk versi makhluk. Baru muncul setelah Suar Bumi menyala | Sama, plus lampu di Bumi Padam | Kecil, kalau Nyamuk sudah ada |
| **Maling** | Mencuri serpih dari palka lalu kabur | Kejar sebelum lolos, serpihnya kembali | Kecil |
| **Tameng** | Melindungi musuh di dekatnya | Hancurkan dulu, atau tembak dari sisi lain | Sedang |
| **Induk** | Besar dan pelan, terus melepas kroco | Kroco sedikit dulu, atau langsung induknya? | Sedang |

Catatan angka: satu tembakan memakai 4 tenaga, jadi menyapu 10 Nyamuk memakan 40 dari 100. Pemain bakal lelah terus. Jadikan kroco yang hancur mengembalikan sekitar 3 tenaga. Menyapu kroco jadi cara mengisi tenaga sebelum lawan besar.

### Rintangan

| Nama | Bentuk | Jawaban | Ukuran |
|---|---|---|---|
| **Pintu stasiun** | Dinding dengan satu lubang | Masuk lubangnya. Polanya sudah ada di jurus Cincin Purnama | Kecil |
| **Laser** | Garis nyala-mati dengan irama tetap | Lewat saat mati | Kecil |
| **Ranjau** | Meledak berantai | Tembak satu, musuh di dekatnya ikut kena | Kecil |
| **Panel berputar** | Sayap satelit raksasa berputar pelan | Ikuti arah putarannya | Sedang |
| **Lorong sempit** | Ruang gerak mengecil sebentar | Tenang, jangan rakus | Sedang |
| **Hujan batu** | Lingkaran merah menandai tempat jatuh | Keluar dari tanda | Kecil |
| **Arus** | Mendorong kapal ke satu sisi | Lawan arus, atau tumpangi | Kecil |

Satu level cukup satu atau dua rintangan baru. Perkenalkan satu dengan aman di stage 1, campur dengan musuh di stage 2, lalu buat sulit di stage 3.

Semua tetap ikut prinsip P1: ada tanda dulu sebelum kena.

## 4. Peta taktis

Sekarang tiap level garis lurus: stage 1, 2, 3. Usulan: tiap level jadi **papan** yang dilihat dari atas, seperti peta di game taktik. Kapalmu jadi bidak, dan kamu memilih petak berikutnya.

```
                 [? Sinyal aneh]───[Harta]
                /                         \
[Mulai]──[Tempur]                          [Kotak Hitam]
                \                         /
                 [Bahaya: laser]───[Pos]─
                          ▲
                      Pemburu
```

Aturannya:

1. Papan berisi 7 sampai 9 petak, tapi sekali jalan cuma lewat 3 atau 4. Lamanya tetap sekitar 2 sampai 3 menit.
2. Isi petak kelihatan sebelum dipilih: musuh apa, hadiahnya apa. Pemain bisa ganti modul dulu.
3. **Pemburu** bergerak satu petak setiap kamu bergerak. Kalau dia sampai di petakmu, stage itu jadi sergapan yang lebih ramai.
4. Jalur berbahaya memberi serpih atau Surat Telat. Jalur aman melewati Pos.

| Petak | Isi |
|---|---|
| Tempur | Stage biasa |
| Bahaya | Sedikit musuh, banyak rintangan |
| Harta | Serpih banyak, ada Maling |
| Pos | Beli modul. Pemburu tetap maju satu langkah |
| Sinyal | Cerita pendek dengan dua pilihan |
| Sarang | Satu Induk, hadiah besar |

Di **Bumi Padam**, papannya adalah kota. Kamu bisa menyalakan lampu di satu distrik supaya kawanan pergi ke sana, lalu lewat distrik lain yang gelap. Taktik dan ceritanya jadi satu hal yang sama.

**Yang tidak disarankan:** pertempuran giliran per petak seperti game taktik penuh. Itu game kedua di dalam game ini, dan inti Lintas Planet adalah menghindar dan menembak langsung. Papan memberi rasa taktiknya tanpa membuang itu.

## 5. Grafik

### Yang ada sekarang

- Gaya low-poly polos, kapal kuning, langit biru tua. Rapi dan punya karakter. **Pertahankan gayanya.**
- Purnama dengan satu mata adalah desain terbaik di game ini.
- **Masalah terbesar:** semua stage memakai latar yang sama, yaitu Bumi di kiri bawah. Cerita bilang "Lorong Tanpa Lampu" di dalam stasiun, layarnya tetap luar angkasa terbuka.
- Musuh kecil dan jauh, jadi sering cuma kelihatan titik merah.
- Bumi hampir semuanya laut, tanpa awan.
- Pipit belum kelihatan seperti kapal pos.

### Urutan yang disarankan

| # | Perubahan | Kenapa | Ukuran |
|---|---|---|---|
| 1 | **Latar per level** | Paling terasa. Tiap level jadi tempat sendiri | Sedang |
| 2 | **Rasa pukulan**: kilat putih saat kena, jeda sangat singkat saat musuh hancur, kamera melebar saat menghindar | Pertempuran terasa berbobot | Kecil |
| 3 | **Bumi lebih hidup**: benua lebih banyak, awan, garis tipis atmosfer | Terlihat di setiap layar | Kecil |
| 4 | **Musuh lebih terbaca**: bentuk lebih besar dan beda, bagian menyala | Kroco baru butuh ini | Kecil |
| 5 | **Pipit kapal pos**: garis merah putih, cap pos, tas surat | Karakter dan cerita | Kecil |

### Latar

| Tempat | Yang terlihat | Warna |
|---|---|---|
| Sabuk Rongsok | Bangkai satelit raksasa lewat di kejauhan | Biru sekarang, tepi jingga |
| Stasiun Merpati | Di dalam lorong. Rangka melintas, lampu darurat, akar hijau di dinding | Gelap, kuning redup |
| Bayang Bulan | Permukaan Bulan di bawah, terbelah terang dan gelap | Abu-abu dan hitam |
| Kota Dermaga | Menara rendah, ribuan jendela kuning, lampion | Biru malam, kuning hangat |
| Bumi Padam | Menara yang sama, miring dan terbungkus sayap. Hanya lampu Pipit yang menyala | Cokelat gelap |

### Arti warna, sama di seluruh game

- **Kuning**: rumah, manusia, Pipit.
- **Hijau**: asing. Laron berbadan hijau redup, sama dengan kristal di sayap Pipit. Pemain yang teliti bisa menebak hubungannya jauh sebelum Uranus.
- **Merah**: menyerang. Laron berubah dari hijau ke merah saat menerjang, seperti mata Purnama sekarang.

Suara juga belum ada sama sekali. Untuk rasa bertempur, suara tembak, kena, dan aba-aba boss lebih berpengaruh daripada model baru.

## 6. Planet lain, ringkas

Tahap perasaan dan cara main utamanya sudah ada di `CERITA.md`. Ini tambahannya.

| Planet | Boss | Ide pertarungan | Rintangan khas |
|---|---|---|---|
| Mars | **Fobos dan Deimos** | Dua boss kembar. Kalahkan satu, yang lain mengamuk | Badai debu |
| Merkurius | **Induk Laron** | Boss laron pertama, bersembunyi di silau. Merkurius tidak punya bulan, jadi tidak ada penjaga. Itu sebabnya Kala terluka di sini | Panas, berlindung di balik bayangan |
| Venus | **Gema** | Meniru gerakmu beberapa detik yang lalu | Kabut, sonar yang menangkap dua detak di kapalmu |
| Jupiter | **Io** | Kalah di pertemuan pertama, seperti prolog | Gravitasi menarik |
| *Bumi Padam* | **Purnama Gerhana** | Lihat bagian 1 | Lampu |
| Saturnus | **Titan** | Tidak menyerang. Kamu terbang bersamanya | Meluncur di cincin |
| Uranus | **Miranda** | Memakai modul yang kamu lepas | Dunia miring, angka jarak ke sumber sinyal |
| Neptunus | **Triton**, lalu **Elang** | Elang memakai jurus semua penjaga. Penjaga lama datang membantu | Semua |

## 7. Tugas untuk Claude Code

Urutan disarankan. Kerjakan satu, mainkan, baru lanjut. "Jebakan" adalah hal di kode sekarang yang akan bikin salah.

### T2: Kroco dan rintangan pertama
- **Isi:** Nyamuk dalam barisan, Maling, Pintu stasiun, Laser. Pasang di level Bumi yang ada.
- **Jebakan:** bot di `bot.ts` harus bisa membaca rintangan baru, kalau tidak angka kesulitannya bohong. Tiap `Kumpulan` musuh cuma menampung 40 benda. Jenis baru juga harus masuk `JENIS`, `GEO`, dan `dunia3d.ts`.
- **Selesai kalau:** `npm run cek` hijau, dan bot santai tetap menang minimal 85% di level pertama.

### T3: Latar per level dan rasa pukulan
- **Isi:** bagian 5 nomor 1 sampai 4.
- **Jebakan:** `Tampilan` membangun satu latar saat game dibuka. Latar harus bisa diganti per level, dan yang lama dibuang dari memori. Jeda singkat saat musuh hancur diatur di tampilan atau `main.ts`, jangan di `simulasi.ts`. Hormati setelan kurangi gerakan.
- **Selesai kalau:** tiga level Bumi langsung bisa dibedakan dari gambar layar, dan fps di 1080p tetap minimal 55.

### T4: Suara dasar
- **Isi:** tembak, kena, terluka, menghindar, aba-aba tiap jurus boss, tenaga habis. Tombol matikan suara.
- **Jebakan:** browser memblokir suara sebelum pemain menekan sesuatu. Mulai dari tombol Mulai.
- **Selesai kalau:** jurus boss bisa dikenali dari suaranya saja.

### T5: Peta taktis
- **Isi:** bagian 4 untuk tiga level Bumi. Pemburu boleh menyusul.
- **Jebakan:** `perjalanan.stage` sekarang nomor urut, dan dipakai aturan gagal, bangkai, Pos, serta simpanan. Kalau jadi petak, simpanan lama harus tetap terbaca. "Korbankan kemajuan" berarti kembali ke petak Mulai.
- **Selesai kalau:** tes membuktikan setiap jalur sampai ke akhir, dan simpanan versi lama terbuka tanpa kehilangan apa pun.

### T6: Kota Dermaga dan Dara
- **Isi:** level setelah Purnama. Turun menembus awan, mengantar surat di festival, lalu laron pertama. Tenang, sedikit musuh. Pesan radio Dara di hangar.
- **Jebakan:**
  - `terbuka` melewati boss saat mengurutkan level. Level apa pun setelah Purnama, termasuk Mars nanti, akan terbuka walau Purnama belum kalah.
  - `siapTamat` menghitung semua level planet, jadi akhir cerita Bumi akan menunggu level ini. Keluarkan level ini dari hitungan itu.
  - Tes "pemain yang diam saja kalah di semua stage" akan merah untuk stage tenang. Beri tanda stage tenang di data, dan kecualikan hanya yang bertanda.
- **Selesai kalau:** Purnama kalah, Kota Dermaga terbuka, dan pemain yang sudah tamat Bumi juga bisa masuk.

### T7: Surat Telat
- **Isi:** bagian 2 untuk semua level Bumi, plus daftar surat di hangar.
- **Selesai kalau:** surat yang sudah diambil tetap ada setelah halaman dimuat ulang.

### T8: Mars
- **Isi:** meteran amarah dari `CERITA.md`, boss Fobos dan Deimos, pesan Dara kedua.
- **Jebakan:** `main.ts`, `layar.ts`, dan `dunia3d.ts` menganggap planetnya cuma satu (`PLANET[0]`). Aturan boss selalu terbuka juga harus dibatasi per planet, kalau tidak boss Mars bisa dilawan sejak awal game.

### T9: Dialog Bumi versi baru
- **Isi:** kerjakan sebelum T6. Tambah rasa malu Sena dan Nakhoda Elang ke prolog, plus satu kalimat rahasia di tiap modul dan barang. Kalimat di tabel petunjuk twist 1 jangan diubah.
- **Contoh prolog:** *"Malam itu giliran Sena yang berjaga. Paginya, namanya dicoret dari papan dermaga."* Lalu Elang: *"Nyalakan delapan Suar, dan aku sendiri yang menulis namamu kembali."*
- **Jebakan:** tokoh baru harus masuk `Pembicara` di `tipe.ts`. Teks di game tidak boleh membocorkan twist. Pindahkan cerita resmi ke `CERITA.md` di tugas ini juga.
- **Selesai kalau:** `npm run cek` hijau, dan orang yang belum baca dokumen ini tidak menebak twist 1 dari Bumi saja.

### Setelah itu
Merkurius, Venus, Jupiter, lalu **Bumi Padam** yang memakai ulang peta Kota Dermaga. Karena petanya dipakai dua kali, kota layak dibuat bagus sejak T6.

## 8. Keputusan

**Sudah diputuskan pemilik proyek (2026-12-30):** penyebabnya Laron, Bumi hancur setelah Jupiter, perkembangan Sena mengikuti pola Zuko, ada twist besar, dan ada ending bahagia.

**Masih perlu dijawab:**

1. **Twist 1, Kala ada di dalam Pipit.** Setuju? Hampir semua petunjuk bergantung ke sini.
2. **Papan taktis dengan stage terbang, bukan pertempuran giliran?** Saran: ya.
