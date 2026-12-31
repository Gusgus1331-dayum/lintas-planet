# SPEC prototipe planet

Halaman sendiri di `/prototipe/`, terpisah dari game utama. Tiap folder `prototipe/<id>/` yang punya `index.html` jadi satu halaman.

| Berkas | Isi |
|---|---|
| `prototipe/daftar.ts` | Planet yang terdaftar. Halaman daftar dan semua tes membacanya |
| `prototipe/inti/tipe.ts` | Bentuk data satu planet: serangan, kalimat, babak, dan alur adegan |
| `prototipe/inti/serangan.ts` | Bentuk serangan. `dalamSerangan` dipakai gambar, tabrakan, bot, dan tes |
| `prototipe/inti/laga.ts` | Aturan satu babak, termasuk harga gerakan di `HARGA` |
| `prototipe/inti/bot.ts` | Bot santai dan jago untuk semua planet |
| `prototipe/inti/simpanan.ts` | Simpanan prototipe |
| `uji/prototipe.test.ts` | Tes bersama semua planet. `PLANET=mars` memeriksa satu saja |
| `uji/prototipe-layar.ts` | Tes bersama di browser, misalnya `tamat-mars kalah-mars` |
| `prototipe/inti/jalan.ts` | Alur adegan, putaran utama, musik. Dipanggil `main.ts` tiap planet |
| `prototipe/inti/panggung.ts`, `hud.ts`, `layar.ts`, `tokoh.ts` | Gambar 3D polos, panel, layar, dan wajah tokoh |

**Harga gerakan.** Nyawa dan tenaga 100, tiga sel pulih.

| Aksi | Harga |
|---|---|
| Menghindar | 26 tenaga, separuh kalau pas ketukan (selisih paling banyak 0,12 detik) |
| Menghindar lagi dalam 2 ketukan | 1,5 kali lipat, dan jeda sesudahnya 0,6 detik, bukan 0,2 |
| Menembak | 5 tenaga tiap setengah ketukan, laju kapal jadi 62%, tenaga tidak pulih |
| Tenaga habis | Oleng satu ketukan: bisa bergerak, tidak bisa menghindar atau menembak |
| Sel pulih | Satu ketukan, lalu nyawa +45. Kena saat itu, selnya hangus |

**Boss.** Kalau sendirian, nyawanya dibagi rata antar fase. Kalau lebih dari satu, tiap lawan punya nyawa sendiri dan `faseLanjut` memilih fase berikutnya saat salah satu tumbang. Tiap fase memutar `kenal` sekali, lalu `acak` yang dikocok, lalu `tutup` yang jadi celah dengan kerusakan dua kali lipat. Ganti fase membatalkan serangan yang belum terlihat dan memberi jeda empat ketukan.

**Mekanik khas.** Lewat `babak.khas`, dipanggil tiap langkah. Boleh mengubah `pengali`, `dorong`, dan `khas`, atau memanggil `lukai`. Ukurannya tampil lewat `babak.meter`.

**Simpanan.** Kunci `lintas-planet-prototipe`, versi 1: `jejak` (pilihan tiap planet), `dibuka`, `kemajuan` (adegan terjauh), dan `menang` (boss yang pernah dikalahkan). Yang tidak terbaca disalin ke `lintas-planet-prototipe-rusak`.

**Tes tiap planet.** Data lengkap, serangan baru dikenalkan sendirian dulu, semua serangan bisa dihindari dengan laju tiga perempat tanpa menghindar, bot diam kalah, bot jago menang minimal 90%, bot santai di rentang `santai`. Di browser: tamat sampai pilihan (Chrome), simpanan Bumi tidak berubah, layar gagal menyebut sebab dan kiat, dan minimal 55 fps di 1080p.

**Benda terbang.** Serangan yang punya `hp` bisa ditembak sebelum sampai. Yang pecah tidak jadi mendarat, dan `babak.saatPecah` dipanggil.

**Lajur aman.** Bentuk `lindung` berbahaya di mana-mana kecuali lajur tegak selebar `r`. Dengan `geser`, lajurnya berjalan selama serangan menyala.

**Adegan bersyarat.** Cerita dengan `syarat` cuma muncul kalau bossnya pernah kalah, pilihannya diambil, atau `jika` cocok dengan pilihan di planet lain. Aturan membaca hal yang sama lewat `d.bekal`.

