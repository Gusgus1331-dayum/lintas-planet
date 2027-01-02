# SPEC game utama (Bumi dan Mars)

Angka persis ada di `src/data` dan `src/aturan`. Dokumen ini menjelaskan bentuk dan alasannya. Yang cuma ada di Mars dirancang di `MARS.md`.

## Berkas

| Berkas | Isi |
|---|---|
| `src/data/bumi.ts` | Level, stage, boss, dialog, radio, dan surat Bumi |
| `src/data/mars.ts`, `src/data/mars/` | Level dan cerita Mars. Tiap boss Mars punya satu berkas berisi lagu dan jurusnya |
| `src/data/{polaMars,laguMars,tokohMars}.ts` | Kalimat jalan, lagu tempat, dan suara tokoh Mars, digabung ke berkas Bumi-nya |
| `src/data/pola.ts` | Kalimat serangan dan kejadian jalan, ditulis dalam ketukan |
| `src/data/bos.ts` | Semua boss: nyawa, kekuatan, lagu, dan susunan kalimatnya |
| `src/data/lagu.ts` | Semua lagu: tempo, akor, melodi, dan pola drum |
| `src/data/senjata.ts` | Senjata dan bekal |
| `src/data/sebab.ts` | Nama dan kiat tiap hal yang bisa melukai pemain |
| `src/data/barang.ts` | Upgrade, wujud kapal, modul, toko, harga, kalimat rahasia |
| `src/data/tokoh.ts` | Nama panggung, suara, celetukan, ucapan boss saat bertarung, dan bisikan Pipit saat gagal |
| `src/data/planet.ts` | Daftar planet dan urutan rute |
| `src/aturan/simulasi.ts` | Satu stage: gerak, musuh, rintangan, boss, peluru, menang, kalah |
| `src/aturan/bahaya.ts` | Serangan berketukan: kapan mendarat, letaknya, dan siapa yang kena |
| `src/aturan/amarah.ts` | Amarah dan pasir di Mars |
| `src/aturan/tetap.ts` | Ukuran bidang terbang dan laju, dipakai bersama |
| `src/aturan/kapal.ts` | Upgrade dan modul menjadi angka kapal |
| `src/aturan/progres.ts` | Uang, toko, surat, kemajuan, aturan gagal |
| `src/aturan/simpanan.ts` | Memeriksa dan membaca simpanan |
| `src/aturan/bot.ts` | Pemain otomatis, profil `santai` dan `jago` |
| `src/tampilan/dunia3d.ts` | `Tampilan`: kamera, benda, dan balasan visual tiap kejadian |
| `src/tampilan/{bahaya3d,bos3d}.ts` | Gambar semua serangan, dan badan boss |
| `src/tampilan/mars/` | Semua gambar, bunyi, dan layar yang cuma ada di Mars: satu berkas per tempat, per boss, dan per kelompok serangan |
| `src/tampilan/{rakit,relief,boneka,lukis}.ts` | Alat bersama untuk merakit benda, medan, boss, dan potret. Tidak mengimpor berkas planet mana pun |
| `src/tampilan/{kroco,angin}.ts` | Musuh kecil dan ekspresinya, pita angin dan barang yang terbawa |
| `src/tampilan/tempat.ts` | Suasana tiap tempat: matahari, langit, kabut, awan, warna film |
| `src/tampilan/{langit,awan,medan,pasca,partikel}.ts` | Atmosfer, awan bervolume, medan dan bangunan, olahan akhir, partikel |
| `src/tampilan/{bahan,tekstur,glsl,panaskan}.ts` | Bahan PBR, tekstur, potongan shader, penyiapan shader |
| `src/tampilan/{model,instan}.ts` | Semua bentuk, dan pembuangan benda di luar pandangan |
| `src/tampilan/setelan.ts` | Pengaturan grafik, kamera, dan suara |
| `src/tampilan/{layar,hud,peta,potret,orang,ikon}.ts` | Menu, indikator, peta tua, wajah tokoh, ikon |
| `src/tampilan/{suara,musik}.ts` | Efek dan suara tokoh, mesin musik empat lapis |
| `src/main.ts` | Alur antar layar dan putaran utama |

## Alur layar

```
judul > prolog (cerita, Purnama, cerita) > dermaga
dermaga: peta | lapak Togar | kapal | Surat Telat
peta > level > [cerita > stage > pos] diulang > stage terakhir > cerita > ringkasan > dermaga
stage gagal > pilihan: ulang | korbankan | asuransi | pulang
```

Level terbuka berurutan, kecuali yang menulis `butuh`: itu terbuka setelah salah satunya selesai. Boss terakhir selalu terbuka. Epilog terbuka setelah boss terakhir kalah dan tidak dihitung dalam syarat akhir cerita.

