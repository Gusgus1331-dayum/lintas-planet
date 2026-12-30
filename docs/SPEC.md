# SPEC 2.3.0

Angka persis ada di `src/data` dan `src/aturan`. Dokumen ini menjelaskan bentuk dan alasannya.

## Berkas

| Berkas | Isi |
|---|---|
| `src/data/bumi.ts` | Level, stage, boss, dialog, radio, dan surat Bumi |
| `src/data/pola.ts` | Kalimat serangan dan kejadian jalan, ditulis dalam ketukan |
| `src/data/bos.ts` | Tiga boss Bumi: nyawa, kekuatan, lagu, dan susunan kalimatnya |
| `src/data/lagu.ts` | Delapan belas lagu: tempo, akor, melodi, dan pola drum |
| `src/data/senjata.ts` | Empat senjata dan dua belas bekal |
| `src/data/sebab.ts` | Nama dan kiat tiap hal yang bisa melukai pemain |
| `src/data/barang.ts` | Upgrade, wujud kapal, modul, toko, harga, kalimat rahasia |
| `src/data/tokoh.ts` | Nama panggung, suara, celetukan, ucapan boss saat bertarung, dan bisikan Pipit saat gagal |
| `src/data/planet.ts` | Daftar planet dan urutan rute |
| `src/aturan/simulasi.ts` | Satu stage: gerak, musuh, rintangan, boss, peluru, menang, kalah |
| `src/aturan/bahaya.ts` | Serangan berketukan: kapan mendarat, letaknya, dan siapa yang kena |
| `src/aturan/tetap.ts` | Ukuran bidang terbang dan laju, dipakai bersama |
| `src/aturan/kapal.ts` | Upgrade dan modul menjadi angka kapal |
| `src/aturan/progres.ts` | Uang, toko, surat, kemajuan, aturan gagal |
| `src/aturan/simpanan.ts` | Memeriksa dan membaca simpanan |
| `src/aturan/bot.ts` | Pemain otomatis, profil `santai` dan `jago` |
| `src/tampilan/dunia3d.ts` | `Tampilan`: kamera, benda, dan balasan visual tiap kejadian |
| `src/tampilan/{bahaya3d,bos3d}.ts` | Gambar semua serangan, dan badan boss |
| `src/tampilan/tempat.ts` | Suasana sepuluh tempat: matahari, langit, kabut, awan, warna film |
| `src/tampilan/{langit,awan,medan,pasca,partikel}.ts` | Atmosfer, awan bervolume, medan dan bangunan, olahan akhir, partikel |
| `src/tampilan/{bahan,tekstur,glsl,panaskan}.ts` | Bahan PBR, tekstur, potongan shader, penyiapan shader |
| `src/tampilan/{model,instan}.ts` | Semua bentuk, dan pembuangan benda di luar pandangan |
| `src/tampilan/setelan.ts` | Pengaturan grafik, kamera, dan suara |
| `src/tampilan/{layar,hud,peta,potret,ikon}.ts` | Menu, indikator, peta tua, wajah tokoh, ikon |
| `src/tampilan/{suara,musik}.ts` | Efek dan suara tokoh, mesin musik empat lapis |
| `src/main.ts` | Alur antar layar dan putaran utama |

## Alur layar

```
judul > prolog (cerita, Purnama, cerita) > dermaga
dermaga: peta | lapak Togar | kapal | Surat Telat
peta > level > [cerita > stage > pos] diulang > stage terakhir > cerita > ringkasan > dermaga
stage gagal > pilihan: ulang | korbankan | asuransi | pulang
```

Level terbuka berurutan. Purnama selalu terbuka. Kota Dermaga terbuka setelah Purnama kalah dan tidak dihitung dalam syarat akhir cerita Bumi.

## Terbang

