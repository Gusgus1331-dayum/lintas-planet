# Mars, versi lengkap (berisi bocoran)

Rancangan terkunci untuk Mars di game utama. Prototipenya di `prototipe/mars/` tetap ada dan tidak diubah. Kalau dokumen ini beda dengan kode, kode yang benar, dan dokumen ini diperbaiki di commit yang sama.

## Inti

Perangnya selesai sebelas tahun lalu, tapi tidak ada yang bilang ke tanahnya. Sena marah ke Kala, dan yang kena Pipit. Cara mainnya ikut marah: kemarahan bikin kuat, lalu bikin rugi. Yang menang yang tahu kapan berhenti menembak.

Yang harus diingat pemain: langit oranye dengan Fobos raksasa terbit di cakrawala, hutan antena yang karatnya gugur seperti daun, dan senja Mars yang biru.

## Peta

Potongan samping gunung Olympus. Tiap stage satu ruangan bernomor 1 sampai 18, disambung lorong, lift, dan tangga. Ruangan yang selesai lampunya menyala, dapat centang dan bintang. Yang terkunci gelap. Di atas gunung ada langit, Fobos, dan Deimos. Warnanya merah karat, oranye, dan lampu kuning. Tidak memakai ungu neon dari gambar acuan.

Urutannya bercabang: setelah Gerbang Debu, Hutan Karat dan Ladang Bangkai terbuka bersamaan. Pawai terbuka setelah salah satunya selesai. Puncak Olympus selalu terbuka, seperti Purnama.

| Level | id | Butuh | Stage (nomor ruangan) | Tempat | Boss |
|---|---|---|---|---|---|
| I. Gerbang Debu | `mars-gerbang` | - | 1 Pendaratan, 2 Ladang Ranjau, 3 Toa di Gerbang | `gurun` | Kompor |
| II. Hutan Karat | `mars-karat` | gerbang | 4 Jalan Daun Besi, 5 Antena yang Mendengar, 6 Yang Paling Lama Berdiri | `karat` | - |
| III. Ladang Bangkai | `mars-bangkai` | gerbang | 7 Semua Menghadap Depan, 8 Badai Bergelombang, 9 Asap Biru | `bangkai` | - |
| IV. Pawai Terakhir | `mars-pawai` | karat atau bangkai | 10 Tangga Marineris, 11 Jembatan Seribu Regu, 12 Perintah Terakhir | `jurang` | Komando |
| V. Bangsal Nol | `mars-benteng` | pawai | 13 Lorong Seragam, 14 Lampu Berkedip, 15 Bangsal Nol | `benteng` | Suster Nol |
| VI. Puncak Olympus | `mars-bos` | selalu terbuka | 16 Di Atas Badai, 17 Dua yang Tidak Bicara | `puncak` | Fobos dan Deimos |
| VII. Senja Biru | `mars-senja` | boss kalah | 18 Senja Biru | `gurun`, langit diganti | - |

Bintang tiap ruangan: satu karena selesai, satu kalau nyawa akhir minimal 60%, satu kalau lagunya sedang penuh (lapis 3) saat selesai.

Sebelum ruangan 9 ada pilihan: `tolong` Jali (ruangan 9 dimulai dengan nyawa separuh) atau `kejar` Suar. Tersimpan, karena ikut menentukan akhir cerita.

## Tempat

| id | Yang ditonjolkan | Langit | Tanah | Aksen |
|---|---|---|---|---|
| `gurun` | Bukit pasir, batu berlapis, Fobos raksasa terbit dari barat, bintang tembus langit oranye, puting debu di kejauhan | `#7a1712` ke `#e8874a` | `#c2452d` | `#ffb066` |
| `karat` | Hutan antena. Serpih karat merah dan oranye gugur seperti daun, batang gelap, jalan pucat berkelok | `#5a1a18` ke `#d9772a` | `#8a3220` | `#ff9a4a` |
| `bangkai` | Ratusan kapal perang mati, semua hidungnya ke arah yang sama. Badai berdinding di cakrawala | `#6a1a14` ke `#c86a3a` | `#a83c26` | `#ffb066`, satu titik kuning Pipit |
| `jurang` | Valles Marineris: tebing berlapis setinggi langit, kabut di dasar, jembatan gantung, barisan mesin di teras | `#8a2a1a` ke `#f0a060` | `#b0502e` | `#ffd08a` |
| `benteng` | Horor. Lorong markas, seragam masih tergantung, lampu berkedip mengikuti ketukan, gelap di ujung | tertutup | `#3a1c18` | `#ff5a36`, `#ffe0b0` |
| `puncak` | Di atas badai. Langit hampir hitam, bintang terang, lautan debu di bawah, dua bulan dekat sekali | `#0c0608` ke `#a83a20` | `#6a2a1e` | `#ffd9a0` |
| Senja Biru | Matahari terbenam biru, yang memang nyata di Mars | `#2a3a5a` ke `#9fd0ff` di sekitar matahari, pinggirnya tetap karat | `#7a3a2c` | `#bfe4ff` |