Planet berikutnya terbuka setelah akhir cerita planet sebelumnya ditonton. Tiap planet punya markas sendiri (`DefPlanet.markas`: tempat, lagu, penjual), dan pemain pindah lewat tombol di peta selama tidak sedang di tengah perjalanan. Uang, kapal, dan barang ikut pindah.

## Terbang

- Satu langkah aturan = 1/60 detik. Menggambar hanya saat ada langkah, jadi layar 144 Hz tetap 60 fps.
- Kapal bergerak di lorong 32 x 18. Dunia yang mendekat, kapal diam di z = 0.
- Menembak memakai 4 tenaga, menghindar 26. Tenaga habis membuat kapal lelah sampai 25 tenaga terkumpul. Musuh yang hancur mengembalikan sedikit tenaga.
- **Hindaran tepat:** menghindar saat serangan nyaris kena tidak memakai tenaga dan mengisi Paket Kilat 22.
- **Paket Kilat:** terisi dari musuh yang hancur dan hindaran tepat. Saat penuh, delapan paket mengejar musuh.
- Menghindar kebal sebentar. Terkena serangan juga kebal 0,7 detik supaya tidak mati beruntun.
- Sel pulih 3 per stage, kapal melambat 0,6 detik saat memakainya.
- Beberapa stage berangin: kapal terdorong ke samping bergantian. Arah dan kuatnya digambar `src/tampilan/angin.ts`.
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

Boss Mars ada di `MARS.md`. Yang bisa dipakai boss planet lain, semuanya di `DefBos`:

- `zirah`: bagian luka yang masuk di luar celah. Nol berarti tembakannya memantul balik.
- `gelisah`: bagian luka yang masuk kalau amarah pemain tidak Tenang.
- `kembar`: boss kedua yang bertarung bersamaan. Yang tersisa memakai fase 1 atau 2 di `fase`.
- `FaseBos.lagu`: ganti lagu di tengah pertarungan. Lagu baru mulai dari ketukan nol, dan semua serangan yang sudah dijadwalkan dibuang.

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
- Setelah Bumi tamat, satu upgrade juga butuh 2 stage yang ditamatkan (`UJI_TERBANG`), dan 3 stage setelah Mars tamat. Hitungannya di `Simpanan.uji`, boleh ditabung, dan mengulang stage ikut dihitung. Sebelum Bumi tamat tidak ada batas ini.
- `DefStage.acuan` adalah jumlah upgrade yang dipakai waktu angka stage ditulis. Tiap upgrade di atasnya membuat semua serangan 5% lebih sakit (`IKUT`), jadi 20% tiap empat upgrade. Bumi tidak punya acuan.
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

Tiap stage menyimpan bintang terbaiknya (`nilai`, 1 sampai 3): selesai, nyawa minimal 60%, dan lagu sedang penuh. Jawaban pilihan cerita ada di `pilih`.

`localStorage["lintas-planet"]`, bentuknya `Simpanan` di `progres.ts`, `versi: 1`. Semua nilai diperiksa saat dibaca, dan simpanan 0.1 tetap terbaca. Simpanan yang tidak terbaca disalin ke `lintas-planet-rusak`. Keadaan hancur disimpan sebelum pemain memilih, jadi memuat ulang tidak menghindari hukuman.

Batas yang diketahui: menutup tab di tengah stage mengulang stage itu tanpa hukuman. Dibiarkan, karena browser yang macet tidak boleh menghukum pemain.

## Tes

| Tes | Membuktikan |
|---|---|
| `uji/progres.test.ts` | Uang, aturan gagal, surat, lapak, simpanan lama dan rusak |
| `uji/simulasi.test.ts` | Gerak, irama, tempat aman tiap kalimat, senjata, dan kesulitan yang naik tiap level |
| `uji/mars-utama.test.ts` | Amarah, pasir, zirah, boss berdua, celah di semua stage Mars, cabang peta, pilihan, dan simpanan |
| `uji/musik.test.ts` | Semua lagu lengkap dan suara tokoh selalu sama |
| `uji/layar.ts` | Keyboard, tamat penuh Bumi dan Mars, pilihan gagal, paket grafik, dan fps tiap tempat di browser |

`uji/foto.ts` memotret stage, boss, satu kalimat serangan, atau layar menu tanpa menekan apa pun. Cara pakainya ada di kepala berkas.

`uji/ukur-lagu.ts` mengukur keras tiap lagu, supaya lagu baru sekeras lagu Bumi. `--wav <folder>` menyimpan lagunya supaya bisa didengar.

Bot membandingkan kesulitan antar stage dan antar kapal. Bot tidak bisa menilai seru.

Aturan planet prototipe ada di `SPEC-PROTOTIPE.md`.