- Satu langkah aturan = 1/60 detik. Menggambar hanya saat ada langkah, jadi layar 144 Hz tetap 60 fps.
- Kapal bergerak di lorong 32 x 18. Dunia yang mendekat, kapal diam di z = 0.
- Menembak memakai 4 tenaga, menghindar 26. Tenaga habis membuat kapal lelah sampai 25 tenaga terkumpul. Musuh yang hancur mengembalikan sedikit tenaga.
- **Hindaran tepat:** menghindar saat serangan nyaris kena tidak memakai tenaga dan mengisi Paket Kilat 22.
- **Paket Kilat:** terisi dari musuh yang hancur dan hindaran tepat. Saat penuh, delapan paket mengejar musuh.
- Menghindar kebal sebentar. Terkena serangan juga kebal 0,7 detik supaya tidak mati beruntun.
- Sel pulih 3 per stage, kapal melambat 0,6 detik saat memakainya.
- Beberapa stage berangin: kapal terdorong ke samping bergantian.
- Tata letak stage tetap (benih), jadi kekalahan mengajari pemain.

| Musuh | Perilaku |
|---|---|
| Puing | Diam, bisa ditabrak atau ditembak |
| Nyamuk | Barisan V, ular, atau lingkaran. Sekali tembak hancur. Versi laron berkumpul di lampu |
| Drone | Menjaga jarak, menembak ke arah gerak pemain, pergi setelah 10 detik |
| Turet | Lewat sambil menembak cepat |
| Penyergap | Mengunci 1,15 detik lalu menerjang |
| Maling | Mencuri serpih lalu kabur. Hancurkan supaya serpihnya kembali |
| Ranjau | Meledak dan ikut meledakkan yang di dekatnya |

| Rintangan | Jawaban |
|---|---|
| Tiang, palang | Lewat samping, atau atas dan bawah |
| Pintu | Masuk lubangnya |
| Laser | Berkedip, menyala, lalu mati, mengikuti ketukan |

Rintangan berbagi satu antrean berjarak rata, dan tes membuktikan selalu ada celah.

## Irama

Semua serangan mendarat pas ketukan lagu. `Dunia.ketuk` adalah ketukan sekarang, dihitung dari waktu permainan dan tempo di `lagu.ts`.

- **Suara jadi patokan.** Permainan mengejar jam lagu yang terdengar, paling banyak 12% lebih cepat atau 8% lebih lambat. Kalau selisihnya lewat 0,35 detik, lagunya yang dipindah. Tanpa suara, permainan jalan dengan jamnya sendiri. Lihat `selaras()` di `main.ts`.
- **Irama** naik saat pemain menghindar pas ketukan (toleransi 0,12 detik, cuma memakai separuh tenaga) atau melewati bahaya tanpa kena. Kena serangan memotongnya separuh.
- Irama membuka **lapis lagu**: melodi di 4, bel di 8, lagu penuh di 13. Tidak ada hukuman kalau pemain mengabaikan irama.
- Senjata menembak tiap seperempat ketukan. Kerusakannya disamakan, jadi lagu cepat tidak menguntungkan.
- Pemain bisa menggeser jamnya di Pengaturan kalau memakai earphone yang telat.

## Kalimat serangan

Satu kalimat di `pola.ts` biasanya 8 ketukan dan isinya selalu sama, supaya bisa dipelajari. Yang diacak cuma urutan dan cermin kiri kanannya. Angka kedua adalah ketukan mendarat. Aba-abanya selalu muncul lebih dulu, dan tes membuktikan tiap kalimat menyisakan tempat aman yang bisa dicapai.

| Jenis | Yang terlihat | Jawaban |
|---|---|---|
| tinju | Jalur merah selebar kepalan | Pindah jalur |
| lempar | Rongsokan terbang ke lingkaran | Menepi, atau tembak supaya balik |
| laser | Garis tipis menebal | Keluar dari garis |
| diam, jalan | Lampu merah atau hijau dan hitungan | Lepas kemudi, atau terus bergerak |
| cincin | Lingkaran hijau di tengah cincin | Masuk lingkaran |
| pasang | Air naik dari satu sisi, ada garis batas | Pindah ke sisi lain |
| pintuIrama | Lubang melompat tiap ketukan lalu berhenti | Tunggu berhenti, lalu masuk |
| lengan | Bangkai satelit berputar selangkah tiap ketukan | Lewat sisi yang kosong |
| ombak | Sinar mercusuar menunjuk celahnya | Ikuti sinar |
| kereta | Jalur merah, di hutan berupa pohon tumbang | Jangan di jalurnya |
| gelap | Pemandangan cuma berpendar di ketukan | Ingat letaknya |
| tikung, dorong | Jalan membelok, kapal terseret | Lawan tarikannya |