Hijau tetap berarti aman, kuning berarti rumah dan Pipit.

## Amarah dan Pasir

Berlaku di semua stage Mars (`DefStage.amarah`). Angkanya di `src/aturan/amarah.ts`.

| Tingkat | Mulai | Untung | Rugi |
|---|---|---|---|
| Tenang | 0 | Menghindar 20% lebih murah | - |
| Panas | 40 | Tembakan 50% lebih sakit | Menghindar 50% lebih mahal |
| Meledak | 100 | Tembakan dua kali lebih sakit, 8 ketukan | Sel Pulih terkunci, lalu tenaga habis dan amarah balik ke 30 |

- Naik: kena +22, tembakan memantul +6, diejek +10, dan selama Toa Kecil hidup.
- Turun: hindaran pas ketukan -18, berhenti menembak dua ketukan lalu -3 tiap ketukan.
- **Balas**: hindaran tepat saat Panas memakai 30 amarah dan melempar satu tembakan balik yang besar.
- **Pasir**: empat ketukan di luar perlindungan saat badai membuat tembakan macet di tiap ketukan keempat, sampai berhenti menembak dua ketukan.

## Boss

Tiap boss punya lagu, tempo, dan kelemahan sendiri. Ganti fase boleh ganti lagu, jadi temponya berubah di tengah pertarungan (`FaseBos.lagu`).

| Boss | Tempo | Kelemahan | Jurus |
|---|---|---|---|
| **Kompor**, drone pengejek | 132, lalu 152. Makin panik makin ngebut | Toanya tertutup memantulkan tembakan. Tembak cuma waktu dia ambil napas | `teriak`, `percik`, `pantul`. Tiap ejekan menaikkan amarah |
| **Komando**, radio berjalan yang memimpin pawai | 104, berat. Fase dua 126 | Pelat depannya menahan 65%. Terbuka waktu HORMAT | `barisan`, `salvo`, `antena` |
| **Suster Nol**, mesin perawat yang mencari pasien | 88 tiga ketuk seperti nina bobo, lalu 116 | Dia mengejar yang gelisah. Tembakan cuma setengah kecuali amarahmu Tenang, atau matanya sedang tertutup | `lampu`, `jarum`, `perban`, `gelap` |
| **Fobos dan Deimos** | 120 bersama. Sisa Fobos 156, sisa Deimos 80 | Pancing `laras` Deimos supaya kena Fobos. Yang tersisa meniru jurus saudaranya dengan canggung | `hantam`, `laras` |

## Bahaya baru

| Jenis | Bentuk | Aba | Lama | r | Letak |
|---|---|---|---|---|---|
| `antena` | jalur | 3 | 0.4 | 3.2 | `x` |
| `runtuh` | jalur | 3 | 0.5 | 5.2 | `x` |
| `laras` | jalur | 4 | 0.6 | 3 | `x`, terkunci 1.5 ketukan sebelum |
| `jarum` | jalur | 2.5 | 0.4 | 1.2 | `x`, boleh banyak |
| `salvo` | baris | 3 | 0.4 | 2.6 | `y`, boleh banyak |
| `teriak` | baris | 3 | 0.6 | 3 | `y`, boleh banyak |
| `percik` | lingkaran | 2.5 | 0.3 | 3.4 | `x`, `y` |
| `pantul` | lingkaran | 2 | 0.3 | 3 | `x`, `y` |
| `hantam` | lingkaran | 2 | 0.3 | 3.8 | `x`, `y` |
| `mortir` | lingkaran | 3 | 0.3 | 3.2 | `x`, `y` |
| `badai` | lindung | 4.5 | 3 | 4.8 | aman di sekitar `x` |
| `barisan` | lindung | 4.5 | 5 | 4.6 | aman di sekitar `x`, pindah `geser` tiap ketukan |
| `perban` | sela | 3 | 0.5 | 3.4 | aman di sekitar `y` |
| `lampu` | sorot | 4 | 5 | 4.4 | aman di dalam lingkaran, pindah satu titik `x`,`y` tiap ketukan |

