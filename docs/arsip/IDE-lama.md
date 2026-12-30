# Ide lama (riwayat)

Bagian 2 sampai 8 dari `docs/IDE.md`, dari zaman versi 0.1. Tidak perlu dibaca untuk bekerja. Yang jadi dibuat sudah ada di `SPEC.md`, `CERITA.md`, `PLANET.md`, dan `CHANGELOG.md`.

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