Jalan membelok lewat shader (`BELOK` di `glsl.ts`). Hitungan kenanya tetap di jalan lurus, jadi yang dekat kapal tidak ikut bergeser.

## Boss

Tiap boss punya lagu dan jurus yang tidak dipakai boss lain. Setelah tiga kalimat (dua saat marah) dia berhenti sebentar. Di celah itu semua kerusakan dua kali lipat. Di bawah separuh nyawa dia masuk fase dua dengan kalimat baru.

| Boss | Lagu | Jurus | Celah |
|---|---|---|---|
| Panen-07 | Tekno pabrik 140 | Tinju tiga jalur, buang rongsokan, ban berjalan | Bel istirahat |
| Sipir Gembok | Mars 112 | Laser berbaris, DIAM, JALAN | Mengecap berkas |
| Purnama | Waltz 138 | Cincin, pasang, tarikan, gerhana | Dia menahan diri |

Di prolog, pertarungan berhenti kalau nyawa Purnama tinggal separuh. Cerita lanjut baik kalah maupun menang.

## Kapal, senjata, dan bekal

- Yang dibeli kelihatan di kapal: pelat, sirip pendingin, lebar sayap, modul, dan jumlah laras. `rupaKapal()` menentukan wujudnya.
- **Laras** bertambah di Meriam 2, Meriam 4, dan wujud kedua. Kerusakan total per tembakan tetap ditentukan Meriam.

| Senjata | Sifat |
|---|---|
| Stempel Pos | Lurus, jumlah peluru mengikuti laras |
| Amplop Sobek | Kipas, sakit dari dekat, tidak sampai jauh |
| Paku Rel | Pelan, menembus |
| Prangko Lebah | Mengejar, kerusakan paling kecil |

Tes menjaga keempatnya setara melawan boss. **Bekal**: di tiap pos pemain memilih satu dari tiga, berlaku sampai perhentian itu selesai. Memilih "korbankan kemajuan" mengosongkannya.

## Kesulitan

`DefStage.kuat` menguatkan luka yang diterima pemain, jumlah musuh dan pola menentukan kepadatannya, dan `DefStage.saran` adalah jumlah upgrade yang disarankan (0 sampai 12). Patokan dengan bot `santai`: kapal polos selalu lolos di Teluk dan Sabuk, sekitar separuh di Kaldera, dan hampir tidak pernah melawan Purnama. Dengan upgrade sesuai saran, menangnya di atas 70%. Bot `jago` bisa menamatkan semuanya dengan kapal polos.

## Uang dan gagal

- **Bank**: serpih di dermaga, selalu aman. **Palka**: serpih dan modul yang didapat di level ini, aman setelah level tamat.
- Nilai palka = serpih + harga modul di dalamnya.

| Pilihan saat gagal | Palka | Mulai dari |
|---|---|---|
| Ulang | Sisa 25% sebagai serpih. 75% jadi bangkai di tempat hancur, bisa diambil sekali | Stage yang sama |
| Korbankan kemajuan | Utuh | Stage pertama level itu |
| Asuransi (sekali pakai) | Utuh | Stage yang sama |
| Pulang | 25% masuk bank | Dermaga |

- Pulang dari menu jeda dihitung sama dengan gagal lalu pulang.
- Mengulang level yang sudah tamat memberi 35% bonus.
- Harga upgrade ke-n (mulai 0): `50 + 24n + 2n²`, dihitung dari jumlah semua upgrade.
- Togar menjual modul dari level yang sudah tamat seharga 1,8x. Lebih mahal, tapi langsung aman.
- Surat Telat yang ketemu tersimpan saat itu juga, walau stagenya gagal. Diantar sekali dari tab Surat Telat.

## Grafik

Semua bentuk, tekstur, wajah, dan peta dibuat kode. Tidak ada berkas gambar.

| Bagian | Cara |
|---|---|
| Langit | Hamburan cahaya atmosfer dihitung sekali per tempat, lalu dipakai untuk latar, kabut, dan cahaya pantul |
| Awan | Sinar menembus kubus derau di resolusi 1/2 atau 1/3, dirata-rata dengan frame sebelumnya |
| Permukaan | PBR dengan tekstur tiga sisi yang dibuat kartu grafis saat game dibuka |
| Medan | Petak yang digeser ke depan, dengan pohon, gedung, dan bangkai satelit |
| Partikel | Prosesor menulis sekali saat lahir, geraknya dihitung kartu grafis |
| Olahan akhir | Pendar, berkas sinar matahari, kabur saat melesat, warna film per tempat, penghalus tepi |