## Musuh baru

| Jenis | Nama | Tingkah |
|---|---|---|
| `tameng` | Prajurit Tameng | Tamengnya turun di dua ketukan dari empat. Selain itu tembakan mental |
| `penembak` | Mortir Tua | Mulai dari jauh, tiap empat ketukan melempar `mortir` ke letakmu lalu maju selangkah. Amplop Sobek baru sampai di langkah ketiga |
| `toa` | Toa Kecil | Tidak menyerang. Selama hidup, amarahmu naik |
| `seragam` | Seragam Kosong | Cuma kelihatan dan bisa kena di ketukan genap. Mendekat waktu tidak kelihatan |
| `regu` | Regu Pesawat | Barisan `baji`, `ular`, `pagar`, atau `cincin`. Menyusul dari belakang selama 8 ketukan, berkedip seketukan, lalu menukik bergiliran. `ular` cuma menyeberang |

Aturannya di `src/aturan/regu.ts`. Kroco kecil (`regu`, `drone`, `penyergap`) mati sekali tembak. Yang besar punya titik lemah, dan tembakan ke situ `LEMAH` (3) kali lebih sakit:

| Jenis | Terbuka waktu |
|---|---|
| `turet` | Berkedip sebelum menembak |
| `penembak` | Ketukan terakhir dari empat |
| `toa` | Dua ketukan terakhir dari delapan, sebelum memanggil regu |
| `seragam` | Mengincar dan menerjang |

Nyawa musuh besar dikali `tebal()`: pangkat 0,4 dari kerusakan kapal, jadi kapal yang dua kali lebih kuat menghadapi musuh 1,3 kali lebih tebal.

## Penjual

**Uni Bara**, juru masak pasukan yang buka warung di Barak Sumbu, dermaga Mars. Logat Minang tipis, "Uni" untuk dirinya sendiri. Dia tahu perangnya sudah selesai, tapi tetap masak seribu porsi. Piring yang bertumpuk di lengannya ikut dijual jadi pelat kapal. Togar tetap sampai duluan di pos antar stage.

| Barang | id | Guna |
|---|---|---|
| Radiator Bekas | `radiator` | Amarah turun 60% lebih cepat |
| Saringan Pasir | `saringan` | Pasir dua kali lebih lama masuk |
| Sumbu Pendek | `sumbu` | Panas mulai di 30 dan tembakannya lebih sakit lagi |
| Pelat Piring | `piring` | Menahan satu pukulan penuh tiap stage |
| Gema Toa | `gema` | Hindaran pas ketukan bikin tembakan berikutnya dua kali lebih sakit |
| Palu Pawai (senjata) | `palu` | Satu pukulan berat tiap ketukan |
| Es Lilin (bekal) | `eslilin` | Amarah naik 30% lebih lambat |
| Sambal Karat (bekal) | `sambal` | Mulai stage dalam keadaan Panas |
| Kelambu (bekal) | `kelambu` | Pasir tidak masuk mesin |

Kapal: wujud keempat **Pipit Baja** (pelat perang, menahan satu pukulan tiap stage). Setelah Bumi tamat, tiap upgrade bisa sampai tingkat 7, butuh 2 stage per upgrade, dan serangan musuh ikut 5% lebih sakit (lihat `docs/SPEC.md`, bagian Uang dan gagal).

## Tanda bahaya yang ramah

Lingkaran merah bersilang dihapus. Aturannya: bendanya yang dilihat, tandanya cuma membantu.

1. Benda yang datang terlihat utuh sejak aba-aba. Tandanya tipis dan tidak pernah menutupinya.
2. Warnanya kuning gading, baru jadi oranye di ketukan terakhir. Tidak ada merah penuh dan tidak ada silang.
3. Waktunya dibaca dari busur yang menutup, pas ketukan.
4. Di Setelan ada pilihan "Tegas" untuk yang mau tanda lama.

## Selesai kalau

- Bot santai menang 85 sampai 95% di stage biasa dengan berapa pun upgrade, rata-rata sekitar 20% lawan boss dengan 12 dan 16 upgrade, dan sekitar 43% dengan 20 dan 28. Diukur 2027-01-02, 50 kali per stage.
- Semua serangan mendarat pas ketukan dan selalu ada tempat aman yang terjangkau.
- Minimal 55 fps di 1080p, dan unduhan pertama tetap di bawah 1 MB gzip.
- Simpanan Bumi yang lama terbaca, dan Mars terbuka untuk yang sudah menamatkan Bumi.
- `npm run cek` hijau.