**Alat ukur.** `node uji/seimbang-prototipe.ts <planet>` mengukur semua babak dengan bot dan bisa mencoba banyak angka sekaligus. `node uji/foto-prototipe.ts <planet> <babak>@<ketukan>` memotretnya.

## Sentakan saat bermain

- Buat bahan 3D baru di `tambah`, bukan belakangan. Panel dan shader dipanaskan di balik layar memuat, dan yang terlambat dibuat bisa menyentak permainan.
- Saat mengukur sentakan, buka browser baru tiap percobaan. Halaman kedua di browser yang sama selalu tampak mulus.

## Mars

Angkanya di `AMARAH` dalam `prototipe/mars/amarah.ts`.

| Kejadian | Amarah |
|---|---|
| Kena, atau pelat menahan tabrakan | +22 |
| Tembakan meleset atau dipantulkan | +6 |
| Diejek Kompor | +10 |
| Menghindar pas ketukan | -18 |
| Berhenti menembak lebih dari 2 ketukan | -2 tiap ketukan |

| Tingkat | Mulai | Akibat |
|---|---|---|
| Tenang | 0 | Menghindar 0,8 kali harga |
| Panas | 40 | Tembakan 1,5 kali, menghindar 1,5 kali harga |
| Meledak | 100 | Tembakan 2 kali dan sel pulih terkunci selama 8 ketukan. Setelah itu tenaga habis dan amarah tinggal 30 |

- **Pasir di mesin:** 4 ketukan di luar lajur hijau saat badai datang. Tembakan macet tiap ketukan keempat, sampai berhenti menembak 2 ketukan.
- **Kompor:** tembakan ke toa yang tertutup kembali ke penembaknya. Satu ketukan setelah toa menutup masih dianggap masuk.
- **Fobos dan Deimos:** laras Deimos mengurangi 90 nyawa Fobos kalau dia di jalurnya. Ranjau yang pecah mengurangi 70 nyawa penjaga di dekatnya, dan memecahkan ranjau lain dalam jarak 8.
- **Pipit Baja:** laju 0,88 kali, menahan satu tabrakan tiap babak.

## Merkurius

Angkanya di `PANAS` dalam `prototipe/merkurius/panas.ts`. Semua per ketukan, kecuali disebut lain.

| Keadaan | Panas |
|---|---|
| Kena matahari | +7 |
| Terkejar fajar (Garis Fajar) | +11 |
| Di bayangan atau malam | -10 |
| Saat sayap Induk Laron menutup matahari | -4 |
| Tiap tembakan | +3 |

- **Terbakar:** panas 100. Nyawa berkurang 5 tiap ketukan dan tidak bisa ditangkis, sampai masuk bayangan.
- **Bayangan:** lajur selebar 9 yang pindah tiap 8 ketukan, selama 2 ketukan. Tujuannya terlihat 4 ketukan sebelumnya.
- **Sirip (Q):** terbuka 1,2 ketukan, harga 12 tenaga, jeda 10 ketukan, atau 4 setelah mengalahkan Si Suluh. Sinar yang dipantulkan mengurangi 110 nyawa boss. Selama terbuka tidak bisa menembak.
- **Cermin Dewan:** kalau ditembak, sinarnya pindah ke sisi seberang.
- **Si Suluh:** menyorot yang paling panas, pemain atau salah satu dari dua bangkai. Bangkai yang disorot meledak dan mengurangi 190 nyawanya. Tembakan langsung cuma seperempat, kecuali saat celah.
- **Garis Fajar:** jaraknya mulai 260 meter, berkurang saat menembak dan saat kena. Kalau nol, tidak ada tempat teduh sampai jaraknya 80 meter lagi.
- **Induk Laron:** fase pertama menyergap tempat bayangan berada saat serangannya mendarat. Fase kedua gelap: di atas 45 panas, terkamannya mengunci 0,8 ketukan sebelum mendarat, bukan 1,2.
- **Pipit Cermin:** laju 0,95 kali.

## Venus