Pengaturan (`setelan.ts`, disimpan di `lintas-planet-setelan`): empat paket (Ringan, Sedang, Tinggi, Ultra) dan pilihan satu-satu. Nama paket yang tersimpan selalu mengikuti isi paket di versi game yang dibuka.

## Kecepatan

- **Frustum culling** per benda di `Kumpulan`, dan per petak untuk medan.
- **Instancing**: benda sejenis digambar dalam satu perintah.
- Musuh muncul 170 satuan di depan, benda diam 260, dan dihapus setelah lewat. Semuanya muncul samar dulu, tidak pernah mendadak.
- **Jaga 60 fps**: kalau fps di bawah 52 selama 3 detik, resolusi turun bertahap. Setelah lancar lagi, resolusinya naik kembali.
- Shader disiapkan bersamaan lewat `panaskan()`, lalu semua benda digambar sekali di layar memuat. Tanpa ini pembukaan pertama 8 detik dan ada sentakan di stage pertama. Bahan layar penuh yang baru harus ikut didaftarkan di `bahan()` milik kelasnya.
- Firefox menyiapkan shader satu per satu, sekitar 0,3 detik tiap program. Beda kecil antar bahan ditulis sebagai uniform di `PabrikBahan.buat()`, bukan `define`, supaya programnya tidak bertambah. Terukur di laptop pemilik: Firefox sekitar 8,8 detik sampai menu, Chrome sekitar 3,3.

## Keamanan

Tidak ada server, akun, atau pelacak. `index.html` memasang aturan isi halaman (CSP) yang hanya mengizinkan berkas dari situs ini sendiri. Semua teks dari simpanan diperiksa sebelum dipakai.

## Simpanan

`localStorage["lintas-planet"]`, bentuknya `Simpanan` di `progres.ts`, `versi: 1`. Semua nilai diperiksa saat dibaca, dan simpanan 0.1 tetap terbaca. Simpanan yang tidak terbaca disalin ke `lintas-planet-rusak`. Keadaan hancur disimpan sebelum pemain memilih, jadi memuat ulang tidak menghindari hukuman.

Batas yang diketahui: menutup tab di tengah stage mengulang stage itu tanpa hukuman. Dibiarkan, karena browser yang macet tidak boleh menghukum pemain.

## Tes

| Tes | Membuktikan |
|---|---|
| `uji/progres.test.ts` | Uang, aturan gagal, surat, lapak, simpanan lama dan rusak |
| `uji/simulasi.test.ts` | Gerak, irama, tempat aman tiap kalimat, senjata, dan kesulitan yang naik tiap level |
| `uji/musik.test.ts` | Semua lagu lengkap dan suara tokoh selalu sama |
| `uji/layar.ts` | Keyboard, tamat penuh, pilihan gagal, paket grafik, dan fps di browser |

`uji/foto.ts` memotret stage, boss, satu kalimat serangan, atau layar menu tanpa menekan apa pun. Cara pakainya ada di kepala berkas.

Bot membandingkan kesulitan antar stage dan antar kapal. Bot tidak bisa menilai seru.

## Prototipe planet

Halaman sendiri di `/prototipe/`, terpisah dari game utama. Tiap folder `prototipe/<id>/` yang punya `index.html` jadi satu halaman.

| Berkas | Isi |
|---|---|
| `prototipe/daftar.ts` | Planet yang terdaftar. Halaman daftar dan semua tes membacanya |
| `prototipe/inti/tipe.ts` | Bentuk data satu planet: serangan, kalimat, babak, dan alur adegan |
| `prototipe/inti/serangan.ts` | Enam bentuk serangan. `dalamSerangan` dipakai gambar, tabrakan, bot, dan tes |
| `prototipe/inti/laga.ts` | Aturan satu babak, termasuk harga gerakan di `HARGA` |
| `prototipe/inti/bot.ts` | Bot santai dan jago untuk semua planet |
| `prototipe/inti/simpanan.ts` | Simpanan prototipe |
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

### Mars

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

### Merkurius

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