| Hal | Aturan | Letak angka |
|---|---|---|
| Sonar | Nyala 4 ketukan, tanda bahaya tampil 4 ketukan lebih awal | `SONAR` di `prototipe/venus/sonar.ts` |
| Lonceng | Tiap 8 ketukan. Sonar yang pas dengannya tidak terdengar. Lonceng saku melebarkan waktunya | `SONAR` |
| Bunyi | Serangan mengincar tempat bunyi terakhir | `bekasBunyi`, `incarBunyi` |
| Berembun | Hampir diam 6 ketukan. Hilang kalau menghindar setelah embunnya muncul | `SONAR.embun` |
| Surat | 8 surat, tiap 16 ketukan. Sampai: nyawa +8. Lima balik: gagal | `SURAT` di `antar.ts` |
| Asam | Melukai lagi tiap 3 ketukan. Bunyi menaikkannya paling banyak 2,5 satuan | `RIAK` di `pasar.ts` |
| Rombongan | 6 perahu, masing-masing menunggu 8 ketukan. Tiga tertinggal: gagal | `ROMBONGAN` di `pasar.ts` |
| Penagih | 3 sampai 5 orang, satu yang asli. Salah tembak: tambah satu, dibalas, yang asli pulih 6 | `PENAGIH` di `penagih.ts` |
| Gema | Telat 4 ketukan, gema kedua 6. Lonceng 150, tabrakan 170, tembakan biasa 15% | `GEMA` di `gema.ts` |

## Jupiter

Angkanya di `GRAVITASI` dalam `prototipe/jupiter/gravitasi.ts`, lalu `BALAP`, `TARUHAN`, `MATA`, dan `BERAT_IO` dalam `kejadian.ts`.

| Letak | Akibat |
|---|---|
| Pinggir sumur | Satu menghindar gratis tiap 3 ketukan, lalu terdorong 6 ketukan: laju 1,3 kali, tembakan 1,5 kali, mesin tidak boros |
| Inti sumur | Tenaga berkurang 16 tiap ketukan. Kalau sudah habis, nyawa berkurang 7 tiap ketukan |

- **Berat:** kena petir menambah satu, paling banyak 3 (2 dengan sirip Jali). Tiap tumpuk memperlambat 9%. Tiap luncuran melepas satu.
- **Peluru pulang:** tiga yang luput kembali bersama-sama, dan mengurangi 60 nyawa boss kalau kena dia.
- **Jali:** lebih jauh dari 62 meter, tembakan tinggal 20%. Menembak membuatnya menjauh, meluncur mendekatkan 9 meter.
- **Jalan Layang Neon:** jalur cepat berlangsung 16 ketukan. Tidak kena sama sekali berarti satu sel pulih, atau 25 nyawa kalau selnya penuh.
- **Mata Badai:** di luar mata, petir mengejar tiap 2 ketukan. Setelah 16 ketukan tanpa meluncur matanya menyempit 0,4 tiap ketukan.
- **Io:** tembakan cuma terasa 15% kecuali selama terdorong.
- **Pilihan di dalam pertarungan:** `Babak.putusan(d)`: pilihan yang sudah diambil di dalam babak. Dibaca saat menang, lalu adegan `pilih` berikutnya memakainya tanpa membuka layar. Kosong berarti layar pilihan muncul seperti biasa.
- **Yang dibawa ke babak lain:** `Babak.titip(d)` mengembalikan angka yang dicatat saat menang. Babak berikutnya di planet yang sama membacanya dari `d.bekal.titipan`. Contohnya modul yang dilepas di Uranus.

## Bumi Padam

| Hal | Angka |
|---|---|
| Lagu | 126 bpm |
| Kawanan, penuh di 100 | Naik 8 tiap ketukan saat menyala, turun 13 saat mati |
| Pengali naiknya kawanan | Tidur 2,4. Induk Merkurius dibunuh 1,4. Tudung 0,8. Regu Upacara 0,6. Lampu kota 1,4 |
| Lampu kota menyala | Kawanan tetap naik 8 tiap ketukan walau lampu Pipit mati, dan menerjang tiap 3 ketukan |
| Tembakan saat gelap | 0,5 kali |
| Aba-aba saat gelap | Separuhnya, paling pendek 2 ketukan. Pecahan 3,2. Cincin dan separuh layar tetap penuh |
| Laron hinggap, paling banyak 3 | Laju -10% dan tembakan -20% per ekor. Lepas setelah 2 ketukan gelap sejak hinggap |
| Tiga hinggap dan lampu menyala | -8 nyawa tiap 2 ketukan |
| Gelap lebih dari 14 ketukan | -6 nyawa tiap 2 ketukan. Tidak berlaku di antara kawanan tidur |
| Tiang lampu ditembak | Kawanan terpancing 10 ketukan |
| Regu Upacara | Tembakan 0,25 kali selama rapi. Bubar 5 ketukan dan -90 nyawa saat kawanan sampai |
| Purnama | 1.500 nyawa. Kelompok laron buyar setelah 170, kembali 6 ketukan kemudian. Tertipu: lepas 6 ketukan, tembakan 1,6 kali |

## Saturnus

| Aturan | Angka |
|---|---|
| Kendali saat lepas tangan | 17%, atau 30% setelah mengalahkan Kancil. Tidak bisa menghindar |
| Tenaga | Pulih 1,7 kali saat lepas tangan, tidak pulih saat tidak. Melawan arus memakan 13 per ketukan |
| Layar kendur | Di bawah 8 tenaga, laju 68% saat mengemudi |
| Tergesa | Ganti arah menambah 20, reda 13 per ketukan, penuh di 100. Hilang setelah 4 ketukan lepas tangan |
| Lebar gerbang dan genggaman | Jari-jari 5,6 saat lepas tangan. Tatapan 8 |
| Tepat | Lepas tangan di tengah: +3 nyawa, +15 tenaga, tergesa turun 30 |
| Kancil | Jarak 1500, garis di ketukan 128, mengalah 6 ketukan mulai ketukan 112 |
| Titan | 7 tanda kalau mengaku, 4 kalau diam. Menjawab dalam 5 ketukan dengan tangan di kemudi |

## Uranus

| Aturan Uranus | Angka |
|---|---|
| Laras kembar | Tembakan 1,25 kali. Dilepas jadi jalur tegak |
| Mesin sayap | Tarikan ke bawah tinggal 0,4. Dilepas jadi sambaran cepat |
| Pelat depan | Menahan satu pukulan. Dilepas jadi serangan yang menutup separuh layar |
| Pemanas | Tenaga pulih 1,35 kali. Dilepas jadi uap mendatar |
| Pegas sirip | Harga menghindar 0,7 kali. Dilepas jadi serangan yang cuma aman di dalam lingkaran |
| Beku | Setelah 2 ketukan diam (3 dengan kopi), tombol telat 0,5 ketukan. Hindaran pas ketukan memecahkannya |
| Beku di Padang Rebah dan Miranda | Diam berarti masih dalam jarak 3 satuan. Selama belum beku nyawa pulih, 2 kali lebih banyak dengan kopi. Es meleleh setelah 6 ketukan terbang |
| Arah bawah | Tandanya 4 ketukan sebelumnya, berputar selama 2 ketukan. Kendali tetap mengikuti layar |
| Pintu Mang Selo | Pindah tiap 8 ketukan. Di fase dua MASUK dan KELUAR berkedip, lalu bertukar |
| Jahitan Miranda | Putus setelah 7 tembakan, selama 12 ketukan |
| Benang tarik | Terlihat 2 ketukan, lalu menarik sampai ketukan ke-8 |
| Miranda | 2.600 nyawa, pukulan 2,9 kali. Disetel dari rata-rata ke-20 pasangan modul |

## Neptunus

| Keadaan | Yakin (-4 sampai 4, per ketukan) |
|---|---|
| Berpindah lebih dari 4,5 satuan dari letak 3 ketukan lalu | +1, atau +2 selama masih di bawah nol |
| Bertahan di tempat yang sama | -1 |
| Menghindar pas ketukan | +2 sekali |

| Tingkat | Mulai | Akibat |
|---|---|---|
| Yakin | 2 | Tembakan 1,5 kali lawan boss. Di Laut, lentera terbuka |
| Ragu | -4 | Aba-aba serangan yang belum terlihat jadi 0,8 kali, tidak pernah di bawah 2 ketukan. Hilang setelah 2 ketukan berpindah |

| Aturan lain | Angka |
|---|---|
| Rangkaian Triton tanpa kena | Triton terluka 160 |
| Pusaran | Menarik sampai 5 satuan per detik. Pinggirnya mengisi tenaga 3 kali lebih cepat |
| Lentera di Laut | Tiap 12 ketukan, menyala 7 ketukan. Nyawa +12, tenaga +40 |
| Tempat duduk di Dewan | Menahan semua serangan kecuali palu. Yakin turun 3 tiap ketukan. Retak saat ragu |
| Palu Dewan | Jatuh di pemain saat yakin di bawah nol, paling cepat tiap 5 ketukan, aba-aba 3 ketukan |
| Celah Kala | Tenaga penuh dan nyawa +8 |
| Celah Pipit | Langsung yakin penuh |
| Kursi yang terisi | Menahan serangan terakhir di bagiannya, nyawa +6 |
| Akhir Pulang | Menolak, dan 4 dari 7 jejak belas kasih |
